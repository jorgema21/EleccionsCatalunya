<script lang="ts">
  type Municipio = {
    codigo: string;
    nombre: string;
  };

  let {
    municipios,
    alSeleccionar,
  }: {
    municipios: Municipio[];
    alSeleccionar: (codigo: string) => void;
  } = $props();

  function seleccionarMunicipio(nombre: string) {
    const municipio = municipios.find(
      (municipio) => municipio.nombre === nombre,
    );

    if (municipio) {
      alSeleccionar(municipio.codigo);
    }
  }
</script>

<div class="buscador">
  <label for="buscador-municipios">Cerca un municipi</label>

  <input
    id="buscador-municipios"
    type="search"
    list="lista-municipios"
    placeholder="Escriu el nom del municipi"
    autocomplete="off"
    oninput={(evento) => seleccionarMunicipio(evento.currentTarget.value)}
  />

  <datalist id="lista-municipios">
    {#each municipios as municipio (municipio.codigo)}
      <option value={municipio.nombre}></option>
    {/each}
  </datalist>
</div>

<style>
  .buscador {
    width: 100%;
    max-width: 24rem;
    margin-bottom: 1rem;
  }

  label {
    display: block;
    margin-bottom: 0.35rem;
    color: var(--color-texto);
    font-size: 0.85rem;
    font-weight: 600;
  }

  input {
    display: block;
    width: 100%;
    min-height: 44px;
    padding: 0.55rem 0.75rem;
    border: 1px solid var(--color-borde);
    border-radius: 4px;
    background: #fff;
    color: var(--color-texto);
    font: inherit;
  }

  input::placeholder {
    color: var(--color-secundario);
  }
</style>
