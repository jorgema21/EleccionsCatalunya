<script lang="ts">
  import { partidos } from "./estilosMapa";

  type ResultadosMunicipio = Record<string, string | number | null | undefined>;

  type DatosTooltip = {
    municipio: string;
    comparacion: {
      datos2023?: ResultadosMunicipio;
      datos2026?: ResultadosMunicipio;
      sinRecuento2026: boolean;
    };
    x: number;
    y: number;
    anchoMapa: number;
    altoMapa: number;
  };

  let {
    tooltip,
    modoVox,
    alCerrar,
  }: {
    tooltip: DatosTooltip;
    modoVox: boolean;
    alCerrar: () => void;
  } = $props();

  let anchoTooltip = $state(0);
  let altoTooltip = $state(0);

  const formatoVotos = new Intl.NumberFormat("ca-ES");
  const formatoPorcentaje = new Intl.NumberFormat("ca-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formatoDiferencia = new Intl.NumberFormat("ca-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  });

  const datos2023 = $derived(tooltip.comparacion.datos2023);
  const datos2026 = $derived(
    tooltip.comparacion.sinRecuento2026
      ? undefined
      : tooltip.comparacion.datos2026,
  );

  function numero(valor: unknown): number | null {
    return typeof valor === "number" ? valor : null;
  }

  const filas = $derived.by(() => {
    const campos = new Set([
      ...Object.keys(datos2023 ?? {}),
      ...Object.keys(datos2026 ?? {}),
      "votos_vox",
    ]);

    return [...campos]
      .filter((campo) => campo.startsWith("votos_"))
      .map((campo) => {
        const id = campo.slice("votos_".length);

        return {
          id,
          nombre:
            partidos.find((partido) => partido.id === id)?.nombre ??
            id.replace(/_/g, " ").toUpperCase(),
          votos2023: numero(datos2023?.[campo]),
          votos2026: numero(datos2026?.[campo]),
          por2023: numero(datos2023?.[`por_${id}`]),
          por2026: numero(datos2026?.[`por_${id}`]),
        };
      })
      .filter((fila) =>
        modoVox
          ? fila.id === "vox"
          : fila.id === "vox" ||
            (fila.votos2023 ?? 0) > 0 ||
            (fila.votos2026 ?? 0) > 0,
      )
      .sort(
        (a, b) =>
          (b.votos2023 ?? 0) - (a.votos2023 ?? 0) ||
          (b.votos2026 ?? 0) - (a.votos2026 ?? 0),
      );
  });

  const diferenciaVox = $derived.by(() => {
    const antes = numero(datos2023?.por_vox);
    const despues = numero(datos2026?.por_vox);

    return antes === null || despues === null ? null : despues - antes;
  });

  function mostrarVoto(votos: number | null, porcentaje: number | null) {
    if (votos === null) return "—";

    return porcentaje === null
      ? `${formatoVotos.format(votos)} vots`
      : `${formatoVotos.format(votos)} vots · ${formatoPorcentaje.format(porcentaje)} %`;
  }

  function mostrarAbstencion(
    personas: number | null,
    porcentaje: number | null,
  ) {
    if (personas === null) return "—";

    const cifra = `${formatoVotos.format(personas)} persones`;

    return porcentaje === null
      ? cifra
      : `${cifra} · ${formatoPorcentaje.format(porcentaje)} %`;
  }

  function posicionTooltip(coordenada: number, tamano: number, limite: number) {
    const margen = 12;
    const espacioDespues = limite - coordenada;

    const posicion =
      espacioDespues >= coordenada
        ? coordenada + margen
        : coordenada - tamano - margen;

    return Math.max(0, Math.min(posicion, limite - tamano));
  }
</script>

<aside
  class="tooltip"
  bind:offsetWidth={anchoTooltip}
  bind:offsetHeight={altoTooltip}
  style:left={`${posicionTooltip(tooltip.x, anchoTooltip, tooltip.anchoMapa)}px`}
  style:top={`${posicionTooltip(tooltip.y, altoTooltip, tooltip.altoMapa)}px`}
>
  <div class="cabecera-tooltip">
    <strong>{tooltip.municipio}</strong>
    <button type="button" class="cerrar" onclick={alCerrar}> Tanca </button>
  </div>

  <table>
    <thead>
      <tr>
        <th scope="col">Candidatura</th>
        <th scope="col">2023</th>
        <th scope="col">2026</th>
      </tr>
    </thead>
    <tbody>
      {#each filas as fila (fila.id)}
        <tr class:vox={fila.id === "vox"}>
          <th scope="row">{fila.nombre}</th>
          <td
            class:ganadora={!modoVox && fila.id === datos2023?.partido_ganador}
          >
            {mostrarVoto(fila.votos2023, fila.por2023)}
          </td>
          <td
            class:ganadora={!modoVox && fila.id === datos2026?.partido_ganador}
          >
            {mostrarVoto(fila.votos2026, fila.por2026)}
          </td>
        </tr>
      {/each}
      <tr class="abstencion">
        <th scope="row">Abstenció</th>
        <td>
          {mostrarAbstencion(
            numero(datos2023?.abstencion),
            numero(datos2023?.abstencion_por),
          )}
        </td>
        <td>
          {mostrarAbstencion(
            numero(datos2026?.abstencion),
            numero(datos2026?.abstencion_por),
          )}
        </td>
      </tr>
    </tbody>
  </table>

  {#if tooltip.comparacion.sinRecuento2026}
    <div>2026 · Sense recompte</div>
  {:else if modoVox && diferenciaVox !== null}
    <div>
      Canvi: {formatoDiferencia.format(diferenciaVox)} punts percentuals
    </div>
  {/if}
</aside>

<style>
  .tooltip {
    position: absolute;
    z-index: 3;
    width: max-content;
    box-sizing: border-box;
    max-width: calc(100% - 1.5rem);
    padding: 0.65rem 0.85rem;
    border: 1px solid #d5dbe1;
    border-radius: 6px;
    background: #fff;
    color: #20242a;
    text-align: left;
    font-size: 0.85rem;
    pointer-events: none;
  }

  .tooltip table {
    margin-top: 0.35rem;
    border-collapse: collapse;
  }

  .tooltip th,
  .tooltip td {
    padding: 0.1rem 0.45rem;
    vertical-align: top;
  }

  .tooltip th[scope="row"] {
    font-weight: 400;
  }

  .tooltip .abstencion {
    border-top: 1px solid #d5dbe1;
  }

  .tooltip .abstencion th,
  .tooltip .abstencion td {
    padding-top: 0.45rem;
  }

  .cabecera-tooltip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .cerrar {
    display: none;
  }

  @media (max-width: 800px) {
    .tooltip {
      position: static;
      width: 100%;
      max-width: none;
      margin-top: 0.75rem;
      pointer-events: auto;
    }

    .cerrar {
      display: inline-block;
      padding: 0.35rem 0.6rem;
      border: 1px solid #d5dbe1;
      border-radius: 4px;
      background: #fff;
      color: #20242a;
      font: inherit;
      cursor: pointer;
    }
  }
  .ganadora {
    font-weight: 700;
  }

  .vox {
    font-style: italic;
  }
</style>
