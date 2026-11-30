archivos2026 <- file.path(
  "data", "raw", "2026",
  paste0(
    "municipios_escrutinio_",
    c("Barcelona", "Girona", "Lleida", "Tarragona"),
    "_2_268.csv"
  )
)

resultados_municipio_2026 <- leer_resultados(2026, "_2_268.csv") |>
  rename(
    votos_jxcat_junts = votos_jxcat,
    por_jxcat_junts = por_jxcat,
    votos_sumar_ecp = votos_comuns_front_ampli,
    por_sumar_ecp = por_comuns_front_ampli
  )

stopifnot(
  nrow(resultados_municipio_2026) > 0,
  !anyDuplicated(resultados_municipio_2026$codigo_municipio),
  all(c("votos_vox", "por_vox") %in% names(resultados_municipio_2026))
)

comprobacion <- resultados_municipio_2026 |>
  mutate(
    suma_votos = rowSums(pick(starts_with("votos_")), na.rm = TRUE),
    diferencia = validos - blancos - suma_votos
  ) |>
  filter(is.na(diferencia) | diferencia != 0)

dir.create("data/clean/2026", recursive = TRUE, showWarnings = FALSE)

guardar_resultados_web(
  resultados_municipio_2026,
  "data/clean/2026/resultados_2026.json"
)

library(writexl)

dir.create("data/export", recursive = TRUE, showWarnings = FALSE)

write_xlsx(
  list(
    "2026" = resultados_municipio_2026,
    "2023" = resultados_municipio_2023
  ),
  path = "data/export/resultados_municipales_2026_2023.xlsx"
)
