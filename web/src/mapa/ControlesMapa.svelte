<script lang="ts">
  import { anos, type Ano } from "./datosElecciones";

  let {
    modoVox,
    seleccionAno,
    disponible2026,
    esPrevio2026,
    alCambiarVista,
    alCambiarAno,
  }: {
    modoVox: boolean;
    seleccionAno: Ano | "comparar";
    disponible2026: boolean;
    esPrevio2026: boolean;
    alCambiarVista: (mostrarVox: boolean) => void;
    alCambiarAno: (seleccion: Ano | "comparar") => void;
  } = $props();
</script>

<h1>
  {modoVox ? "Percentatge de vot a Vox per municipi" : "Eleccions a Catalunya"}
</h1>

<div class="pestanas" role="group" aria-label="Vista del mapa">
  <button
    type="button"
    aria-pressed={!modoVox}
    onclick={() => alCambiarVista(false)}
  >
    Mapa municipal
  </button>
  <button
    type="button"
    aria-pressed={modoVox}
    onclick={() => alCambiarVista(true)}
  >
    Vot a Vox
  </button>
</div>

<div class="pestanas" role="group" aria-label="Any de les eleccions">
  {#each anos as ano (ano)}
    <button
      type="button"
      aria-pressed={seleccionAno === ano}
      disabled={ano === 2026 && !disponible2026}
      onclick={() => alCambiarAno(ano)}
    >
      {ano}
    </button>
  {/each}

  <button
    type="button"
    aria-pressed={seleccionAno === "comparar"}
    disabled={!disponible2026}
    onclick={() => alCambiarAno("comparar")}
  >
    Comparar
  </button>
</div>

{#if esPrevio2026 && (seleccionAno === 2026 || seleccionAno === "comparar")}
  <p>2026 · Fitxer previ al recompte.</p>
{/if}

<style>
  .pestanas {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
  }

  .pestanas button {
    padding: 0.45rem 0.8rem;
    border: 1px solid #d5dbe1;
    border-radius: 6px;
    background: #fff;
    color: #20242a;
    font: inherit;
    cursor: pointer;
  }

  .pestanas button[aria-pressed="true"] {
    border-color: #20242a;
    background: #20242a;
    color: #fff;
  }

  .pestanas button:disabled {
    opacity: 0.5;
    cursor: default;
  }
</style>
