<script lang="ts">
  import { onMount } from "svelte";
  import BuscadorMunicipios from "./mapa/BuscadorMunicipios.svelte";
  import PanelMapas from "./mapa/PanelMapas.svelte";
  import LeyendaMapa from "./mapa/LeyendaMapa.svelte";
  import ControlesMapa from "./mapa/ControlesMapa.svelte";
  import {
    cargarDatosElecciones,
    encuadrarMunicipio,
    resultados2026PrevioUrl,
    resultados2026Url,
    sinRecuento2026,
    type Ano,
  } from "./mapa/datosElecciones";

  type DatosElecciones = Awaited<ReturnType<typeof cargarDatosElecciones>>;

  let datos = $state.raw<DatosElecciones | null>(null);
  let errorCarga = $state(false);

  const geojsonMunicipal = $derived(datos?.limites ?? null);
  const municipios = $derived(datos?.municipios ?? []);
  const totales2023 = $derived(datos?.totales2023 ?? []);
  const totales2026 = $derived(datos?.totales2026 ?? null);

  let seleccionAno = $state<Ano | "comparar">(2026);
  let modoVox = $state(true);
  let tramosVoxSeleccionados = $state<number[]>([]);
  let partidosSeleccionados = $state<string[]>([]);

  let municipioBuscado = $state.raw<ReturnType<
    typeof encuadrarMunicipio
  > | null>(null);

  function alternarPartido(id: string) {
    partidosSeleccionados = partidosSeleccionados.includes(id)
      ? partidosSeleccionados.filter((partido) => partido !== id)
      : [...partidosSeleccionados, id];
  }

  function alternarTramoVox(desde: number) {
    tramosVoxSeleccionados = tramosVoxSeleccionados.includes(desde)
      ? tramosVoxSeleccionados.filter((tramo) => tramo !== desde)
      : [...tramosVoxSeleccionados, desde];
  }

  function mostrarTotalVox() {
    tramosVoxSeleccionados = [];
  }

  function cambiarVista(mostrarVox: boolean) {
    modoVox = mostrarVox;
  }

  onMount(async () => {
    try {
      const datosCargados = await cargarDatosElecciones();
      datos = datosCargados;
    } catch (error) {
      console.error("Error al cargar los datos del mapa:", error);
      errorCarga = true;
    }
  });

  function consultarResultados(codigo: string) {
    return {
      datos2023: datos?.resultados2023[codigo],
      datos2026: datos?.resultados2026[codigo],
      sinRecuento2026,
    };
  }

  function buscarMunicipio(codigo: string) {
    const municipio = municipios.find((entrada) => entrada.codigo === codigo);
    if (municipio) municipioBuscado = encuadrarMunicipio(municipio);
  }
</script>

<ControlesMapa
  {modoVox}
  {seleccionAno}
  disponible2026={resultados2026Url !== null}
  esPrevio2026={resultados2026Url === resultados2026PrevioUrl}
  alCambiarVista={cambiarVista}
  alCambiarAno={(seleccion) => (seleccionAno = seleccion)}
/>

<BuscadorMunicipios {municipios} alSeleccionar={buscarMunicipio} />

{#if geojsonMunicipal}
  <PanelMapas
    datosMapa={geojsonMunicipal}
    {seleccionAno}
    {modoVox}
    {municipioBuscado}
    {tramosVoxSeleccionados}
    {partidosSeleccionados}
    {consultarResultados}
    {totales2023}
    {totales2026}
  />
{:else if errorCarga}
  <p role="alert">No s'han pogut carregar les dades del mapa.</p>
{:else}
  <p role="status">Carregant el mapa…</p>
{/if}

<LeyendaMapa
  {modoVox}
  {seleccionAno}
  {tramosVoxSeleccionados}
  {partidosSeleccionados}
  alAlternarTramo={alternarTramoVox}
  alMostrarTotal={mostrarTotalVox}
  alAlternarPartido={alternarPartido}
/>

<p class="firma">Jorge Marzo / Storydata</p>

<style>
  .firma {
    margin: 1rem 0 0;
    color: var(--color-secundario);
    font-size: 0.75rem;
    text-align: right;
  }
</style>
