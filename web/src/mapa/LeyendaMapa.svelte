<script lang="ts">
  import { partidos, tramosVox, grisCeroVox, grisSinDato } from "./estilosMapa";

  let {
    modoVox,
    tramoVoxActivo,
    alAlternarTramo,
  }: {
    modoVox: boolean;
    tramoVoxActivo: number | null;
    alAlternarTramo: (desde: number) => void;
  } = $props();
</script>

<ul
  class="leyenda"
  aria-label={modoVox ? "Percentatge de vot a Vox" : "Llegenda de candidatures"}
>
  {#if modoVox}
    {#each tramosVox as tramo (tramo.desde)}
      <li>
        <button
          type="button"
          class="tramo-vox"
          aria-pressed={tramoVoxActivo === tramo.desde}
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

    {#if tramoVoxActivo === null}
      <li>
        <span
          class="muestra"
          style:background-color={grisCeroVox}
          aria-hidden="true"
        ></span>
        0 vots
      </li>
      <li>
        <span
          class="muestra"
          style:background-color={grisSinDato}
          aria-hidden="true"
        ></span>
        Sense dades
      </li>
    {/if}
  {:else}
    {#each partidos as partido (partido.id)}
      <li>
        <span
          class="muestra"
          style:background-color={partido.color}
          aria-hidden="true"
        ></span>
        {partido.nombre}
      </li>
    {/each}
  {/if}
</ul>

<style>
  .leyenda {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    padding: 0;
    list-style: none;
  }

  .leyenda li {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  .muestra {
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 2px;
  }

  .tramo-vox {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.25rem 0.45rem;
    border: 1px solid #d5dbe1;
    border-radius: 4px;
    background: #fff;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .tramo-vox[aria-pressed="true"] {
    border-color: #20242a;
    font-weight: 700;
  }
</style>
