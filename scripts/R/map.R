library(dplyr)
library(tidyr)
library(sf)

leer_resultados <- function(ano, sufijo) {
  provincias <- c("Barcelona", "Girona", "Lleida", "Tarragona")
  archivos <- file.path(
    "data", "raw", ano,
    paste0("municipios_escrutinio_", provincias, sufijo)
  )
  
  municipios <- lapply(
    archivos, read.csv2, header = FALSE, colClasses = "character"
  ) |>
    bind_rows() |>
    filter(V6 == "99") |>
    mutate(
      codigo_municipio = paste0(V3, V5),
      municipio = trimws(V7),
      validos = as.integer(V14) - as.integer(V20),
      blancos = as.integer(V18),
      abstencion = as.integer(V16),
      abstencion_por = as.numeric(V17) / 100
    )
  
  inicios <- seq(from = 22, by = 4, length.out = 80)
  
  lapply(inicios, function(i) {
    tibble(
      codigo_municipio = municipios$codigo_municipio,
      municipio = municipios$municipio,
      validos = municipios$validos,
      blancos = municipios$blancos,
      abstencion = municipios$abstencion,
      abstencion_por = municipios$abstencion_por,
      siglas = trimws(municipios[[i + 1L]]),
      votos = as.integer(municipios[[i + 2L]]),
      por = as.numeric(municipios[[i + 3L]]) / 100
    )
  }) |>
    bind_rows() |>
    filter(siglas != "") |>
    mutate(siglas = gsub("[^a-z0-9]+", "_", tolower(siglas))) |>
    pivot_wider(
      id_cols = c(
        codigo_municipio, municipio, validos,
        blancos, abstencion, abstencion_por
      ),
      names_from = siglas,
      values_from = c(votos, por)
    )
}

leer_limites <- function() {
  carpeta <- "data/boundaries"
  archivo <- "divisions-administratives-v2r2-municipis-1000000-20260120.json"
  ruta <- file.path(carpeta, archivo)
  
  if (!file.exists(ruta)) {
    url <- "https://datacloud.icgc.cat/datacloud/divisions-administratives/json/divisions-administratives-v2r2-20260120.zip"
    zip <- basename(url)
    
    if (!file.exists(zip)) {
      download.file(url, destfile = zip, mode = "wb")
    }
    
    unzip(zip, files = archivo, exdir = carpeta)
  }
  
  st_read(ruta) |>
    transmute(
      codigo_municipio = substr(CODIMUNI, 1, 5),
      NOMMUNI
    )
}

guardar_limites_web <- function(limites, ruta) {
  temporal <- tempfile(fileext = ".geojson")
  on.exit(unlink(temporal))
  
  st_write(limites, temporal, layer_options = "COORDINATE_PRECISION=5")
  
  if (!file.copy(temporal, ruta, overwrite = TRUE)) {
    stop("No se pudo guardar el GeoJSON en ", ruta)
  }
}

guardar_resultados_web <- function(resultados, ruta) {
  votos_por_partido <- select(resultados, starts_with("votos_"))
  
  resultados$partido_ganador <- apply(votos_por_partido, 1, function(votos) {
    votos <- votos[!is.na(votos) & votos > 0]
    if (length(votos) == 0L) return(NA_character_)
    
    ganadores <- names(votos)[votos == max(votos)]
    if (length(ganadores) > 1L) return("empat")
    
    sub("^votos_", "", ganadores)
  })
  
  campos <- resultados |>
    select(
      partido_ganador,
      validos,
      blancos,
      abstencion,
      abstencion_por,
      starts_with("votos_"),
      starts_with("por_")
    )
  
  por_municipio <- setNames(
    lapply(seq_len(nrow(campos)), function(i) {
      as.list(campos[i, , drop = FALSE])
    }),
    resultados$codigo_municipio
  )
  
  jsonlite::write_json(
    por_municipio, ruta,
    auto_unbox = TRUE,
    na = "null"
  )
}