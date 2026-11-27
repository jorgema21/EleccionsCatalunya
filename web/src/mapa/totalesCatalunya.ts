type ResultadosPorMunicipio = Record<string, Record<string, unknown>>;

export function sumarVotosPorPartido(resultados: ResultadosPorMunicipio) {
  const totales = new Map<string, number>();

  for (const municipio of Object.values(resultados)) {
    for (const [campo, votos] of Object.entries(municipio)) {
      if (!campo.startsWith("votos_") || typeof votos !== "number") continue;

      const partido = campo.slice("votos_".length);
      totales.set(partido, (totales.get(partido) ?? 0) + votos);
    }
  }

  return [...totales]
    .map(([partido, votos]) => ({ partido, votos }))
    .sort((a, b) => b.votos - a.votos);
}
