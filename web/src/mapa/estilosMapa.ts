import type {
  ExpressionSpecification,
  FillLayerSpecification,
} from "maplibre-gl";

export const partidos = [
  { id: "psc", nombre: "PSC", color: "#D00C3C" },
  { id: "jxcat_junts", nombre: "Junts", color: "#00C3B2" },
  { id: "erc", nombre: "ERC", color: "#FFB232" },
  { id: "sumar_ecp", nombre: "Sumar–ECP", color: "#E51C55" },
  { id: "cup_pr", nombre: "CUP–PR", color: "#FFED00" },
  { id: "pp", nombre: "PP", color: "#234B90" },
  { id: "vox", nombre: "Vox", color: "#78BE20" },
] as const;

export const tramosVox = [
  { desde: 0, nombre: "Menys del 5 %", color: "#E7F3D8" },
  { desde: 5, nombre: "Del 5 al <10 %", color: "#C6E397" },
  { desde: 10, nombre: "Del 10 al <15 %", color: "#9CCD55" },
  { desde: 15, nombre: "Del 15 al <20 %", color: "#78BE20" },
  { desde: 20, nombre: "20 % o més", color: "#3D7510" },
] as const;

export const grisSinDato = "#f1f3f5";
export const grisCeroVox = "#aeb7c2";

export function pinturaMunicipal(
  modoVox: boolean,
  ano: number,
  seleccion: string[] = [],
): NonNullable<FillLayerSpecification["paint"]> {
  if (modoVox) return pinturaVoxFiltrada([], ano);

  const colorBase: ExpressionSpecification = [
    "match",
    ["get", `partido_ganador_${ano}`],
    partidos[0].id,
    partidos[0].color,
    ...partidos.slice(1).flatMap(({ id, color }) => [id, color]),
    "empat",
    "#606873",
    grisSinDato,
  ];

  return {
    "fill-color":
      seleccion.length === 0
        ? colorBase
        : [
            "case",
            ["in", ["get", `partido_ganador_${ano}`], ["literal", seleccion]],
            colorBase,
            grisSinDato,
          ],
  };
}

export function pinturaVoxFiltrada(
  tramosSeleccionados: number[],
  ano: number,
): NonNullable<FillLayerSpecification["paint"]> {
  const mostrarTotal = tramosSeleccionados.length === 0;

  const colorDelTramo = (desde: number, color: string) =>
    mostrarTotal || tramosSeleccionados.includes(desde) ? color : grisSinDato;

  const primerTramo = tramosVox[0];

  return {
    "fill-color": [
      "match",
      ["number", ["get", `votos_vox_${ano}`], -1],
      -1,
      grisSinDato,
      0,
      mostrarTotal ? grisCeroVox : grisSinDato,
      [
        "step",
        ["number", ["get", `por_vox_${ano}`], -1],
        grisSinDato,
        primerTramo.desde,
        colorDelTramo(primerTramo.desde, primerTramo.color),
        ...tramosVox
          .slice(1)
          .flatMap(({ desde, color }) => [desde, colorDelTramo(desde, color)]),
      ],
    ],
  };
}

export function nombrePartido(id: string, ano: number): string {
  if (id === "sumar_ecp") {
    return ano === 2026 ? "Front Ampli" : "Sumar";
  }

  return (
    partidos.find((partido) => partido.id === id)?.nombre ??
    id.replace(/_/g, " ").toUpperCase()
  );
}
