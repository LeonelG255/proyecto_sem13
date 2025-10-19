const btn = document.getElementById('btnCargar');
const btnReload = document.getElementById('btnReload');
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

function setEstado(text, isError = false) {
  estado.textContent = text;
  estado.classList.toggle('error', isError);
}

function showLoader(show = true) {
  loader.style.display = show ? 'inline' : 'none';
}

function renderizar(data, tipo) {
  lista.innerHTML = '';
  let items = [];

  if (tipo === 'poke') {
    items = data.results ?? [];
    count.textContent = items.length;
    if (items.length === 0) {
      lista.innerHTML = '<p class="muted">Sin resultados.</p>';
      return;
    }
    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `
        <div class="content">
          <strong class="name">${item.name}</strong><br>
          <span class="muted url">${item.url}</span>
        </div>
      `;
      lista.appendChild(div);
    });
  } else if (tipo === 'cat') {
    items = data.data ?? data?.facts ?? [];
    count.textContent = items.length;
    if (items.length === 0) {
      lista.innerHTML = '<p class="muted">Sin resultados.</p>';
      return;
    }
    items.forEach((item, idx) => {
      const text = item.fact ?? item;
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `
        <div class="content">
          <strong class="name">Hecho ${idx + 1}</strong><br>
          <span class="muted">${text}</span>
        </div>
      `;
      lista.appendChild(div);
    });
  }
}

async function cargarYMostrarSprites() {
  if (!ultimoData || ultimoTipo !== 'poke') return;
  const items = ultimoData.results ?? [];
  for (const item of items) {
    try {
      const res = await fetch(item.url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const detalle = await res.json();
      const img = detalle.sprites?.front_default;
      const card = Array.from(lista.querySelectorAll('.card'))
        .find(c => c.textContent.includes(item.name));
      if (card && img) {
        const imagen = document.createElement('img');
        imagen.src = img;
        imagen.alt = item.name;
        imagen.className = 'sprite';
        card.insertBefore(imagen, card.firstChild);
      }
    } catch (e) {
      console.warn('No se pudo cargar sprite de', item.name);
    }
  }
}

async function cargarDatos() {
  const tipo = selApi.value;
  const url = ENDPOINTS[tipo];
  setEstado('Conectando con la API...');
  showLoader(true);

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    console.log('Respuesta JSON:', data);
    ultimoData = data;
    ultimoTipo = tipo;
    renderizar(data, tipo);
    setEstado('Datos cargados correctamente.');
    if (tipo === 'poke') {
      setEstado('Cargando sprites (opcional)...');
      await cargarYMostrarSprites();
      setEstado('Sprites cargados (si estaban disponibles).');
    }
  } catch (err) {
    console.error(err);
    setEstado('Ocurrió un error. Revisa la consola.', true);
    lista.innerHTML = '<p class="muted error">No se pudieron obtener datos. Ver consola.</p>';
  } finally {
    showLoader(false);
  }
}

txtFiltro.addEventListener('input', () => {
  const q = txtFiltro.value.toLowerCase().trim();
  const cards = lista.querySelectorAll('.card');
  cards.forEach(card => {
    const nombre = (card.querySelector('.name')?.textContent ?? '').toLowerCase();
    const texto = (card.textContent ?? '').toLowerCase();
    const mostrar = nombre.includes(q) || texto.includes(q);
    card.style.display = mostrar ? '' : 'none';
  });
});

btn.addEventListener('click', () => { cargarDatos(); });
btnReload.addEventListener('click', () => {
  if (!ultimoData) { setEstado('No hay datos previos para recargar.'); return; }
  renderizar(ultimoData, ultimoTipo);
  setEstado('Recargado desde los datos ya obtenidos.');
});

txtFiltro.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    if (txtFiltro.value.trim() === '') cargarDatos();
  }
});
