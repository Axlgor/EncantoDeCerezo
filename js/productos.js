
// producto inicio

function renderProductos(data, tipo = 'all') {
  const prodcontainer = document.getElementById('productos-container-id');
  if (!prodcontainer) {
    console.error('No se encontró #productos-container-id');
    return;
  }

  prodcontainer.innerHTML = '';
  const frag = document.createDocumentFragment();


  let filtrados = data.perfumes.filter(perfume => {
    if (!tipo || tipo.toLowerCase() === 'all') return true;
    return perfume.clasificacion.toLowerCase() === tipo.toLowerCase();
  });


  if (!tipo || tipo.toLowerCase() === 'all') {
    filtrados = filtrados.sort(() => Math.random() - 0.5);
  }

  const perfumesMostrados = filtrados.slice(0, 6);

  perfumesMostrados.forEach(perfume => {
    const monto = parseFloat(perfume.precio) || 0;
    const cadenaFormateada = monto.toLocaleString('es-CR', {
      style: 'currency',
      currency: 'CRC',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    const col = document.createElement('div');
    col.className = 'col-md-6 col-sm-12 col-lg-4 prod-item ' + perfume.clasificacion.toLowerCase();

    col.innerHTML = `
      <div class="card perfume-card mb-4 text-center p-2">
        <img src="${perfume.imagen}" 
             class="img-perfume img-fluid mx-auto d-block mb-3" 
             alt="${perfume.nombre}">

        <div class="card-body perfume-body">
          <h5 class="perfume-nombre">${perfume.nombre}</h5>
          <p class="perfume-precio">${cadenaFormateada}</p>
          <p class="perfume-desc">${perfume.descripcion || ''}</p>
          <a href="producto.html?slug=${encodeURIComponent(perfume.slug)}" 
             class="btn btn-sm btn-outline-light btn-ver">
             Ver producto
          </a>
        </div>
      </div>
    `;

    frag.appendChild(col);
  });

  if (perfumesMostrados.length === 0) {
    const aviso = document.createElement('div');
    aviso.className = 'col-12';
    aviso.innerHTML = `<p class="text-muted">No hay productos para mostrar en esta categoría.</p>`;
    frag.appendChild(aviso);
  }

  prodcontainer.appendChild(frag);
}



function setupFiltros(initialData) {
  const botones = document.querySelectorAll('.btn-filtro');

  botones.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const filtro = btn.getAttribute('data-filter') || 'all';


      botones.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');


      renderProductos(initialData, filtro);
    });
  });


  const defaultBtn = document.querySelector('.btn-filtro[data-filter="all"]');
  if (defaultBtn) defaultBtn.classList.add('active');
}

fetch('data/productos.json')
  .then(res => {
    if (!res.ok) throw new Error('Error cargando JSON: ' + res.status);
    return res.json();
  })
  .then(data => {
    window.perfumesData = data;


    renderProductos(data, 'all');


    setupFiltros(data);
  })
  .catch(err => {
    console.error(err);
    const prodcontainer = document.getElementById('productos-container-id');
    if (prodcontainer) prodcontainer.innerHTML = '<p class="text-danger">No se pudo cargar el catálogo.</p>';
  });

// producto.html


function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');




const contenedor = document.getElementById('producto-detalle');


const rutaJSON = 'data/productos.json';

function mostrarError(msg) {
  if (!contenedor) return;
  contenedor.innerHTML = `<div class="col-12"><p class="text-danger">${escapeHtml(msg)}</p></div>`;
}


fetch(rutaJSON)
  .then(res => {
    if (!res.ok) throw new Error('No se pudo cargar el catálogo.');
    return res.json();
  })
  .then(data => {

    const perfume = (data.perfumes || []).find(p => String(p.slug) === String(slug));

    if (!perfume) {
      mostrarError('Producto no encontrado.');
      return;
    }


    const monto = parseFloat(perfume.precio) || 0;
    const precioFormateado = monto.toLocaleString('es-CR', {
      style: 'currency',
      currency: 'CRC',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });




    contenedor.innerHTML = `
      <div class="col-md-12 col-sm-12 col-lg-12 item mt-1">
        <div class="card prod-card mb-4 text text-center p-2">
          <div class="row g-0 align-items-center">
            <div class="col-md-12 col-sm-12 col-lg-6 text-center">
              <img
                src="${escapeHtml(perfume.imagen)}"
                class="img-prod img-fluid  mx-auto d-block mb-3"
                alt="${escapeHtml(perfume.nombre)}"
                loading="lazy"
              />
            </div>

            <div class="card-body col-md-12 col-sm-12 col-lg-6 perfume-body text-start">

            
              <h2 class="perfume-nombre ">${escapeHtml(perfume.nombre)}</h2>
              <p class="perfume-clasi h6 text-danger">${perfume.clasificacion}</p>
              <p class="perfume-precio h5 text-success ">${precioFormateado}</p>
              <p class="perfume-desc">${escapeHtml(perfume.descripcion || '')}</p>

              <!-- Botones de acción -->
              <div class="d-flex gap-2 row botones">
                <a href="https://wa.me/50687633489?text=${encodeURIComponent('Hola, quiero el perfume ' + perfume.nombre + ' para ' + perfume.clasificacion)} "
                   class="btn btn-success btn-sm col-md-4">
                   Comprar por WhatsApp
                </a>
                <a href="mailto:acordero9428@hotmail.com"
                   class="btn btn-dark btn-sm col-md-4">
                   Comprar por Email
                </a>
                <a href="catalogo.html" class="btn btn-outline-secondary btn-sm col-md-4">Volver al catálogo</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  })
  .catch(err => {
    console.error(err);
    mostrarError('Ocurrió un error cargando el producto.');
  });

