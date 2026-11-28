<script lang="ts">
  import { partidos } from "./estilosMapa";

  type TotalPartido = { partido: string; votos: number };

  let {
    totales2023,
    totales2026,
    partidosSeleccionados = [],
    partidoResaltado,
    alResaltar,
  }: {
    totales2023: TotalPartido[];
    totales2026: TotalPartido[] | null;
    partidosSeleccionados?: string[];
    partidoResaltado: string | null;
    alResaltar: (partido: string | null) => void;
  } = $props();

  const formatoVotos = new Intl.NumberFormat("ca-ES");
  const formatoCuota = new Intl.NumberFormat("ca-ES", {
    style: "percent",
    maximumFractionDigits: 1,
  });

  let detalle = $state<string | null>(null);

  const partidosActivos = $derived(
    partidosSeleccionados.length > 0
      ? partidosSeleccionados
      : partidoResaltado !== null
        ? [partidoResaltado]
        : [],
  );

  const filas = $derived([
    { ano: 2023, totales: totales2023 },
    { ano: 2026, totales: totales2026 },
  ]);

  function sumar(totales: TotalPartido[]) {
    return totales.reduce((suma, { votos }) => suma + votos, 0);
  }

  const maximo = $derived(
    Math.max(1, sumar(totales2023), sumar(totales2026 ?? [])),
  );

  function mostrarSegmento(
    ano: number,
    nombre: string,
    total: TotalPartido,
    totales: TotalPartido[],
  ) {
    const suma = sumar(totales);
    const cuota = suma > 0 ? total.votos / suma : 0;
    const mayorNumeroVotos = Math.max(
      0,
      ...totales
        .filter(({ partido }) => partido !== "blancos")
        .map(({ votos }) => votos),
    );

    const distincion =
      total.partido === "blancos"
        ? ""
        : cuota > 0.5
          ? " · Majoria de vots"
          : total.votos === mayorNumeroVotos
            ? " · Més votada"
            : "";

    detalle = `${ano} · ${nombre} · ${formatoVotos.format(total.votos)} vots · ${formatoCuota.format(cuota)}${distincion}`;

    alResaltar(total.partido === "blancos" ? null : total.partido);
  }

  function ocultarSegmento() {
    detalle = null;
    alResaltar(null);
  }
</script>

<section class="barras" aria-label="Vots a Catalunya">
  <h2>Vots a Catalunya</h2>

  {#each filas as { ano, totales } (ano)}
    <div class="fila">
      <strong>{ano}</strong>

      {#if totales === null}
        <span>Sense recompte</span>
      {:else}
        <div
          class="barra"
          role="group"
          aria-label={`Vots per candidatura, ${ano}`}
        >
          {#each totales.filter(({ votos }) => votos > 0) as total (total.partido)}
            {@const candidatura = partidos.find(
              ({ id }) => id === total.partido,
            )}
            {@const nombre =
              total.partido === "blancos"
                ? "En blanc"
                : (candidatura?.nombre ??
                  total.partido.replace(/_/g, " ").toUpperCase())}
            {@const proporcion = total.votos / maximo}

            <button
              type="button"
              class="segmento"
              class:atenuado={partidosActivos.length > 0 &&
                !partidosActivos.includes(total.partido)}
              aria-label={`${ano} · ${nombre} · ${formatoVotos.format(total.votos)} vots`}
              style:width={`${proporcion * 100}%`}
              style:background-color={total.partido === "blancos"
                ? "#d5dbe1"
                : (candidatura?.color ?? "#8492a0")}
              style:color={["psc", "sumar_ecp", "pp"].includes(total.partido)
                ? "#fff"
                : "#20242a"}
              onmouseenter={() => mostrarSegmento(ano, nombre, total, totales)}
              onmouseleave={ocultarSegmento}
              onfocus={() => mostrarSegmento(ano, nombre, total, totales)}
              onblur={ocultarSegmento}
              onclick={() => mostrarSegmento(ano, nombre, total, totales)}
            >
              {#if proporcion >= 0.18}
                {formatoVotos.format(total.votos)}
              {/if}
            </button>
          {/each}
        </div>

        <span class="total">
          {formatoVotos.format(sumar(totales))} vots vàlids
        </span>
      {/if}
    </div>
  {/each}

  <p class="detalle">{detalle ?? ""}</p>
</section>

<style>
  .barras {
    padding: 0.85rem;
    border: 1px solid var(--color-borde);
    border-radius: 6px;
    background: #fff;
    color: var(--color-texto);
    font-size: 0.8rem;
    line-height: 1.4;
  }

  h2 {
    margin: 0 0 0.75rem;
    font-size: 0.9rem;
    font-weight: 600;
  }

  .fila {
    display: grid;
    grid-template-columns: 2.5rem minmax(0, 1fr);
    align-items: center;
    gap: 0.25rem 0.5rem;
  }

  .fila + .fila {
    margin-top: 0.85rem;
  }

  .fila > strong {
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }

  .barra {
    display: flex;
    height: 1.75rem;
  }

  .segmento {
    flex: none;
    min-width: 0;
    overflow: hidden;
    padding: 0;
    border: 0;
    border-radius: 0;
    font: inherit;
    font-size: 0.65rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }

  .segmento:focus-visible {
    position: relative;
    z-index: 1;
    outline: 2px solid var(--color-texto, #20242a);
    outline-offset: 2px;
  }

  .segmento.atenuado {
    opacity: 0.12;
  }

  .total {
    grid-column: 2;
    color: var(--color-secundario);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
  }

  .detalle {
    min-height: 2.8em;
    margin: 0.75rem 0 0;
    padding-top: 0.6rem;
    border-top: 1px solid var(--color-borde);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
  }
</style>
