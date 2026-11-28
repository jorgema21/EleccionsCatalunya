type ResultadosPorMunicipio = Record<string, Record<string, unknown>>;

export function sumarVotosPorPartido(resultados: ResultadosPorMunicipio) {
  const totales = new Map<string, number>();

  for (const municipio of Object.values(resultados)) {
    for (const [campo, votos] of Object.entries(municipio)) {
      if (typeof votos !== "number") continue;

      const partido =
        campo === "blancos"
          ? "blancos"
          : campo.startsWith("votos_")
            ? campo.slice("votos_".length)
            : null;

      if (partido !== null) {
        totales.set(partido, (totales.get(partido) ?? 0) + votos);
      }
    }
  }

  return [...totales]
    .map(([partido, votos]) => ({ partido, votos }))
    .sort((a, b) => b.votos - a.votos);
}
