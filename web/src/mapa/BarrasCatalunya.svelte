<script lang="ts">
  import { partidos } from "./estilosMapa";

  type TotalPartido = { partido: string; votos: number };

  let {
    totales2023,
    totales2026,
    partidoResaltado,
    alResaltar,
  }: {
    totales2023: TotalPartido[];
    totales2026: TotalPartido[] | null;
    partidoResaltado: string | null;
    alResaltar: (partido: string | null) => void;
  } = $props();

  const formatoVotos = new Intl.NumberFormat("ca-ES");
  const formatoCuota = new Intl.NumberFormat("ca-ES", {
    style: "percent",
    maximumFractionDigits: 1,
  });

  let detalle = $state<string | null>(null);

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
    const cuota = total.votos / sumar(totales);
    const distincion =
      cuota > 0.5
        ? " · Majoria de vots"
        : total.votos === totales[0]?.votos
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
              class:atenuado={partidoResaltado !== null &&
                total.partido !== partidoResaltado}
              aria-label={`${ano} · ${nombre} · ${formatoVotos.format(total.votos)} vots`}
              style:width={`${proporcion * 100}%`}
              style:background-color={total.partido === "blancos"
                ? "#d5dbe1"
                : (candidatura?.color ?? "#8492a0")}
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

        <span class="total"
          >{formatoVotos.format(sumar(totales))} vots vàlids</span
        >
      {/if}
    </div>
  {/each}

  <p class="detalle">{detalle ?? ""}</p>
</section>

<style>
  .barras {
    padding: 0.55rem 0.7rem;
    border: 1px solid #d5dbe1;
    border-radius: 6px;
    background: #fff;
    font-size: 0.8rem;
  }

  h2 {
    margin: 0 0 0.45rem;
    font-size: 0.9rem;
  }

  .fila {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 0.15rem 0.5rem;
    margin-top: 0.35rem;
  }

  .barra {
    display: flex;
    height: 1.25rem;
  }

  .segmento {
    flex: none;
    min-width: 0;
    overflow: hidden;
    padding: 0;
    border: 0;
    border-radius: 0;
    color: #fff;
    font: inherit;
    font-size: 0.65rem;
    font-weight: 700;
    text-shadow: 0 1px 2px #000;
    cursor: pointer;
  }

  .segmento.atenuado {
    opacity: 0.12;
  }

  .total {
    grid-column: 2;
  }

  .detalle {
    min-height: 2.4em;
    margin: 0.4rem 0 0;
  }
</style>
