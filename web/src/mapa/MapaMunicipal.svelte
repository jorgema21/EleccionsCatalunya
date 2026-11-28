<script lang="ts">
  import { onMount, untrack } from "svelte";
  import type { GeoJSON } from "geojson";
  import {
    Map,
    NavigationControl,
    setWorkerUrl,
    type CameraOptions,
    type LngLatBounds,
    type MapLayerMouseEvent,
  } from "maplibre-gl";
  import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
  import "maplibre-gl/dist/maplibre-gl.css";
  import { configurarCapas } from "./capasMapa";
  import type { ResultadosMunicipio } from "./datosElecciones";
  import {
    grisSinDato,
    partidos,
    pinturaMunicipal,
    pinturaVoxFiltrada,
  } from "./estilosMapa";
  import TooltipMunicipal from "./TooltipMunicipal.svelte";

  let {
    modoVox,
    municipioBuscado,
    tramoVoxActivo,
    datosMapa,
    ano,
    alMover,
    alResaltar,
    consultarResultados,
  }: {
    modoVox: boolean;
    municipioBuscado: { codigo: string; limites: LngLatBounds } | null;
    tramoVoxActivo: number | null;
    datosMapa: GeoJSON;
    ano: number;
    alMover?: (camara: CameraOptions) => void;
    alResaltar?: (partido: string | null) => void;
    consultarResultados: (codigo: string) => {
      datos2023?: ResultadosMunicipio;
      datos2026?: ResultadosMunicipio;
      sinRecuento2026: boolean;
    };
  } = $props();

  const campoGanador = $derived(`partido_ganador_${ano}`);
  const pinturaBase = $derived(
    modoVox
      ? pinturaVoxFiltrada(tramoVoxActivo, ano)
      : pinturaMunicipal(false, ano),
  );

  let contenedor: HTMLDivElement;
  let marco: HTMLDivElement;
  let mapaActual = $state.raw<Map>();
  let aplicandoCamara = false;
  let municipioMarcado = "";
  let candidaturaResaltada: string | null = null;
  let candidaturaPendiente: string | null = null;
  let temporizadorResaltado: ReturnType<typeof setTimeout> | undefined;

  let tooltip = $state<ReturnType<typeof leerResultados>>(null);
  let tooltipFijado = false;

  export function aplicarCamara(camara: CameraOptions) {
    if (!mapaActual) return;

    aplicandoCamara = true;
    try {
      mapaActual.jumpTo(camara);
    } finally {
      aplicandoCamara = false;
    }
  }

  export function resaltarDesdeBarras(partido: string | null) {
    if (!modoVox) pintarCandidatura(partido ?? candidaturaResaltada);
  }

  function pintarCandidatura(candidatura: string | null) {
    const mapa = mapaActual;
    if (!mapa) return;

    if (modoVox || candidatura === null || candidatura === "empat") {
      mapa.setPaintProperty(
        "relleno-municipal",
        "fill-color",
        pinturaBase["fill-color"],
      );
      return;
    }

    const color =
      partidos.find(({ id }) => id === candidatura)?.color ?? "#8492a0";

    mapa.setPaintProperty("relleno-municipal", "fill-color", [
      "case",
      ["==", ["get", campoGanador], candidatura],
      color,
      grisSinDato,
    ]);
  }

  function resaltarCandidatura(candidatura: string | null) {
    if (candidatura === candidaturaResaltada) return;

    candidaturaResaltada = candidatura;
    alResaltar?.(candidatura === "empat" ? null : candidatura);
    pintarCandidatura(candidatura);
  }

  function programarResaltado(candidatura: string | null) {
    if (candidatura === candidaturaPendiente) return;

    candidaturaPendiente = candidatura;
    clearTimeout(temporizadorResaltado);
    resaltarCandidatura(null);

    if (candidatura !== null) {
      temporizadorResaltado = setTimeout(
        () => resaltarCandidatura(candidatura),
        300,
      );
    }
  }

  function marcarMunicipio(codigo = "") {
    const mapa = mapaActual;
    if (!mapa || codigo === municipioMarcado) return;

    if (municipioMarcado) {
      mapa.removeFeatureState(
        { source: "municipios", id: municipioMarcado },
        "marcado",
      );
    }

    if (codigo) {
      mapa.setFeatureState(
        { source: "municipios", id: codigo },
        { marcado: true },
      );
    }

    municipioMarcado = codigo;
  }

  function limpiarSeleccion() {
    tooltipFijado = false;
    tooltip = null;
    marcarMunicipio();
    programarResaltado(null);
  }

  function leerResultados(evento: MapLayerMouseEvent) {
    const datos = evento.features?.[0]?.properties;
    if (!datos) return null;

    const ganador = datos[campoGanador];

    return {
      municipio: datos.NOMMUNI,
      codigo: datos.codigo_municipio,
      comparacion: consultarResultados(datos.codigo_municipio),
      ganador: typeof ganador === "string" ? ganador : null,
      x: evento.point.x,
      y: evento.point.y,
      anchoMapa: contenedor.clientWidth,
      altoMapa: contenedor.clientHeight,
    };
  }

  $effect(() => {
    const mapa = mapaActual;
    const relleno = pinturaBase["fill-color"];
    if (!mapa) return;

    untrack(() => {
      limpiarSeleccion();
      mapa.setPaintProperty("relleno-municipal", "fill-color", relleno);
    });
  });

  $effect(() => {
    const mapa = mapaActual;
    const municipio = municipioBuscado;
    if (!mapa || !municipio) return;

    untrack(() => {
      limpiarSeleccion();
      marcarMunicipio(municipio.codigo);

      const camara = mapa.cameraForBounds(municipio.limites, {
        padding: 40,
        maxZoom: 10,
      });

      if (camara) {
        mapa.easeTo({ ...camara, duration: 600 });
      }
    });
  });

  setWorkerUrl(workerUrl);

  onMount(() => {
    const limitesCatalunya: [[number, number], [number, number]] = [
      [0.15908, 40.52294],
      [3.33249, 42.86145],
    ];

    const vistaMovil = window.matchMedia("(max-width: 800px)");

    const mapa = new Map({
      container: contenedor,
      style: { version: 8, sources: {}, layers: [] },
      bounds: limitesCatalunya,
      fitBoundsOptions: { padding: 24 },
      maxZoom: 11,
      cooperativeGestures: true,
      locale: {
        "CooperativeGesturesHandler.MobileHelpText":
          "Utilitza dos dits per moure el mapa",
        "CooperativeGesturesHandler.WindowsHelpText":
          "Mantén premuda la tecla Ctrl per ampliar o reduir el mapa",
        "CooperativeGesturesHandler.MacHelpText":
          "Mantén premuda la tecla ⌘ per ampliar o reduir el mapa",
      },
    });

    let observadorTamano: ResizeObserver | undefined;
    let zoomMinimo = 0;
    let anchoAnterior = 0;
    let altoAnterior = 0;

    function ajustarDesplazamiento() {
      if (mapa.getZoom() <= zoomMinimo + 0.001) {
        mapa.dragPan.disable();
      } else {
        mapa.dragPan.enable();
      }
    }

    function ajustarEncuadre() {
      const ancho = contenedor.clientWidth;
      const alto = contenedor.clientHeight;

      if (!ancho || !alto) return;
      if (ancho === anchoAnterior && alto === altoAnterior) return;

      anchoAnterior = ancho;
      altoAnterior = alto;
      aplicandoCamara = true;

      try {
        mapa.setMaxBounds(null);
        mapa.setMinZoom(0);
        mapa.setPadding({
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
        });
        mapa.resize();

        const camara = mapa.cameraForBounds(limitesCatalunya, {
          padding: 24,
        });

        if (!camara) return;

        mapa.jumpTo(camara);
        zoomMinimo = mapa.getZoom();

        mapa.setMinZoom(zoomMinimo);
        mapa.setMaxBounds(mapa.getBounds());
        ajustarDesplazamiento();

        limpiarSeleccion();
      } finally {
        aplicandoCamara = false;
      }
    }

    mapa.addControl(new NavigationControl({ showCompass: false }), "top-left");

    mapa.on("load", () => {
      ajustarEncuadre();
      mapa.on("zoom", ajustarDesplazamiento);

      configurarCapas(mapa, datosMapa, pinturaBase);
      mapaActual = mapa;

      observadorTamano = new ResizeObserver(ajustarEncuadre);
      observadorTamano.observe(contenedor);

      mapa.on("move", () => {
        if (aplicandoCamara) return;

        alMover?.({
          center: mapa.getCenter(),
          zoom: mapa.getZoom(),
          bearing: mapa.getBearing(),
          pitch: mapa.getPitch(),
        });
      });

      mapa.on("mousemove", "relleno-municipal", (evento) => {
        if (tooltipFijado || vistaMovil.matches) return;

        tooltip = leerResultados(evento);
        marcarMunicipio(tooltip?.codigo ?? "");

        if (!modoVox) programarResaltado(tooltip?.ganador ?? null);
      });

      mapa.on("click", "relleno-municipal", (evento) => {
        const resultados = leerResultados(evento);
        if (!resultados) return;

        tooltip = resultados;
        tooltipFijado = true;
        marcarMunicipio(resultados.codigo);

        if (!modoVox) {
          clearTimeout(temporizadorResaltado);
          candidaturaPendiente = resultados.ganador;
          resaltarCandidatura(candidaturaPendiente);
        }
      });

      mapa.on("mouseleave", "relleno-municipal", () => {
        if (!tooltipFijado) limpiarSeleccion();
      });

      mapa.on("click", (evento) => {
        const municipios = mapa.queryRenderedFeatures(evento.point, {
          layers: ["relleno-municipal"],
        });

        if (municipios.length === 0) limpiarSeleccion();
      });
    });

    function cerrarTooltipFuera(evento: MouseEvent) {
      if (evento.target instanceof Node && !marco.contains(evento.target)) {
        limpiarSeleccion();
      }
    }

    document.addEventListener("click", cerrarTooltipFuera);

    return () => {
      observadorTamano?.disconnect();
      clearTimeout(temporizadorResaltado);
      alResaltar?.(null);
      document.removeEventListener("click", cerrarTooltipFuera);
      mapaActual = undefined;
      mapa.remove();
    };
  });
</script>

<div class="marco-mapa" bind:this={marco}>
  <div
    class="mapa"
    bind:this={contenedor}
    role="region"
    aria-label="Mapa municipal de Catalunya"
  ></div>

  {#if tooltip}
    <TooltipMunicipal {tooltip} {modoVox} alCerrar={limpiarSeleccion} />
  {/if}
</div>

<style>
  .marco-mapa {
    position: relative;
  }

  .mapa {
    width: 100%;
    height: 65vh;
  }

  .mapa :global(.maplibregl-cooperative-gesture-screen) {
    background: rgb(255 255 255 / 55%);
    font-family: inherit;
  }

  .mapa :global(.maplibregl-mobile-message),
  .mapa :global(.maplibregl-desktop-message) {
    max-width: min(18rem, 80%);
    padding: 0.8rem 1rem;
    border-radius: 10px;
    background: #233746;
    color: #fff;
    font-size: 0.9rem;
    line-height: 1.4;
    text-align: center;
    box-shadow: 0 4px 16px rgb(0 0 0 / 15%);
  }
</style>
