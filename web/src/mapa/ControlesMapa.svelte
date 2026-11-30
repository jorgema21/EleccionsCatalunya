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
  {modoVox
    ? "Eleccions generals: percentatge de vot a Vox per municipi"
    : "Eleccions generals a Catalunya"}
</h1>

<div class="pestanas" role="group" aria-label="Vista del mapa">
  <button
    type="button"
    aria-pressed={modoVox}
    onclick={() => alCambiarVista(true)}
  >
    Vot a Vox
  </button>
  <button
    type="button"
    aria-pressed={!modoVox}
    onclick={() => alCambiarVista(false)}
  >
    Mapa municipal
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
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.75rem;
  }

  .pestanas button {
    min-height: 44px;
    padding: 0.5rem 0.9rem;
    border: 1px solid var(--color-borde);
    border-radius: 4px;
    background: #fff;
    color: var(--color-texto);
    font: inherit;
    font-size: 0.9rem;
    line-height: 1.25;
    cursor: pointer;
  }

  .pestanas button[aria-pressed="true"] {
    border-color: var(--color-texto);
    background: var(--color-texto);
    color: #fff;
  }

  .pestanas button:disabled {
    color: var(--color-secundario);
    background: var(--color-fondo-suave);
    cursor: default;
  }

  p {
    margin: 0 0 1rem;
    color: var(--color-secundario);
    font-size: 0.8rem;
  }

  @media (hover: hover) {
    .pestanas button:not(:disabled):not([aria-pressed="true"]):hover {
      background: var(--color-fondo-suave);
      border-color: var(--color-secundario);
    }
  }
</style>
