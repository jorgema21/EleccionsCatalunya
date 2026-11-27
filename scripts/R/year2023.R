resultados_municipio_2023 <- leer_resultados(2023, "_2_07-23_ant.csv")

guardar_limites_web(leer_limites(), "data/clean/limites_municipales.geojson")
guardar_resultados_web(
  resultados_municipio_2023,
  "data/clean/2023/resultados_2023.json"
)
