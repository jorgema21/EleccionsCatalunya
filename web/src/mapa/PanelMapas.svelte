<script lang="ts">
  import type { GeoJSON } from "geojson";
  import type { LngLatBounds } from "maplibre-gl";
  import type { Ano, ResultadosMunicipio } from "./datosElecciones";
  import type { sumarVotosPorPartido } from "./totalesCatalunya";
  import MapaMunicipal from "./MapaMunicipal.svelte";
  import BarrasCatalunya from "./BarrasCatalunya.svelte";

  type LadoMapa = "izquierdo" | "derecho";
  type Totales = ReturnType<typeof sumarVotosPorPartido>;

  let {
    datosMapa,
    seleccionAno,
    modoVox,
    municipioBuscado,
    tramosVoxSeleccionados = [],
    partidosSeleccionados = [],
    consultarResultados,
    totales2023,
    totales2026,
  }: {
    datosMapa: GeoJSON;
    seleccionAno: Ano | "comparar";
    modoVox: boolean;
    municipioBuscado: { codigo: string; limites: LngLatBounds } | null;
    tramosVoxSeleccionados?: number[];
    partidosSeleccionados?: string[];
    consultarResultados: (codigo: string) => {
      datos2023?: ResultadosMunicipio;
      datos2026?: ResultadosMunicipio;
      sinRecuento2026: boolean;
    };
    totales2023: Totales;
    totales2026: Totales | null;
  } = $props();

  const enComparacion = $derived(seleccionAno === "comparar");
  const anoMapaPrincipal = $derived(seleccionAno === 2023 ? 2023 : 2026);

  let mapaIzquierdo = $state<ReturnType<typeof MapaMunicipal>>();
  let mapaDerecho = $state<ReturnType<typeof MapaMunicipal>>();
  let resaltado = $state<{ lado: LadoMapa; partido: string } | null>(null);
  let partidoEnBarras = $state<string | null>(null);

  function actualizarResaltado(lado: LadoMapa, partido: string | null) {
    if (partido !== null) {
      resaltado = { lado, partido };
    } else if (resaltado?.lado === lado) {
      resaltado = null;
    }
  }

  function resaltarDesdeBarras(partido: string | null) {
    partidoEnBarras = partido;
  }
</script>

<div class="mapas" class:comparacion={enComparacion}>
  <section>
    {#if enComparacion}
      <h2>2026</h2>
    {/if}

    {#key enComparacion}
      <MapaMunicipal
        tooltipDebajo={enComparacion}
        {modoVox}
        {municipioBuscado}
        {tramosVoxSeleccionados}
        partidosSeleccionados={seleccionAno === 2026
          ? partidosSeleccionados.filter((id) => id !== "cup_pr")
          : partidosSeleccionados}
        partidoDesdeBarras={partidoEnBarras}
        {datosMapa}
        ano={anoMapaPrincipal}
        {consultarResultados}
        bind:this={mapaIzquierdo}
        alMover={(camara) => mapaDerecho?.aplicarCamara(camara)}
        alResaltar={(partido) => actualizarResaltado("izquierdo", partido)}
      />
    {/key}
  </section>

  {#if enComparacion}
    <section>
      <h2>2023</h2>
      <MapaMunicipal
        tooltipDebajo={enComparacion}
        {modoVox}
        {municipioBuscado}
        {tramosVoxSeleccionados}
        partidosSeleccionados={seleccionAno === 2026
          ? partidosSeleccionados.filter((id) => id !== "cup_pr")
          : partidosSeleccionados}
        partidoDesdeBarras={partidoEnBarras}
        {datosMapa}
        ano={2023}
        {consultarResultados}
        bind:this={mapaDerecho}
        alMover={(camara) => mapaIzquierdo?.aplicarCamara(camara)}
        alResaltar={(partido) => actualizarResaltado("derecho", partido)}
      />
    </section>
  {/if}

  <div class="barras-mapa">
    <BarrasCatalunya
      {totales2023}
      {totales2026}
      partidosSeleccionados={modoVox
        ? []
        : seleccionAno === 2026
          ? partidosSeleccionados.filter((id) => id !== "cup_pr")
          : partidosSeleccionados}
      partidoResaltado={modoVox
        ? null
        : (partidoEnBarras ?? resaltado?.partido ?? null)}
      alResaltar={resaltarDesdeBarras}
    />
  </div>
</div>

<style>
  .mapas {
    position: relative;
    margin-top: 0.25rem;
  }

  .mapas > section {
    min-width: 0;
  }

  .mapas.comparacion {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .mapas h2 {
    margin: 0 0 0.5rem;
    color: var(--color-secundario);
    font-size: 0.85rem;
    font-weight: 600;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }

  .barras-mapa {
    position: absolute;
    z-index: 1;
    right: 0.75rem;
    bottom: 2rem;
    width: min(22rem, calc(100% - 1.5rem));
  }

  .mapas.comparacion .barras-mapa {
    position: static;
    grid-column: 1 / -1;
    width: 100%;
  }

  .mapas.comparacion :global(.tooltip) {
    position: static;
    inset: auto;
    box-sizing: border-box;
    width: 100%;
    max-width: none;
    margin-top: 0.75rem;
    pointer-events: auto;
    overflow-x: auto;
  }

  .mapas.comparacion :global(.tooltip .cerrar) {
    display: inline-flex;
    cursor: pointer;
  }

  @media (max-width: 800px) {
    .mapas.comparacion {
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }

    .barras-mapa {
      position: static;
      grid-column: 1 / -1;
      width: 100%;
      margin-top: 0.75rem;
    }
  }
</style>
