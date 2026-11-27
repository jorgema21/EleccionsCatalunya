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
    paint: { "background-color": "#ffffff" },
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
      "line-color": "#8492a0",
      "line-width": 0.6,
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
}
