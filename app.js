const btn = document.getElementById('btnCargar');
const selApi = document.getElementById('selApi');
const lista = document.getElementById('lista');
const estado = document.getElementById('estado');
const loader = document.getElementById('loader');
const txtFiltro = document.getElementById('txtFiltro');
const count = document.getElementById('count');

const ENDPOINTS = {
  poke: 'https://pokeapi.co/api/v2/pokemon?limit=20',
  cat: 'https://catfact.ninja/facts?limit=20'
};

let ultimoData = null;
let ultimoTipo = null;

function showLoader(show = true){ loader.style.display = show ? 'inline' : 'none'; }
function setEstado(text, isError = false){ estado.textContent = text; estado.classList.toggle('error', isError); }

function renderizar(data, tipo){
  lista.innerHTML = '';
  let items = [];
  if(tipo === 'poke'){
    items = data.results ?? [];
    count.textContent = items.length;
    if(items.length === 0){ lista.innerHTML = '<p class="muted">Sin resultados.</p>'; return; }
    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `<div class="content"><strong class="name">${item.name}</strong><br><span class="muted url">${item.url}</span></div>`;
      lista.appendChild(div);
    });
  } else {
    items = data.data ?? data?.facts ?? [];
    count.textContent = items.length;
    if(items.length === 0){ lista.innerHTML = '<p class="muted">Sin resultados.</p>'; return; }
    items.forEach((item, idx) => {
      const text = item.fact ?? item;
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `<div class="content"><strong class="name">Hecho ${idx + 1}</strong><br><span class="muted">${text}</span></div>`;
      lista.appendChild(div);
    });
  }
}

async function cargarDatos(){
  const tipo = selApi.value;
  const url = ENDPOINTS[tipo];
  setEstado('Conectando con la API...');
  showLoader(true);
  try{
    const res = await fetch(url);
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    ultimoData = data;
    ultimoTipo = tipo;
    renderizar(data, tipo);
    setEstado('Datos cargados correctamente.');
  } catch(err){
    console.error(err);
    setEstado('Ocurrió un error. Revisa la consola.', true);
    lista.innerHTML = '<p class="muted error">No se pudieron obtener datos. Ver consola.</p>';
  } finally {
    showLoader(false);
  }
}

btn.addEventListener('click', cargarDatos);
document.getElementById('btnReload').addEventListener('click', () => {
  if(!ultimoData) { setEstado('No hay datos previos para recargar.'); return; }
  renderizar(ultimoData, ultimoTipo);
  setEstado('Recargado desde los datos ya obtenidos.');
});
