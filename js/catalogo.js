

window.perfumesData = null;
window.tasaUSD_CRC = null;
window.currentCurrency = 'CRC';


function formatPrice(value) {
    const monto = Number(value) || 0;
    if (window.currentCurrency === 'CRC') {
        return monto.toLocaleString('es-CR', {
            style: 'currency',
            currency: 'CRC',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    } else {
        const tasa = Number(window.tasaUSD_CRC) || 0;
        if (!tasa) return 'USD ?';
        const usd = monto / tasa;
        return usd.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
}


function renderProductos(data, tipo = 'all') {
    const prodcontainer = document.getElementById('productos-container-id');
    if (!prodcontainer) {
        console.error('No se encontró #productos-container-id');
        return;
    }
    prodcontainer.innerHTML = '';
    const frag = document.createDocumentFragment();

    let items = [];
    if (Array.isArray(data)) items = data;
    else if (data && Array.isArray(data.perfumes)) items = data.perfumes;
    else items = [];

    let filtrados = items.filter(perfume => {
        if (!tipo || tipo.toLowerCase() === 'all') return true;
        return (perfume.clasificacion || '').toLowerCase() === tipo.toLowerCase();
    });

    if (!tipo || tipo.toLowerCase() === 'all') {
        filtrados = filtrados.sort(() => Math.random() - 0.5);
    }

    filtrados.forEach(perfume => {
        const monto = parseFloat(perfume.precio) || 0;
        const cadenaFormateada = formatPrice(monto);
        const slug = perfume.slug || perfume.nombre || '';
        const col = document.createElement('div');
        col.className = 'col-md-6 col-sm-12 col-lg-4 prod-item ' + ((perfume.clasificacion || '').toLowerCase());

        col.innerHTML = `
      <div class="card perfume-card mb-4 text-center p-2">
        <img src="${perfume.imagen}" 
             class="img-perfume img-fluid mx-auto d-block mb-3" 
             alt="${perfume.nombre}">
        <div class="card-body perfume-body">
          <h5 class="perfume-nombre">${perfume.nombre}</h5>
          <p class="perfume-precio">${cadenaFormateada}</p>
          <p class="perfume-desc">${perfume.descripcion || ''}</p>
          <a href="producto.html?slug=${encodeURIComponent(slug)}"
             class="btn btn-sm btn-outline-light btn-ver">
             Ver producto
          </a>
        </div>
      </div>
    `;
        frag.appendChild(col);
    });

    if (filtrados.length === 0) {
        const aviso = document.createElement('div');
        aviso.className = 'col-12';
        aviso.innerHTML = `<p class="text-muted">No hay productos para mostrar en esta categoría.</p>`;
        frag.appendChild(aviso);
    }

    prodcontainer.appendChild(frag);
}


function renderProductosFiltered(arr) {
    renderProductos(arr, 'all');
}

// carga JSON local
function loadLocalJSON() {
    return fetch('data/productos.json')
        .then(res => {
            if (!res.ok) throw new Error('Error cargando JSON: ' + res.status);
            return res.json();
        })
        .then(data => {
            window.perfumesData = data;

            renderProductos(data, 'all');

            const defaultBtn = document.querySelector('.btn-filtro[data-filter="all"]');
            if (defaultBtn) {
                document.querySelectorAll('.btn-filtro').forEach(b => b.classList.remove('active'));
                defaultBtn.classList.add('active');
            }
            return data;
        });
}


function loadExchangeRate() {
    const url = 'https://open.er-api.com/v6/latest/USD';
    const fallback = 500;
    return fetch(url)
        .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(json => {
            const v = json && json.rates && json.rates.CRC ? Number(json.rates.CRC) : null;
            window.tasaUSD_CRC = v || fallback;
            console.log('Tasa usada (open.er-api o fallback):', window.tasaUSD_CRC, v ? '(API)' : '(fallback)');
            return window.tasaUSD_CRC;
        })
        .catch(err => {
            console.warn('Error open.er-api, usando fallback:', err);
            window.tasaUSD_CRC = fallback;
            return window.tasaUSD_CRC;
        });
}



function applySimpleFilter() {
    if (!window.perfumesData) return;
    const q = (document.getElementById('search-input')?.value || '').toLowerCase().trim();
    const filtro = (document.getElementById('filtro-clasificacion')?.value || 'all').toLowerCase();
    const items = Array.isArray(window.perfumesData.perfumes) ? window.perfumesData.perfumes : [];
    const arr = items.filter(p => {
        const nombre = (p.nombre || '').toLowerCase();
        const clas = (p.clasificacion || '').toLowerCase();
        const matchQ = !q || nombre.includes(q);
        const matchFiltro = filtro === 'all' || clas === filtro;
        return matchQ && matchFiltro;
    });
    renderProductosFiltered(arr);

    document.querySelectorAll('.btn-filtro').forEach(b => b.classList.remove('active'));
}

function setupCurrencyButtons() {
    const btnCRC = document.getElementById('btn-crc');
    const btnUSD = document.getElementById('btn-usd');
    function setCurrency(cur) {
        window.currentCurrency = cur;
        if (btnCRC && btnUSD) {
            if (cur === 'CRC') { btnCRC.classList.add('active'); btnUSD.classList.remove('active'); }
            else { btnUSD.classList.add('active'); btnCRC.classList.remove('active'); }
        }

        applySimpleFilter();
    }
    if (btnCRC) btnCRC.addEventListener('click', () => setCurrency('CRC'));
    if (btnUSD) btnUSD.addEventListener('click', () => setCurrency('USD'));
}

// setup listeners para buscador, select y botones .btn-filtro
function setupControls() {
    const searchInput = document.getElementById('search-input');
    const filtroSel = document.getElementById('filtro-clasificacion');

    if (searchInput) searchInput.addEventListener('input', () => applySimpleFilter());
    if (filtroSel) filtroSel.addEventListener('change', () => applySimpleFilter());


    const botones = document.querySelectorAll('.btn-filtro');
    botones.forEach(btn => {
        btn.addEventListener('click', () => {
            const filtro = btn.getAttribute('data-filter') || 'all';

            const sel = document.getElementById('filtro-clasificacion');
            if (sel) sel.value = filtro;

            botones.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            applySimpleFilter();
        });
    });
}


function mountVueControls() {
    if (typeof Vue === 'undefined') return;
    createApp({
        data() {
            return {
                q: '',
                filtro: 'all',
                items: window.perfumesData ? (window.perfumesData.perfumes || []) : []
            };
        },
        watch: {
            q() { this.applyFilter(); },
            filtro() { this.applyFilter(); },
            items() { this.applyFilter(); }
        },
        methods: {
            applyFilter() {
                const qLower = (this.q || '').toLowerCase().trim();
                let arr = (this.items || []).filter(p => {
                    const nombre = (p.nombre || '').toLowerCase();
                    const clas = (p.clasificacion || '').toLowerCase();
                    const matchQ = !qLower || nombre.includes(qLower);
                    const matchFiltro = this.filtro === 'all' || clas === this.filtro;
                    return matchQ && matchFiltro;
                });
                renderProductosFiltered(arr);
            }
        },
        mounted() {
            const searchInput = document.getElementById('search-input');
            const filtroSel = document.getElementById('filtro-clasificacion');
            if (searchInput) searchInput.addEventListener('input', e => this.q = e.target.value);
            if (filtroSel) filtroSel.addEventListener('change', e => this.filtro = e.target.value);
            if (window.perfumesData) this.items = window.perfumesData.perfumes || [];
            this.applyFilter();
        }
    }).mount('#catalog-controls');
}

// inicialización
Promise.all([loadLocalJSON(), loadExchangeRate()])
    .then(() => {
        setupCurrencyButtons();
        setupControls();
        mountVueControls();
    })
    .catch(err => {
        console.error('Error inicializando catálogo:', err);
        setupCurrencyButtons();
        setupControls();
        mountVueControls();
    });
