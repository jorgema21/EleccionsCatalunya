import type { GeoJSON } from "geojson";
import type { FillLayerSpecification, Map } from "maplibre-gl";

export function configurarCapas(
  mapa: Map,
  datosMapa: GeoJSON,
  pintura: NonNullable<FillLayerSpecification["paint"]>,
) {
  mapa.addSource("municipios", {
    type: "geojson",
    data: datosMapa,
    promoteId: "codigo_municipio",
    attribution: "Cartografia: ICGC",
  });

  mapa.addLayer({
    id: "fondo",
    type: "background",
    paint: {
      "background-color": "#ffffff",
      "background-opacity": 0,
    },
  });

  mapa.addLayer({
    id: "relleno-municipal",
    type: "fill",
    source: "municipios",
    paint: pintura,
  });

  mapa.addLayer({
    id: "limites-municipales",
    type: "line",
    source: "municipios",
    paint: {
      "line-color": "#8b959f",
      "line-opacity": 0.65,
      "line-width": [
        "interpolate",
        ["linear"],
        ["zoom"],
        5,
        0.35,
        8,
        0.7,
        11,
        1.2,
      ],
    },
  });

  mapa.addLayer({
    id: "municipio-seleccionado",
    type: "line",
    source: "municipios",
    paint: {
      "line-color": "#111111",
      "line-width": 2.5,
      "line-opacity": [
        "case",
        ["boolean", ["feature-state", "marcado"], false],
        1,
        0,
      ],
      "line-opacity-transition": { duration: 0, delay: 0 },
    },
  });

  mapa.addLayer({
    id: "municipio-buscado",
    type: "line",
    source: "municipios",
    filter: ["==", ["get", "codigo_municipio"], ""],
    paint: {
      "line-color": "#111111",
      "line-width": 2.5,
      "line-opacity": 1,
    },
  });
}
