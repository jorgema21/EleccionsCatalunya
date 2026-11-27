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

<label for="buscador-municipios">Cerca un municipi</label>
<input
  id="buscador-municipios"
  type="search"
  list="lista-municipios"
  oninput={(evento) => seleccionarMunicipio(evento.currentTarget.value)}
/>

<datalist id="lista-municipios">
  {#each municipios as municipio (municipio.codigo)}
    <option value={municipio.nombre}></option>
  {/each}
</datalist>
