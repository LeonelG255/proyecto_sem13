const btn = document.getElementById('btnCargar');
const lista = document.getElementById('lista');
const estado = document.getElementById('estado');
const loader = document.getElementById('loader');
const txtFiltro = document.getElementById('txtFiltro');
const API_URL = 'https://pokeapi.co/api/v2/pokemon?limit=20';

btn.addEventListener('click', async () => {
  try {
    estado.textContent = 'Conectando con la API...';
    loader.style.display = 'inline';
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    console.log('Respuesta JSON:', data);
    renderizar(data);
    estado.textContent = 'Datos cargados correctamente.';
  } catch (err) {
    console.error(err);
    estado.textContent = 'Ocurrió un error. Revisa la consola.';
  } finally {
    loader.style.display = 'none';
  }
});

function renderizar(data) {
  lista.innerHTML = '';
  const items = data.results ?? [];
  if (items.length === 0) {
    lista.innerHTML = '<p class="muted">Sin resultados.</p>';
    return;
  }
  items.forEach((item) => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `<strong>${item.name}</strong><br>
                     <span class="muted">${item.url}</span>`;
    lista.appendChild(div);
  });
}

txtFiltro.addEventListener('input', () => {
  const q = txtFiltro.value.toLowerCase();
  const cards = lista.querySelectorAll('.card');
  cards.forEach(card => {
    const nombre = card.querySelector('strong').textContent.toLowerCase();
    card.style.display = nombre.includes(q) ? '' : 'none';
  });
});
