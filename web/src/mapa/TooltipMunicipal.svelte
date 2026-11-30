<script lang="ts">
  import { nombrePartido } from "./estilosMapa";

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
    debajo = false,
    alCerrar,
  }: {
    tooltip: DatosTooltip;
    modoVox: boolean;
    debajo?: boolean;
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
            id === "sumar_ecp"
              ? "Front Ampli / Sumar"
              : nombrePartido(id, 2026),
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
          (b.votos2026 ?? 0) - (a.votos2026 ?? 0) ||
          (b.votos2023 ?? 0) - (a.votos2023 ?? 0) ||
          a.nombre.localeCompare(b.nombre, "ca"),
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
  class:debajo
  bind:offsetWidth={anchoTooltip}
  bind:offsetHeight={altoTooltip}
  style:left={debajo
    ? undefined
    : `${posicionTooltip(tooltip.x, anchoTooltip, tooltip.anchoMapa)}px`}
  style:top={debajo
    ? undefined
    : `${posicionTooltip(tooltip.y, altoTooltip, tooltip.altoMapa)}px`}
>
  <div class="cabecera-tooltip">
    <strong>{tooltip.municipio}</strong>
    <button type="button" class="cerrar" onclick={alCerrar}>Tanca</button>
  </div>

  <table>
    <thead>
      <tr>
        <th scope="col">Candidatura</th>
        <th scope="col">2026</th>
        <th scope="col">2023</th>
      </tr>
    </thead>

    <tbody>
      {#each filas as fila (fila.id)}
        <tr class:vox={fila.id === "vox"}>
          <th scope="row">{fila.nombre}</th>

          <td
            class:ganadora={!modoVox && fila.id === datos2026?.partido_ganador}
          >
            {mostrarVoto(fila.votos2026, fila.por2026)}
          </td>

          <td
            class:ganadora={!modoVox && fila.id === datos2023?.partido_ganador}
          >
            {mostrarVoto(fila.votos2023, fila.por2023)}
          </td>
        </tr>
      {/each}

      <tr class="abstencion">
        <th scope="row">Abstenció</th>

        <td>
          {mostrarAbstencion(
            numero(datos2026?.abstencion),
            numero(datos2026?.abstencion_por),
          )}
        </td>

        <td>
          {mostrarAbstencion(
            numero(datos2023?.abstencion),
            numero(datos2023?.abstencion_por),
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
    max-width: min(34rem, calc(100% - 1.5rem));
    padding: 0.85rem;
    border: 1px solid var(--color-borde);
    border-radius: 6px;
    background: #fff;
    color: var(--color-texto);
    text-align: left;
    font-size: 0.8rem;
    line-height: 1.45;
    pointer-events: none;
  }

  .cabecera-tooltip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.6rem;
  }

  .cabecera-tooltip strong {
    font-size: 1rem;
    line-height: 1.25;
  }

  .cerrar {
    display: none;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th,
  td {
    padding: 0.3rem 0.45rem;
    vertical-align: top;
  }

  th:first-child,
  td:first-child {
    padding-left: 0;
  }

  th:last-child,
  td:last-child {
    padding-right: 0;
  }

  thead th {
    padding-bottom: 0.45rem;
    border-bottom: 1px solid var(--color-borde);
    color: var(--color-secundario);
    font-size: 0.75rem;
    font-weight: 600;
  }

  th[scope="row"] {
    font-weight: 400;
  }

  td {
    font-variant-numeric: tabular-nums;
  }

  .ganadora {
    font-weight: 700;
  }

  .vox {
    font-style: italic;
  }

  .abstencion {
    border-top: 1px solid var(--color-borde);
  }

  .abstencion th,
  .abstencion td {
    padding-top: 0.6rem;
  }

  .tooltip.debajo {
    position: static;
    box-sizing: border-box;
    width: 100%;
    max-width: none;
    margin-top: 0.75rem;
    pointer-events: auto;
    overflow-x: auto;
  }

  .tooltip.debajo .cerrar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0.45rem 0.65rem;
    border: 1px solid var(--color-borde);
    border-radius: 4px;
    background: #fff;
    color: var(--color-texto);
    font: inherit;
    cursor: pointer;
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
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0.45rem 0.65rem;
      border: 1px solid var(--color-borde);
      border-radius: 4px;
      background: #fff;
      color: var(--color-texto);
      font: inherit;
      cursor: pointer;
    }
  }
</style>
