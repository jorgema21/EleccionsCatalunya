<script lang="ts">
  import { partidos, tramosVox, grisCeroVox } from "./estilosMapa";

  let {
    modoVox,
    tramosVoxSeleccionados,
    partidosSeleccionados,
    alAlternarTramo,
    alMostrarTotal,
    alAlternarPartido,
  }: {
    modoVox: boolean;
    tramosVoxSeleccionados: number[];
    partidosSeleccionados: string[];
    alAlternarTramo: (desde: number) => void;
    alMostrarTotal: () => void;
    alAlternarPartido: (id: string) => void;
  } = $props();
</script>

<ul
  class="leyenda"
  aria-label={modoVox ? "Percentatge de vot a Vox" : "Llegenda de candidatures"}
>
  {#if modoVox}
    <li>
      <button
        type="button"
        class="tramo-vox"
        aria-pressed={tramosVoxSeleccionados.length === 0}
        onclick={alMostrarTotal}
      >
        Total
      </button>
    </li>

    {#each tramosVox as tramo (tramo.desde)}
      <li>
        <button
          type="button"
          class="tramo-vox"
          aria-pressed={tramosVoxSeleccionados.includes(tramo.desde)}
          onclick={() => alAlternarTramo(tramo.desde)}
        >
          <span
            class="muestra"
            style:background-color={tramo.color}
            aria-hidden="true"
          ></span>
          {tramo.nombre}
        </button>
      </li>
    {/each}

    {#if tramosVoxSeleccionados.length === 0}
      <li>
        <span
          class="muestra"
          style:background-color={grisCeroVox}
          aria-hidden="true"
        ></span>
        0 vots
      </li>
    {/if}
  {:else}
    {#each partidos as partido (partido.id)}
      <li>
        <button
          type="button"
          class="partido"
          aria-pressed={partidosSeleccionados.includes(partido.id)}
          onclick={() => alAlternarPartido(partido.id)}
        >
          <span
            class="muestra"
            style:background-color={partido.color}
            aria-hidden="true"
          ></span>
          {partido.nombre}
        </button>
      </li>
    {/each}

    <li>
      <span
        class="muestra"
        style:background-color={"#606873"}
        aria-hidden="true"
      ></span>
      Empat
    </li>
  {/if}
</ul>

<style>
  .leyenda {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 0.8rem;
    margin: 1rem 0 0;
    padding: 0;
    color: var(--color-texto);
    font-size: 0.8rem;
    line-height: 1.35;
    list-style: none;
  }

  .leyenda li {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 24px;
  }

  .muestra {
    flex: none;
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 2px;
  }

  .tramo-vox,
  .partido {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 44px;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--color-borde);
    border-radius: 4px;
    background: #fff;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .tramo-vox[aria-pressed="true"],
  .partido[aria-pressed="true"] {
    border-color: var(--color-texto);
    background: var(--color-fondo-suave);
    font-weight: 700;
  }

  @media (hover: hover) {
    .tramo-vox:hover {
      border-color: var(--color-secundario);
      background: var(--color-fondo-suave);
    }
  }
</style>
