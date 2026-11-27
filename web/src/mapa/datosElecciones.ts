import { LngLatBounds } from "maplibre-gl";
import { sumarVotosPorPartido } from "./totalesCatalunya";
import limitesUrl from "../../../data/clean/limites_municipales.geojson?url";
import resultados2023Url from "../../../data/clean/2023/resultados_2023.json?url";
import resultados2026PrevioUrl from "../../../data/clean/2026/resultados_2026_previo.json?url";

export { resultados2026PrevioUrl };

export const anos = [2023, 2026] as const;
export type Ano = (typeof anos)[number];

export const resultados2026Url = import.meta.env.DEV
  ? resultados2026PrevioUrl
  : null;

export const sinRecuento2026 =
  resultados2026Url === null || resultados2026Url === resultados2026PrevioUrl;

type Punto = [number, number];

type GeometriaMunicipal =
  | { type: "Polygon"; coordinates: Punto[][] }
  | { type: "MultiPolygon"; coordinates: Punto[][][] };

export type ResultadosMunicipio = Record<string, string | number | null | undefined>;
type ResultadosPorMunicipio = Record<string, ResultadosMunicipio>;

type GeoJsonMunicipal = {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    properties: ResultadosMunicipio & {
      codigo_municipio: string;
      NOMMUNI: string;
    };
    geometry: GeometriaMunicipal;
  }[];
};

type MunicipioEnLista = {
  codigo: string;
  nombre: string;
  geometry: GeometriaMunicipal;
};

async function cargarJson<T>(url: string): Promise<T> {
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(`HTTP ${respuesta.status}: ${url}`);
  }

  return respuesta.json();
}

export async function cargarDatosElecciones() {
  const [limites, resultados2023, resultados2026] = await Promise.all([
    cargarJson<GeoJsonMunicipal>(limitesUrl),
    cargarJson<ResultadosPorMunicipio>(resultados2023Url),
    resultados2026Url
      ? cargarJson<ResultadosPorMunicipio>(resultados2026Url)
      : Promise.resolve<ResultadosPorMunicipio>({}),
  ]);

  const resultadosPorAno = { 2023: resultados2023, 2026: resultados2026 };

  const municipios = limites.features.map(({ properties, geometry }) => {
    const codigo = properties.codigo_municipio;

    for (const ano of anos) {
      const resultados = resultadosPorAno[ano][codigo];
      properties[`partido_ganador_${ano}`] =
        resultados?.partido_ganador ?? null;
      properties[`votos_vox_${ano}`] = resultados?.votos_vox ?? null;
      properties[`por_vox_${ano}`] = resultados?.por_vox ?? null;
    }

    return { codigo, nombre: properties.NOMMUNI, geometry };
  });

  municipios.sort((a, b) => a.nombre.localeCompare(b.nombre, "ca"));

  return {
    limites,
    municipios,
    resultados2023,
    resultados2026,
    totales2023: sumarVotosPorPartido(resultados2023),
    totales2026: sinRecuento2026 ? null : sumarVotosPorPartido(resultados2026),
  };
}

export function encuadrarMunicipio({
  codigo,
  nombre,
  geometry,
}: MunicipioEnLista) {
  const puntos =
    geometry.type === "Polygon"
      ? geometry.coordinates.flat()
      : geometry.coordinates.flat(2);

  const limites = new LngLatBounds();

  for (const punto of puntos) {
    limites.extend(punto);
  }

  return { codigo, nombre, limites };
}
