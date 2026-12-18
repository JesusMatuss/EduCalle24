'use strict';

/* =========================================================================
   EDUARDO INVENTARIO · SPA de inventario y ventas
   -------------------------------------------------------------------------
   Stack: HTML5 + Vanilla JS (ES6+) + Tailwind CSS (CDN) + Lucide Icons.
   Sin compilación. Persistencia demo en localStorage.
   ========================================================================= */

/* -------------------------------------------------------------------------
   1. CONFIGURACIÓN
   -------------------------------------------------------------------------
   Para conectar con Google Apps Script, coloca aquí la URL publicada
   (termina en /exec). Si se deja vacía, la app funciona en modo demo con
   datos de ejemplo guardados en localStorage.
   ------------------------------------------------------------------------- */
const API_URL = 'https://script.google.com/macros/s/AKfycbyeP_6KXkTbdYTlarAMS7RnozvBe6h768SxopeJCklD1FfIpnN36rKAeX3uoRdFVeOMvw/exec';

const STORAGE = {
  productos: 'eduardo_inventario_productos_v1',
  movimientos: 'eduardo_inventario_movimientos_v1',
  config: 'eduardo_inventario_config_v1',
  origen: 'eduardo_inventario_origen_v1',
  servicios: 'eduardo_inventario_servicios_v1',
  github: 'eduardo_inventario_github_v1',
};

const GITHUB_DEFAULT = {
  repo: 'JesusMatuss/EduCalle24',
  branch: 'main',
  token: '',
};

const IMAGEN_MAX_LADO = 900;
const IMAGEN_CALIDAD_WEBP = 0.82;
const IMAGEN_MAX_BYTES_ORIGINAL = 15 * 1024 * 1024;
const CARPETA_IMAGENES = 'images';

const CONFIG_DEFAULT = {
  negocio: 'Eduardo Store',
  telefono: '+58 412 000 0000',
  tasa: 0,
  porPagina: 10,
  local: 'todos',
  ventaLocal: 'SanMartin',
};

const LOCAL_TODOS = 'todos';

const LOCALES = [
  { id: 'SanMartin', nombre: 'Local San Martín', corto: 'San Martín', abrev: 'SM', stockKey: 'stockSanMartin' },
  { id: 'DoralBaralt', nombre: 'Local DoralBaralt', corto: 'DoralBaralt', abrev: 'DB', stockKey: 'stockDoralBaralt' },
];

const SERVICIOS_OPCIONES = [
  'Cambio de pantalla',
  'Reparación puerto de carga',
  'Vidrio Templado',
  'Reparación de flex',
  'Revisión',
  'Otro servicio',
];

const ESTADOS_SERVICIO = ['Pendiente', 'Listo', 'Entregado'];

const ESTADO_SERVICIO_META = {
  Pendiente: {
    badge: 'bg-amber-500/10 text-amber-300 ring-1 ring-inset ring-amber-500/20',
    select: 'border-amber-500/25 bg-amber-500/10 text-amber-200',
    dot: 'bg-amber-400',
    texto: 'text-amber-300',
  },
  Listo: {
    badge: 'bg-lime-500/10 text-lime-300 ring-1 ring-inset ring-lime-500/20',
    select: 'border-lime-500/25 bg-lime-500/10 text-lime-200',
    dot: 'bg-lime-400',
    texto: 'text-lime-300',
  },
  Entregado: {
    badge: 'bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/20',
    select: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200',
    dot: 'bg-emerald-400',
    texto: 'text-emerald-300',
  },
};

const CATEGORIAS_BASE = [
  'Celulares',
  'Forros',
  'Cargadores',
  'Audífonos',
  'Vidrios',
  'Cables',
  'Power Banks',
  'Soportes',
  'Otros',
];

const PREFIJOS_SKU = {
  celulares: 'TEL',
  forros: 'FOR',
  cargadores: 'CAR',
  audifonos: 'AUD',
  vidrios: 'VID',
  cables: 'CAB',
  'power banks': 'PWB',
  soportes: 'SOP',
  otros: 'ACC',
};

const ICONOS_CATEGORIA = {
  celulares: 'smartphone',
  forros: 'shield',
  cargadores: 'plug',
  audifonos: 'headphones',
  vidrios: 'layers',
  cables: 'cable',
  'power banks': 'battery-charging',
  soportes: 'monitor-smartphone',
  otros: 'tag',
};

const METODOS_PAGO = [
  'Efectivo USD',
  'Efectivo Bs',
  'Pago Móvil',
  'Transferencia',
  'Punto de Venta',
  'Zelle',
  'PayPal',
  'Cashea',
  'Otro',
];

const TIPO_META = {
  venta: {
    etiqueta: 'Venta',
    icono: 'shopping-bag',
    badge: 'bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/20',
    circulo: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20',
    texto: 'text-emerald-400',
  },
  entrada: {
    etiqueta: 'Entrada',
    icono: 'arrow-down-to-line',
    badge: 'bg-lime-500/10 text-lime-300 ring-1 ring-inset ring-lime-500/20',
    circulo: 'bg-lime-500/10 text-lime-400 ring-lime-500/20',
    texto: 'text-lime-400',
  },
  ajuste: {
    etiqueta: 'Ajuste',
    icono: 'sliders-horizontal',
    badge: 'bg-amber-500/10 text-amber-300 ring-1 ring-inset ring-amber-500/20',
    circulo: 'bg-amber-500/10 text-amber-400 ring-amber-500/20',
    texto: 'text-amber-400',
  },
  creacion: {
    etiqueta: 'Creación',
    icono: 'package-plus',
    badge: 'bg-violet-500/10 text-violet-300 ring-1 ring-inset ring-violet-500/20',
    circulo: 'bg-violet-500/10 text-violet-400 ring-violet-500/20',
    texto: 'text-violet-400',
  },
};

const ESTADOS_STOCK = {
  optimo: {
    etiqueta: 'Óptimo',
    badge: 'bg-green-500/10 text-green-300 ring-1 ring-inset ring-green-400/20',
    dot: 'bg-green-400',
    barra: 'bg-green-400',
    texto: 'text-green-400',
  },
  bajo: {
    etiqueta: 'Bajo',
    badge: 'bg-amber-500/10 text-amber-300 ring-1 ring-inset ring-amber-500/20',
    dot: 'bg-amber-400',
    barra: 'bg-amber-400',
    texto: 'text-amber-400',
  },
  agotado: {
    etiqueta: 'Agotado',
    badge: 'bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/20',
    dot: 'bg-rose-500',
    barra: 'bg-rose-500',
    texto: 'text-rose-400',
  },
};

/* -------------------------------------------------------------------------
   2. DATOS DEMO
   ------------------------------------------------------------------------- */
const SEED_PRODUCTOS = [
  { sku: 'TEL-001', nombre: 'Samsung Galaxy A15 128GB', categoria: 'Celulares', modelo: 'A15', costoUsd: 145, precioUsd: 189, stock: 6, stockMinimo: 3 },
  { sku: 'TEL-002', nombre: 'Xiaomi Redmi Note 13 256GB', categoria: 'Celulares', modelo: 'Note 13', costoUsd: 155, precioUsd: 205, stock: 4, stockMinimo: 3 },
  { sku: 'TEL-003', nombre: 'iPhone 13 128GB Reacondicionado', categoria: 'Celulares', modelo: 'iPhone 13', costoUsd: 360, precioUsd: 449, stock: 2, stockMinimo: 2 },
  { sku: 'TEL-004', nombre: 'Tecno Spark 20C 128GB', categoria: 'Celulares', modelo: 'Spark 20C', costoUsd: 82, precioUsd: 112, stock: 8, stockMinimo: 4 },
  { sku: 'FOR-001', nombre: 'Forro Silicona Antigolpe', categoria: 'Forros', modelo: 'iPhone 13 / 14', costoUsd: 2.5, precioUsd: 8, stock: 15, stockMinimo: 5 },
  { sku: 'FOR-002', nombre: 'Forro Transparente MagSafe', categoria: 'Forros', modelo: 'iPhone 15', costoUsd: 3.2, precioUsd: 10, stock: 9, stockMinimo: 5 },
  { sku: 'FOR-003', nombre: 'Forro Cuero Sintético', categoria: 'Forros', modelo: 'Samsung A54', costoUsd: 3.8, precioUsd: 12, stock: 4, stockMinimo: 5 },
  { sku: 'FOR-004', nombre: 'Forro Antigolpe Reforzado', categoria: 'Forros', modelo: 'Redmi Note 13', costoUsd: 2.8, precioUsd: 9, stock: 0, stockMinimo: 5 },
  { sku: 'CAR-001', nombre: 'Cargador 20W USB-C', categoria: 'Cargadores', modelo: 'Universal', costoUsd: 4.5, precioUsd: 12, stock: 20, stockMinimo: 8 },
  { sku: 'CAR-002', nombre: 'Cargador 35W Dual USB-C', categoria: 'Cargadores', modelo: 'Universal', costoUsd: 8, precioUsd: 22, stock: 6, stockMinimo: 6 },
  { sku: 'CAR-003', nombre: 'Cargador Inalámbrico 15W', categoria: 'Cargadores', modelo: 'Universal', costoUsd: 9.5, precioUsd: 26, stock: 3, stockMinimo: 4 },
  { sku: 'CAR-004', nombre: 'Cargador de Carro 30W', categoria: 'Cargadores', modelo: 'Universal', costoUsd: 5, precioUsd: 15, stock: 12, stockMinimo: 5 },
  { sku: 'AUD-001', nombre: 'Audífonos Bluetooth TWS', categoria: 'Audífonos', modelo: 'Universal', costoUsd: 7, precioUsd: 22, stock: 14, stockMinimo: 6 },
  { sku: 'AUD-002', nombre: 'Audífonos Alámbricos con Micrófono', categoria: 'Audífonos', modelo: 'Universal', costoUsd: 2, precioUsd: 7, stock: 25, stockMinimo: 10 },
  { sku: 'AUD-003', nombre: 'Audífonos Gamer Over-Ear RGB', categoria: 'Audífonos', modelo: 'Universal', costoUsd: 15, precioUsd: 39, stock: 3, stockMinimo: 4 },
  { sku: 'CAB-001', nombre: 'Cable USB-C 60W 1m', categoria: 'Cables', modelo: 'USB-C', costoUsd: 1.8, precioUsd: 6, stock: 30, stockMinimo: 10 },
  { sku: 'CAB-002', nombre: 'Cable Lightning 1m MFi', categoria: 'Cables', modelo: 'Lightning', costoUsd: 4.5, precioUsd: 13, stock: 8, stockMinimo: 6 },
  { sku: 'CAB-003', nombre: 'Cable Trenzado USB-C 2m', categoria: 'Cables', modelo: 'USB-C', costoUsd: 2.6, precioUsd: 8, stock: 0, stockMinimo: 6 },
  { sku: 'VID-001', nombre: 'Vidrio Templado 9H', categoria: 'Vidrios', modelo: 'iPhone 13 / 14', costoUsd: 1.2, precioUsd: 5, stock: 22, stockMinimo: 8 },
  { sku: 'VID-002', nombre: 'Vidrio Privacidad', categoria: 'Vidrios', modelo: 'iPhone 15', costoUsd: 2.8, precioUsd: 9, stock: 5, stockMinimo: 6 },
  { sku: 'VID-003', nombre: 'Vidrio Templado Curvo', categoria: 'Vidrios', modelo: 'Samsung A54', costoUsd: 1.5, precioUsd: 6, stock: 11, stockMinimo: 6 },
  { sku: 'PWB-001', nombre: 'Power Bank 10.000 mAh', categoria: 'Power Banks', modelo: 'Universal', costoUsd: 9, precioUsd: 24, stock: 5, stockMinimo: 4 },
  { sku: 'PWB-002', nombre: 'Power Bank 20.000 mAh PD', categoria: 'Power Banks', modelo: 'Universal', costoUsd: 16, precioUsd: 39, stock: 2, stockMinimo: 4 },
  { sku: 'SOP-001', nombre: 'Soporte de Mesa Ajustable', categoria: 'Soportes', modelo: 'Universal', costoUsd: 3.5, precioUsd: 11, stock: 7, stockMinimo: 4 },
  { sku: 'SOP-002', nombre: 'Soporte para Carro Magnético', categoria: 'Soportes', modelo: 'Universal', costoUsd: 2.8, precioUsd: 9, stock: 10, stockMinimo: 4 },
  { sku: 'ACC-001', nombre: 'Adaptador USB-C a Jack 3.5mm', categoria: 'Otros', modelo: 'USB-C', costoUsd: 2.2, precioUsd: 7, stock: 6, stockMinimo: 4 },
  { sku: 'ACC-002', nombre: 'PopSocket Metálico', categoria: 'Otros', modelo: 'Universal', costoUsd: 1, precioUsd: 4, stock: 18, stockMinimo: 6 },
];

const VENTAS_DEMO = [
  { mins: 45, items: [['CAR-001', 1], ['CAB-001', 2]], metodo: 'Pago Móvil', cliente: 'María Pérez' },
  { mins: 180, items: [['AUD-001', 1], ['FOR-001', 2]], metodo: 'Efectivo USD', cliente: 'Carlos Rangel' },
  { mins: 1560, items: [['TEL-004', 1]], metodo: 'Punto de Venta', cliente: 'Ana Rodríguez' },
  { mins: 1800, items: [['VID-001', 2], ['FOR-001', 1]], metodo: 'Efectivo Bs', cliente: 'Luis Hernández' },
  { mins: 2040, items: [['AUD-002', 2]], metodo: 'Pago Móvil', cliente: 'Cliente general' },
  { mins: 3000, items: [['CAR-002', 1]], metodo: 'Transferencia', cliente: 'Gabriela Díaz' },
  { mins: 3300, items: [['PWB-001', 1], ['CAB-002', 1]], metodo: 'Zelle', cliente: 'Andrés Pérez' },
  { mins: 4380, items: [['TEL-002', 1]], metodo: 'Punto de Venta', cliente: 'Daniela Mora' },
  { mins: 4560, items: [['SOP-002', 1]], metodo: 'Efectivo USD', cliente: 'Cliente general' },
  { mins: 5700, items: [['AUD-003', 1]], metodo: 'Pago Móvil', cliente: 'Jorge Silva' },
  { mins: 6000, items: [['CAR-004', 2]], metodo: 'Efectivo Bs', cliente: 'Camila Torres' },
  { mins: 6300, items: [['FOR-002', 1]], metodo: 'Transferencia', cliente: 'Cliente general' },
  { mins: 6900, items: [['TEL-001', 1]], metodo: 'Punto de Venta', cliente: 'Pedro Guzmán' },
  { mins: 7200, items: [['CAB-001', 3]], metodo: 'Efectivo USD', cliente: 'Cliente general' },
  { mins: 8100, items: [['VID-003', 2]], metodo: 'Pago Móvil', cliente: 'Valentina Ruiz' },
  { mins: 8400, items: [['SOP-001', 1]], metodo: 'Efectivo Bs', cliente: 'José Martínez' },
  { mins: 8580, items: [['CAR-001', 1]], metodo: 'Pago Móvil', cliente: 'Cliente general' },
];

const ENTRADAS_DEMO = [
  { mins: 9000, sku: 'CAR-001', cantidad: 20, nota: 'Reposición de cargadores', local: 'SanMartin' },
  { mins: 9300, sku: 'FOR-001', cantidad: 10, nota: 'Reposición de forros', local: 'DoralBaralt' },
];

const SERVICIOS_DEMO = [
  { mins: 35, local: 'SanMartin', cliente: 'Toño el amable', numeroCliente: '04142302881', telefonoEquipo: 'Tecno Spark 8C', servicio: 'Cambio de pantalla', detalleExtra: '', precioUsd: 35, estado: 'Pendiente', entregaMins: null },
  { mins: 150, local: 'DoralBaralt', cliente: 'María Fernández', numeroCliente: '04241234567', telefonoEquipo: 'iPhone 11', servicio: 'Reparación puerto de carga', detalleExtra: '', precioUsd: 25, estado: 'Listo', entregaMins: null },
  { mins: 1680, local: 'SanMartin', cliente: 'Carlos Rangel', numeroCliente: '04125550123', telefonoEquipo: 'Samsung Galaxy A54', servicio: 'Vidrio Templado', detalleExtra: '', precioUsd: 8, estado: 'Entregado', entregaMins: 1560 },
  { mins: 2820, local: 'DoralBaralt', cliente: 'Ana Rodríguez', numeroCliente: '04149876543', telefonoEquipo: 'Redmi Note 12', servicio: 'Otro servicio', detalleExtra: 'Limpieza de placa y cambio de pasta térmica', precioUsd: 18, estado: 'Entregado', entregaMins: 2700 },
  { mins: 5760, local: 'SanMartin', cliente: 'Luis Hernández', numeroCliente: '04161112233', telefonoEquipo: 'iPhone 12', servicio: 'Reparación de flex', detalleExtra: '', precioUsd: 30, estado: 'Entregado', entregaMins: 5640 },
  { mins: 7260, local: 'DoralBaralt', cliente: 'Gabriela Díaz', numeroCliente: '04247778899', telefonoEquipo: 'Moto G54', servicio: 'Revisión', detalleExtra: '', precioUsd: 5, estado: 'Pendiente', entregaMins: null },
];

function crearServiciosDemo() {
  const ahora = Date.now();
  return SERVICIOS_DEMO.map((s, i) => ({
    id: 'SRV-' + String(i + 1).padStart(4, '0'),
    fecha: new Date(ahora - s.mins * 60000).toISOString(),
    local: s.local,
    cliente: s.cliente,
    numeroCliente: s.numeroCliente,
    telefonoEquipo: s.telefonoEquipo,
    servicio: s.servicio,
    detalleExtra: s.detalleExtra,
    precioUsd: s.precioUsd,
    estado: s.estado,
    fechaEntrega: s.estado === 'Entregado' && s.entregaMins !== null
      ? new Date(ahora - s.entregaMins * 60000).toISOString()
      : '',
  }));
}

/* -------------------------------------------------------------------------
   3. ESTADO
   ------------------------------------------------------------------------- */
const state = {
  datos: {
    productos: [],
    movimientos: [],
    servicios: [],
    config: { ...CONFIG_DEFAULT },
  },
  modo: 'demo', // demo | api | offline
  origenDatos: 'demo',
  apiVersion: 0,
  errorApi: '',
  vista: 'panel',
  local: 'todos',
  filtros: {
    busqueda: '',
    categoria: 'Todas',
    estado: 'todos',
    orden: 'nombre-asc',
    pagina: 1,
  },
  venta: {
    busqueda: '',
    categoria: 'Todas',
    descuento: 0,
    metodo: 'Efectivo USD',
    cliente: '',
    local: 'SanMartin',
  },
  carrito: [],
  movFiltro: 'todos',
  movPagina: 1,
  servFiltro: 'todos',
  servBusqueda: '',
  servPagina: 1,
  procesando: false,
  githubConfig: { ...GITHUB_DEFAULT },
  imagenPendiente: null,
};

let focoAnterior = null;
let confirmarResolve = null;
let observadorCarrito = null;

/* -------------------------------------------------------------------------
   4. UTILIDADES
   ------------------------------------------------------------------------- */
const $ = (selector, raiz = document) => raiz.querySelector(selector);
const $$ = (selector, raiz = document) => Array.from(raiz.querySelectorAll(selector));

function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function normalizar(texto) {
  return String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function redondear(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function numero(valor) {
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : 0;
  const limpio = String(valor ?? '')
    .replace(/[^\d.,-]/g, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(',', '.');
  const n = Number.parseFloat(limpio);
  return Number.isFinite(n) ? n : 0;
}

function fmtUsd(valor) {
  const n = Number(valor) || 0;
  const signo = n < 0 ? '-' : '';
  return `${signo}$` + Math.abs(n).toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtBs(valor) {
  const n = Number(valor) || 0;
  const signo = n < 0 ? '-' : '';
  return `${signo}Bs. ` + Math.abs(n).toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtNum(valor) {
  return (Number(valor) || 0).toLocaleString('es-VE');
}

function fmtPeso(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n < 0) return '—';
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0).replace('.', ',')} KB`;
  return `${(n / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

function fmtPorcentaje(valor) {
  return (Number(valor) || 0).toLocaleString('es-VE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }) + '%';
}

function capitalizar(texto) {
  const t = String(texto ?? '');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function fmtFechaCorta(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-VE', { day: '2-digit', month: 'short' });
}

function fmtFechaHora(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-VE', { day: '2-digit', month: 'short' }) +
    ' · ' + d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
}

function fmtHora(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
}

function esMismoDia(a, b) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function fechaRelativa(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const ahora = new Date();
  const diff = (ahora - d) / 1000;
  if (diff < 60) return 'Hace un momento';
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`;
  if (esMismoDia(d, ahora)) return `Hoy · ${fmtHora(d)}`;
  const ayer = new Date(ahora);
  ayer.setDate(ayer.getDate() - 1);
  if (esMismoDia(d, ayer)) return `Ayer · ${fmtHora(d)}`;
  return fmtFechaCorta(d);
}

function uid() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}

function claveCategoria(categoria) {
  return normalizar(categoria);
}

function iconoCategoria(categoria) {
  return ICONOS_CATEGORIA[claveCategoria(categoria)] || 'tag';
}

function localInfo(id) {
  return LOCALES.find((local) => local.id === id) || null;
}

function nombreLocal(id, fallback = 'Todos los locales') {
  const info = localInfo(id);
  return info ? info.nombre : fallback;
}

function nombreLocalCorto(id, fallback = 'Sin local') {
  const info = localInfo(id);
  return info ? info.corto : fallback;
}

function normalizarLocalId(valor) {
  const n = normalizar(valor).replace(/[^a-z0-9]/g, '');
  if (!n) return '';
  if (n === 'todos' || n === 'todas' || n === 'all') return LOCAL_TODOS;
  if (n.includes('sanmartin') || n === 'sm') return 'SanMartin';
  if (n.includes('doral') || n.includes('baralt') || n === 'db') return 'DoralBaralt';
  return '';
}

function claveStockLocal(local) {
  const info = localInfo(local);
  return info ? info.stockKey : 'stockSanMartin';
}

function stockProducto(producto, local = state.local) {
  const tieneLocales = producto && (producto.stockSanMartin !== undefined || producto.stockDoralBaralt !== undefined);
  const stockSanMartin = tieneLocales
    ? Math.max(0, Math.floor(numero(producto.stockSanMartin)))
    : Math.max(0, Math.floor(numero(producto?.stock)));
  const stockDoralBaralt = tieneLocales
    ? Math.max(0, Math.floor(numero(producto.stockDoralBaralt)))
    : 0;

  if (!local || local === LOCAL_TODOS) return stockSanMartin + stockDoralBaralt;
  return local === 'DoralBaralt' ? stockDoralBaralt : stockSanMartin;
}

function localVenta() {
  if (state.local !== LOCAL_TODOS) return state.local;
  const info = localInfo(state.venta.local);
  return info ? info.id : 'SanMartin';
}

function coincideLocal(localMovimiento, filtro = state.local) {
  if (filtro === LOCAL_TODOS || !filtro) return true;
  return normalizarLocalId(localMovimiento) === filtro;
}

function estadoStock(producto, local = state.local) {
  const stock = stockProducto(producto, local);
  if (stock <= 0) return ESTADOS_STOCK.agotado;
  if (stock <= producto.stockMinimo) return ESTADOS_STOCK.bajo;
  return ESTADOS_STOCK.optimo;
}

function fileteStock(producto, local = state.local) {
  const meta = estadoStock(producto, local);
  const stock = stockProducto(producto, local);
  const referencia = Math.max(producto.stockMinimo * 3, stock, 1);
  const ancho = Math.min(100, Math.round((stock / referencia) * 100));
  return `<div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
      <div class="h-full rounded-full ${meta.barra}" style="width:${ancho}%"></div>
    </div>`;
}

function badgeStock(producto, local = state.local) {
  const meta = estadoStock(producto, local);
  return `<span class="badge ${meta.badge}">
      <span class="h-1.5 w-1.5 rounded-full ${meta.dot}"></span>${meta.etiqueta}
    </span>`;
}

function imagenProducto(producto) {
  return imagenProductoSegura(producto?.imagen);
}

function miniaturaProducto(producto, clases = 'h-10 w-10', iconoClases = 'h-4 w-4', redondeo = 'rounded-lg') {
  const url = imagenProducto(producto);
  return `<span class="relative grid ${clases} shrink-0 place-items-center overflow-hidden ${redondeo} bg-slate-800/70 text-slate-400 ring-1 ring-inset ring-slate-700/60">
      ${url ? `<img src="${esc(url)}" alt="" loading="lazy" decoding="async" class="absolute inset-0 h-full w-full object-cover" onerror="this.remove()" />` : ''}
      ${icono(iconoCategoria(producto?.categoria), iconoClases)}
    </span>`;
}

function icono(nombre, clases = 'h-4 w-4') {
  return `<i data-lucide="${nombre}" class="${clases}" aria-hidden="true"></i>`;
}

function refrescarIconos() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    try {
      window.lucide.createIcons({ attrs: { 'stroke-width': 1.8 } });
    } catch {
      /* sin iconos si el CDN no está disponible */
    }
  }
}

function leerStorage(clave) {
  try {
    const raw = localStorage.getItem(clave);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function escribirStorage(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    toast('No se pudo guardar en el dispositivo. Revisa el espacio disponible.', 'error');
    return false;
  }
}

function normalizarProducto(p) {
  const stockLegacy = Math.max(0, Math.floor(numero(p?.stock)));
  const tieneLocales = p && (p.stockSanMartin !== undefined || p.stockDoralBaralt !== undefined);
  const stockSanMartin = tieneLocales
    ? Math.max(0, Math.floor(numero(p.stockSanMartin)))
    : stockLegacy;
  const stockDoralBaralt = tieneLocales
    ? Math.max(0, Math.floor(numero(p.stockDoralBaralt)))
    : 0;

  return {
    sku: String(p?.sku ?? '').trim().toUpperCase(),
    nombre: String(p?.nombre ?? 'Sin nombre').trim(),
    categoria: String(p?.categoria ?? 'Otros').trim() || 'Otros',
    modelo: String(p?.modelo ?? '').trim(),
    costoUsd: redondear(Math.max(0, numero(p?.costoUsd))),
    precioUsd: redondear(Math.max(0, numero(p?.precioUsd))),
    stock: stockSanMartin + stockDoralBaralt,
    stockSanMartin,
    stockDoralBaralt,
    stockMinimo: Math.max(0, Math.floor(numero(p?.stockMinimo))),
    imagen: imagenProductoSegura(p?.imagen),
  };
}

function imagenProductoSegura(valor) {
  const url = String(valor ?? '').trim();
  if (!url || url.length > 2000) return '';
  if (/^\s*javascript:/i.test(url)) return '';
  return url;
}

function normalizarProductosApi(lista) {
  const productos = [];
  const vistos = new Set();
  let invalidos = 0;

  for (const bruto of lista) {
    const producto = normalizarProducto(bruto);
    if (!producto.sku || !producto.nombre) {
      invalidos += 1;
      continue;
    }
    const clave = normalizar(producto.sku);
    if (vistos.has(clave)) {
      invalidos += 1;
      continue;
    }
    vistos.add(clave);
    productos.push(producto);
  }

  return { productos, invalidos };
}

function normalizarMovimiento(m) {
  const items = Array.isArray(m?.items)
    ? m.items.map((it) => ({
        sku: String(it?.sku ?? ''),
        nombre: String(it?.nombre ?? 'Producto'),
        cantidad: numero(it?.cantidad),
        precioUsd: redondear(numero(it?.precioUsd)),
        costoUsd: redondear(numero(it?.costoUsd)),
      }))
    : [];
  const localNorm = normalizarLocalId(m?.local);

  return {
    id: String(m?.id ?? uid()),
    tipo: ['venta', 'entrada', 'ajuste', 'creacion'].includes(m?.tipo) ? m.tipo : 'ajuste',
    local: localNorm && localNorm !== LOCAL_TODOS ? localNorm : '',
    numero: m?.numero ? String(m.numero) : '',
    fecha: m?.fecha ?? new Date().toISOString(),
    items,
    subtotal: redondear(numero(m?.subtotal)),
    descuento: redondear(numero(m?.descuento)),
    total: redondear(numero(m?.total)),
    costoTotal: redondear(numero(m?.costoTotal)),
    ganancia: redondear(numero(m?.ganancia)),
    metodoPago: String(m?.metodoPago ?? ''),
    cliente: String(m?.cliente ?? ''),
    nota: String(m?.nota ?? ''),
  };
}

function normalizarServicio(s) {
  const localNorm = normalizarLocalId(s?.local);
  const local = localNorm && localNorm !== LOCAL_TODOS ? localNorm : 'SanMartin';

  const servicioRaw = String(s?.servicio ?? '').trim();
  const servicio = SERVICIOS_OPCIONES.includes(servicioRaw)
    ? servicioRaw
    : (SERVICIOS_OPCIONES.find((opcion) => normalizar(opcion) === normalizar(servicioRaw)) || SERVICIOS_OPCIONES[0]);

  const estadoRaw = String(s?.estado ?? '').trim();
  const estado = ESTADOS_SERVICIO.find((e) => normalizar(e) === normalizar(estadoRaw)) || 'Pendiente';

  let fecha = s?.fecha;
  if (!fecha || Number.isNaN(new Date(fecha).getTime())) fecha = new Date().toISOString();
  fecha = new Date(fecha).toISOString();

  let fechaEntrega = '';
  if (estado === 'Entregado') {
    const raw = s?.fechaEntrega;
    fechaEntrega = raw && !Number.isNaN(new Date(raw).getTime())
      ? new Date(raw).toISOString()
      : '';
  }

  return {
    id: String(s?.id ?? '').trim(),
    fecha,
    local,
    cliente: String(s?.cliente ?? '').trim(),
    numeroCliente: String(s?.numeroCliente ?? '').trim(),
    telefonoEquipo: String(s?.telefonoEquipo ?? '').trim(),
    servicio,
    detalleExtra: servicio === 'Otro servicio' ? String(s?.detalleExtra ?? '').trim() : '',
    precioUsd: redondear(Math.max(0, numero(s?.precioUsd))),
    estado,
    fechaEntrega,
  };
}

/* -------------------------------------------------------------------------
   5. DATOS DEMO Y PERSISTENCIA
   ------------------------------------------------------------------------- */
function crearDemo() {
  const productos = SEED_PRODUCTOS.map((p) => {
    const total = Math.max(0, Math.floor(numero(p.stock)));
    const stockSanMartin = total > 0 ? Math.ceil(total / 2) : 0;
    return {
      ...p,
      stock: total,
      stockSanMartin,
      stockDoralBaralt: total - stockSanMartin,
    };
  });
  const porSku = new Map(productos.map((p) => [p.sku, p]));

  const ventas = VENTAS_DEMO.map((v, indice) => {
    const items = v.items
      .map(([sku, cantidad]) => {
        const p = porSku.get(sku);
        if (!p) return null;
        return {
          sku,
          nombre: p.nombre,
          cantidad,
          precioUsd: p.precioUsd,
          costoUsd: p.costoUsd,
        };
      })
      .filter(Boolean);
    const subtotal = redondear(items.reduce((s, it) => s + it.precioUsd * it.cantidad, 0));
    const costoTotal = redondear(items.reduce((s, it) => s + it.costoUsd * it.cantidad, 0));
    return {
      id: uid(),
      tipo: 'venta',
      local: indice % 2 === 0 ? 'SanMartin' : 'DoralBaralt',
      numero: '',
      fecha: new Date(Date.now() - v.mins * 60000).toISOString(),
      items,
      subtotal,
      descuento: 0,
      total: subtotal,
      costoTotal,
      ganancia: redondear(subtotal - costoTotal),
      metodoPago: v.metodo,
      cliente: v.cliente,
      nota: '',
    };
  });

  ventas.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  ventas.forEach((v, i) => {
    v.numero = 'VTA-' + String(i + 1).padStart(4, '0');
  });

  const entradas = ENTRADAS_DEMO.map((e) => {
    const p = porSku.get(e.sku);
    const cantidad = e.cantidad;
    return {
      id: uid(),
      tipo: 'entrada',
      local: e.local || 'SanMartin',
      numero: '',
      fecha: new Date(Date.now() - e.mins * 60000).toISOString(),
      items: [{
        sku: p.sku,
        nombre: p.nombre,
        cantidad,
        precioUsd: p.costoUsd,
        costoUsd: p.costoUsd,
      }],
      subtotal: redondear(p.costoUsd * cantidad),
      descuento: 0,
      total: redondear(p.costoUsd * cantidad),
      costoTotal: redondear(p.costoUsd * cantidad),
      ganancia: 0,
      metodoPago: '',
      cliente: '',
      nota: e.nota,
    };
  });

  const movimientos = [...ventas, ...entradas].sort(
    (a, b) => new Date(b.fecha) - new Date(a.fecha)
  );

  return {
    productos,
    movimientos,
    servicios: crearServiciosDemo(),
    config: { ...CONFIG_DEFAULT },
  };
}

function guardarDatos() {
  escribirStorage(STORAGE.productos, state.datos.productos);
  escribirStorage(STORAGE.movimientos, state.datos.movimientos);
  escribirStorage(STORAGE.servicios, state.datos.servicios || []);
  escribirStorage(STORAGE.config, state.datos.config);
  escribirStorage(STORAGE.origen, state.origenDatos);
}

function cargarConfigLocal() {
  const guardada = leerStorage(STORAGE.config);
  const base = {
    ...CONFIG_DEFAULT,
    ...(guardada && typeof guardada === 'object' ? guardada : {}),
  };
  const local = normalizarLocalId(base.local) || LOCAL_TODOS;
  const ventaLocalRaw = normalizarLocalId(base.ventaLocal);
  state.datos.config = {
    negocio: String(base.negocio || CONFIG_DEFAULT.negocio).trim().slice(0, 40) || CONFIG_DEFAULT.negocio,
    telefono: String(base.telefono || '').trim().slice(0, 30),
    tasa: Math.max(0, numero(base.tasa)),
    porPagina: [5, 10, 20, 50].includes(Number(base.porPagina)) ? Number(base.porPagina) : 10,
    local,
    ventaLocal: ventaLocalRaw && ventaLocalRaw !== LOCAL_TODOS ? ventaLocalRaw : 'SanMartin',
  };
}

function sincronizarLocalDesdeConfig() {
  state.local = normalizarLocalId(state.datos.config.local) || LOCAL_TODOS;
  const ventaLocal = normalizarLocalId(state.datos.config.ventaLocal);
  state.venta.local = ventaLocal && ventaLocal !== LOCAL_TODOS ? ventaLocal : 'SanMartin';
  if (state.local !== LOCAL_TODOS) state.venta.local = state.local;
}

function parseRepoGitHub(valor) {
  const limpio = String(valor ?? '')
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  const match = limpio.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:\/.*)?$/);
  if (!match) return null;
  return { owner: match[1], repo: match[2] };
}

function cargarGithubConfig() {
  const guardada = leerStorage(STORAGE.github);
  const base = { ...GITHUB_DEFAULT, ...(guardada && typeof guardada === 'object' ? guardada : {}) };
  const repo = parseRepoGitHub(base.repo);
  state.githubConfig = {
    repo: repo ? `${repo.owner}/${repo.repo}` : GITHUB_DEFAULT.repo,
    branch: String(base.branch || GITHUB_DEFAULT.branch).trim().slice(0, 80) || GITHUB_DEFAULT.branch,
    token: String(base.token || '').trim(),
  };
}

function guardarGithubConfig(form) {
  const fd = new FormData(form);
  const repo = parseRepoGitHub(fd.get('repo'));
  if (!repo) {
    mostrarErrorFormulario('#github-form-error', 'Escribe el repositorio como usuario/repositorio (ej. JesusMatuss/EduCalle24).');
    return;
  }
  const rama = String(fd.get('branch') || '').trim().slice(0, 80) || 'main';
  if (/\s/.test(rama)) {
    mostrarErrorFormulario('#github-form-error', 'La rama no puede contener espacios.');
    return;
  }
  const tokenNuevo = String(fd.get('token') || '').trim();
  const tokenFinal = tokenNuevo || state.githubConfig.token;
  if (!tokenFinal) {
    mostrarErrorFormulario('#github-form-error', 'Pega un token de GitHub con permiso de escritura en Contents.');
    return;
  }
  state.githubConfig = {
    repo: `${repo.owner}/${repo.repo}`,
    branch: rama,
    token: tokenFinal,
  };
  escribirStorage(STORAGE.github, state.githubConfig);
  render();
  toast('Conexión con GitHub guardada', 'ok', `Imágenes en ${CARPETA_IMAGENES}/ de ${repo.owner}/${repo.repo}`);
}

async function cargarDatos() {
  cargarGithubConfig();
  if (!API_URL) {
    const productosGuardados = leerStorage(STORAGE.productos);
    const movimientosGuardados = leerStorage(STORAGE.movimientos);
    const serviciosGuardados = leerStorage(STORAGE.servicios);
    cargarConfigLocal();
    const configPrevia = { ...state.datos.config };

    if (Array.isArray(productosGuardados)) {
      state.datos.productos = productosGuardados.map(normalizarProducto);
      state.datos.movimientos = Array.isArray(movimientosGuardados)
        ? movimientosGuardados.map(normalizarMovimiento)
        : [];
      state.datos.servicios = Array.isArray(serviciosGuardados)
        ? serviciosGuardados.map(normalizarServicio)
        : crearServiciosDemo();
    } else {
      const demo = crearDemo();
      state.datos.productos = demo.productos;
      state.datos.movimientos = demo.movimientos;
      state.datos.servicios = demo.servicios;
    }
    state.datos.config = configPrevia;

    state.modo = 'demo';
    state.origenDatos = 'demo';
    state.errorApi = '';
    sincronizarLocalDesdeConfig();
    guardarDatos();
    return;
  }

  try {
    const respuestaProductos = await apiGet('productos');
    if (!Array.isArray(respuestaProductos?.productos)) {
      throw new Error('La API no devolvió la lista de productos.');
    }
    state.apiVersion = Number(respuestaProductos.version) || 0;

    const { productos, invalidos } = normalizarProductosApi(respuestaProductos.productos);
    if (respuestaProductos.productos.length > 0 && productos.length === 0) {
      throw new Error(
        'La API respondió, pero ningún producto tiene un SKU válido. Revisa que la hoja "Inventario" tenga los encabezados alineados (ID_SKU, Producto, Precio_Venta_USD, Stock_Actual) o actualiza Code.gs con la versión incluida en el proyecto.'
      );
    }
    if (invalidos > 0) {
      console.warn(`Se ignoraron ${invalidos} fila(s) sin SKU o duplicadas al leer la API.`);
    }

    state.datos.productos = productos;

    const origenCache = leerStorage(STORAGE.origen);

    let movimientosServidor = null;
    try {
      const respuestaMovimientos = await apiGet('movimientos');
      if (Array.isArray(respuestaMovimientos?.movimientos)) {
        movimientosServidor = respuestaMovimientos.movimientos.map(normalizarMovimiento);
      }
    } catch (error) {
      console.warn('No se pudieron cargar los movimientos desde la API:', error);
    }

    if (movimientosServidor) {
      state.datos.movimientos = movimientosServidor;
    } else {
      const movimientosCache = leerStorage(STORAGE.movimientos);
      state.datos.movimientos = origenCache === 'api' && Array.isArray(movimientosCache)
        ? movimientosCache.map(normalizarMovimiento)
        : [];
    }

    let serviciosServidor = null;
    try {
      const respuestaServicios = await apiGet('servicios');
      if (Array.isArray(respuestaServicios?.servicios)) {
        serviciosServidor = respuestaServicios.servicios.map(normalizarServicio);
      }
    } catch (error) {
      console.warn('No se pudieron cargar los servicios técnicos desde la API:', error);
    }

    if (serviciosServidor) {
      state.datos.servicios = serviciosServidor;
    } else {
      const serviciosCache = leerStorage(STORAGE.servicios);
      state.datos.servicios = origenCache === 'api' && Array.isArray(serviciosCache)
        ? serviciosCache.map(normalizarServicio)
        : [];
    }

    cargarConfigLocal();
    sincronizarLocalDesdeConfig();
    state.modo = 'api';
    state.origenDatos = 'api';
    state.errorApi = '';
    guardarDatos();
  } catch (error) {
    console.error('Error al conectar con la API:', error);
    state.modo = 'offline';
    state.errorApi = error?.message || 'No se pudo conectar con la API.';

    const origenCache = leerStorage(STORAGE.origen);
    const productosCache = leerStorage(STORAGE.productos);
    const movimientosCache = leerStorage(STORAGE.movimientos);
    const serviciosCache = leerStorage(STORAGE.servicios);

    if (origenCache === 'api' && Array.isArray(productosCache)) {
      state.datos.productos = productosCache.map(normalizarProducto);
      state.datos.movimientos = Array.isArray(movimientosCache)
        ? movimientosCache.map(normalizarMovimiento)
        : [];
      state.datos.servicios = Array.isArray(serviciosCache)
        ? serviciosCache.map(normalizarServicio)
        : [];
      state.origenDatos = 'api';
    } else {
      state.datos.productos = [];
      state.datos.movimientos = [];
      state.datos.servicios = [];
      state.origenDatos = 'demo';
    }

    cargarConfigLocal();
    sincronizarLocalDesdeConfig();
  }
}

/* -------------------------------------------------------------------------
   6. CAPA API (Google Apps Script)
   ------------------------------------------------------------------------- */
async function fetchConTiempo(url, opciones = {}, limiteMs = 15000) {
  const controlador = new AbortController();
  const temporizador = window.setTimeout(() => controlador.abort(), limiteMs);
  try {
    return await fetch(url, { ...opciones, signal: controlador.signal });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('La API tardó demasiado en responder. Revisa tu conexión.');
    }
    if (error?.name === 'TypeError') {
      throw new Error('No se pudo conectar con el servidor. Revisa tu conexión y la URL de la API.');
    }
    throw error;
  } finally {
    window.clearTimeout(temporizador);
  }
}

async function apiGet(accion) {
  const separador = API_URL.includes('?') ? '&' : '?';
  const respuesta = await fetchConTiempo(`${API_URL}${separador}action=${encodeURIComponent(accion)}`, {
    method: 'GET',
    cache: 'no-store',
  });
  if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status} al consultar la API.`);
  const texto = await respuesta.text();
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('La API devolvió una respuesta que no es JSON.');
  }
  if (datos?.ok === false) throw new Error(datos.error || 'La API reportó un error.');
  return datos;
}

async function apiPost(accion, payload = {}) {
  const respuesta = await fetchConTiempo(API_URL, {
    method: 'POST',
    // text/plain evita el preflight CORS que Apps Script no maneja bien
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: accion, ...payload }),
    cache: 'no-store',
    redirect: 'follow',
  });
  if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status} al guardar los datos.`);
  const texto = await respuesta.text();
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('La API devolvió una respuesta que no es JSON.');
  }
  if (datos?.ok === false) throw new Error(datos.error || 'La API reportó un error al guardar.');
  return datos;
}

/* -------------------------------------------------------------------------
   7. CÁLCULOS
   ------------------------------------------------------------------------- */
function buscarProducto(sku) {
  return state.datos.productos.find((p) => p.sku === sku) || null;
}

function productosAlerta() {
  return state.datos.productos
    .filter((p) => stockProducto(p) <= p.stockMinimo)
    .sort((a, b) => {
      const sa = stockProducto(a);
      const sb = stockProducto(b);
      const ia = sa / Math.max(a.stockMinimo, 1);
      const ib = sb / Math.max(b.stockMinimo, 1);
      return ia - ib || a.nombre.localeCompare(b.nombre, 'es');
    });
}

function calcularEstadisticas(local = state.local) {
  const productos = state.datos.productos;
  const ventas = state.datos.movimientos.filter(
    (m) => m.tipo === 'venta' && coincideLocal(m.local, local)
  );
  const ahora = new Date();
  const inicioHoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const inicio7 = new Date(inicioHoy);
  inicio7.setDate(inicio7.getDate() - 6);

  const ventasHoy = ventas.filter((m) => new Date(m.fecha) >= inicioHoy);
  const ventas7 = ventas.filter((m) => new Date(m.fecha) >= inicio7);
  const ingresosHoy = redondear(ventasHoy.reduce((s, m) => s + m.total, 0));
  const ingresos7 = redondear(ventas7.reduce((s, m) => s + m.total, 0));
  const ganancia7 = redondear(ventas7.reduce((s, m) => s + (m.ganancia || 0), 0));
  const unidadesHoy = ventasHoy.reduce(
    (s, m) => s + m.items.reduce((si, it) => si + it.cantidad, 0),
    0
  );
  const valorCosto = redondear(
    productos.reduce((s, p) => s + p.costoUsd * stockProducto(p, local), 0)
  );
  const valorVenta = redondear(
    productos.reduce((s, p) => s + p.precioUsd * stockProducto(p, local), 0)
  );
  const margenPotencial = valorVenta > 0
    ? redondear(((valorVenta - valorCosto) / valorVenta) * 100)
    : 0;
  const unidades = productos.reduce((s, p) => s + stockProducto(p, local), 0);
  const bajos = productos.filter((p) => {
    const stock = stockProducto(p, local);
    return stock > 0 && stock <= p.stockMinimo;
  }).length;
  const agotados = productos.filter((p) => stockProducto(p, local) <= 0).length;
  const optimos = productos.length - bajos - agotados;

  return {
    totalProductos: productos.length,
    unidades,
    valorCosto,
    valorVenta,
    margenPotencial,
    ventasHoy: ventasHoy.length,
    ingresosHoy,
    unidadesHoy,
    ventas7: ventas7.length,
    ingresos7,
    ganancia7,
    bajos,
    agotados,
    optimos,
    alertas: bajos + agotados,
  };
}

function calcularEstadisticasServicios(local = state.local) {
  const servicios = state.datos.servicios.filter((s) => coincideLocal(s.local, local));
  const pendientes = servicios.filter((s) => s.estado === 'Pendiente').length;
  const listos = servicios.filter((s) => s.estado === 'Listo').length;
  const entregados = servicios.filter((s) => s.estado === 'Entregado').length;
  const ingresosEntregados = redondear(
    servicios
      .filter((s) => s.estado === 'Entregado')
      .reduce((sum, s) => sum + s.precioUsd, 0)
  );

  return {
    total: servicios.length,
    pendientes,
    listos,
    entregados,
    activos: pendientes + listos,
    ingresosEntregados,
  };
}

function datosTendencia(dias = 7, local = state.local) {
  const ventas = state.datos.movimientos.filter(
    (m) => m.tipo === 'venta' && coincideLocal(m.local, local)
  );
  const resultado = [];
  for (let i = dias - 1; i >= 0; i--) {
    const inicio = new Date();
    inicio.setHours(0, 0, 0, 0);
    inicio.setDate(inicio.getDate() - i);
    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + 1);
    const ventasDia = ventas.filter((m) => {
      const f = new Date(m.fecha);
      return f >= inicio && f < fin;
    });
    const total = redondear(ventasDia.reduce((s, m) => s + m.total, 0));
    const etiqueta = capitalizar(
      inicio.toLocaleDateString('es-VE', { weekday: 'short' }).replace('.', '')
    );
    resultado.push({
      fecha: inicio,
      etiqueta,
      total,
      ventas: ventasDia.length,
      esHoy: i === 0,
    });
  }
  return resultado;
}

function distribucionCategorias(limite = 5, local = state.local) {
  const mapa = new Map();
  state.datos.productos.forEach((p) => {
    const unidades = stockProducto(p, local);
    if (unidades <= 0) return;
    const actual = mapa.get(p.categoria) || { categoria: p.categoria, unidades: 0, productos: 0 };
    actual.unidades += unidades;
    actual.productos += 1;
    mapa.set(p.categoria, actual);
  });

  const colores = ['#10b981', '#4ade80', '#a3e635', '#fbbf24', '#a78bfa', '#fb7185', '#94a3b8'];
  const lista = Array.from(mapa.values()).sort((a, b) => b.unidades - a.unidades);
  const total = lista.reduce((s, c) => s + c.unidades, 0);

  let visibles = lista.slice(0, limite).map((c, i) => ({
    ...c,
    color: colores[i % colores.length],
    porcentaje: total > 0 ? redondear((c.unidades / total) * 100) : 0,
  }));

  if (lista.length > limite) {
    const resto = lista.slice(limite);
    const unidades = resto.reduce((s, c) => s + c.unidades, 0);
    visibles = visibles.slice(0, limite - 1);
    visibles.push({
      categoria: `Otras (${resto.length})`,
      unidades,
      productos: resto.reduce((s, c) => s + c.productos, 0),
      color: colores[6],
      porcentaje: total > 0 ? redondear((unidades / total) * 100) : 0,
    });
  }

  return { items: visibles, total };
}

function topProductos(limite = 5, local = state.local) {
  const desde = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const mapa = new Map();
  state.datos.movimientos
    .filter((m) => m.tipo === 'venta' && coincideLocal(m.local, local) && new Date(m.fecha) >= desde)
    .forEach((m) => {
      m.items.forEach((it) => {
        const actual = mapa.get(it.sku) || {
          sku: it.sku,
          nombre: it.nombre,
          unidades: 0,
          ingresos: 0,
        };
        actual.unidades += it.cantidad;
        actual.ingresos = redondear(actual.ingresos + it.precioUsd * it.cantidad);
        mapa.set(it.sku, actual);
      });
    });
  return Array.from(mapa.values())
    .sort((a, b) => b.unidades - a.unidades || b.ingresos - a.ingresos)
    .slice(0, limite);
}

function productosFiltrados() {
  let lista = [...state.datos.productos];
  const busqueda = normalizar(state.filtros.busqueda);

  if (busqueda) {
    lista = lista.filter((p) =>
      normalizar(`${p.sku} ${p.nombre} ${p.categoria} ${p.modelo}`).includes(busqueda)
    );
  }
  if (state.filtros.categoria !== 'Todas') {
    lista = lista.filter((p) => p.categoria === state.filtros.categoria);
  }
  switch (state.filtros.estado) {
    case 'optimo':
      lista = lista.filter((p) => stockProducto(p) > p.stockMinimo);
      break;
    case 'bajo':
      lista = lista.filter((p) => {
        const stock = stockProducto(p);
        return stock > 0 && stock <= p.stockMinimo;
      });
      break;
    case 'agotado':
      lista = lista.filter((p) => stockProducto(p) <= 0);
      break;
    case 'alertas':
      lista = lista.filter((p) => stockProducto(p) <= p.stockMinimo);
      break;
    default:
      break;
  }

  const orden = state.filtros.orden;
  const colisiones = (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' });
  lista.sort((a, b) => {
    switch (orden) {
      case 'nombre-desc': return colisiones(b.nombre, a.nombre);
      case 'stock-asc': return stockProducto(a) - stockProducto(b) || colisiones(a.nombre, b.nombre);
      case 'stock-desc': return stockProducto(b) - stockProducto(a) || colisiones(a.nombre, b.nombre);
      case 'precio-asc': return a.precioUsd - b.precioUsd;
      case 'precio-desc': return b.precioUsd - a.precioUsd;
      case 'categoria': return colisiones(a.categoria, b.categoria) || colisiones(a.nombre, b.nombre);
      default: return colisiones(a.nombre, b.nombre);
    }
  });
  return lista;
}

function categoriasDisponibles() {
  const set = new Set(CATEGORIAS_BASE);
  state.datos.productos.forEach((p) => set.add(p.categoria));
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
}

function movimientosFiltrados() {
  const base = state.datos.movimientos.filter((m) => coincideLocal(m.local));
  const lista = state.movFiltro === 'todos'
    ? [...base]
    : base.filter((m) => m.tipo === state.movFiltro);
  return lista.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

function serviciosFiltrados() {
  const busqueda = normalizar(state.servBusqueda);
  let lista = state.datos.servicios.filter((s) => coincideLocal(s.local));

  if (busqueda) {
    lista = lista.filter((s) => normalizar(
      `${s.id} ${s.cliente} ${s.numeroCliente} ${s.telefonoEquipo} ${s.servicio} ${s.detalleExtra}`
    ).includes(busqueda));
  }

  if (state.servFiltro !== 'todos') {
    lista = lista.filter((s) => s.estado === state.servFiltro);
  }

  return lista.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

function productosVenta() {
  let lista = [...state.datos.productos];
  const busqueda = normalizar(state.venta.busqueda);
  const local = localVenta();

  if (busqueda) {
    lista = lista.filter((p) =>
      normalizar(`${p.sku} ${p.nombre} ${p.categoria} ${p.modelo}`).includes(busqueda)
    );
  }
  if (state.venta.categoria !== 'Todas') {
    lista = lista.filter((p) => p.categoria === state.venta.categoria);
  }
  return lista.sort((a, b) => {
    const sa = stockProducto(a, local);
    const sb = stockProducto(b, local);
    if (sa > 0 && sb <= 0) return -1;
    if (sa <= 0 && sb > 0) return 1;
    return a.nombre.localeCompare(b.nombre, 'es');
  });
}

function itemsCarrito() {
  const local = localVenta();
  return state.carrito
    .map((item) => {
      const producto = buscarProducto(item.sku);
      if (!producto) return null;
      const cantidad = Math.min(item.cantidad, Math.max(stockProducto(producto, local), 0));
      return { producto, cantidad };
    })
    .filter((it) => it && it.cantidad > 0);
}

function totalesCarrito() {
  const items = itemsCarrito();
  const subtotal = redondear(
    items.reduce((s, it) => s + it.producto.precioUsd * it.cantidad, 0)
  );
  const costoTotal = redondear(
    items.reduce((s, it) => s + it.producto.costoUsd * it.cantidad, 0)
  );
  const descuento = redondear(Math.min(Math.max(state.venta.descuento || 0, 0), subtotal));
  const total = redondear(subtotal - descuento);
  const unidades = items.reduce((s, it) => s + it.cantidad, 0);

  return {
    items,
    subtotal,
    costoTotal,
    descuento,
    total,
    unidades,
    ganancia: redondear(total - costoTotal),
    tasa: Math.max(0, numero(state.datos.config.tasa)),
  };
}

function siguienteNumeroVenta() {
  const numeros = state.datos.movimientos
    .filter((m) => m.tipo === 'venta' && m.numero)
    .map((m) => Number.parseInt(String(m.numero).replace(/\D/g, ''), 10) || 0);
  return 'VTA-' + String(Math.max(0, ...numeros) + 1).padStart(4, '0');
}

function skuSugerido(categoria) {
  const prefijo = PREFIJOS_SKU[claveCategoria(categoria)] || 'ACC';
  const usados = state.datos.productos
    .map((p) => p.sku)
    .filter((sku) => new RegExp(`^${prefijo}-\\d+$`).test(sku))
    .map((sku) => Number.parseInt(sku.split('-')[1], 10))
    .filter((n) => Number.isFinite(n));
  const siguiente = Math.max(0, ...usados) + 1;
  return `${prefijo}-${String(siguiente).padStart(3, '0')}`;
}

/* -------------------------------------------------------------------------
   8. RENDERIZADO GENERAL
   ------------------------------------------------------------------------- */
const TITULOS_VISTA = {
  panel: {
    titulo: 'Panel de control',
    subtitulo: 'Resumen general de tu inventario y ventas',
  },
  inventario: {
    titulo: 'Inventario',
    subtitulo: 'Gestiona productos, precios y existencias',
  },
  ventas: {
    titulo: 'Punto de venta',
    subtitulo: 'Registra ventas rápidas y controla el stock',
  },
  servicios: {
    titulo: 'Servicios técnicos',
    subtitulo: 'Gestiona reparaciones y servicios del taller',
  },
  movimientos: {
    titulo: 'Movimientos',
    subtitulo: 'Historial de entradas, ventas y ajustes',
  },
  ajustes: {
    titulo: 'Ajustes',
    subtitulo: 'Configuración del negocio y de los datos',
  },
};

const ACENTOS = {
  emerald: {
    glow: 'bg-emerald-500/15',
    icono: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20',
  },
  mint: {
    glow: 'bg-green-400/15',
    icono: 'bg-green-500/10 text-green-300 ring-green-400/20',
  },
  lime: {
    glow: 'bg-lime-400/15',
    icono: 'bg-lime-500/10 text-lime-300 ring-lime-400/20',
  },
  amber: {
    glow: 'bg-amber-500/15',
    icono: 'bg-amber-500/10 text-amber-400 ring-amber-500/20',
  },
  rose: {
    glow: 'bg-rose-500/15',
    icono: 'bg-rose-500/10 text-rose-400 ring-rose-500/20',
  },
  violet: {
    glow: 'bg-violet-500/15',
    icono: 'bg-violet-500/10 text-violet-400 ring-violet-500/20',
  },
};

function renderShell() {
  const meta = TITULOS_VISTA[state.vista] || TITULOS_VISTA.panel;
  const stats = calcularEstadisticas();
  const servStats = calcularEstadisticasServicios();

  const titulo = $('#page-title');
  const subtitulo = $('#page-subtitle');
  if (titulo) titulo.textContent = meta.titulo;
  if (subtitulo) subtitulo.textContent = meta.subtitulo;
  document.title = `${meta.titulo} · ${state.datos.config.negocio || 'Eduardo Inventario'}`;

  $$('[data-input="local-global"]').forEach((select) => {
    select.value = state.local;
  });

  const localSidebar = $('#sidebar-local');
  if (localSidebar) localSidebar.textContent = nombreLocal(state.local);

  const negocio = $('#sidebar-negocio');
  if (negocio) negocio.textContent = state.datos.config.negocio || 'Eduardo Store';

  const valor = $('#sidebar-valor');
  if (valor) valor.textContent = fmtUsd(stats.valorCosto);

  const unidades = $('#sidebar-unidades');
  if (unidades) unidades.textContent = `${fmtNum(stats.unidades)} unidades`;

  const badge = $('#nav-badge-stock');
  if (badge) {
    badge.textContent = stats.alertas;
    badge.classList.toggle('hidden', stats.alertas === 0);
  }

  const badgeServicios = $('#nav-badge-servicios');
  if (badgeServicios) {
    badgeServicios.textContent = servStats.activos;
    badgeServicios.classList.toggle('hidden', servStats.activos === 0);
  }

  const topAlertas = $('#top-alertas-count');
  if (topAlertas) {
    topAlertas.textContent = stats.alertas;
    topAlertas.classList.toggle('hidden', stats.alertas === 0);
  }

  $$('#sidebar .nav-item').forEach((item) => {
    const activo = item.dataset.nav === state.vista;
    item.classList.toggle('is-active', activo);
    if (activo) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });

  const env = $('#env-badge');
  if (env) {
    if (state.modo === 'api') {
      env.innerHTML = `<span class="badge bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/20">${icono('cloud', 'h-3 w-3')} API conectada</span>`;
    } else if (state.modo === 'offline') {
      env.innerHTML = `<span class="badge bg-amber-500/10 text-amber-300 ring-1 ring-inset ring-amber-500/20">${icono('wifi-off', 'h-3 w-3')} Sin conexión</span>`;
    } else {
      env.innerHTML = `<span class="badge bg-slate-800/80 text-slate-300 ring-1 ring-inset ring-slate-700">${icono('database', 'h-3 w-3')} Demo local</span>`;
    }
  }

  const modo = $('#sidebar-modo');
  if (modo) {
    modo.textContent = state.modo === 'api'
      ? 'Conectado a Apps Script'
      : state.modo === 'offline'
        ? (state.origenDatos === 'api' ? 'Sin conexión · caché local' : 'Error de API · sin datos')
        : 'Modo demo local';
  }
  const punto = $('#sidebar-dot');
  if (punto) {
    punto.className = 'h-1.5 w-1.5 shrink-0 rounded-full ' + (
      state.modo === 'offline' ? 'bg-amber-400' : 'bg-emerald-400'
    );
  }

  const footerModo = $('#footer-modo');
  if (footerModo) {
    footerModo.textContent = state.modo === 'api'
      ? 'Datos sincronizados con tu hoja de cálculo'
      : state.modo === 'offline'
        ? (state.origenDatos === 'api' ? 'Mostrando la última copia local' : 'Sin datos locales disponibles')
        : 'Datos guardados en este dispositivo';
  }

  const fecha = $('#fecha-top');
  if (fecha) fecha.textContent = capitalizar(new Date().toLocaleDateString('es-VE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }));
}

function render() {
  renderShell();

  const activo = document.activeElement;
  const esCampoTexto = activo &&
    (activo.tagName === 'INPUT' || activo.tagName === 'TEXTAREA') &&
    activo.dataset &&
    activo.dataset.input;
  const foco = esCampoTexto
    ? {
        input: activo.dataset.input,
        inicio: typeof activo.selectionStart === 'number' ? activo.selectionStart : null,
        fin: typeof activo.selectionEnd === 'number' ? activo.selectionEnd : null,
      }
    : null;

  let contenido = '';
  switch (state.vista) {
    case 'inventario': contenido = vistaInventario(); break;
    case 'ventas': contenido = vistaVentas(); break;
    case 'servicios': contenido = vistaServicios(); break;
    case 'movimientos': contenido = vistaMovimientos(); break;
    case 'ajustes': contenido = vistaAjustes(); break;
    default: contenido = vistaPanel();
  }

  const aviso = state.modo === 'offline' ? bannerOffline() : '';
  const contenedor = $('#view');
  if (contenedor) contenedor.innerHTML = aviso + contenido;

  refrescarIconos();

  if (foco) {
    const input = document.querySelector(`[data-input="${foco.input}"]`);
    if (input && typeof input.focus === 'function') {
      input.focus();
      if (foco.inicio !== null && typeof input.setSelectionRange === 'function') {
        try {
          input.setSelectionRange(foco.inicio, foco.fin ?? foco.inicio);
        } catch {
          /* algunos tipos de input no permiten selección */
        }
      }
    }
  }

  configurarBarraCarrito();
}

function configurarBarraCarrito() {
  if (observadorCarrito) {
    observadorCarrito.disconnect();
    observadorCarrito = null;
  }

  const panel = document.querySelector('aside[aria-label="Carrito de venta"]');
  const barra = document.querySelector('[data-action="ir-carrito"]');
  const contenedor = barra?.closest('.fixed');
  if (!panel || !contenedor) return;

  const aplicarVisibilidad = (visible) => {
    contenedor.classList.toggle('translate-y-24', visible);
    contenedor.classList.toggle('opacity-0', visible);
    contenedor.classList.toggle('pointer-events-none', visible);
  };

  contenedor.classList.add('transition-all', 'duration-300');
  const rect = panel.getBoundingClientRect();
  if (rect.top < window.innerHeight - 80 && rect.bottom > 120) {
    aplicarVisibilidad(true);
  }

  if (!('IntersectionObserver' in window)) return;

  observadorCarrito = new IntersectionObserver((entradas) => {
    const visible = entradas.some(
      (entrada) => entrada.isIntersecting && entrada.intersectionRatio >= 0.18
    );
    aplicarVisibilidad(visible);
  }, { threshold: [0, 0.18, 0.5] });

  observadorCarrito.observe(panel);
}

function bannerOffline() {
  const hayCache = state.origenDatos === 'api';
  return `<div class="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex items-start gap-3">
      <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-500/25">
        ${icono('wifi-off', 'h-4 w-4')}
      </span>
      <div>
        <p class="text-sm font-semibold text-amber-100">No se pudieron cargar los datos de la API</p>
        <p class="mt-0.5 text-xs leading-relaxed text-amber-200/60">${hayCache ? 'Se muestran los últimos datos guardados en este dispositivo. Los cambios nuevos podrían no sincronizarse.' : 'No hay una copia local disponible. Revisa tu Apps Script y vuelve a intentar.'} ${esc(state.errorApi)}</p>
      </div>
    </div>
    <button type="button" data-action="recargar" class="btn btn-secondary btn-sm shrink-0">
      ${icono('refresh-cw', 'h-3.5 w-3.5')} Reintentar
    </button>
  </div>`;
}

function cabeceraCard(titulo, subtitulo, extra = '') {
  return `<div class="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h3 class="font-display text-sm font-bold text-white sm:text-base">${titulo}</h3>
      <p class="mt-0.5 text-xs text-slate-500">${subtitulo}</p>
    </div>
    ${extra}
  </div>`;
}

function estadoVacio({ iconoNombre = 'package-search', titulo, texto, accion = '' }) {
  return `<div class="flex flex-col items-center justify-center px-6 py-12 text-center">
    <span class="grid h-14 w-14 place-items-center rounded-2xl border border-slate-800 bg-slate-900/70 text-slate-600">
      ${icono(iconoNombre, 'h-6 w-6')}
    </span>
    <p class="mt-4 text-sm font-semibold text-slate-200">${titulo}</p>
    <p class="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">${texto}</p>
    ${accion ? `<div class="mt-4">${accion}</div>` : ''}
  </div>`;
}

function saludoActual() {
  const hora = new Date().getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/* -------------------------------------------------------------------------
   9. VISTA PANEL
   ------------------------------------------------------------------------- */
function tarjetaKpi({ etiqueta, valor, detalle, iconoNombre, acento }) {
  const color = ACENTOS[acento] || ACENTOS.mint;
  return `<article class="card relative overflow-hidden p-5">
    <div class="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full ${color.glow} blur-2xl" aria-hidden="true"></div>
    <div class="relative flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">${etiqueta}</p>
        <p class="mt-2 truncate font-display text-[26px] font-bold leading-none tracking-tight text-white tabular-nums">${valor}</p>
      </div>
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${color.icono}">
        ${icono(iconoNombre, 'h-5 w-5')}
      </span>
    </div>
    <div class="relative mt-4 flex items-center gap-2 text-[11px] text-slate-500">${detalle}</div>
  </article>`;
}

function vistaPanel() {
  const stats = calcularEstadisticas();
  const servStats = calcularEstadisticasServicios();
  const tendencia = datosTendencia(7);
  const categorias = distribucionCategorias(5);
  const alertas = productosAlerta();
  const top = topProductos(5);
  const recientes = [...state.datos.movimientos]
    .filter((m) => coincideLocal(m.local))
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 7);
  const totalSemana = redondear(tendencia.reduce((s, d) => s + d.total, 0));
  const nombreLocalActivo = nombreLocal(state.local, 'Todos los locales');

  const kpiAlertas = stats.totalProductos === 0
    ? tarjetaKpi({
        etiqueta: 'Alertas de stock',
        valor: 'Sin inventario',
        detalle: `<span class="text-slate-400">Agrega productos o conecta tu hoja</span>`,
        iconoNombre: 'package-search',
        acento: 'mint',
      })
    : stats.alertas === 0
      ? tarjetaKpi({
          etiqueta: 'Alertas de stock',
          valor: 'Todo en orden',
          detalle: `<span class="inline-flex items-center gap-1 text-green-400">${icono('circle-check', 'h-3 w-3')} Stock saludable</span>`,
          iconoNombre: 'badge-check',
          acento: 'emerald',
        })
      : tarjetaKpi({
          etiqueta: 'Alertas de stock',
          valor: String(stats.alertas),
          detalle: `<span class="${stats.agotados > 0 ? 'text-rose-400' : 'text-amber-400'}">${stats.agotados} agotados</span><span class="text-slate-700">·</span><span>${stats.bajos} bajos</span>`,
          iconoNombre: 'alert-triangle',
          acento: stats.agotados > 0 ? 'rose' : 'amber',
        });

  return `<div class="animate-in space-y-5">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">${saludoActual()}</p>
        <h2 class="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">Tu tienda, de un vistazo</h2>
        <p class="mt-1 text-sm text-slate-500">Controla el pulso de tu tienda en <span class="font-medium text-emerald-300">${esc(nombreLocalActivo)}</span> y cierra ventas sin salir del panel.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" data-action="nuevo-producto" class="btn btn-secondary">
          ${icono('package-plus', 'h-4 w-4')} Agregar producto
        </button>
        <button type="button" data-action="nueva-venta" class="btn btn-primary">
          ${icono('shopping-cart', 'h-4 w-4')} Nueva venta
        </button>
      </div>
    </div>

    ${stats.alertas > 0 ? `<div class="flex flex-col gap-3 rounded-2xl border border-amber-500/25 bg-gradient-to-r from-amber-500/[0.09] via-amber-500/[0.05] to-rose-500/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-start gap-3">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-500/25">
          ${icono('alert-triangle', 'h-5 w-5')}
        </span>
        <div>
          <p class="text-sm font-semibold text-amber-100">${stats.alertas} producto${stats.alertas === 1 ? '' : 's'} requiere${stats.alertas === 1 ? '' : 'n'} tu atención en ${esc(nombreLocalActivo)}</p>
          <p class="mt-0.5 text-xs text-amber-200/60">${stats.agotados} agotado${stats.agotados === 1 ? '' : 's'} y ${stats.bajos} con stock bajo. Repón antes de la próxima venta.</p>
        </div>
      </div>
      <button type="button" data-action="alertas" class="btn btn-secondary btn-sm shrink-0">
        Revisar inventario ${icono('arrow-right', 'h-3.5 w-3.5')}
      </button>
    </div>` : ''}

    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores principales">
      ${tarjetaKpi({
        etiqueta: 'Ventas de hoy',
        valor: fmtUsd(stats.ingresosHoy),
        detalle: `<span class="text-emerald-400">${stats.ventasHoy} venta${stats.ventasHoy === 1 ? '' : 's'}</span><span class="text-slate-700">·</span><span>${stats.unidadesHoy} artículos</span>`,
        iconoNombre: 'trending-up',
        acento: 'emerald',
      })}
      ${tarjetaKpi({
        etiqueta: 'Ingresos · 7 días',
        valor: fmtUsd(stats.ingresos7),
        detalle: `<span>Ganancia estimada</span><span class="ml-auto font-semibold text-emerald-400">${fmtUsd(stats.ganancia7)}</span>`,
        iconoNombre: 'wallet',
        acento: 'mint',
      })}
      ${tarjetaKpi({
        etiqueta: 'Valor del inventario',
        valor: fmtUsd(stats.valorCosto),
        detalle: `<span>${fmtNum(stats.unidades)} unidades</span><span class="ml-auto">Margen potencial <strong class="text-emerald-300">${fmtPorcentaje(stats.margenPotencial)}</strong></span>`,
        iconoNombre: 'boxes',
        acento: 'violet',
      })}
      ${kpiAlertas}
    </section>

    <section class="card p-4 sm:p-5" aria-label="Resumen de servicios técnicos">
      <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime-500/10 text-lime-300 ring-1 ring-inset ring-lime-400/20">
            ${icono('wrench', 'h-5 w-5')}
          </span>
          <div>
            <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Servicios técnicos · ${esc(nombreLocalActivo)}</p>
            <p class="mt-1 font-display text-xl font-bold tracking-tight text-white">Ingresos entregados: <span class="text-emerald-300">${fmtUsd(servStats.ingresosEntregados)}</span></p>
            <p class="mt-1 text-xs text-slate-500">
              <span class="font-semibold text-amber-300">${servStats.pendientes} pendientes</span>
              <span class="text-slate-700">·</span>
              <span class="font-semibold text-lime-300">${servStats.listos} listos</span>
              <span class="text-slate-700">·</span>
              <span class="font-semibold text-emerald-300">${servStats.entregados} entregados</span>
              <span class="text-slate-700">·</span>
              <span>${servStats.total} en total</span>
            </p>
          </div>
        </div>
        <button type="button" data-nav="servicios" class="btn btn-secondary btn-sm self-start xl:self-auto">
          ${icono('wrench', 'h-3.5 w-3.5')} Gestionar servicios ${icono('arrow-right', 'h-3.5 w-3.5')}
        </button>
      </div>
    </section>

    <section class="grid gap-4 xl:grid-cols-3">
      <div class="card p-5 xl:col-span-2">
        ${cabeceraCard(
          'Ingresos de la semana',
          'Últimos 7 días · USD',
          `<div class="text-right"><p class="text-[10px] uppercase tracking-wider text-slate-500">Total</p><p class="font-display text-lg font-bold tabular-nums text-emerald-300">${fmtUsd(totalSemana)}</p></div>`
        )}
        ${graficoTendencia(tendencia, totalSemana)}
      </div>
      <div class="card p-5">
        ${cabeceraCard('Inventario por categoría', 'Unidades disponibles')}
        ${graficoCategorias(categorias)}
      </div>
    </section>

    <section class="grid gap-4 xl:grid-cols-3">
      <div class="card overflow-hidden xl:col-span-2">
        <div class="p-5 pb-4">
          ${cabeceraCard(
            'Stock crítico',
            `${alertas.length} producto${alertas.length === 1 ? '' : 's'} en o bajo el mínimo`,
            `<button type="button" data-action="alertas" class="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300">Ver todo ${icono('arrow-right', 'h-3.5 w-3.5')}</button>`
          )}
        </div>
        ${listaAlertasPanel(alertas)}
      </div>
      <div class="card p-5">
        ${cabeceraCard('Más vendidos', 'Últimos 30 días')}
        ${listaTopProductos(top)}
      </div>
    </section>

    <section class="card overflow-hidden">
      <div class="p-5 pb-4">
        ${cabeceraCard(
          'Actividad reciente',
          'Últimos movimientos registrados',
          `<button type="button" data-nav="movimientos" class="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300">Ver historial ${icono('arrow-right', 'h-3.5 w-3.5')}</button>`
        )}
      </div>
      ${actividadReciente(recientes)}
    </section>
  </div>`;
}

function graficoTendencia(tendencia, totalSemana) {
  const maximo = Math.max(...tendencia.map((d) => d.total), 1);
  return `<div class="mt-6">
    <div class="relative h-40">
      <div class="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
        ${[0, 1, 2, 3].map(() => '<div class="border-t border-dashed border-slate-800/50"></div>').join('')}
      </div>
      <div class="relative flex h-full items-end gap-1.5 sm:gap-3">
        ${tendencia.map((d, i) => {
          const porcentaje = d.total > 0 ? Math.max(6, Math.round((d.total / maximo) * 100)) : 2;
          return `<div class="group relative flex h-full flex-1 flex-col items-center justify-end">
            <div class="relative w-full max-w-9" style="height:${porcentaje}%">
              <div class="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] font-semibold text-white shadow-xl group-hover:block">
                ${fmtUsd(d.total)} <span class="font-normal text-slate-400">· ${d.ventas} ventas</span>
              </div>
              <div class="chart-bar h-full w-full rounded-t-md transition-colors ${d.esHoy
                ? 'bg-gradient-to-t from-emerald-500/80 to-emerald-300'
                : d.total > 0
                  ? 'bg-gradient-to-t from-slate-700 to-slate-600 group-hover:from-emerald-500/70 group-hover:to-emerald-400/90'
                  : 'bg-slate-800'}" style="animation-delay:${i * 50}ms"></div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
    <div class="mt-2 flex gap-1.5 sm:gap-3">
      ${tendencia.map((d) => `<div class="flex-1 text-center">
        <p class="text-[10px] font-medium uppercase tracking-wider ${d.esHoy ? 'text-emerald-300' : 'text-slate-500'}">${d.esHoy ? 'Hoy' : d.etiqueta}</p>
      </div>`).join('')}
    </div>
    ${totalSemana === 0 ? '<p class="mt-4 text-center text-xs text-slate-500">Aún no hay ventas registradas esta semana.</p>' : ''}
  </div>`;
}

function graficoCategorias({ items, total }) {
  if (!total) {
    return estadoVacio({
      iconoNombre: 'boxes',
      titulo: 'Sin unidades en stock',
      texto: 'Cuando registres productos con existencias verás aquí la distribución por categoría.',
    });
  }

  let acumulado = 0;
  const segmentos = items.map((c) => {
    const inicio = (acumulado / total) * 360;
    acumulado += c.unidades;
    const fin = (acumulado / total) * 360;
    return `${c.color} ${inicio}deg ${fin}deg`;
  });

  return `<div class="mt-5 flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
    <div class="relative h-36 w-36 shrink-0 rounded-full" style="background:conic-gradient(${segmentos.join(',')})">
      <div class="absolute inset-[18px] rounded-full bg-slate-900 ring-1 ring-slate-800"></div>
      <div class="absolute inset-0 grid place-items-center text-center">
        <div>
          <p class="font-display text-xl font-bold tabular-nums text-white">${fmtNum(total)}</p>
          <p class="text-[9px] uppercase tracking-[0.14em] text-slate-500">unidades</p>
        </div>
      </div>
    </div>
    <ul class="w-full min-w-0 flex-1 space-y-2.5">
      ${items.map((c) => `<li class="flex items-center gap-2 text-xs">
        <span class="h-2 w-2 shrink-0 rounded-full" style="background:${c.color}"></span>
        <span class="min-w-0 flex-1 truncate text-slate-400">${esc(c.categoria)}</span>
        <span class="shrink-0 font-semibold tabular-nums text-slate-200">${fmtNum(c.unidades)}</span>
        <span class="w-12 shrink-0 text-right tabular-nums text-slate-500">${fmtPorcentaje(c.porcentaje)}</span>
      </li>`).join('')}
    </ul>
  </div>`;
}

function listaAlertasPanel(alertas) {
  if (!state.datos.productos.length) {
    return estadoVacio({
      iconoNombre: 'package-search',
      titulo: 'Sin productos en el inventario',
      texto: 'Agrega productos para empezar a controlar el stock y las alertas.',
      accion: `<button type="button" data-action="nuevo-producto" class="btn btn-secondary btn-sm">${icono('plus', 'h-3.5 w-3.5')} Agregar producto</button>`,
    });
  }
  if (!alertas.length) {
    return estadoVacio({
      iconoNombre: 'badge-check',
      titulo: 'Todo el stock está en orden',
      texto: 'Ningún producto está por debajo de su stock mínimo.',
    });
  }

  return `<div class="divide-y divide-slate-800/60 border-t border-slate-800/60">
    ${alertas.slice(0, 5).map((p) => {
      const meta = estadoStock(p);
      const stock = stockProducto(p);
      return `<div class="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-800/20 sm:px-5">
        ${miniaturaProducto(p, 'h-9 w-9', 'h-4 w-4')}
        <div class="min-w-0 flex-1">
          <p class="truncate text-xs font-semibold text-slate-100 sm:text-sm">${esc(p.nombre)}</p>
          <p class="mt-0.5 truncate text-[11px] text-slate-500">${esc(p.sku)} · mínimo ${p.stockMinimo}</p>
        </div>
        <div class="hidden w-24 shrink-0 sm:block">${fileteStock(p)}</div>
        <span class="badge shrink-0 ${meta.badge}">
          <span class="h-1.5 w-1.5 rounded-full ${meta.dot}"></span>${stock} uds.
        </span>
        <button type="button" data-action="reabastecer" data-sku="${esc(p.sku)}" class="icon-btn shrink-0" title="Reabastecer ${esc(p.nombre)}" aria-label="Reabastecer ${esc(p.nombre)}">
          ${icono('package-plus', 'h-4 w-4')}
        </button>
      </div>`;
    }).join('')}
  </div>`;
}

function listaTopProductos(top) {
  if (!top.length) {
    return estadoVacio({
      iconoNombre: 'trending-up',
      titulo: 'Sin ventas todavía',
      texto: 'Los productos que más vendas aparecerán aquí.',
    });
  }
  const maximo = Math.max(...top.map((p) => p.unidades), 1);
  return `<ol class="mt-5 space-y-3.5">
    ${top.map((p, i) => `<li>
      <div class="flex items-center gap-2.5">
        <span class="grid h-5 w-5 shrink-0 place-items-center rounded-md ${i === 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800 text-slate-500'} text-[10px] font-bold">${i + 1}</span>
        <p class="min-w-0 flex-1 truncate text-xs font-medium text-slate-200">${esc(p.nombre)}</p>
        <p class="shrink-0 text-[11px] font-semibold tabular-nums text-slate-300">${fmtNum(p.unidades)} uds.</p>
      </div>
      <div class="mt-1.5 flex items-center gap-2 pl-7">
        <div class="h-1 flex-1 overflow-hidden rounded-full bg-slate-800">
          <div class="h-full rounded-full bg-gradient-to-r from-emerald-500/70 to-emerald-400" style="width:${Math.max(6, Math.round((p.unidades / maximo) * 100))}%"></div>
        </div>
        <span class="w-16 shrink-0 text-right text-[10px] tabular-nums text-slate-500">${fmtUsd(p.ingresos)}</span>
      </div>
    </li>`).join('')}
  </ol>`;
}

function actividadReciente(movimientos) {
  if (!movimientos.length) {
    return estadoVacio({
      iconoNombre: 'arrow-left-right',
      titulo: 'Sin movimientos',
      texto: 'Las ventas, entradas y ajustes de inventario se verán aquí.',
    });
  }

  return `<div class="divide-y divide-slate-800/60 border-t border-slate-800/60">
    ${movimientos.map((m) => {
      const meta = TIPO_META[m.tipo] || TIPO_META.ajuste;
      const primero = m.items[0];
      const extra = m.items.length - 1;
      const titulo = primero
        ? `${esc(primero.nombre)}${extra > 0 ? ` <span class="font-normal text-slate-500">+${extra} más</span>` : ''}`
        : 'Movimiento de inventario';
      const unidades = m.items.reduce((s, it) => s + Math.abs(it.cantidad), 0);
      const monto = m.tipo === 'venta'
        ? `<span class="text-emerald-400">+${fmtUsd(m.total)}</span>`
        : m.tipo === 'entrada'
          ? `<span class="text-slate-400">${fmtUsd(m.total)}</span>`
          : '<span class="text-slate-600">—</span>';
      return `<button type="button" data-nav="movimientos" class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-800/25 sm:px-5">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${meta.circulo}">
          ${icono(meta.icono, 'h-4 w-4')}
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-xs font-semibold text-slate-200 sm:text-sm">${titulo}</p>
          <p class="mt-0.5 truncate text-[11px] text-slate-500">${meta.etiqueta}${m.numero ? ' · ' + esc(m.numero) : ''}${m.local ? ' · ' + esc(nombreLocalCorto(m.local)) : ''} · ${fechaRelativa(m.fecha)}</p>
        </div>
        <div class="shrink-0 text-right">
          <p class="text-xs font-semibold tabular-nums">${monto}</p>
          <p class="text-[10px] text-slate-500">${fmtNum(unidades)} art.</p>
        </div>
      </button>`;
    }).join('')}
  </div>`;
}

/* -------------------------------------------------------------------------
   10. VISTA INVENTARIO
   ------------------------------------------------------------------------- */
function vistaInventario() {
  const stats = calcularEstadisticas();
  const filtrados = productosFiltrados();
  const porPagina = Number(state.datos.config.porPagina) || 10;
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  state.filtros.pagina = Math.min(Math.max(1, state.filtros.pagina), totalPaginas);
  const pagina = state.filtros.pagina;
  const visibles = filtrados.slice((pagina - 1) * porPagina, pagina * porPagina);

  const chipEstado = (clave, etiqueta, cantidad, clases = '') => {
    const activo = state.filtros.estado === clave;
    return `<button type="button" data-action="filtrar-estado" data-estado="${clave}" class="chip ${activo ? 'is-active' : ''}">
      <span class="${clases}">${etiqueta}</span>
      <span class="rounded-full bg-slate-800 px-1.5 text-[10px] font-bold tabular-nums ${activo ? 'bg-emerald-500/20 text-emerald-200' : 'text-slate-400'}">${cantidad}</span>
    </button>`;
  };

  const hayFiltros = Boolean(
    state.filtros.busqueda ||
    state.filtros.categoria !== 'Todas' ||
    state.filtros.estado !== 'todos' ||
    state.filtros.orden !== 'nombre-asc'
  );

  const toolbar = `<div class="card mb-4 p-2.5">
    <div class="flex flex-col gap-2 xl:flex-row xl:items-center xl:gap-2.5">
      <div class="relative min-w-0 xl:flex-1">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">${icono('search', 'h-3.5 w-3.5')}</span>
        <input type="search" class="field h-9 py-1.5 pl-9 text-xs ${state.filtros.busqueda ? 'pr-9' : ''}" data-input="buscar-inventario" value="${esc(state.filtros.busqueda)}" placeholder="Buscar producto, SKU o modelo…" aria-label="Buscar en el inventario" autocomplete="off" />
        ${state.filtros.busqueda ? `<button type="button" data-action="limpiar-busqueda" class="icon-btn absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" aria-label="Limpiar búsqueda">${icono('x', 'h-3.5 w-3.5')}</button>` : ''}
      </div>

      <div class="flex flex-wrap items-center gap-2 xl:flex-none">
        <select class="field h-9 min-w-[9.5rem] flex-1 py-1.5 text-xs sm:flex-none sm:w-[170px]" data-input="filtro-categoria" aria-label="Filtrar por categoría">
          <option value="Todas">Todas</option>
          ${categoriasDisponibles().map((c) => `<option value="${esc(c)}" ${state.filtros.categoria === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
        <select class="field h-9 min-w-[8.5rem] flex-1 py-1.5 text-xs sm:flex-none sm:w-[145px]" data-input="filtro-estado" aria-label="Filtrar por estado de stock">
          <option value="todos" ${state.filtros.estado === 'todos' ? 'selected' : ''}>Todo el stock</option>
          <option value="optimo" ${state.filtros.estado === 'optimo' ? 'selected' : ''}>Stock óptimo</option>
          <option value="bajo" ${state.filtros.estado === 'bajo' ? 'selected' : ''}>Stock bajo</option>
          <option value="agotado" ${state.filtros.estado === 'agotado' ? 'selected' : ''}>Agotados</option>
          <option value="alertas" ${state.filtros.estado === 'alertas' ? 'selected' : ''}>Requieren atención</option>
        </select>
        <select class="field h-9 min-w-[9rem] flex-1 py-1.5 text-xs sm:flex-none sm:w-[150px]" data-input="orden-inventario" aria-label="Ordenar productos">
          <option value="nombre-asc" ${state.filtros.orden === 'nombre-asc' ? 'selected' : ''}>Nombre A–Z</option>
          <option value="nombre-desc" ${state.filtros.orden === 'nombre-desc' ? 'selected' : ''}>Nombre Z–A</option>
          <option value="stock-asc" ${state.filtros.orden === 'stock-asc' ? 'selected' : ''}>Menor stock</option>
          <option value="stock-desc" ${state.filtros.orden === 'stock-desc' ? 'selected' : ''}>Mayor stock</option>
          <option value="precio-asc" ${state.filtros.orden === 'precio-asc' ? 'selected' : ''}>Menor precio</option>
          <option value="precio-desc" ${state.filtros.orden === 'precio-desc' ? 'selected' : ''}>Mayor precio</option>
          <option value="categoria" ${state.filtros.orden === 'categoria' ? 'selected' : ''}>Categoría</option>
        </select>
        ${hayFiltros ? `<button type="button" data-action="reset-filtros" class="icon-btn h-9 w-9 shrink-0 border border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-300 hover:bg-emerald-500/15 sm:ml-auto xl:ml-0" title="Limpiar filtros" aria-label="Limpiar todos los filtros">
          ${icono('rotate-ccw', 'h-3.5 w-3.5')}
        </button>` : ''}
      </div>
    </div>
  </div>`;

  let contenido = '';

  if (!state.datos.productos.length) {
    contenido = `<div class="card">${estadoVacio({
      iconoNombre: 'package-search',
      titulo: 'Tu inventario está vacío',
      texto: 'Agrega tu primer producto para empezar a controlar el stock y registrar ventas.',
      accion: `<button type="button" data-action="nuevo-producto" class="btn btn-primary">${icono('plus', 'h-4 w-4')} Agregar producto</button>`,
    })}</div>`;
  } else if (!filtrados.length) {
    contenido = `<div class="card">${estadoVacio({
      iconoNombre: 'search-x',
      titulo: 'No encontramos productos',
      texto: 'Prueba con otro término de búsqueda o cambia los filtros aplicados.',
      accion: `<button type="button" data-action="reset-filtros" class="btn btn-secondary">${icono('rotate-ccw', 'h-4 w-4')} Limpiar filtros</button>`,
    })}</div>`;
  } else {
    contenido = `<div class="card overflow-hidden">
      <div class="hidden overflow-x-auto lg:block">
        <table class="w-full min-w-[680px] text-sm xl:min-w-[900px]">
          <caption class="sr-only">Productos del inventario</caption>
          <thead class="table-head">
            <tr>
              <th scope="col" class="px-2 py-2.5 text-left">Producto</th>
              <th scope="col" class="hidden px-2 py-2.5 text-left xl:table-cell">Categoría</th>
              <th scope="col" class="min-w-[120px] px-2 py-2.5 text-left xl:min-w-[145px]">Stock</th>
              <th scope="col" class="px-2 py-2.5 text-right tabular-nums">Costo</th>
              <th scope="col" class="px-2 py-2.5 text-right tabular-nums">Precio</th>
              <th scope="col" class="hidden px-2 py-2.5 text-right tabular-nums xl:table-cell">Margen</th>
              <th scope="col" class="px-2 py-2.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            ${visibles.map((p) => filaInventario(p)).join('')}
          </tbody>
        </table>
      </div>
      <div class="space-y-3 p-3 lg:hidden">
        ${visibles.map((p) => tarjetaInventarioMovil(p)).join('')}
      </div>
      ${paginador(filtrados.length, pagina, porPagina, 'inventario')}
    </div>`;
  }

  return `<div class="animate-in space-y-4">
    <div class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div class="flex flex-wrap gap-2">
        ${chipEstado('todos', 'Todos', stats.totalProductos)}
        ${chipEstado('optimo', 'Óptimo', stats.optimos, 'text-green-400')}
        ${chipEstado('bajo', 'Bajo', stats.bajos, 'text-amber-400')}
        ${chipEstado('agotado', 'Agotados', stats.agotados, 'text-rose-400')}
      </div>
      <div class="flex flex-wrap gap-2 self-start lg:self-end xl:self-auto">
        <button type="button" data-action="exportar-csv" class="btn btn-secondary">
          ${icono('download', 'h-4 w-4')} Exportar CSV
        </button>
        <button type="button" data-action="nuevo-producto" class="btn btn-primary">
          ${icono('plus', 'h-4 w-4')} Nuevo producto
        </button>
      </div>
    </div>
    ${toolbar}
    ${contenido}
  </div>`;
}

function filaInventario(p) {
  const meta = estadoStock(p);
  const margen = p.precioUsd > 0
    ? redondear(((p.precioUsd - p.costoUsd) / p.precioUsd) * 100)
    : 0;
  const claseMargen = margen >= 30 ? 'text-emerald-400' : margen >= 10 ? 'text-amber-400' : 'text-rose-400';
  const gananciaUnidad = redondear(p.precioUsd - p.costoUsd);
  const stock = stockProducto(p);
  return `<tr class="group transition-colors hover:bg-slate-800/25">
    <td class="px-2 py-2.5">
      <div class="flex items-center gap-2.5">
        ${miniaturaProducto(p, 'h-9 w-9', 'h-4 w-4')}
        <div class="min-w-0">
          <p class="max-w-[220px] truncate text-[13px] font-semibold text-slate-100 xl:max-w-[300px] xl:text-sm" title="${esc(p.nombre)}">${esc(p.nombre)}</p>
          <p class="mt-0.5 truncate text-[11px] text-slate-500">
            <span class="font-mono">${esc(p.sku)}</span>${p.modelo ? ' · ' + esc(p.modelo) : ''}
          </p>
        </div>
      </div>
    </td>
    <td class="hidden px-2 py-2.5 xl:table-cell">
      <span class="badge bg-slate-800/80 text-slate-300 ring-1 ring-inset ring-slate-700/70">${esc(p.categoria)}</span>
    </td>
    <td class="min-w-[120px] px-2 py-2.5 xl:min-w-[145px]" title="San Martín: ${p.stockSanMartin} · DoralBaralt: ${p.stockDoralBaralt}">
      <div class="flex items-center justify-between gap-2">
        <span class="text-sm font-semibold tabular-nums ${meta.texto}">${stock}</span>
        ${badgeStock(p)}
      </div>
      <div class="mt-1 w-20 max-w-full xl:w-24">${fileteStock(p)}</div>
    </td>
    <td class="px-2 py-2.5 text-right text-xs tabular-nums text-slate-400">${fmtUsd(p.costoUsd)}</td>
    <td class="px-2 py-2.5 text-right text-sm font-semibold tabular-nums text-slate-100">${fmtUsd(p.precioUsd)}</td>
    <td class="hidden px-2 py-2.5 text-right xl:table-cell" title="Ganancia por unidad: ${fmtUsd(gananciaUnidad)}">
      <span class="text-xs font-semibold tabular-nums ${claseMargen}">${fmtPorcentaje(margen)}</span>
    </td>
    <td class="px-2 py-2.5">
      <div class="flex items-center justify-end gap-0.5">
        <button type="button" data-action="agregar-carrito" data-sku="${esc(p.sku)}" class="icon-btn h-8 w-8" title="Vender" aria-label="Vender ${esc(p.nombre)}" ${stock <= 0 ? 'disabled' : ''}>
          ${icono('shopping-cart', 'h-3.5 w-3.5')}
        </button>
        <button type="button" data-action="reabastecer" data-sku="${esc(p.sku)}" class="icon-btn h-8 w-8" title="Reabastecer" aria-label="Reabastecer ${esc(p.nombre)}">
          ${icono('package-plus', 'h-3.5 w-3.5')}
        </button>
        <button type="button" data-action="editar-producto" data-sku="${esc(p.sku)}" class="icon-btn h-8 w-8" title="Editar" aria-label="Editar ${esc(p.nombre)}">
          ${icono('pencil', 'h-3.5 w-3.5')}
        </button>
        <button type="button" data-action="eliminar-producto" data-sku="${esc(p.sku)}" class="icon-btn icon-btn-danger h-8 w-8" title="Eliminar" aria-label="Eliminar ${esc(p.nombre)}">
          ${icono('trash-2', 'h-3.5 w-3.5')}
        </button>
      </div>
    </td>
  </tr>`;
}

function tarjetaInventarioMovil(p) {
  const meta = estadoStock(p);
  const margen = p.precioUsd > 0
    ? redondear(((p.precioUsd - p.costoUsd) / p.precioUsd) * 100)
    : 0;
  const stock = stockProducto(p);
  return `<article class="rounded-xl border border-slate-800/80 bg-[#080c14]/35 p-3.5">
    <div class="flex items-start gap-3">
      ${miniaturaProducto(p, 'h-11 w-11', 'h-5 w-5', 'rounded-xl')}
      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-2">
          <p class="text-sm font-semibold leading-5 text-slate-100">${esc(p.nombre)}</p>
          ${badgeStock(p)}
        </div>
        <p class="mt-1 truncate text-[11px] text-slate-500">
          <span class="font-mono">${esc(p.sku)}</span> · ${esc(p.categoria)}${p.modelo ? ' · ' + esc(p.modelo) : ''}
        </p>
      </div>
    </div>
    <div class="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-800/60 bg-slate-900/40 p-2.5 text-center">
      <div>
        <p class="text-[9px] uppercase tracking-wider text-slate-500">Stock / mín.</p>
        <p class="mt-0.5 text-xs font-semibold tabular-nums ${meta.texto}">${stock} / ${p.stockMinimo}</p>
      </div>
      <div class="border-x border-slate-800/60">
        <p class="text-[9px] uppercase tracking-wider text-slate-500">Precio</p>
        <p class="mt-0.5 text-xs font-semibold tabular-nums text-slate-100">${fmtUsd(p.precioUsd)}</p>
      </div>
      <div>
        <p class="text-[9px] uppercase tracking-wider text-slate-500">Margen</p>
        <p class="mt-0.5 text-xs font-semibold tabular-nums ${margen >= 30 ? 'text-emerald-400' : margen >= 10 ? 'text-amber-400' : 'text-rose-400'}">${fmtPorcentaje(margen)}</p>
      </div>
    </div>
    <div class="mt-3 flex items-center gap-1.5">
      <button type="button" data-action="agregar-carrito" data-sku="${esc(p.sku)}" class="btn btn-secondary btn-sm flex-1" ${stock <= 0 ? 'disabled' : ''}>
        ${icono('shopping-cart', 'h-3.5 w-3.5')} Vender
      </button>
      <button type="button" data-action="editar-producto" data-sku="${esc(p.sku)}" class="btn btn-secondary btn-sm flex-1">
        ${icono('pencil', 'h-3.5 w-3.5')} Editar
      </button>
      <button type="button" data-action="reabastecer" data-sku="${esc(p.sku)}" class="icon-btn h-8 w-8" title="Reabastecer" aria-label="Reabastecer ${esc(p.nombre)}">
        ${icono('package-plus', 'h-4 w-4')}
      </button>
      <button type="button" data-action="eliminar-producto" data-sku="${esc(p.sku)}" class="icon-btn icon-btn-danger h-8 w-8" title="Eliminar" aria-label="Eliminar ${esc(p.nombre)}">
        ${icono('trash-2', 'h-4 w-4')}
      </button>
    </div>
  </article>`;
}

/* -------------------------------------------------------------------------
   11. VISTA PUNTO DE VENTA
   ------------------------------------------------------------------------- */
function selectorLocalVentaHTML() {
  const localV = localVenta();
  const bloqueado = state.local !== LOCAL_TODOS;
  return `<label class="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-2.5 py-1.5 text-xs" title="${bloqueado ? 'Cambia el local en el selector global para vender en otro local.' : 'Elige el local desde el que se descuenta el stock.'}">
    ${icono('map-pin', 'h-3.5 w-3.5 text-emerald-300')}
    <span class="text-slate-500">Vender en</span>
    <select data-input="local-venta" class="cursor-pointer bg-transparent text-xs font-semibold text-emerald-200 outline-none disabled:cursor-not-allowed" aria-label="Local de venta" ${bloqueado ? 'disabled' : ''}>
      ${LOCALES.map((l) => `<option value="${l.id}" ${localV === l.id ? 'selected' : ''} class="bg-slate-900 text-slate-100">${esc(l.nombre)}</option>`).join('')}
    </select>
  </label>`;
}

function vistaVentas() {
  const localV = localVenta();
  const stats = calcularEstadisticas(localV);
  const productos = productosVenta();
  const totales = totalesCarrito();
  const enCarrito = new Map(state.carrito.map((i) => [i.sku, i.cantidad]));
  const categorias = categoriasDisponibles();

  return `<div class="animate-fade space-y-4 pb-16 xl:pb-0">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        ${selectorLocalVentaHTML()}
        <span class="badge bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-500/20">
          ${icono('receipt', 'h-3 w-3')} Hoy: ${stats.ventasHoy} ventas · ${fmtUsd(stats.ingresosHoy)}
        </span>
        <span class="text-xs text-slate-500">El stock se descuenta del local seleccionado al cobrar.</span>
      </div>
      <button type="button" data-nav="movimientos" class="btn btn-secondary btn-sm self-start sm:self-auto">
        ${icono('arrow-left-right', 'h-3.5 w-3.5')} Ver movimientos
      </button>
    </div>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_370px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
      <section class="min-w-0 space-y-4">
        <div class="card space-y-3 p-3.5 sm:p-4">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">${icono('search', 'h-4 w-4')}</span>
            <input type="search" class="field pl-9 pr-9" data-input="buscar-venta" value="${esc(state.venta.busqueda)}" placeholder="Buscar producto para vender…" aria-label="Buscar producto para vender" autocomplete="off" />
            ${state.venta.busqueda ? `<button type="button" data-action="limpiar-busqueda-venta" class="icon-btn absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" aria-label="Limpiar búsqueda">${icono('x', 'h-3.5 w-3.5')}</button>` : ''}
          </div>
          <div class="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none sm:flex-wrap sm:overflow-visible" role="group" aria-label="Filtrar por categoría">
            <button type="button" data-action="categoria-venta" data-categoria="Todas" class="chip ${state.venta.categoria === 'Todas' ? 'is-active' : ''}">Todas</button>
            ${categorias.map((c) => `<button type="button" data-action="categoria-venta" data-categoria="${esc(c)}" class="chip ${state.venta.categoria === c ? 'is-active' : ''}">${esc(c)}</button>`).join('')}
          </div>
        </div>

        ${productos.length ? `<div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 2xl:grid-cols-4">
          ${productos.map((p) => tarjetaProductoVenta(p, enCarrito.get(p.sku) || 0)).join('')}
        </div>` : `<div class="card">${estadoVacio({
          iconoNombre: 'package-search',
          titulo: 'No hay productos para mostrar',
          texto: state.venta.busqueda || state.venta.categoria !== 'Todas'
            ? 'Prueba con otra búsqueda o categoría.'
            : 'Agrega productos al inventario para empezar a vender.',
          accion: state.venta.busqueda || state.venta.categoria !== 'Todas'
            ? `<button type="button" data-action="limpiar-busqueda-venta" class="btn btn-secondary btn-sm">Limpiar filtros</button>`
            : `<button type="button" data-action="nuevo-producto" class="btn btn-primary btn-sm">Agregar producto</button>`,
        })}</div>`}
      </section>

      <aside class="card h-fit scroll-mt-20 overflow-hidden xl:sticky xl:top-20" aria-label="Carrito de venta">
        <div class="flex items-center justify-between gap-2 border-b border-slate-800/70 px-4 py-3">
          <div class="flex items-center gap-2">
            <span class="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
              ${icono('shopping-cart', 'h-4 w-4')}
            </span>
            <h3 class="font-display text-sm font-bold text-white">Carrito</h3>
            <span class="badge bg-slate-800 text-slate-300">${totales.unidades} art.</span>
          </div>
          ${totales.items.length ? `<button type="button" data-action="limpiar-carrito" class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition hover:text-rose-400">${icono('trash-2', 'h-3 w-3')} Vaciar</button>` : ''}
        </div>

        ${totales.items.length ? cuerpoCarrito(totales) : `<div class="flex flex-col items-center px-6 py-10 text-center">
          <span class="grid h-14 w-14 place-items-center rounded-2xl border border-slate-800 bg-slate-900/70 text-slate-600">
            ${icono('shopping-cart', 'h-6 w-6')}
          </span>
          <p class="mt-3 text-sm font-semibold text-slate-200">Tu carrito está vacío</p>
          <p class="mt-1 text-xs leading-relaxed text-slate-500">Toca un producto del catálogo para agregarlo a la venta.</p>
        </div>`}
      </aside>
    </div>

    ${totales.items.length ? `<div class="fixed inset-x-4 bottom-4 z-30 xl:hidden">
      <button type="button" data-action="ir-carrito" class="flex w-full items-center gap-3 rounded-2xl border border-emerald-400/30 bg-slate-900/95 px-3.5 py-3 text-left shadow-2xl shadow-black/60 backdrop-blur-xl">
        <span class="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
          ${icono('shopping-cart', 'h-5 w-5')}
          <span class="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-emerald-500 px-1 text-[9px] font-bold text-slate-950">${totales.unidades}</span>
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-[10px] font-semibold uppercase tracking-wider text-emerald-400/80">Ver carrito</span>
          <span class="block truncate text-sm font-semibold text-slate-100">${totales.unidades} artículo${totales.unidades === 1 ? '' : 's'}</span>
        </span>
        <span class="font-display text-lg font-bold tabular-nums text-emerald-300">${fmtUsd(totales.total)}</span>
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-500 text-slate-950">${icono('arrow-right', 'h-4 w-4')}</span>
      </button>
    </div>` : ''}
  </div>`;
}

function tarjetaProductoVenta(p, cantidadEnCarrito) {
  const local = localVenta();
  const stock = stockProducto(p, local);
  const sinStock = stock <= 0;
  const meta = estadoStock(p, local);
  return `<button type="button" data-action="agregar-carrito" data-sku="${esc(p.sku)}" class="card hover-lift group relative flex flex-col p-3 text-left ${sinStock ? 'cursor-not-allowed opacity-45' : ''}" ${sinStock ? 'disabled' : ''} aria-label="Agregar ${esc(p.nombre)} al carrito">
    <div class="flex items-start justify-between gap-2">
      ${miniaturaProducto(p, 'h-14 w-14', 'h-6 w-6', 'rounded-xl')}
      <span class="badge ${sinStock ? 'bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/20' : 'bg-slate-800/80 text-slate-400'}">
        ${sinStock ? 'Agotado' : stock + ' disp.'}
      </span>
    </div>
    <p class="mt-3 line-clamp-2 min-h-[2.5rem] text-[13px] font-semibold leading-5 text-slate-100">${esc(p.nombre)}</p>
    <p class="mt-0.5 truncate text-[10px] text-slate-500">${esc(p.modelo || p.categoria)}</p>
    <div class="mt-3 flex items-end justify-between gap-2">
      <p class="font-display text-lg font-bold tabular-nums text-emerald-300">${fmtUsd(p.precioUsd)}</p>
      <span class="grid h-7 w-7 place-items-center rounded-lg ${cantidadEnCarrito > 0 ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400 group-hover:bg-emerald-500 group-hover:text-slate-950'} transition-colors">
        ${icono(cantidadEnCarrito > 0 ? 'check' : 'plus', 'h-3.5 w-3.5')}
      </span>
    </div>
    ${cantidadEnCarrito > 0 ? `<span class="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-slate-950 ring-2 ring-slate-950">${cantidadEnCarrito}</span>` : ''}
    ${!sinStock && stock <= p.stockMinimo ? `<span class="mt-2 inline-flex items-center gap-1 text-[10px] font-medium ${meta.texto}">${icono('alert-triangle', 'h-3 w-3')} Últimas ${stock} unidades</span>` : ''}
  </button>`;
}

function cuerpoCarrito(totales) {
  const tasa = totales.tasa;
  return `<div>
    <div class="max-h-[38vh] space-y-1 overflow-y-auto p-2.5 xl:max-h-[42vh]">
      ${totales.items.map(({ producto: p, cantidad }) => `<div class="rounded-xl px-2 py-2 transition-colors hover:bg-slate-800/30">
        <div class="flex items-start gap-2">
          ${miniaturaProducto(p, 'h-9 w-9', 'h-4 w-4')}
          <div class="min-w-0 flex-1">
            <p class="truncate text-xs font-semibold text-slate-100">${esc(p.nombre)}</p>
            <p class="mt-0.5 text-[10px] text-slate-500">${fmtUsd(p.precioUsd)} c/u · ${stockProducto(p, localVenta())} disponibles en ${esc(nombreLocalCorto(localVenta()))}</p>
          </div>
          <button type="button" data-action="cart-quitar" data-sku="${esc(p.sku)}" class="icon-btn h-6 w-6 shrink-0" title="Quitar del carrito" aria-label="Quitar ${esc(p.nombre)}">
            ${icono('x', 'h-3.5 w-3.5')}
          </button>
        </div>
        <div class="mt-2 flex items-center justify-between gap-2">
          <div class="flex items-center gap-0.5 rounded-lg border border-slate-700 bg-slate-950/60 p-0.5">
            <button type="button" data-action="cart-menos" data-sku="${esc(p.sku)}" class="grid h-6 w-6 place-items-center rounded-md text-slate-400 transition hover:bg-slate-800 hover:text-white" aria-label="Quitar una unidad">${icono('minus', 'h-3 w-3')}</button>
            <span class="w-7 text-center text-xs font-semibold tabular-nums text-slate-100">${cantidad}</span>
            <button type="button" data-action="cart-mas" data-sku="${esc(p.sku)}" class="grid h-6 w-6 place-items-center rounded-md text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-30" aria-label="Agregar una unidad" ${cantidad >= stockProducto(p, localVenta()) ? 'disabled' : ''}>${icono('plus', 'h-3 w-3')}</button>
          </div>
          <p class="text-sm font-semibold tabular-nums text-slate-100">${fmtUsd(p.precioUsd * cantidad)}</p>
        </div>
      </div>`).join('')}
    </div>

    <div class="space-y-3 border-t border-slate-800/70 p-4">
      <div class="space-y-1.5 text-xs">
        <div class="flex items-center justify-between text-slate-500">
          <span>Local de venta</span>
          <span class="font-semibold text-emerald-300">${esc(nombreLocal(localVenta()))}</span>
        </div>
        <div class="flex items-center justify-between text-slate-500">
          <span>Subtotal</span>
          <span class="tabular-nums text-slate-300" id="carrito-subtotal">${fmtUsd(totales.subtotal)}</span>
        </div>
        <div class="flex items-center justify-between gap-3">
          <label for="carrito-descuento" class="text-slate-500">Descuento (USD)</label>
          <div class="relative w-28">
            <span class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-500">$</span>
            <input id="carrito-descuento" type="number" inputmode="decimal" min="0" step="0.01" class="field py-1.5 pl-6 pr-2 text-right text-xs tabular-nums" data-input="descuento" value="${totales.descuento > 0 ? totales.descuento : ''}" placeholder="0,00" aria-label="Descuento en dólares" />
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
        <div class="flex items-end justify-between gap-2">
          <div>
            <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400/80">Total a cobrar</p>
            <p class="mt-0.5 font-display text-2xl font-bold tabular-nums text-white" id="carrito-total">${fmtUsd(totales.total)}</p>
          </div>
          <div class="text-right text-[10px] text-slate-500">
            <p id="carrito-bs" class="${tasa > 0 ? '' : 'hidden'}">${tasa > 0 ? fmtBs(totales.total * tasa) : ''}</p>
            <p class="mt-1">Ganancia: <span class="font-semibold text-emerald-400" id="carrito-ganancia">${fmtUsd(totales.ganancia)}</span></p>
          </div>
        </div>
        <p class="mt-2 hidden text-[10px] font-medium text-amber-300" id="carrito-aviso-descuento">El descuento supera el subtotal y se ajustó al máximo.</p>
      </div>

      <div class="grid gap-2.5">
        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Cliente (opcional)</span>
          <input type="text" class="field py-2 text-xs" data-input="cliente-venta" value="${esc(state.venta.cliente)}" placeholder="Nombre del cliente" maxlength="60" autocomplete="off" />
        </label>
        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Método de pago</span>
          <select class="field py-2 text-xs" data-input="metodo-venta" aria-label="Método de pago">
            ${METODOS_PAGO.map((m) => `<option value="${esc(m)}" ${state.venta.metodo === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
          </select>
        </label>
      </div>

      <button type="button" data-action="cobrar" class="btn btn-primary w-full py-3 text-sm" id="btn-cobrar">
        ${icono('receipt', 'h-4 w-4')} Cobrar <span id="btn-cobrar-total" class="tabular-nums">${fmtUsd(totales.total)}</span>
      </button>
      <p class="text-center text-[10px] text-slate-600">Se descontará el stock automáticamente al confirmar.</p>
    </div>
  </div>`;
}

function actualizarResumenCarrito() {
  const totales = totalesCarrito();
  const total = $('#carrito-total');
  const subtotal = $('#carrito-subtotal');
  const bs = $('#carrito-bs');
  const ganancia = $('#carrito-ganancia');
  const botonTotal = $('#btn-cobrar-total');
  const aviso = $('#carrito-aviso-descuento');

  if (subtotal) subtotal.textContent = fmtUsd(totales.subtotal);
  if (total) total.textContent = fmtUsd(totales.total);
  if (ganancia) ganancia.textContent = fmtUsd(totales.ganancia);
  if (botonTotal) botonTotal.textContent = fmtUsd(totales.total);
  if (bs) {
    if (totales.tasa > 0) {
      bs.classList.remove('hidden');
      bs.textContent = fmtBs(totales.total * totales.tasa);
    } else {
      bs.classList.add('hidden');
      bs.textContent = '';
    }
  }
  if (aviso) {
    const excedido = state.venta.descuento > totales.subtotal + 0.001;
    aviso.classList.toggle('hidden', !excedido);
  }
}

/* -------------------------------------------------------------------------
   12. VISTA MOVIMIENTOS
   ------------------------------------------------------------------------- */
function vistaMovimientos() {
  const todos = state.datos.movimientos.filter((m) => coincideLocal(m.local));
  const conteos = {
    todos: todos.length,
    venta: todos.filter((m) => m.tipo === 'venta').length,
    entrada: todos.filter((m) => m.tipo === 'entrada').length,
    ajuste: todos.filter((m) => m.tipo === 'ajuste').length,
    creacion: todos.filter((m) => m.tipo === 'creacion').length,
  };
  const filtrados = movimientosFiltrados();
  const porPagina = 12;
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  state.movPagina = Math.min(Math.max(1, state.movPagina), totalPaginas);
  const pagina = state.movPagina;
  const visibles = filtrados.slice((pagina - 1) * porPagina, pagina * porPagina);

  const filtros = [
    ['todos', 'Todos', conteos.todos],
    ['venta', 'Ventas', conteos.venta],
    ['entrada', 'Entradas', conteos.entrada],
    ['ajuste', 'Ajustes', conteos.ajuste],
    ['creacion', 'Creaciones', conteos.creacion],
  ];

  return `<div class="animate-in space-y-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap gap-2">
        ${filtros.map(([clave, etiqueta, cantidad]) => `<button type="button" data-action="filtrar-mov" data-tipo="${clave}" class="chip ${state.movFiltro === clave ? 'is-active' : ''}">
          ${etiqueta}
          <span class="rounded-full px-1.5 text-[10px] font-bold tabular-nums ${state.movFiltro === clave ? 'bg-emerald-500/20 text-emerald-200' : 'bg-slate-800 text-slate-400'}">${cantidad}</span>
        </button>`).join('')}
      </div>
      <p class="text-xs text-slate-500">${filtrados.length} movimiento${filtrados.length === 1 ? '' : 's'} · ${esc(nombreLocal(state.local))}</p>
    </div>

    ${filtrados.length ? `<div class="card overflow-hidden">
      <div class="hidden overflow-x-auto md:block">
        <table class="w-full min-w-[960px] text-sm">
          <caption class="sr-only">Historial de movimientos de inventario</caption>
          <thead class="table-head">
            <tr>
              <th scope="col" class="px-4 py-3 text-left">Fecha</th>
              <th scope="col" class="px-3 py-3 text-left">Tipo</th>
              <th scope="col" class="px-3 py-3 text-left">Local</th>
              <th scope="col" class="px-3 py-3 text-left">Detalle</th>
              <th scope="col" class="px-3 py-3 text-right">Unidades</th>
              <th scope="col" class="px-4 py-3 text-right">Monto</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            ${visibles.map((m) => filaMovimiento(m)).join('')}
          </tbody>
        </table>
      </div>
      <div class="space-y-2.5 p-3 md:hidden">
        ${visibles.map((m) => tarjetaMovimientoMovil(m)).join('')}
      </div>
      ${paginador(filtrados.length, pagina, porPagina, 'movimientos')}
    </div>` : `<div class="card">${estadoVacio({
      iconoNombre: 'arrow-left-right',
      titulo: 'Sin movimientos en este filtro',
      texto: state.movFiltro === 'todos'
        ? (state.local === LOCAL_TODOS
            ? 'Las ventas, entradas y ajustes de inventario aparecerán aquí.'
            : `No hay movimientos registrados en ${nombreLocal(state.local)}.`)
        : 'No hay movimientos de este tipo. Prueba con otro filtro.',
      accion: state.movFiltro !== 'todos'
        ? '<button type="button" data-action="filtrar-mov" data-tipo="todos" class="btn btn-secondary">Ver todos</button>'
        : '',
    })}</div>`}
  </div>`;
}

function detalleMovimiento(m) {
  const primero = m.items[0];
  const extra = m.items.length - 1;
  const titulo = primero
    ? `${esc(primero.nombre)}${extra > 0 ? ` <span class="font-normal text-slate-500">+${extra} más</span>` : ''}`
    : 'Movimiento de inventario';
  let sub = '';
  if (m.tipo === 'venta') sub = `${esc(m.numero || 'Venta')}${m.cliente ? ' · ' + esc(m.cliente) : ''}`;
  else if (m.tipo === 'entrada') sub = m.nota ? esc(m.nota) : 'Entrada de inventario';
  else if (m.tipo === 'ajuste') sub = m.nota ? esc(m.nota) : 'Ajuste manual de stock';
  else sub = m.nota ? esc(m.nota) : 'Alta de producto';
  return { titulo, sub };
}

function filaMovimiento(m) {
  const meta = TIPO_META[m.tipo] || TIPO_META.ajuste;
  const { titulo, sub } = detalleMovimiento(m);
  const unidades = m.items.reduce((s, it) => s + it.cantidad, 0);
  const esVenta = m.tipo === 'venta';
  return `<tr class="transition-colors hover:bg-slate-800/25">
    <td class="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
      <p class="font-medium text-slate-300">${fmtFechaCorta(m.fecha)}</p>
      <p class="mt-0.5 text-[11px] text-slate-500">${fmtHora(m.fecha)}</p>
    </td>
    <td class="px-3 py-3">
      <span class="badge ${meta.badge}">${icono(meta.icono, 'h-3 w-3')} ${meta.etiqueta}</span>
    </td>
    <td class="whitespace-nowrap px-3 py-3">
      ${m.local
        ? `<span class="badge bg-slate-800/80 text-slate-300 ring-1 ring-inset ring-slate-700/70" title="${esc(nombreLocal(m.local))}"><span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>${esc(nombreLocalCorto(m.local))}</span>`
        : '<span class="text-xs text-slate-600">—</span>'}
    </td>
    <td class="max-w-[340px] px-3 py-3">
      <p class="truncate text-xs font-semibold text-slate-200">${titulo}</p>
      <p class="mt-0.5 truncate text-[11px] text-slate-500">${sub}</p>
    </td>
    <td class="px-3 py-3 text-right text-xs font-semibold tabular-nums ${unidades < 0 ? 'text-rose-400' : 'text-slate-300'}">
      ${unidades > 0 ? '+' : ''}${fmtNum(unidades)}
    </td>
    <td class="whitespace-nowrap px-4 py-3 text-right">
      ${esVenta
        ? `<p class="text-sm font-semibold tabular-nums text-emerald-400">+${fmtUsd(m.total)}</p><p class="mt-0.5 text-[10px] text-slate-500">${esc(m.metodoPago || '')}</p>`
        : m.tipo === 'entrada'
          ? `<p class="text-xs font-medium tabular-nums text-slate-400">${fmtUsd(m.total)}</p><p class="mt-0.5 text-[10px] text-slate-600">costo</p>`
          : '<span class="text-xs text-slate-600">—</span>'}
    </td>
  </tr>`;
}

function tarjetaMovimientoMovil(m) {
  const meta = TIPO_META[m.tipo] || TIPO_META.ajuste;
  const { titulo, sub } = detalleMovimiento(m);
  const unidades = m.items.reduce((s, it) => s + it.cantidad, 0);
  return `<article class="rounded-xl border border-slate-800/80 bg-[#080c14]/35 p-3.5">
    <div class="flex items-start gap-2.5">
      <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset ${meta.circulo}">
        ${icono(meta.icono, 'h-4 w-4')}
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="badge ${meta.badge}">${meta.etiqueta}</span>
            ${m.local ? `<span class="badge bg-slate-800/80 text-slate-300 ring-1 ring-inset ring-slate-700/70"><span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>${esc(nombreLocalCorto(m.local))}</span>` : ''}
          </div>
          <span class="shrink-0 text-[10px] text-slate-500">${fmtFechaCorta(m.fecha)} · ${fmtHora(m.fecha)}</span>
        </div>
        <p class="mt-1.5 text-xs font-semibold text-slate-200">${titulo}</p>
        <p class="mt-0.5 truncate text-[11px] text-slate-500">${sub}</p>
      </div>
    </div>
    <div class="mt-2.5 flex items-center justify-between border-t border-slate-800/60 pt-2.5 text-xs">
      <span class="text-slate-500">${fmtNum(unidades)} unidades</span>
      ${m.tipo === 'venta'
        ? `<span class="font-semibold tabular-nums text-emerald-400">+${fmtUsd(m.total)}</span>`
        : m.tipo === 'entrada'
          ? `<span class="tabular-nums text-slate-400">${fmtUsd(m.total)} costo</span>`
          : '<span class="text-slate-600">—</span>'}
    </div>
  </article>`;
}

/* -------------------------------------------------------------------------
   12B. VISTA SERVICIOS TÉCNICOS
   ------------------------------------------------------------------------- */
function urlWhatsAppServicio(servicio) {
  const digitos = String(servicio.numeroCliente || '').replace(/\D/g, '');
  if (!digitos) return '';
  let numero = digitos;
  if (digitos.startsWith('0')) numero = '58' + digitos.slice(1);
  else if (digitos.length === 10 && !digitos.startsWith('58')) numero = '58' + digitos;

  const mensaje = `Hola ${servicio.cliente}, te escribimos de ${state.datos.config.negocio || 'Eduardo Store'} por el servicio de tu equipo ${servicio.telefonoEquipo}. Estado actual: ${servicio.estado}.`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

function botonWhatsAppServicio(servicio, compacto = false) {
  const url = urlWhatsAppServicio(servicio);
  if (!url) return '';

  if (compacto) {
    return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/15" title="Abrir WhatsApp" aria-label="Abrir WhatsApp de ${esc(servicio.cliente)}">
      ${icono('message-circle', 'h-3.5 w-3.5')} WhatsApp
    </a>`;
  }

  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="icon-btn h-7 w-7 shrink-0 text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-200" title="Abrir WhatsApp" aria-label="Abrir WhatsApp de ${esc(servicio.cliente)}">
    ${icono('message-circle', 'h-3.5 w-3.5')}
  </a>`;
}

function selectorEstadoServicio(servicio) {
  const meta = ESTADO_SERVICIO_META[servicio.estado] || ESTADO_SERVICIO_META.Pendiente;
  return `<div class="relative inline-flex shrink-0 items-center">
    <select data-input="servicio-estado" data-id="${esc(servicio.id)}" class="h-8 cursor-pointer appearance-none rounded-full border py-1 pl-3 pr-7 text-[11px] font-semibold outline-none transition focus:ring-2 focus:ring-emerald-400/40 ${meta.select}" aria-label="Estado del servicio de ${esc(servicio.cliente)}">
      ${ESTADOS_SERVICIO.map((estado) => `<option value="${estado}" ${estado === servicio.estado ? 'selected' : ''} class="bg-slate-900 text-slate-100">${estado}</option>`).join('')}
    </select>
    <span class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-70">${icono('chevron-down', 'h-3 w-3')}</span>
  </div>`;
}

function etiquetaLocalBadge(local) {
  if (!local) return '<span class="text-xs text-slate-600">Sin local</span>';
  return `<span class="badge bg-slate-800/80 text-slate-300 ring-1 ring-inset ring-slate-700/70" title="${esc(nombreLocal(local))}">
    <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>${esc(nombreLocalCorto(local))}
  </span>`;
}

function tarjetaResumenServicio({ etiqueta, valor, detalle, iconoNombre, acento }) {
  const color = ACENTOS[acento] || ACENTOS.mint;
  return `<article class="card relative overflow-hidden p-4">
    <div class="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full ${color.glow} blur-2xl" aria-hidden="true"></div>
    <div class="relative flex min-h-[1.75rem] items-start justify-between gap-2">
      <p class="text-[10px] font-semibold uppercase leading-4 tracking-[0.12em] text-slate-500">${etiqueta}</p>
      <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg ring-1 ring-inset ${color.icono}">
        ${icono(iconoNombre, 'h-4 w-4')}
      </span>
    </div>
    <p class="relative mt-1.5 truncate font-display text-[26px] font-bold leading-none tracking-tight text-white tabular-nums">${valor}</p>
    <div class="relative mt-2.5 text-[11px] leading-relaxed text-slate-500">${detalle}</div>
  </article>`;
}

function siguienteIdServicio() {
  const numeros = state.datos.servicios.map((s) => {
    const m = String(s.id || '').match(/^SRV-(\d+)$/i);
    return m ? Number(m[1]) : 0;
  });
  return 'SRV-' + String(Math.max(0, ...numeros) + 1).padStart(4, '0');
}

function vistaServicios() {
  const stats = calcularEstadisticasServicios();
  const busqueda = normalizar(state.servBusqueda);
  const baseLocal = state.datos.servicios.filter((s) => coincideLocal(s.local));
  const baseBusqueda = busqueda
    ? baseLocal.filter((s) => normalizar(`${s.id} ${s.cliente} ${s.numeroCliente} ${s.telefonoEquipo} ${s.servicio} ${s.detalleExtra}`).includes(busqueda))
    : baseLocal;

  const conteos = {
    todos: baseBusqueda.length,
    Pendiente: baseBusqueda.filter((s) => s.estado === 'Pendiente').length,
    Listo: baseBusqueda.filter((s) => s.estado === 'Listo').length,
    Entregado: baseBusqueda.filter((s) => s.estado === 'Entregado').length,
  };

  const filtrados = serviciosFiltrados();
  const porPagina = Number(state.datos.config.porPagina) || 10;
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  state.servPagina = Math.min(Math.max(1, state.servPagina), totalPaginas);
  const pagina = state.servPagina;
  const visibles = filtrados.slice((pagina - 1) * porPagina, pagina * porPagina);
  const nombreLocalActivo = nombreLocal(state.local, 'Todos los locales');
  const hayFiltrosServicio = Boolean(state.servBusqueda || state.servFiltro !== 'todos');

  const filtros = [
    ['todos', 'Todos', conteos.todos],
    ['Pendiente', 'Pendientes', conteos.Pendiente],
    ['Listo', 'Listos', conteos.Listo],
    ['Entregado', 'Entregados', conteos.Entregado],
  ];

  const resumen = `<section class="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Resumen de servicios técnicos">
    ${tarjetaResumenServicio({
      etiqueta: 'Ingresos entregados',
      valor: fmtUsd(stats.ingresosEntregados),
      detalle: `<span class="font-semibold text-emerald-400">${stats.entregados} entregado${stats.entregados === 1 ? '' : 's'}</span> · ${esc(nombreLocal(state.local, 'Todos los locales'))}`,
      iconoNombre: 'wallet',
      acento: 'emerald',
    })}
    ${tarjetaResumenServicio({
      etiqueta: 'Pendientes',
      valor: String(stats.pendientes),
      detalle: 'En espera de revisión',
      iconoNombre: 'clock',
      acento: 'amber',
    })}
    ${tarjetaResumenServicio({
      etiqueta: 'Listos',
      valor: String(stats.listos),
      detalle: 'Para entregar al cliente',
      iconoNombre: 'badge-check',
      acento: 'lime',
    })}
    ${tarjetaResumenServicio({
      etiqueta: 'Entregados',
      valor: String(stats.entregados),
      detalle: 'Servicios finalizados',
      iconoNombre: 'circle-check',
      acento: 'mint',
    })}
  </section>`;

  let contenido = '';

  if (!state.datos.servicios.length) {
    contenido = `<div class="card">${estadoVacio({
      iconoNombre: 'wrench',
      titulo: 'Aún no hay servicios técnicos',
      texto: 'Registra el primer equipo recibido para llevar el control de reparaciones e ingresos del taller.',
      accion: `<button type="button" data-action="nuevo-servicio" class="btn btn-primary">${icono('plus', 'h-4 w-4')} Nuevo servicio</button>`,
    })}</div>`;
  } else if (!filtrados.length) {
    contenido = `<div class="card">${estadoVacio({
      iconoNombre: 'search-x',
      titulo: 'No hay servicios con estos filtros',
      texto: 'Prueba con otro término de búsqueda, cambia el estado o selecciona otro local.',
      accion: hayFiltrosServicio
        ? `<button type="button" data-action="limpiar-filtros-servicio" class="btn btn-secondary">${icono('rotate-ccw', 'h-4 w-4')} Limpiar filtros</button>`
        : `<button type="button" data-action="nuevo-servicio" class="btn btn-primary">${icono('plus', 'h-4 w-4')} Nuevo servicio</button>`,
    })}</div>`;
  } else {
    contenido = `<div class="card overflow-hidden">
      <div class="hidden overflow-x-auto xl:block">
        <table class="w-full min-w-[920px] text-sm">
          <caption class="sr-only">Servicios técnicos registrados</caption>
          <thead class="table-head">
            <tr>
              <th scope="col" class="px-3 py-2.5 text-left">Servicio</th>
              <th scope="col" class="px-2.5 py-2.5 text-left">Cliente</th>
              <th scope="col" class="px-2.5 py-2.5 text-left">Equipo</th>
              <th scope="col" class="px-2.5 py-2.5 text-left">Local</th>
              <th scope="col" class="px-2.5 py-2.5 text-right tabular-nums">Precio</th>
              <th scope="col" class="px-2.5 py-2.5 text-left">Estado</th>
              <th scope="col" class="px-3 py-2.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60">
            ${visibles.map((s) => filaServicio(s)).join('')}
          </tbody>
        </table>
      </div>
      <div class="space-y-3 p-3 xl:hidden">
        ${visibles.map((s) => tarjetaServicioMovil(s)).join('')}
      </div>
      ${paginador(filtrados.length, pagina, porPagina, 'servicios')}
    </div>`;
  }

  return `<div class="animate-in space-y-4">
    <div class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <p class="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">Taller</p>
        <h2 class="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-[26px]">Servicios técnicos</h2>
        <p class="mt-1 text-sm text-slate-500">Control de reparaciones e ingresos para <span class="font-medium text-emerald-300">${esc(nombreLocalActivo)}</span>.</p>
      </div>
      <button type="button" data-action="nuevo-servicio" class="btn btn-primary self-start xl:self-auto">
        ${icono('plus', 'h-4 w-4')} Nuevo servicio
      </button>
    </div>

    ${resumen}

    <div class="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
      <div class="card flex flex-1 flex-col gap-2.5 p-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <div class="relative min-w-0 flex-1 sm:min-w-[240px]">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">${icono('search', 'h-3.5 w-3.5')}</span>
          <input type="search" class="field h-9 py-1.5 pl-9 text-xs ${state.servBusqueda ? 'pr-9' : ''}" data-input="buscar-servicio" value="${esc(state.servBusqueda)}" placeholder="Buscar cliente, equipo o servicio…" aria-label="Buscar servicios técnicos" autocomplete="off" />
          ${state.servBusqueda ? `<button type="button" data-action="limpiar-busqueda-servicio" class="icon-btn absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" aria-label="Limpiar búsqueda">${icono('x', 'h-3.5 w-3.5')}</button>` : ''}
        </div>
        <div class="flex flex-wrap gap-2">
          ${filtros.map(([clave, etiqueta, cantidad]) => `<button type="button" data-action="filtrar-servicio" data-estado="${clave}" class="chip ${state.servFiltro === clave ? 'is-active' : ''}">
            ${etiqueta}
            <span class="rounded-full px-1.5 text-[10px] font-bold tabular-nums ${state.servFiltro === clave ? 'bg-emerald-500/20 text-emerald-200' : 'bg-slate-800 text-slate-400'}">${cantidad}</span>
          </button>`).join('')}
          ${hayFiltrosServicio ? `<button type="button" data-action="limpiar-filtros-servicio" class="icon-btn h-9 w-9 shrink-0 border border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-300 hover:bg-emerald-500/15" title="Limpiar filtros" aria-label="Limpiar filtros de servicios">
            ${icono('rotate-ccw', 'h-3.5 w-3.5')}
          </button>` : ''}
        </div>
      </div>
    </div>

    ${contenido}
  </div>`;
}

function filaServicio(s) {
  const meta = ESTADO_SERVICIO_META[s.estado] || ESTADO_SERVICIO_META.Pendiente;
  return `<tr class="transition-colors hover:bg-slate-800/25">
    <td class="px-3 py-2.5">
      <p class="max-w-[220px] truncate text-xs font-semibold text-slate-100" title="${esc(s.servicio)}">${esc(s.servicio)}</p>
      ${s.detalleExtra ? `<p class="mt-0.5 max-w-[220px] truncate text-[11px] text-slate-500" title="${esc(s.detalleExtra)}">${esc(s.detalleExtra)}</p>` : ''}
      <p class="mt-0.5 text-[10px] text-slate-600"><span class="font-mono">${esc(s.id)}</span> · ${fmtFechaCorta(s.fecha)}</p>
    </td>
    <td class="px-2.5 py-2.5">
      <p class="max-w-[150px] truncate text-xs font-medium text-slate-200" title="${esc(s.cliente)}">${esc(s.cliente)}</p>
      <div class="mt-0.5 flex items-center gap-1">
        <span class="text-[11px] tabular-nums text-slate-500">${esc(s.numeroCliente)}</span>
        ${botonWhatsAppServicio(s)}
      </div>
    </td>
    <td class="px-2.5 py-2.5">
      <p class="max-w-[130px] truncate text-xs text-slate-300" title="${esc(s.telefonoEquipo)}">${esc(s.telefonoEquipo)}</p>
    </td>
    <td class="whitespace-nowrap px-2.5 py-2.5">${etiquetaLocalBadge(s.local)}</td>
    <td class="whitespace-nowrap px-2.5 py-2.5 text-right">
      <p class="text-sm font-semibold tabular-nums ${s.estado === 'Entregado' ? 'text-emerald-300' : 'text-slate-100'}">${fmtUsd(s.precioUsd)}</p>
    </td>
    <td class="px-2.5 py-2.5">${selectorEstadoServicio(s)}</td>
    <td class="px-3 py-2.5">
      <div class="flex items-center justify-end gap-0.5">
        <button type="button" data-action="editar-servicio" data-id="${esc(s.id)}" class="icon-btn h-8 w-8" title="Editar servicio" aria-label="Editar servicio de ${esc(s.cliente)}">
          ${icono('pencil', 'h-3.5 w-3.5')}
        </button>
        <button type="button" data-action="eliminar-servicio" data-id="${esc(s.id)}" class="icon-btn icon-btn-danger h-8 w-8" title="Eliminar servicio" aria-label="Eliminar servicio de ${esc(s.cliente)}">
          ${icono('trash-2', 'h-3.5 w-3.5')}
        </button>
      </div>
    </td>
  </tr>`;
}

function tarjetaServicioMovil(s) {
  const meta = ESTADO_SERVICIO_META[s.estado] || ESTADO_SERVICIO_META.Pendiente;
  return `<article class="rounded-xl border border-slate-800/80 bg-[#080c14]/35 p-4">
    <div class="flex items-start gap-3">
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${meta.badge}">
        ${icono('wrench', 'h-5 w-5')}
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="text-sm font-semibold leading-5 text-slate-100">${esc(s.servicio)}</p>
            ${s.detalleExtra ? `<p class="mt-0.5 text-[11px] leading-relaxed text-slate-400">${esc(s.detalleExtra)}</p>` : ''}
            <p class="mt-1 text-[10px] text-slate-600"><span class="font-mono">${esc(s.id)}</span> · ${fmtFechaHora(s.fecha)}</p>
          </div>
          ${selectorEstadoServicio(s)}
        </div>
      </div>
    </div>

    <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-xl border border-slate-800/60 bg-slate-900/40 p-3 text-xs">
      <div class="min-w-0">
        <dt class="text-[9px] font-semibold uppercase tracking-wider text-slate-500">Cliente</dt>
        <dd class="mt-0.5 truncate font-medium text-slate-200">${esc(s.cliente)}</dd>
      </div>
      <div class="min-w-0">
        <dt class="text-[9px] font-semibold uppercase tracking-wider text-slate-500">Local</dt>
        <dd class="mt-1">${etiquetaLocalBadge(s.local)}</dd>
      </div>
      <div class="min-w-0">
        <dt class="text-[9px] font-semibold uppercase tracking-wider text-slate-500">Teléfono (equipo)</dt>
        <dd class="mt-0.5 truncate font-medium text-slate-200">${esc(s.telefonoEquipo)}</dd>
      </div>
      <div class="min-w-0">
        <dt class="text-[9px] font-semibold uppercase tracking-wider text-slate-500">Precio</dt>
        <dd class="mt-0.5 font-semibold tabular-nums ${s.estado === 'Entregado' ? 'text-emerald-300' : 'text-slate-100'}">${fmtUsd(s.precioUsd)}</dd>
      </div>
      <div class="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/60 pt-2.5">
        <span class="flex items-center gap-1.5 text-[11px] tabular-nums text-slate-500">${icono('phone', 'h-3.5 w-3.5')} ${esc(s.numeroCliente)}</span>
        ${botonWhatsAppServicio(s, true)}
      </div>
    </dl>

    <div class="mt-3 flex items-center justify-end gap-1.5">
      <button type="button" data-action="editar-servicio" data-id="${esc(s.id)}" class="btn btn-secondary btn-sm">
        ${icono('pencil', 'h-3.5 w-3.5')} Editar
      </button>
      <button type="button" data-action="eliminar-servicio" data-id="${esc(s.id)}" class="icon-btn icon-btn-danger h-8 w-8" title="Eliminar servicio" aria-label="Eliminar servicio de ${esc(s.cliente)}">
        ${icono('trash-2', 'h-4 w-4')}
      </button>
    </div>
  </article>`;
}

/* -------------------------------------------------------------------------
   13. VISTA AJUSTES
   ------------------------------------------------------------------------- */
function vistaAjustes() {
  const config = state.datos.config;
  const esDemo = state.modo === 'demo';
  const esApi = state.modo === 'api';
  const gh = state.githubConfig || GITHUB_DEFAULT;
  const ghListo = configGitHubLista();
  const estadoApi = state.modo === 'api'
    ? { etiqueta: 'Conectada', clase: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/20', iconoNombre: 'cloud' }
    : state.modo === 'offline'
      ? { etiqueta: 'Sin conexión', clase: 'bg-amber-500/10 text-amber-300 ring-amber-500/20', iconoNombre: 'wifi-off' }
      : { etiqueta: 'Modo demo', clase: 'bg-slate-800 text-slate-300 ring-slate-700', iconoNombre: 'database' };

  return `<div class="animate-in space-y-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <form data-form="config" class="card p-5">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
            ${icono('store', 'h-5 w-5')}
          </span>
          <div>
            <h3 class="font-display text-sm font-bold text-white sm:text-base">Datos del negocio</h3>
            <p class="mt-0.5 text-xs text-slate-500">Se muestran en el panel y en los comprobantes.</p>
          </div>
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <label class="block sm:col-span-2">
            <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Nombre del negocio</span>
            <input type="text" name="negocio" class="field" value="${esc(config.negocio)}" maxlength="40" required />
          </label>
          <label class="block">
            <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Teléfono / WhatsApp</span>
            <input type="text" name="telefono" class="field" value="${esc(config.telefono)}" maxlength="30" placeholder="+58 412 000 0000" />
          </label>
          <label class="block">
            <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Tasa Bs / USD</span>
            <input type="number" name="tasa" class="field" value="${config.tasa > 0 ? config.tasa : ''}" min="0" step="0.01" inputmode="decimal" placeholder="Ej. 36,50" />
          </label>
          <label class="block sm:col-span-2">
            <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Productos por página</span>
            <select name="porPagina" class="field">
              ${[5, 10, 20, 50].map((n) => `<option value="${n}" ${Number(config.porPagina) === n ? 'selected' : ''}>${n} productos</option>`).join('')}
            </select>
          </label>
        </div>
        <p class="mt-3 text-[11px] leading-relaxed text-slate-500">La tasa solo se usa para mostrar equivalencias en bolívares; los precios se guardan en dólares. Déjala vacía para ocultar los montos en Bs.</p>
        <button type="submit" class="btn btn-primary mt-5">
          ${icono('save', 'h-4 w-4')} Guardar cambios
        </button>
      </form>

      <div class="card p-5">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
            ${icono('cloud', 'h-5 w-5')}
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-display text-sm font-bold text-white sm:text-base">Conexión de datos</h3>
              <span class="badge ring-1 ring-inset ${estadoApi.clase}">${icono(estadoApi.iconoNombre, 'h-3 w-3')} ${estadoApi.etiqueta}</span>
            </div>
            <p class="mt-0.5 text-xs text-slate-500">Google Apps Script · Google Sheets</p>
          </div>
        </div>

        <div class="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-500">URL de la API</p>
          <p class="mt-1 break-all font-mono text-[11px] leading-relaxed ${esApi ? 'text-emerald-300' : 'text-slate-400'}">${API_URL ? esc(API_URL) : 'API_URL vacía · usando almacenamiento local'}</p>
        </div>

        <p class="mt-3 text-xs leading-relaxed text-slate-400">
          ${esApi
            ? 'La app está sincronizada con tu hoja de cálculo. Cada venta, entrada o ajuste se envía al endpoint configurado.'
            : state.modo === 'offline'
              ? 'No se pudieron cargar los datos desde la API. Revisa el detalle, actualiza Code.gs si el formato de tu hoja cambió y vuelve a intentar.'
              : 'La app funciona con datos de demostración guardados en este dispositivo. Para conectar tu hoja, edita la constante <code class="rounded bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-emerald-300">API_URL</code> al inicio de <code class="rounded bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-emerald-300">app.js</code>.'}
        </p>
        ${state.modo === 'offline' && state.errorApi ? `<div class="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/[0.06] px-3 py-2.5 text-[11px] leading-relaxed text-rose-200"><span class="font-semibold">Detalle:</span> ${esc(state.errorApi)}</div>` : ''}

        <details class="group mt-4 rounded-xl border border-slate-800 bg-slate-950/40">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold text-slate-300">
            Contrato esperado de la API
            ${icono('chevron-down', 'h-3.5 w-3.5 text-slate-500 transition-transform group-open:rotate-180')}
          </summary>
          <pre class="overflow-x-auto border-t border-slate-800 px-3 py-3 text-[10px] leading-relaxed text-slate-400">GET  ?action=productos
GET  ?action=movimientos
GET  ?action=servicios

POST { "action": "guardarProducto", "producto": { … }, "originalSku": "…", "movimientos": [ … ] }
POST { "action": "eliminarProducto", "sku": "…" }
POST { "action": "reabastecer", "sku": "…", "cantidad": 5, "costoUsd": 4.50, "local": "SanMartin", "movimiento": { … } }
POST { "action": "registrarVenta", "venta": { … } }
POST { "action": "guardarServicio", "servicio": { … } }
POST { "action": "eliminarServicio", "id": "SRV-0001" }

Respuesta: { "ok": true, "version": 4, "productos": [ … ] }</pre>
        </details>

        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" data-action="recargar" class="btn btn-secondary btn-sm">
            ${icono('refresh-cw', 'h-3.5 w-3.5')} Recargar datos
          </button>
          ${esApi ? `<a href="${esc(API_URL)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">${icono('external-link', 'h-3.5 w-3.5')} Abrir API</a>` : ''}
        </div>
      </div>
    </div>

    <div class="card p-5">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
            ${icono('image', 'h-5 w-5')}
          </span>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-display text-sm font-bold text-white sm:text-base">Imágenes de productos · GitHub</h3>
              <span class="badge ring-1 ring-inset ${ghListo ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/20' : 'bg-amber-500/10 text-amber-300 ring-amber-500/20'}">
                ${icono(ghListo ? 'circle-check' : 'alert-triangle', 'h-3 w-3')} ${ghListo ? 'Listo para subir' : 'Falta token'}
              </span>
            </div>
            <p class="mt-0.5 text-xs text-slate-500">Las fotos se convierten a <span class="font-medium text-emerald-300">.webp</span> en tu navegador y se suben a la carpeta <span class="font-mono text-slate-300">${CARPETA_IMAGENES}/</span> del repositorio.</p>
          </div>
        </div>
      </div>

      <form data-form="github" class="mt-4 grid gap-4 lg:grid-cols-12 lg:items-end">
        <label class="block lg:col-span-4">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Repositorio</span>
          <input type="text" name="repo" class="field font-mono text-xs" value="${esc(gh.repo)}" placeholder="JesusMatuss/EduCalle24" required autocomplete="off" spellcheck="false" />
        </label>
        <label class="block lg:col-span-2">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Rama</span>
          <input type="text" name="branch" class="field font-mono text-xs" value="${esc(gh.branch)}" placeholder="main" required autocomplete="off" spellcheck="false" />
        </label>
        <label class="block lg:col-span-4">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Token de GitHub ${gh.token ? '· configurado' : ''}</span>
          <input type="password" name="token" class="field font-mono text-xs" value="" placeholder="${gh.token ? 'Dejar vacío para conservar el actual' : 'github_pat_…'}" autocomplete="new-password" spellcheck="false" />
        </label>
        <div class="lg:col-span-2">
          <button type="submit" class="btn btn-primary w-full">${icono('save', 'h-4 w-4')} Guardar</button>
        </div>
      </form>
      <p data-form-error id="github-form-error" class="mt-3 hidden rounded-lg border border-rose-500/25 bg-rose-500/[0.07] px-3 py-2 text-xs text-rose-200" role="alert"></p>

      <div class="mt-4 grid gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-[11px] leading-relaxed text-slate-400 sm:grid-cols-2">
        <div>
          <p class="font-semibold text-slate-200">Cómo crear el token (una sola vez)</p>
          <ol class="mt-1 list-decimal space-y-1 pl-4 text-slate-500">
            <li>GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens.</li>
            <li>Repository access: solo el repositorio <span class="font-mono text-slate-300">${esc(gh.repo)}</span>.</li>
            <li>Repository permissions → <span class="text-slate-300">Contents: Read and write</span>.</li>
            <li>Genera el token, cópialo y pégalo aquí.</li>
          </ol>
        </div>
        <div>
          <p class="font-semibold text-slate-200">Importante</p>
          <p class="mt-1 text-slate-500">El token se guarda solo en este navegador y no se incluye en los respaldos. No lo compartas ni lo uses en equipos públicos. El repositorio debe ser público para que las imágenes se vean con su enlace directo. Las imágenes anteriores se eliminan de GitHub al reemplazarlas o quitar el producto.</p>
          ${gh.token ? `<button type="button" data-action="borrar-token-github" class="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-300 hover:text-rose-200">${icono('trash-2', 'h-3.5 w-3.5')} Quitar token guardado</button>` : ''}
        </div>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <div class="card p-5 lg:col-span-2">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-400 ring-1 ring-inset ring-violet-500/20">
            ${icono('database', 'h-5 w-5')}
          </span>
          <div>
            <h3 class="font-display text-sm font-bold text-white sm:text-base">Respaldo y datos</h3>
            <p class="mt-0.5 text-xs text-slate-500">${esApi ? 'Descarga una copia de los datos sincronizados.' : 'Exporta una copia completa o restaura la información de demostración.'}</p>
          </div>
        </div>

        <div class="mt-5 grid gap-2 sm:grid-cols-2">
          <button type="button" data-action="exportar-json" class="btn btn-secondary justify-start">
            ${icono('download', 'h-4 w-4')} Exportar respaldo JSON
          </button>
          ${esDemo ? `<button type="button" data-action="importar-json" class="btn btn-secondary justify-start">
            ${icono('upload', 'h-4 w-4')} Importar respaldo
          </button>
          <button type="button" data-action="restaurar-demo" class="btn btn-secondary justify-start">
            ${icono('rotate-ccw', 'h-4 w-4')} Restaurar demo
          </button>
          <button type="button" data-action="borrar-todo" class="btn btn-danger justify-start">
            ${icono('trash-2', 'h-4 w-4')} Borrar inventario, movimientos y servicios
          </button>` : `<span class="rounded-xl border border-dashed border-slate-800 px-3 py-2.5 text-[11px] leading-relaxed text-slate-500 sm:col-span-1">La importación y el reinicio local están deshabilitados mientras la API esté configurada.</span>`}
        </div>

        <div class="mt-5 rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-3">
          <p class="flex items-center gap-1.5 text-[11px] font-semibold text-rose-300">${icono('alert-triangle', 'h-3.5 w-3.5')} Zona sensible</p>
          <p class="mt-1 text-[11px] leading-relaxed text-slate-500">${esDemo ? 'Borrar los datos elimina productos, movimientos y servicios técnicos de este navegador; la configuración del negocio se conserva. Exporta un respaldo antes de continuar.' : 'Los datos provienen de tu API y se gestionan desde la hoja de cálculo. Exporta un respaldo antes de hacer cambios masivos.'}</p>
        </div>
        <input type="file" id="input-importar" accept="application/json,.json" class="hidden" />
      </div>

      <div class="card p-5">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/20">
            ${icono('circle-help', 'h-5 w-5')}
          </span>
          <div>
            <h3 class="font-display text-sm font-bold text-white sm:text-base">Atajos y ayuda</h3>
            <p class="mt-0.5 text-xs text-slate-500">Navega más rápido con el teclado.</p>
          </div>
        </div>
        <dl class="mt-5 space-y-3 text-xs">
          <div class="flex items-center justify-between gap-3">
            <dt class="text-slate-400">Buscar en la vista actual</dt>
            <dd><kbd class="rounded-md border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">Ctrl</kbd> + <kbd class="rounded-md border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">K</kbd></dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="text-slate-400">Cerrar ventanas</dt>
            <dd><kbd class="rounded-md border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">Esc</kbd></dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="text-slate-400">Abrir el menú móvil</dt>
            <dd>Botón superior izquierdo</dd>
          </div>
        </dl>
        <div class="mt-5 border-t border-slate-800/70 pt-4">
          <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Almacenamiento</p>
          <p class="mt-1.5 text-[11px] leading-relaxed text-slate-500">${fmtNum(state.datos.productos.length)} productos, ${fmtNum(state.datos.movimientos.length)} movimientos y ${fmtNum(state.datos.servicios.length)} servicios guardados${state.modo === 'api' ? ' en caché local' : ' en este navegador'}.</p>
        </div>
      </div>
    </div>
  </div>`;
}

/* -------------------------------------------------------------------------
   14. PAGINACIÓN
   ------------------------------------------------------------------------- */
function paginador(total, pagina, porPagina, destino) {
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const p = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = total === 0 ? 0 : (p - 1) * porPagina + 1;
  const fin = Math.min(total, p * porPagina);

  const numeros = new Set([1, totalPaginas, p - 1, p, p + 1]);
  const paginas = Array.from(numeros).filter((n) => n >= 1 && n <= totalPaginas).sort((a, b) => a - b);

  let botones = '';
  paginas.forEach((n, i) => {
    if (i > 0 && n - paginas[i - 1] > 1) {
      botones += '<span class="px-1 text-xs text-slate-600">…</span>';
    }
    botones += `<button type="button" data-action="pagina" data-destino="${destino}" data-pagina="${n}" class="grid h-8 min-w-8 place-items-center rounded-lg px-2 text-xs font-semibold transition ${n === p ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}" ${n === p ? 'aria-current="page"' : ''} aria-label="Página ${n}">${n}</button>`;
  });

  return `<div class="flex flex-col items-center justify-between gap-3 border-t border-slate-800/70 px-4 py-3 sm:flex-row">
    <p class="text-[11px] text-slate-500">Mostrando <span class="font-semibold text-slate-300">${inicio}–${fin}</span> de <span class="font-semibold text-slate-300">${total}</span></p>
    <div class="flex items-center gap-1">
      <button type="button" data-action="pagina" data-destino="${destino}" data-pagina="${p - 1}" class="icon-btn h-8 w-8 border border-slate-800" ${p <= 1 ? 'disabled' : ''} aria-label="Página anterior">${icono('chevron-left', 'h-4 w-4')}</button>
      ${botones}
      <button type="button" data-action="pagina" data-destino="${destino}" data-pagina="${p + 1}" class="icon-btn h-8 w-8 border border-slate-800" ${p >= totalPaginas ? 'disabled' : ''} aria-label="Página siguiente">${icono('chevron-right', 'h-4 w-4')}</button>
    </div>
  </div>`;
}

/* -------------------------------------------------------------------------
   15. NOTIFICACIONES
   ------------------------------------------------------------------------- */
function toast(mensaje, tipo = 'ok', detalle = '') {
  const contenedor = $('#toasts');
  if (!contenedor) return;

  const estilos = {
    ok: { iconoNombre: 'circle-check', circulo: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20', texto: 'text-emerald-100' },
    error: { iconoNombre: 'circle-x', circulo: 'bg-rose-500/10 text-rose-400 ring-1 ring-inset ring-rose-500/20', texto: 'text-rose-100' },
    warn: { iconoNombre: 'alert-triangle', circulo: 'bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/20', texto: 'text-amber-100' },
    info: { iconoNombre: 'info', circulo: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20', texto: 'text-slate-100' },
  };
  const estilo = estilos[tipo] || estilos.info;

  const elemento = document.createElement('div');
  elemento.className = 'toast pointer-events-auto';
  elemento.setAttribute('role', 'status');
  elemento.innerHTML = `
    <span class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${estilo.circulo}">
      ${icono(estilo.iconoNombre, 'h-4 w-4')}
    </span>
    <div class="min-w-0 flex-1">
      <p class="text-xs font-semibold ${estilo.texto}">${esc(mensaje)}</p>
      ${detalle ? `<p class="mt-0.5 text-[11px] leading-relaxed text-slate-500">${esc(detalle)}</p>` : ''}
    </div>
    <button type="button" class="icon-btn h-6 w-6 shrink-0" aria-label="Cerrar notificación">
      ${icono('x', 'h-3.5 w-3.5')}
    </button>`;
  elemento.querySelector('button')?.addEventListener('click', () => elemento.remove());
  contenedor.appendChild(elemento);
  refrescarIconos();

  window.setTimeout(() => {
    elemento.classList.add('is-leaving');
    window.setTimeout(() => elemento.remove(), 220);
  }, 4200);
}

/* -------------------------------------------------------------------------
   16. MODALES
   ------------------------------------------------------------------------- */
function abrirModal(contenido, { ancho = 'max-w-lg', etiqueta = 'Diálogo' } = {}) {
  const root = $('#modal-root');
  if (!root) return;
  focoAnterior = document.activeElement;
  root.innerHTML = `<div class="modal-overlay fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-[#080c14]/80 p-0 backdrop-blur-sm sm:items-center sm:p-6">
    <div role="dialog" aria-modal="true" aria-label="${esc(etiqueta)}" class="modal-panel relative w-full ${ancho} max-h-[92vh] overflow-y-auto rounded-t-2xl border border-slate-800 bg-[#0f1622] p-5 shadow-2xl shadow-black/70 sm:rounded-2xl sm:p-6">
      ${contenido}
    </div>
  </div>`;
  document.body.classList.add('overflow-hidden');
  refrescarIconos();

  window.requestAnimationFrame(() => {
    const objetivo = root.querySelector('[data-autofocus]') ||
      root.querySelector('input:not([type="hidden"]), select, textarea, button');
    if (objetivo && typeof objetivo.focus === 'function') objetivo.focus();
  });
}

function cerrarModal() {
  const root = $('#modal-root');
  if (!root || !root.innerHTML.trim()) return;
  limpiarImagenPendiente();
  root.innerHTML = '';
  const sidebarAbierto = !$('#sidebar-overlay')?.classList.contains('hidden');
  if (!sidebarAbierto) document.body.classList.remove('overflow-hidden');
  if (confirmarResolve) {
    const resolver = confirmarResolve;
    confirmarResolve = null;
    resolver(false);
  }
  if (focoAnterior && document.contains(focoAnterior)) {
    try { focoAnterior.focus(); } catch { /* sin foco */ }
  }
  focoAnterior = null;
}

function pedirConfirmacion({ titulo, mensaje, confirmar = 'Confirmar', peligro = false }) {
  return new Promise((resolve) => {
    if (confirmarResolve) {
      const anterior = confirmarResolve;
      confirmarResolve = null;
      anterior(false);
    }
    confirmarResolve = resolve;
    const acento = peligro
      ? 'bg-rose-500/10 text-rose-400 ring-1 ring-inset ring-rose-500/20'
      : 'bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20';

    abrirModal(`
      <div class="flex items-start gap-3.5">
        <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl ${acento}">
          ${icono(peligro ? 'alert-triangle' : 'circle-help', 'h-5 w-5')}
        </span>
        <div class="min-w-0">
          <h2 class="font-display text-lg font-bold tracking-tight text-white">${esc(titulo)}</h2>
          <p class="mt-1.5 text-sm leading-relaxed text-slate-400">${mensaje}</p>
        </div>
      </div>
      <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" data-action="cerrar-modal" data-autofocus class="btn btn-secondary">Cancelar</button>
        <button type="button" data-action="confirmar-ok" class="btn ${peligro ? 'btn-danger' : 'btn-primary'}">${esc(confirmar)}</button>
      </div>
    `, { ancho: 'max-w-md', etiqueta: titulo });
  });
}

function responderConfirmacion(valor) {
  const resolver = confirmarResolve;
  confirmarResolve = null;
  cerrarModal();
  if (resolver) resolver(valor);
}

function mostrarErrorFormulario(selector, mensaje) {
  const elemento = $(selector);
  if (!elemento) return;
  elemento.textContent = mensaje;
  elemento.classList.remove('hidden');
  elemento.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* -------------------------------------------------------------------------
   17. MODAL PRODUCTO
   ------------------------------------------------------------------------- */
function modalServicio(id = null) {
  const existente = id ? state.datos.servicios.find((s) => s.id === id) : null;
  const esEdicion = Boolean(existente);
  const localInicial = existente?.local || localVenta();
  const datos = existente || {
    local: localInicial,
    cliente: '',
    numeroCliente: '',
    telefonoEquipo: '',
    servicio: SERVICIOS_OPCIONES[0],
    detalleExtra: '',
    precioUsd: '',
    estado: 'Pendiente',
  };
  const esOtro = datos.servicio === 'Otro servicio';

  abrirModal(`
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-start gap-3">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime-500/10 text-lime-300 ring-1 ring-inset ring-lime-400/20">
          ${icono(esEdicion ? 'pencil' : 'wrench', 'h-5 w-5')}
        </span>
        <div>
          <h2 class="font-display text-lg font-bold tracking-tight text-white">${esEdicion ? 'Editar servicio' : 'Nuevo servicio'}</h2>
          <p class="mt-0.5 text-xs text-slate-500">${esEdicion ? 'Actualiza los datos del servicio técnico.' : 'Registra un equipo recibido en el taller.'}</p>
        </div>
      </div>
      <button type="button" data-action="cerrar-modal" class="icon-btn shrink-0" aria-label="Cerrar">${icono('x', 'h-4 w-4')}</button>
    </div>

    <form data-form="servicio" data-id="${esc(existente?.id || '')}" class="mt-5">
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Local *</span>
          <select name="local" class="field" required>
            ${LOCALES.map((l) => `<option value="${l.id}" ${datos.local === l.id ? 'selected' : ''}>${esc(l.nombre)}</option>`).join('')}
          </select>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Servicio *</span>
          <select name="servicio" id="servicio-tipo" data-input="servicio-tipo" class="field" required>
            ${SERVICIOS_OPCIONES.map((opcion) => `<option value="${esc(opcion)}" ${datos.servicio === opcion ? 'selected' : ''}>${esc(opcion)}</option>`).join('')}
          </select>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Cliente *</span>
          <input type="text" name="cliente" class="field" value="${esc(datos.cliente)}" placeholder="Ej. Toño el amable" maxlength="80" required autocomplete="off" data-autofocus />
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Número cliente *</span>
          <input type="tel" name="numeroCliente" class="field tabular-nums" value="${esc(datos.numeroCliente)}" placeholder="Ej. 04142302881" maxlength="20" inputmode="tel" required autocomplete="off" />
          <p class="mt-1 text-[10px] text-slate-600">Se usa para abrir el chat de WhatsApp.</p>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Teléfono (modelo del equipo) *</span>
          <input type="text" name="telefonoEquipo" class="field" value="${esc(datos.telefonoEquipo)}" placeholder="Ej. Tecno Spark 8C" maxlength="60" required autocomplete="off" />
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Estado *</span>
          <select name="estado" class="field" required>
            ${ESTADOS_SERVICIO.map((estado) => `<option value="${estado}" ${datos.estado === estado ? 'selected' : ''}>${estado}</option>`).join('')}
          </select>
        </label>

        <div id="servicio-detalle-wrap" class="${esOtro ? '' : 'hidden'} sm:col-span-2">
          <label class="block">
            <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Detalle extra *</span>
            <textarea name="detalleExtra" id="servicio-detalle" rows="2" class="field resize-none" maxlength="180" placeholder="Describe el trabajo o la falla del equipo…" ${esOtro ? 'required' : ''}>${esc(datos.detalleExtra)}</textarea>
          </label>
        </div>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Precio (USD) *</span>
          <input type="number" name="precioUsd" class="field tabular-nums" value="${datos.precioUsd !== '' ? datos.precioUsd : ''}" placeholder="0,00" min="0" step="0.01" inputmode="decimal" required />
        </label>

        <div class="flex items-end">
          <p class="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2.5 text-[11px] leading-relaxed text-slate-500">
            Los servicios marcados como <span class="font-semibold text-emerald-300">Entregado</span> suman a los ingresos del local.
          </p>
        </div>
      </div>

      <p data-form-error id="servicio-form-error" class="mt-3 hidden rounded-lg border border-rose-500/25 bg-rose-500/[0.07] px-3 py-2 text-xs text-rose-200" role="alert"></p>

      <div class="mt-5 flex flex-col-reverse gap-2 border-t border-slate-800/70 pt-4 sm:flex-row sm:justify-end">
        <button type="button" data-action="cerrar-modal" class="btn btn-secondary">Cancelar</button>
        <button type="submit" class="btn btn-primary">
          ${icono('save', 'h-4 w-4')} ${esEdicion ? 'Guardar cambios' : 'Crear servicio'}
        </button>
      </div>
    </form>
  `, { ancho: 'max-w-2xl', etiqueta: esEdicion ? 'Editar servicio' : 'Nuevo servicio' });

  actualizarDetalleServicio();
}

function actualizarDetalleServicio() {
  const select = $('#servicio-tipo');
  const wrap = $('#servicio-detalle-wrap');
  const detalle = $('#servicio-detalle');
  if (!select || !wrap || !detalle) return;

  const esOtro = select.value === 'Otro servicio';
  wrap.classList.toggle('hidden', !esOtro);
  detalle.required = esOtro;
}

function validarServicioFormulario(datos) {
  if (datos.local !== 'SanMartin' && datos.local !== 'DoralBaralt') {
    return 'Selecciona un local válido (San Martín o DoralBaralt).';
  }
  if (!datos.cliente) return 'El cliente es obligatorio.';
  if (!datos.numeroCliente) return 'El número de cliente es obligatorio.';
  const digitos = datos.numeroCliente.replace(/\D/g, '');
  if (digitos.length < 7 || digitos.length > 15) {
    return 'El número de cliente no es válido. Debe tener entre 7 y 15 dígitos.';
  }
  if (!datos.telefonoEquipo) return 'El teléfono (modelo del equipo) es obligatorio.';
  if (!SERVICIOS_OPCIONES.includes(datos.servicio)) return 'Selecciona un servicio válido.';
  if (datos.servicio === 'Otro servicio' && !datos.detalleExtra) {
    return 'Describe el detalle extra del servicio.';
  }
  if (!Number.isFinite(datos.precioUsd) || datos.precioUsd < 0) {
    return 'El precio debe ser un número mayor o igual a 0.';
  }
  if (!ESTADOS_SERVICIO.includes(datos.estado)) return 'Selecciona un estado válido.';
  return '';
}

async function guardarServicioDesdeFormulario(form) {
  const idOriginal = form.dataset.id || '';
  const existente = idOriginal ? state.datos.servicios.find((s) => s.id === idOriginal) : null;
  const fd = new FormData(form);
  const precioRaw = String(fd.get('precioUsd') ?? '').trim();
  const datos = {
    local: normalizarLocalId(fd.get('local')),
    cliente: String(fd.get('cliente') ?? '').trim(),
    numeroCliente: String(fd.get('numeroCliente') ?? '').trim(),
    telefonoEquipo: String(fd.get('telefonoEquipo') ?? '').trim(),
    servicio: String(fd.get('servicio') ?? '').trim(),
    detalleExtra: String(fd.get('detalleExtra') ?? '').trim(),
    precioUsd: precioRaw === '' ? NaN : numero(precioRaw),
    estado: String(fd.get('estado') ?? '').trim(),
  };

  if (datos.servicio !== 'Otro servicio') datos.detalleExtra = '';

  const problema = validarServicioFormulario(datos);
  if (problema) {
    mostrarErrorFormulario('#servicio-form-error', problema);
    return;
  }

  const boton = form.querySelector('button[type="submit"]');
  const htmlBoton = boton?.innerHTML;
  if (boton) {
    boton.disabled = true;
    boton.innerHTML = `${icono('loader-circle', 'h-4 w-4 animate-spin')} Guardando…`;
    refrescarIconos();
  }

  const ahora = new Date().toISOString();
  let servicioFinal;

  try {
    if (state.modo === 'api') {
      const respuesta = await apiPost('guardarServicio', {
        servicio: {
          id: existente ? existente.id : '',
          ...datos,
        },
      });
      if (respuesta && respuesta.servicio) {
        servicioFinal = normalizarServicio(respuesta.servicio);
      } else if (existente) {
        servicioFinal = normalizarServicio({ ...existente, ...datos });
      } else {
        throw new Error('La API no devolvió el servicio creado.');
      }
    } else if (existente) {
      const fechaEntrega = datos.estado === 'Entregado'
        ? (existente.estado === 'Entregado' && existente.fechaEntrega ? existente.fechaEntrega : ahora)
        : '';
      servicioFinal = normalizarServicio({
        ...existente,
        ...datos,
        fechaEntrega,
      });
    } else {
      servicioFinal = normalizarServicio({
        id: siguienteIdServicio(),
        fecha: ahora,
        ...datos,
        fechaEntrega: datos.estado === 'Entregado' ? ahora : '',
      });
    }
  } catch (error) {
    console.error('Error al guardar el servicio:', error);
    toast('No se pudo guardar el servicio', 'error', error.message);
    if (boton) {
      boton.disabled = false;
      boton.innerHTML = htmlBoton;
      refrescarIconos();
    }
    return;
  }

  if (!servicioFinal.id) servicioFinal.id = existente?.id || siguienteIdServicio();

  const indice = state.datos.servicios.findIndex((s) => s.id === servicioFinal.id);
  if (indice === -1) state.datos.servicios.unshift(servicioFinal);
  else state.datos.servicios[indice] = servicioFinal;

  let cambioLocal = false;
  if (state.local !== LOCAL_TODOS && state.local !== servicioFinal.local) {
    state.local = servicioFinal.local;
    state.venta.local = servicioFinal.local;
    state.carrito = [];
    state.venta.descuento = 0;
    state.datos.config.local = state.local;
    state.datos.config.ventaLocal = state.venta.local;
    state.filtros.pagina = 1;
    state.movPagina = 1;
    state.servPagina = 1;
    cambioLocal = true;
  }

  guardarDatos();
  cerrarModal();
  render();
  toast(existente ? 'Servicio actualizado' : 'Servicio creado', 'ok', `${servicioFinal.servicio} · ${nombreLocal(servicioFinal.local)}`);
  if (cambioLocal) {
    toast('Filtro de local actualizado', 'info', `Ahora viendo ${nombreLocal(state.local)}.`);
  }
}

async function cambiarEstadoServicio(id, estado) {
  const actual = state.datos.servicios.find((s) => s.id === id);
  if (!actual) return;
  const nuevoEstado = ESTADOS_SERVICIO.includes(estado) ? estado : '';
  if (!nuevoEstado || nuevoEstado === actual.estado) return;

  const ahora = new Date().toISOString();
  const fechaEntrega = nuevoEstado === 'Entregado'
    ? (actual.estado === 'Entregado' && actual.fechaEntrega ? actual.fechaEntrega : ahora)
    : '';
  let actualizado = normalizarServicio({ ...actual, estado: nuevoEstado, fechaEntrega });

  try {
    if (state.modo === 'api') {
      const respuesta = await apiPost('guardarServicio', { servicio: actualizado });
      if (respuesta && respuesta.servicio) actualizado = normalizarServicio(respuesta.servicio);
    }
  } catch (error) {
    console.error('Error al actualizar el estado del servicio:', error);
    toast('No se pudo actualizar el estado', 'error', error.message);
    render();
    return;
  }

  const indice = state.datos.servicios.findIndex((s) => s.id === id);
  if (indice !== -1) state.datos.servicios[indice] = actualizado;
  guardarDatos();
  render();
  toast('Estado actualizado', 'ok', `${actual.cliente} · ${actualizado.estado}`);
}

async function eliminarServicio(id) {
  const servicio = state.datos.servicios.find((s) => s.id === id);
  if (!servicio) return;

  const confirmado = await pedirConfirmacion({
    titulo: 'Eliminar servicio',
    mensaje: `¿Seguro que deseas eliminar el servicio de <strong class="text-slate-200">${esc(servicio.cliente)}</strong> (${esc(servicio.servicio)})? Esta acción no se puede deshacer.`,
    confirmar: 'Eliminar servicio',
    peligro: true,
  });
  if (!confirmado) return;

  if (state.modo === 'api') {
    try {
      await apiPost('eliminarServicio', { id: servicio.id });
    } catch (error) {
      toast('No se pudo eliminar el servicio', 'error', error.message);
      return;
    }
  }

  state.datos.servicios = state.datos.servicios.filter((s) => s.id !== id);
  guardarDatos();
  render();
  toast('Servicio eliminado', 'ok', `${servicio.servicio} · ${servicio.cliente}`);
}

function actualizarPreviewMargen() {
  const preview = $('#margen-preview');
  if (!preview) return;
  const costo = numero($('#prod-costo')?.value);
  const precio = numero($('#prod-precio')?.value);

  if (precio <= 0) {
    preview.className = 'rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2.5 text-xs text-slate-500';
    preview.textContent = 'Ingresa el costo y el precio para ver el margen estimado.';
    return;
  }

  const margen = redondear(((precio - costo) / precio) * 100);
  const ganancia = redondear(precio - costo);
  const tono = margen < 10 || ganancia < 0
    ? 'border-rose-500/25 bg-rose-500/[0.06] text-rose-200'
    : margen < 30
      ? 'border-amber-500/25 bg-amber-500/[0.06] text-amber-200'
      : 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-200';

  preview.className = 'rounded-xl border px-3 py-2.5 text-xs ' + tono;
  preview.innerHTML = `Margen: <strong class="tabular-nums">${fmtPorcentaje(margen)}</strong> · Ganancia por unidad: <strong class="tabular-nums">${fmtUsd(ganancia)}</strong>${margen < 0 ? ' · El precio está por debajo del costo' : ''}`;
}

/* -------------------------------------------------------------------------
   17A. IMÁGENES DE PRODUCTOS (WEBP EN GITHUB / IMAGES)
   ------------------------------------------------------------------------- */
function configGitHubLista() {
  return Boolean(state.githubConfig?.token && parseRepoGitHub(state.githubConfig?.repo));
}

function nombreArchivoImagenWebp(sku) {
  const base = normalizar(sku || 'producto')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'producto';
  return `${base}-${Date.now().toString(36)}.webp`;
}

function limpiarImagenPendiente() {
  if (state.imagenPendiente?.previewUrl) {
    try { URL.revokeObjectURL(state.imagenPendiente.previewUrl); } catch { /* sin blob */ }
  }
  state.imagenPendiente = null;
}

function blobABase64(blob) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => {
      const resultado = String(lector.result || '');
      resolve(resultado.includes(',') ? resultado.split(',').pop() : resultado);
    };
    lector.onerror = () => reject(new Error('No se pudo preparar la imagen para subirla.'));
    lector.readAsDataURL(blob);
  });
}

async function convertirImagenAWebp(archivo, sku) {
  if (!archivo) throw new Error('Selecciona una imagen.');
  if (!String(archivo.type || '').startsWith('image/')) {
    throw new Error('El archivo seleccionado no es una imagen válida.');
  }
  if (archivo.size > IMAGEN_MAX_BYTES_ORIGINAL) {
    throw new Error(`La imagen pesa ${fmtPeso(archivo.size)}. Usa una imagen menor de 15 MB.`);
  }

  const url = URL.createObjectURL(archivo);
  try {
    const img = await new Promise((resolve, reject) => {
      const elemento = new Image();
      elemento.onload = () => resolve(elemento);
      elemento.onerror = () => reject(new Error('No se pudo leer la imagen. Prueba con JPG, PNG o WebP.'));
      elemento.src = url;
    });

    const anchoOriginal = img.naturalWidth || img.width;
    const altoOriginal = img.naturalHeight || img.height;
    if (!anchoOriginal || !altoOriginal) throw new Error('La imagen no tiene dimensiones válidas.');

    const escala = Math.min(1, IMAGEN_MAX_LADO / Math.max(anchoOriginal, altoOriginal));
    const ancho = Math.max(1, Math.round(anchoOriginal * escala));
    const alto = Math.max(1, Math.round(altoOriginal * escala));

    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Tu navegador no pudo procesar la imagen.');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, ancho, alto);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', IMAGEN_CALIDAD_WEBP));
    if (!blob) throw new Error('No se pudo convertir la imagen a WebP.');
    if (blob.type && blob.type !== 'image/webp') {
      throw new Error('Tu navegador no soporta la conversión a WebP. Usa Chrome, Edge o Firefox actualizado.');
    }

    return {
      blob,
      bytes: blob.size,
      originalBytes: archivo.size,
      ancho,
      alto,
      nombre: nombreArchivoImagenWebp(sku),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function cabecerasGitHub(extra = {}) {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(state.githubConfig?.token ? { Authorization: `Bearer ${state.githubConfig.token}` } : {}),
    ...extra,
  };
}

function urlContenidoGitHub(owner, repo, ruta) {
  const rutaCodificada = String(ruta).split('/').map(encodeURIComponent).join('/');
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${rutaCodificada}`;
}

async function peticionGitHub(url, opciones = {}, limiteMs = 30000) {
  const controlador = new AbortController();
  const temporizador = window.setTimeout(() => controlador.abort(), limiteMs);
  try {
    const respuesta = await fetch(url, { ...opciones, signal: controlador.signal });
    let datos = null;
    try { datos = await respuesta.json(); } catch { /* respuesta vacía */ }

    if (!respuesta.ok) {
      const mensaje = String(datos?.message || '');
      if (respuesta.status === 401) throw new Error('El token de GitHub no es válido o expiró.');
      if (respuesta.status === 403) {
        throw new Error('GitHub rechazó la operación. Revisa que el token tenga permiso Contents: Read and write.');
      }
      if (respuesta.status === 404) {
        throw new Error('No se encontró el repositorio o la rama. Verifica usuario/repositorio y rama en Ajustes.');
      }
      if (respuesta.status === 409 || respuesta.status === 422) {
        throw new Error('GitHub reportó un conflicto al guardar la imagen. Intenta de nuevo.');
      }
      throw new Error(mensaje || `GitHub respondió con error ${respuesta.status}.`);
    }
    return datos;
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('GitHub tardó demasiado en responder. Intenta de nuevo.');
    if (error?.name === 'TypeError') throw new Error('No se pudo conectar con GitHub. Revisa tu conexión a internet.');
    throw error;
  } finally {
    window.clearTimeout(temporizador);
  }
}

function rutaImagenEnRepo(urlImagen) {
  const texto = String(urlImagen || '').trim();
  if (!texto) return '';
  if (texto.startsWith(`${CARPETA_IMAGENES}/`)) return texto;

  const repo = parseRepoGitHub(state.githubConfig?.repo);
  if (!repo) return '';
  try {
    const url = new URL(texto);
    if (url.hostname !== 'raw.githubusercontent.com') return '';
    const prefijo = `/${repo.owner}/${repo.repo}/${state.githubConfig.branch}/`;
    if (!url.pathname.startsWith(prefijo)) return '';
    const ruta = decodeURIComponent(url.pathname.slice(prefijo.length));
    return ruta.startsWith(`${CARPETA_IMAGENES}/`) ? ruta : '';
  } catch {
    return '';
  }
}

async function subirImagenGitHub(blob, nombreArchivo) {
  const cfg = state.githubConfig;
  const repo = parseRepoGitHub(cfg?.repo);
  if (!repo || !cfg.token) {
    throw new Error('Configura el repositorio y el token de GitHub en Ajustes → Imágenes de productos antes de subir imágenes.');
  }

  const ruta = `${CARPETA_IMAGENES}/${nombreArchivo}`;
  const contenido = await blobABase64(blob);
  const datos = await peticionGitHub(urlContenidoGitHub(repo.owner, repo.repo, ruta), {
    method: 'PUT',
    headers: cabecerasGitHub({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      message: `Agregar imagen ${nombreArchivo}`,
      content: contenido,
      branch: cfg.branch,
    }),
  });

  const url = datos?.content?.download_url ||
    `https://raw.githubusercontent.com/${repo.owner}/${repo.repo}/${cfg.branch}/${ruta}`;
  return { url, ruta, sha: datos?.content?.sha || '' };
}

async function eliminarImagenGitHub(urlImagen) {
  const cfg = state.githubConfig;
  const repo = parseRepoGitHub(cfg?.repo);
  if (!repo || !cfg.token) return false;
  const ruta = rutaImagenEnRepo(urlImagen);
  if (!ruta) return false;

  try {
    const contenido = await peticionGitHub(
      `${urlContenidoGitHub(repo.owner, repo.repo, ruta)}?ref=${encodeURIComponent(cfg.branch)}`,
      { method: 'GET', headers: cabecerasGitHub() }
    );
    const sha = contenido?.sha;
    if (!sha) return false;
    await peticionGitHub(urlContenidoGitHub(repo.owner, repo.repo, ruta), {
      method: 'DELETE',
      headers: cabecerasGitHub({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        message: `Eliminar imagen obsoleta ${ruta}`,
        sha,
        branch: cfg.branch,
      }),
    });
    return true;
  } catch (error) {
    console.warn('No se pudo eliminar la imagen anterior de GitHub:', error);
    return false;
  }
}

function actualizarVistaPreviaImagenProducto() {
  const preview = $('#prod-imagen-preview');
  if (!preview) return;
  const estado = state.imagenPendiente || { actual: '', pendiente: null, quitar: false, previewUrl: '' };
  const src = estado.pendiente
    ? estado.previewUrl
    : (estado.quitar ? '' : imagenProductoSegura(estado.actual));

  preview.innerHTML = `<span class="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-900 text-slate-500 ring-1 ring-inset ring-slate-700/70">
    ${src ? `<img src="${esc(src)}" alt="Vista previa del producto" class="h-full w-full object-cover" />` : icono('image', 'h-7 w-7')}
  </span>`;

  const info = $('#prod-imagen-info');
  if (info) {
    if (estado.pendiente) {
      const p = estado.pendiente;
      const ahorro = p.originalBytes > 0
        ? Math.max(0, Math.round((1 - p.bytes / p.originalBytes) * 100))
        : 0;
      info.innerHTML = `<span class="font-medium text-emerald-300">${esc(p.nombre)}</span> · ${fmtPeso(p.bytes)} WebP (${p.ancho}×${p.alto} px) · original ${fmtPeso(p.originalBytes)}${ahorro > 0 ? ` (−${ahorro}%)` : ''}${!configGitHubLista() ? ' · <span class="text-amber-300">Configura el token de GitHub en Ajustes para subirla.</span>' : ''}`;
    } else if (estado.actual && !estado.quitar) {
      const ruta = rutaImagenEnRepo(estado.actual);
      info.innerHTML = `Imagen actual${ruta ? ` en <span class="font-mono text-slate-300">${esc(ruta)}</span>` : ''}. Si la reemplazas, la anterior se elimina de GitHub.${!configGitHubLista() ? ' <span class="text-amber-300">Configura el token de GitHub en Ajustes para cambiarla.</span>' : ''}`;
    } else if (estado.quitar && estado.actual) {
      info.textContent = 'La imagen actual se quitará de GitHub al guardar el producto.';
    } else {
      info.innerHTML = `JPG, PNG o WebP. Se convierte a <span class="font-medium text-emerald-300">.webp</span> (máx. ${IMAGEN_MAX_LADO} px) y se guarda en <span class="font-mono text-slate-300">${CARPETA_IMAGENES}/</span>.${!configGitHubLista() ? ' <span class="text-amber-300">Configura el token de GitHub en Ajustes para poder subir imágenes.</span>' : ''}`;
    }
  }

  const quitar = $('#prod-imagen-quitar');
  if (quitar) quitar.classList.toggle('hidden', !(src || (estado.actual && !estado.quitar)));
  const textoBoton = $('#prod-imagen-btn-text');
  if (textoBoton) textoBoton.textContent = src ? 'Cambiar imagen' : 'Subir imagen';
  refrescarIconos();
}

async function seleccionarImagenProducto(archivo) {
  if (!archivo) return;
  const info = $('#prod-imagen-info');
  const formError = $('#form-error');
  if (formError) formError.classList.add('hidden');
  if (info) info.textContent = 'Convirtiendo imagen a WebP…';

  try {
    const sku = String($('#prod-sku')?.value || 'producto');
    const convertida = await convertirImagenAWebp(archivo, sku);
    if (!document.querySelector('form[data-form="producto"]')) return;
    if (!state.imagenPendiente) {
      state.imagenPendiente = { actual: '', pendiente: null, quitar: false, previewUrl: '' };
    }
    if (state.imagenPendiente.previewUrl) {
      try { URL.revokeObjectURL(state.imagenPendiente.previewUrl); } catch { /* sin blob */ }
    }
    state.imagenPendiente.pendiente = convertida;
    state.imagenPendiente.previewUrl = URL.createObjectURL(convertida.blob);
    state.imagenPendiente.quitar = false;
    actualizarVistaPreviaImagenProducto();
  } catch (error) {
    console.error('Error al convertir la imagen:', error);
    mostrarErrorFormulario('#form-error', error.message);
    if (document.querySelector('form[data-form="producto"]')) actualizarVistaPreviaImagenProducto();
  }
}

function quitarImagenProducto() {
  if (!state.imagenPendiente) return;
  if (state.imagenPendiente.previewUrl) {
    try { URL.revokeObjectURL(state.imagenPendiente.previewUrl); } catch { /* sin blob */ }
    state.imagenPendiente.previewUrl = '';
  }
  state.imagenPendiente.pendiente = null;
  state.imagenPendiente.quitar = Boolean(state.imagenPendiente.actual);
  actualizarVistaPreviaImagenProducto();
}

async function prepararImagenParaGuardar(sku, imagenActual) {
  const estado = state.imagenPendiente;
  if (estado?.pendiente) {
    const subida = await subirImagenGitHub(estado.pendiente.blob, estado.pendiente.nombre);
    return {
      imagen: subida.url,
      eliminarAnterior: imagenActual && imagenActual !== subida.url ? imagenActual : '',
      subidaUrl: subida.url,
    };
  }
  if (estado?.quitar) {
    return { imagen: '', eliminarAnterior: imagenActual || '', subidaUrl: '' };
  }
  return { imagen: imagenProductoSegura(imagenActual), eliminarAnterior: '', subidaUrl: '' };
}

function modalProducto(sku = null) {
  const producto = sku ? buscarProducto(sku) : null;
  const esEdicion = Boolean(producto);
  const categoriaInicial = producto?.categoria || 'Forros';
  const datos = producto || {
    sku: skuSugerido(categoriaInicial),
    nombre: '',
    categoria: categoriaInicial,
    modelo: '',
    costoUsd: '',
    precioUsd: '',
    stockSanMartin: 0,
    stockDoralBaralt: 0,
    stockMinimo: 5,
    imagen: '',
  };

  limpiarImagenPendiente();
  state.imagenPendiente = {
    actual: imagenProductoSegura(datos.imagen),
    pendiente: null,
    quitar: false,
    previewUrl: '',
  };

  abrirModal(`
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-start gap-3">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
          ${icono(esEdicion ? 'pencil' : 'package-plus', 'h-5 w-5')}
        </span>
        <div>
          <h2 class="font-display text-lg font-bold tracking-tight text-white">${esEdicion ? 'Editar producto' : 'Nuevo producto'}</h2>
          <p class="mt-0.5 text-xs text-slate-500">${esEdicion ? 'Actualiza los datos del producto seleccionado.' : 'Completa la información para agregarlo al inventario.'}</p>
        </div>
      </div>
      <button type="button" data-action="cerrar-modal" class="icon-btn shrink-0" aria-label="Cerrar">${icono('x', 'h-4 w-4')}</button>
    </div>

    <form data-form="producto" data-sku-original="${esc(producto?.sku || '')}" class="mt-5">
      <div class="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/40 p-3 sm:flex-row sm:items-center">
        <div id="prod-imagen-preview"></div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold text-slate-200">Imagen del producto</p>
          <p id="prod-imagen-info" class="mt-1 text-[11px] leading-relaxed text-slate-500"></p>
          <div class="mt-2.5 flex flex-wrap items-center gap-2">
            <button type="button" data-action="seleccionar-imagen" class="btn btn-secondary btn-sm">
              ${icono('upload', 'h-3.5 w-3.5')} <span id="prod-imagen-btn-text">Subir imagen</span>
            </button>
            <button type="button" data-action="quitar-imagen" id="prod-imagen-quitar" class="btn btn-ghost btn-sm hidden text-rose-300 hover:bg-rose-500/10 hover:text-rose-200">
              ${icono('trash-2', 'h-3.5 w-3.5')} Quitar
            </button>
          </div>
        </div>
        <input type="file" id="prod-imagen-file" data-input="prod-imagen" accept="image/*" class="hidden" />
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">SKU *</span>
          <div class="flex gap-2">
            <input type="text" name="sku" id="prod-sku" class="field font-mono uppercase" value="${esc(datos.sku)}" maxlength="24" required autocomplete="off" spellcheck="false" />
            <button type="button" data-action="generar-sku" class="btn btn-secondary shrink-0 px-2.5" title="Generar SKU automático" aria-label="Generar SKU automático">
              ${icono('sparkles', 'h-4 w-4')}
            </button>
          </div>
          <p class="mt-1 text-[10px] text-slate-600">Identificador único del producto.</p>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Categoría *</span>
          <input type="text" name="categoria" id="prod-categoria" class="field" list="lista-categorias" value="${esc(datos.categoria)}" maxlength="40" required autocomplete="off" />
          <p class="mt-1 text-[10px] text-slate-600">Escribe una nueva o elige una existente.</p>
        </label>

        <label class="block sm:col-span-2">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Nombre del producto *</span>
          <input type="text" name="nombre" class="field" value="${esc(datos.nombre)}" placeholder="Ej. Forro Silicona Antigolpe" maxlength="80" required autocomplete="off" data-autofocus />
        </label>

        <label class="block sm:col-span-2">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Modelo / compatibilidad</span>
          <input type="text" name="modelo" class="field" value="${esc(datos.modelo)}" placeholder="Ej. iPhone 13 / 14" maxlength="60" autocomplete="off" />
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Costo (USD) *</span>
          <input type="number" name="costoUsd" id="prod-costo" class="field tabular-nums" value="${datos.costoUsd !== '' ? datos.costoUsd : ''}" min="0" step="0.01" inputmode="decimal" placeholder="0,00" required />
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Precio de venta (USD) *</span>
          <input type="number" name="precioUsd" id="prod-precio" class="field tabular-nums" value="${datos.precioUsd !== '' ? datos.precioUsd : ''}" min="0" step="0.01" inputmode="decimal" placeholder="0,00" required />
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Stock Local San Martín *</span>
          <input type="number" name="stockSanMartin" id="prod-stock-sm" class="field tabular-nums" value="${datos.stockSanMartin}" min="0" step="1" inputmode="numeric" required />
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Stock Local DoralBaralt *</span>
          <input type="number" name="stockDoralBaralt" id="prod-stock-db" class="field tabular-nums" value="${datos.stockDoralBaralt}" min="0" step="1" inputmode="numeric" required />
          ${esEdicion ? `<p class="mt-1 text-[10px] text-slate-600">Los cambios de stock quedan registrados como ajuste en cada local.</p>` : ''}
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Stock mínimo *</span>
          <input type="number" name="stockMinimo" class="field tabular-nums" value="${datos.stockMinimo}" min="0" step="1" inputmode="numeric" required />
          <p class="mt-1 text-[10px] text-slate-600">La alerta se calcula con el stock del local activo.</p>
        </label>

        <div class="flex items-end">
          <p id="prod-stock-total" class="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2.5 text-xs text-slate-500">Stock total: <strong class="text-slate-200 tabular-nums">${datos.stockSanMartin + datos.stockDoralBaralt}</strong> unidades</p>
        </div>
      </div>

      <datalist id="lista-categorias">
        ${categoriasDisponibles().map((c) => `<option value="${esc(c)}"></option>`).join('')}
      </datalist>

      <div id="margen-preview" class="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2.5 text-xs text-slate-500"></div>
      <p data-form-error id="form-error" class="mt-3 hidden rounded-lg border border-rose-500/25 bg-rose-500/[0.07] px-3 py-2 text-xs text-rose-200" role="alert"></p>

      <div class="mt-5 flex flex-col-reverse gap-2 border-t border-slate-800/70 pt-4 sm:flex-row sm:justify-end">
        <button type="button" data-action="cerrar-modal" class="btn btn-secondary">Cancelar</button>
        <button type="submit" class="btn btn-primary">
          ${icono('save', 'h-4 w-4')} ${esEdicion ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </div>
    </form>
  `, { ancho: 'max-w-2xl', etiqueta: esEdicion ? 'Editar producto' : 'Nuevo producto' });

  actualizarPreviewMargen();
  actualizarPreviewStockTotal();
  actualizarVistaPreviaImagenProducto();
}

function actualizarPreviewStockTotal() {
  const preview = $('#prod-stock-total');
  if (!preview) return;
  const sm = Math.max(0, Math.floor(numero($('#prod-stock-sm')?.value)));
  const db = Math.max(0, Math.floor(numero($('#prod-stock-db')?.value)));
  preview.innerHTML = `Stock total: <strong class="text-slate-200 tabular-nums">${fmtNum(sm + db)}</strong> unidades <span class="text-slate-600">(San Martín ${fmtNum(sm)} · DoralBaralt ${fmtNum(db)})</span>`;
}

/* -------------------------------------------------------------------------
   18. GUARDAR PRODUCTO
   ------------------------------------------------------------------------- */
function movimientoInventarioLocal(tipo, local, producto, cantidad, nota) {
  return {
    id: uid(),
    tipo,
    local,
    numero: '',
    fecha: new Date().toISOString(),
    items: [{
      sku: producto.sku,
      nombre: producto.nombre,
      cantidad,
      precioUsd: producto.costoUsd,
      costoUsd: producto.costoUsd,
    }],
    subtotal: 0,
    descuento: 0,
    total: 0,
    costoTotal: 0,
    ganancia: 0,
    metodoPago: '',
    cliente: '',
    nota,
  };
}

async function guardarProducto(producto, originalSku = '') {
  const existente = originalSku ? buscarProducto(originalSku) : null;
  const movimientos = [];

  if (existente) {
    LOCALES.forEach((local) => {
      const anterior = Math.max(0, Math.floor(numero(existente[local.stockKey])));
      const nuevo = Math.max(0, Math.floor(numero(producto[local.stockKey])));
      const delta = nuevo - anterior;
      if (delta !== 0) {
        movimientos.push(movimientoInventarioLocal(
          'ajuste',
          local.id,
          producto,
          delta,
          'Ajuste manual al editar el producto'
        ));
      }
    });
  } else {
    LOCALES.forEach((local) => {
      const cantidad = Math.max(0, Math.floor(numero(producto[local.stockKey])));
      if (cantidad > 0) {
        movimientos.push(movimientoInventarioLocal(
          'creacion',
          local.id,
          producto,
          cantidad,
          'Producto creado'
        ));
      }
    });
  }

  if (state.modo === 'api') {
    try {
      await apiPost('guardarProducto', {
        producto,
        originalSku,
        movimientos,
        movimiento: movimientos[0] || null,
      });
    } catch (error) {
      toast('No se pudo guardar el producto', 'error', error.message);
      return false;
    }
  }

  if (existente) {
    Object.assign(existente, producto);
    if (originalSku && originalSku !== producto.sku) {
      const item = state.carrito.find((i) => i.sku === originalSku);
      if (item) item.sku = producto.sku;
    }
  } else {
    state.datos.productos.push(producto);
  }

  movimientos.forEach((mov) => state.datos.movimientos.unshift(mov));

  guardarDatos();
  return true;
}

async function guardarDesdeFormulario(form) {
  const originalSku = form.dataset.skuOriginal || '';
  const existente = originalSku ? buscarProducto(originalSku) : null;
  const fd = new FormData(form);
  const producto = normalizarProducto({
    sku: fd.get('sku'),
    nombre: fd.get('nombre'),
    categoria: fd.get('categoria'),
    modelo: fd.get('modelo'),
    costoUsd: fd.get('costoUsd'),
    precioUsd: fd.get('precioUsd'),
    stockSanMartin: fd.get('stockSanMartin'),
    stockDoralBaralt: fd.get('stockDoralBaralt'),
    stockMinimo: fd.get('stockMinimo'),
    imagen: existente?.imagen || '',
  });

  const problemas = [];
  if (!producto.sku) problemas.push('El SKU es obligatorio.');
  else if (!/^[A-Z0-9][A-Z0-9._-]*$/.test(producto.sku)) problemas.push('El SKU solo permite letras, números, punto, guion y guion bajo.');
  if (!producto.nombre) problemas.push('El nombre es obligatorio.');
  if (!producto.categoria) problemas.push('La categoría es obligatoria.');
  if (numero(fd.get('precioUsd')) <= 0) problemas.push('El precio de venta debe ser mayor que cero.');
  if (numero(fd.get('costoUsd')) < 0) problemas.push('El costo no puede ser negativo.');
  if (numero(fd.get('stockSanMartin')) < 0) problemas.push('El stock de San Martín no puede ser negativo.');
  if (numero(fd.get('stockDoralBaralt')) < 0) problemas.push('El stock de DoralBaralt no puede ser negativo.');
  if (numero(fd.get('stockMinimo')) < 0) problemas.push('El stock mínimo no puede ser negativo.');

  const duplicado = state.datos.productos.find(
    (p) => p.sku === producto.sku && p.sku !== originalSku
  );
  if (duplicado && producto.sku !== originalSku) {
    problemas.push(`Ya existe un producto con el SKU ${producto.sku}.`);
  }

  if (problemas.length) {
    mostrarErrorFormulario('#form-error', problemas.join(' '));
    return;
  }

  if (state.imagenPendiente?.pendiente && state.modo === 'api' && state.apiVersion > 0 && state.apiVersion < 4) {
    mostrarErrorFormulario(
      '#form-error',
      'Tu backend todavía no guarda imágenes. Reemplaza Code.gs por la versión v4 y vuelve a implementar la Web App.'
    );
    return;
  }

  const subiendoImagen = Boolean(state.imagenPendiente?.pendiente);
  const boton = form.querySelector('button[type="submit"]');
  const htmlBoton = boton?.innerHTML;
  if (boton) {
    boton.disabled = true;
    boton.innerHTML = `${icono('loader-circle', 'h-4 w-4 animate-spin')} ${subiendoImagen ? 'Subiendo imagen…' : 'Guardando…'}`;
    refrescarIconos();
  }

  let resultadoImagen;
  try {
    resultadoImagen = await prepararImagenParaGuardar(producto.sku, existente?.imagen || '');
  } catch (error) {
    console.error('Error al subir la imagen:', error);
    mostrarErrorFormulario('#form-error', error.message);
    toast('No se pudo subir la imagen', 'error', error.message);
    if (boton) {
      boton.disabled = false;
      boton.innerHTML = htmlBoton;
      refrescarIconos();
    }
    return;
  }

  producto.imagen = resultadoImagen.imagen;
  const exito = await guardarProducto(producto, originalSku);

  if (exito) {
    if (resultadoImagen.eliminarAnterior) {
      eliminarImagenGitHub(resultadoImagen.eliminarAnterior).then((eliminada) => {
        if (eliminada) console.info('Imagen anterior eliminada de GitHub.');
      });
    }
    cerrarModal();
    render();
    toast(originalSku ? 'Producto actualizado' : 'Producto creado', 'ok',
      `${producto.nombre} · ${producto.sku}`);
  } else {
    if (resultadoImagen.subidaUrl) {
      eliminarImagenGitHub(resultadoImagen.subidaUrl).then((eliminada) => {
        if (eliminada) console.info('Imagen recién subida eliminada tras el error al guardar.');
      });
    }
    if (boton) {
      boton.disabled = false;
      boton.innerHTML = htmlBoton;
      refrescarIconos();
    }
  }
}

/* -------------------------------------------------------------------------
   19. REABASTECER
   ------------------------------------------------------------------------- */
function localParaReabastecer() {
  if (state.local !== LOCAL_TODOS) return state.local;
  return localVenta();
}

function actualizarPreviewRestock() {
  const preview = $('#restock-preview');
  const form = $('form[data-form="reabastecer"]');
  if (!preview || !form) return;
  const producto = buscarProducto(form.dataset.sku);
  if (!producto) return;
  const local = normalizarLocalId($('#restock-local')?.value) || localParaReabastecer();
  const stockActual = stockProducto(producto, local);
  const cantidad = Math.max(0, Math.floor(numero($('#restock-cantidad')?.value)));
  const nuevoTotal = stockActual + cantidad;
  const minimo = producto.stockMinimo;
  const cumple = nuevoTotal >= minimo;
  preview.className = `rounded-xl border px-3 py-2.5 text-xs ${cumple ? 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-200' : 'border-amber-500/25 bg-amber-500/[0.06] text-amber-200'}`;
  preview.innerHTML = `Stock en ${esc(nombreLocal(local))}: <strong class="tabular-nums">${fmtNum(stockActual)}</strong> → <strong class="tabular-nums">${fmtNum(nuevoTotal)}</strong> unidades ${cumple ? '· quedarás por encima del mínimo' : `· aún por debajo del mínimo (${minimo})`}`;
}

function modalReabastecer(sku) {
  const producto = buscarProducto(sku);
  if (!producto) return;
  const local = localParaReabastecer();
  const bloqueado = state.local !== LOCAL_TODOS;
  const stockLocal = stockProducto(producto, local);
  const meta = estadoStock(producto, local);
  const sugerido = Math.max(1, Math.ceil(producto.stockMinimo * 2 + 1 - stockLocal));

  abrirModal(`
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-start gap-3">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
          ${icono('package-plus', 'h-5 w-5')}
        </span>
        <div>
          <h2 class="font-display text-lg font-bold tracking-tight text-white">Entrada de inventario</h2>
          <p class="mt-0.5 text-xs text-slate-500">Registra unidades recibidas en <span class="font-medium text-emerald-300">${esc(nombreLocal(local))}</span>.</p>
        </div>
      </div>
      <button type="button" data-action="cerrar-modal" class="icon-btn shrink-0" aria-label="Cerrar">${icono('x', 'h-4 w-4')}</button>
    </div>

    <div class="mt-4 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
      ${miniaturaProducto(producto, 'h-11 w-11', 'h-5 w-5', 'rounded-xl')}
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold text-slate-100">${esc(producto.nombre)}</p>
        <p class="mt-0.5 text-[11px] text-slate-500">${esc(producto.sku)} · ${esc(producto.categoria)}${producto.modelo ? ' · ' + esc(producto.modelo) : ''}</p>
      </div>
      <div class="shrink-0 text-right">
        <span class="badge ${meta.badge}"><span class="h-1.5 w-1.5 rounded-full ${meta.dot}"></span>${stockLocal} uds.</span>
        <p class="mt-1 text-[10px] text-slate-500">en ${esc(nombreLocalCorto(local))} · mín. ${producto.stockMinimo}</p>
      </div>
    </div>

    <form data-form="reabastecer" data-sku="${esc(producto.sku)}" class="mt-4">
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="block sm:col-span-2">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Local *</span>
          <select id="restock-local" name="local" data-input="restock-local" class="field" ${bloqueado ? 'disabled' : ''}>
            ${LOCALES.map((l) => `<option value="${l.id}" ${local === l.id ? 'selected' : ''}>${esc(l.nombre)} · ${fmtNum(stockProducto(producto, l.id))} uds.</option>`).join('')}
          </select>
          <p class="mt-1 text-[10px] text-slate-600">${bloqueado ? 'Estás viendo un local específico. Cambia el selector global para reabastecer el otro local.' : 'La entrada se registrará únicamente en este local.'}</p>
        </label>
        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Cantidad a ingresar *</span>
          <input type="number" id="restock-cantidad" name="cantidad" class="field tabular-nums" value="${sugerido}" min="1" step="1" inputmode="numeric" required data-autofocus />
        </label>
        <label class="block">
          <span class="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Costo unitario (USD)</span>
          <input type="number" id="restock-costo" name="costo" class="field tabular-nums" value="${producto.costoUsd}" min="0" step="0.01" inputmode="decimal" />
          <p class="mt-1 text-[10px] text-slate-600">Actualiza el costo si cambió.</p>
        </label>
      </div>
      <div id="restock-preview" class="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-2.5 text-xs text-emerald-200"></div>
      <p data-form-error id="restock-error" class="mt-3 hidden rounded-lg border border-rose-500/25 bg-rose-500/[0.07] px-3 py-2 text-xs text-rose-200" role="alert"></p>
      <div class="mt-5 flex flex-col-reverse gap-2 border-t border-slate-800/70 pt-4 sm:flex-row sm:justify-end">
        <button type="button" data-action="cerrar-modal" class="btn btn-secondary">Cancelar</button>
        <button type="submit" class="btn btn-primary">${icono('package-plus', 'h-4 w-4')} Registrar entrada</button>
      </div>
    </form>
  `, { ancho: 'max-w-lg', etiqueta: 'Entrada de inventario' });

  actualizarPreviewRestock();
}

async function reabastecerProducto(sku, cantidad, nuevoCosto, localParam) {
  const producto = buscarProducto(sku);
  if (!producto) return false;
  const local = normalizarLocalId(localParam) || localParaReabastecer();
  const keyLocal = claveStockLocal(local);
  const costoFinal = redondear(nuevoCosto === null || nuevoCosto === undefined
    ? producto.costoUsd
    : Math.max(0, nuevoCosto));

  const movimiento = {
    id: uid(),
    tipo: 'entrada',
    local,
    numero: '',
    fecha: new Date().toISOString(),
    items: [{
      sku: producto.sku,
      nombre: producto.nombre,
      cantidad,
      precioUsd: costoFinal,
      costoUsd: costoFinal,
    }],
    subtotal: redondear(costoFinal * cantidad),
    descuento: 0,
    total: redondear(costoFinal * cantidad),
    costoTotal: redondear(costoFinal * cantidad),
    ganancia: 0,
    metodoPago: '',
    cliente: '',
    nota: 'Reabastecimiento de stock',
  };

  let respuestaApi = null;
  if (state.modo === 'api') {
    try {
      respuestaApi = await apiPost('reabastecer', {
        sku,
        cantidad,
        costoUsd: costoFinal,
        local,
        movimiento,
      });
    } catch (error) {
      toast('No se pudo registrar la entrada', 'error', error.message);
      return false;
    }
  }

  const smApi = Number(respuestaApi?.stockSanMartin);
  const dbApi = Number(respuestaApi?.stockDoralBaralt);
  if (Number.isFinite(smApi) && Number.isFinite(dbApi)) {
    producto.stockSanMartin = smApi;
    producto.stockDoralBaralt = dbApi;
  } else {
    producto[keyLocal] = Math.max(0, (Number(producto[keyLocal]) || 0) + cantidad);
  }
  producto.stock = (Number(producto.stockSanMartin) || 0) + (Number(producto.stockDoralBaralt) || 0);
  producto.costoUsd = costoFinal;
  state.datos.movimientos.unshift(movimiento);

  guardarDatos();
  return true;
}

async function reabastecerDesdeFormulario(form) {
  const sku = form.dataset.sku;
  const local = normalizarLocalId($('#restock-local')?.value) || localParaReabastecer();
  const cantidad = Math.floor(numero(form.querySelector('[name="cantidad"]')?.value));
  const costoRaw = String(form.querySelector('[name="costo"]')?.value ?? '').trim();

  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    mostrarErrorFormulario('#restock-error', 'Ingresa una cantidad mayor que cero.');
    return;
  }

  const nuevoCosto = costoRaw === '' ? null : Math.max(0, numero(costoRaw));
  const boton = form.querySelector('button[type="submit"]');
  const htmlBoton = boton?.innerHTML;
  if (boton) {
    boton.disabled = true;
    boton.innerHTML = `${icono('loader-circle', 'h-4 w-4 animate-spin')} Guardando…`;
    refrescarIconos();
  }

  const exito = await reabastecerProducto(sku, cantidad, nuevoCosto, local);

  if (exito) {
    const producto = buscarProducto(sku);
    cerrarModal();
    render();
    toast('Entrada registrada', 'ok', `+${cantidad} unidades de ${producto?.nombre || sku} en ${nombreLocal(local)}`);
  } else if (boton) {
    boton.disabled = false;
    boton.innerHTML = htmlBoton;
    refrescarIconos();
  }
}

/* -------------------------------------------------------------------------
   20. ELIMINAR PRODUCTO
   ------------------------------------------------------------------------- */
async function eliminarProducto(sku) {
  const producto = buscarProducto(sku);
  if (!producto) return;

  const confirmado = await pedirConfirmacion({
    titulo: 'Eliminar producto',
    mensaje: `¿Seguro que deseas eliminar <strong class="text-slate-200">${esc(producto.nombre)}</strong> (${esc(producto.sku)})? Esta acción no se puede deshacer.`,
    confirmar: 'Eliminar producto',
    peligro: true,
  });
  if (!confirmado) return;

  if (state.modo === 'api') {
    try {
      await apiPost('eliminarProducto', { sku });
    } catch (error) {
      toast('No se pudo eliminar el producto', 'error', error.message);
      return;
    }
  }

  state.datos.productos = state.datos.productos.filter((p) => p.sku !== sku);
  state.carrito = state.carrito.filter((item) => item.sku !== sku);
  guardarDatos();
  if (producto.imagen) {
    eliminarImagenGitHub(producto.imagen).then((eliminada) => {
      if (eliminada) console.info('Imagen del producto eliminada de GitHub.');
    });
  }
  render();
  toast('Producto eliminado', 'ok', `${producto.nombre} ya no está en el inventario.`);
}

/* -------------------------------------------------------------------------
   21. CARRITO Y VENTAS
   ------------------------------------------------------------------------- */
function agregarAlCarrito(sku) {
  const producto = buscarProducto(sku);
  if (!producto) return false;
  const local = localVenta();
  const stock = stockProducto(producto, local);
  if (stock <= 0) {
    toast('Producto agotado', 'warn', `No hay stock en ${nombreLocal(local)}. Repón el stock antes de venderlo.`);
    return false;
  }
  const existente = state.carrito.find((item) => item.sku === sku);
  if (existente) {
    if (existente.cantidad >= stock) {
      toast('No hay más unidades disponibles', 'warn', `${producto.nombre} tiene ${stock} en ${nombreLocal(local)}.`);
      return false;
    }
    existente.cantidad += 1;
  } else {
    state.carrito.push({ sku, cantidad: 1 });
  }
  return true;
}

function validarStockCarrito() {
  const local = localVenta();
  for (const item of state.carrito) {
    const producto = buscarProducto(item.sku);
    if (!producto) continue;
    const stock = stockProducto(producto, local);
    if (stock < item.cantidad) {
      toast(
        'Stock insuficiente',
        'error',
        `${producto.nombre}: quedan ${stock} unidades en ${nombreLocal(local)} y el carrito tiene ${item.cantidad}.`
      );
      render();
      return false;
    }
  }
  return true;
}

function abrirCheckout() {
  const totales = totalesCarrito();
  if (!totales.items.length) {
    toast('Tu carrito está vacío', 'warn', 'Agrega al menos un producto para cobrar.');
    return;
  }
  if (!validarStockCarrito()) return;

  const cliente = state.venta.cliente.trim() || 'Cliente general';
  const local = localVenta();

  abrirModal(`
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-start gap-3">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
          ${icono('receipt', 'h-5 w-5')}
        </span>
        <div>
          <h2 class="font-display text-lg font-bold tracking-tight text-white">Confirmar venta</h2>
          <p class="mt-0.5 text-xs text-slate-500">Revisa el resumen antes de registrar el cobro.</p>
        </div>
      </div>
      <button type="button" data-action="cerrar-modal" class="icon-btn shrink-0" aria-label="Cerrar">${icono('x', 'h-4 w-4')}</button>
    </div>

    <div class="mt-5 space-y-1 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
      ${totales.items.map(({ producto, cantidad }) => `<div class="flex items-center gap-2 rounded-lg px-1.5 py-1.5">
        <span class="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-800 text-[10px] font-bold text-slate-400">${cantidad}×</span>
        <p class="min-w-0 flex-1 truncate text-xs text-slate-300">${esc(producto.nombre)}</p>
        <p class="shrink-0 text-xs font-semibold tabular-nums text-slate-200">${fmtUsd(producto.precioUsd * cantidad)}</p>
      </div>`).join('')}
    </div>

    <div class="mt-3 space-y-1.5 text-xs text-slate-500">
      <div class="flex items-center justify-between"><span>Local de venta</span><span class="text-emerald-300">${esc(nombreLocal(local))}</span></div>
      <div class="flex items-center justify-between"><span>Cliente</span><span class="text-slate-300">${esc(cliente)}</span></div>
      <div class="flex items-center justify-between"><span>Método de pago</span><span class="text-slate-300">${esc(state.venta.metodo)}</span></div>
      <div class="flex items-center justify-between"><span>Artículos</span><span class="text-slate-300">${totales.unidades}</span></div>
      ${totales.descuento > 0 ? `<div class="flex items-center justify-between"><span>Descuento</span><span class="text-amber-300">−${fmtUsd(totales.descuento)}</span></div>` : ''}
    </div>

    <div class="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4">
      <div class="flex items-end justify-between gap-3">
        <div>
          <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400/80">Total a cobrar</p>
          <p class="mt-1 font-display text-3xl font-bold tabular-nums text-white">${fmtUsd(totales.total)}</p>
        </div>
        <div class="text-right text-[11px] text-slate-500">
          ${totales.tasa > 0 ? `<p>${fmtBs(totales.total * totales.tasa)}</p>` : ''}
          <p class="mt-1">Ganancia: <span class="font-semibold text-emerald-400">${fmtUsd(totales.ganancia)}</span></p>
        </div>
      </div>
    </div>

    <p class="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
      ${icono('info', 'mt-0.5 h-3.5 w-3.5 shrink-0')}
      Al confirmar se descontará el stock de <span class="font-medium text-slate-300">${esc(nombreLocal(local))}</span> y se generará un comprobante de venta.
    </p>

    <div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <button type="button" data-action="cerrar-modal" class="btn btn-secondary">Volver al carrito</button>
      <button type="button" data-action="confirmar-venta" data-autofocus class="btn btn-primary">
        ${icono('check', 'h-4 w-4')} Confirmar venta
      </button>
    </div>
  `, { ancho: 'max-w-md', etiqueta: 'Confirmar venta' });
}

async function procesarVenta() {
  if (state.procesando) return;
  const totales = totalesCarrito();
  if (!totales.items.length) {
    toast('Tu carrito está vacío', 'warn');
    cerrarModal();
    render();
    return;
  }
  if (!validarStockCarrito()) {
    cerrarModal();
    return;
  }

  state.procesando = true;
  const boton = $('[data-action="confirmar-venta"]');
  const htmlBoton = boton?.innerHTML;
  if (boton) {
    boton.disabled = true;
    boton.innerHTML = `${icono('loader-circle', 'h-4 w-4 animate-spin')} Registrando…`;
    refrescarIconos();
  }

  const local = localVenta();
  const venta = {
    id: uid(),
    tipo: 'venta',
    local: local,
    numero: siguienteNumeroVenta(),
    fecha: new Date().toISOString(),
    items: totales.items.map(({ producto, cantidad }) => ({
      sku: producto.sku,
      nombre: producto.nombre,
      cantidad,
      precioUsd: producto.precioUsd,
      costoUsd: producto.costoUsd,
    })),
    subtotal: totales.subtotal,
    descuento: totales.descuento,
    total: totales.total,
    costoTotal: totales.costoTotal,
    ganancia: totales.ganancia,
    metodoPago: state.venta.metodo,
    cliente: state.venta.cliente.trim() || 'Cliente general',
    nota: '',
  };

  try {
    let respuestaApi = null;
    if (state.modo === 'api') {
      respuestaApi = await apiPost('registrarVenta', { venta });
    }

    const stocksApi = {};
    if (respuestaApi && respuestaApi.stocks && typeof respuestaApi.stocks === 'object') {
      Object.keys(respuestaApi.stocks).forEach((skuApi) => {
        const raw = respuestaApi.stocks[skuApi];
        if (!raw || typeof raw !== 'object') return;
        const stockSanMartin = Number(raw.stockSanMartin);
        const stockDoralBaralt = Number(raw.stockDoralBaralt);
        if (Number.isFinite(stockSanMartin) && Number.isFinite(stockDoralBaralt)) {
          stocksApi[normalizar(skuApi)] = { stockSanMartin, stockDoralBaralt };
        }
      });
    }

    totales.items.forEach(({ producto, cantidad }) => {
      const stockServidor = stocksApi[normalizar(producto.sku)];
      if (stockServidor) {
        producto.stockSanMartin = stockServidor.stockSanMartin;
        producto.stockDoralBaralt = stockServidor.stockDoralBaralt;
      } else {
        const key = claveStockLocal(local);
        producto[key] = Math.max(0, (Number(producto[key]) || 0) - cantidad);
      }
      producto.stock = (Number(producto.stockSanMartin) || 0) + (Number(producto.stockDoralBaralt) || 0);
    });
    state.datos.movimientos.unshift(venta);
    guardarDatos();

    state.carrito = [];
    state.venta.descuento = 0;
    state.venta.cliente = '';

    cerrarModal();
    render();
    mostrarTicket(venta);
    toast('Venta registrada correctamente', 'ok', `${venta.numero} · ${nombreLocal(local)} · ${fmtUsd(venta.total)}`);
  } catch (error) {
    console.error('Error al registrar la venta:', error);
    toast('No se pudo registrar la venta', 'error', error.message);
    if (boton) {
      boton.disabled = false;
      boton.innerHTML = htmlBoton;
      refrescarIconos();
    }
  } finally {
    state.procesando = false;
  }
}

function mostrarTicket(venta) {
  const config = state.datos.config;
  const tasa = Math.max(0, numero(config.tasa));
  const descuento = venta.descuento > 0
    ? `<div class="flex justify-between"><span>Descuento</span><span>-${fmtUsd(venta.descuento)}</span></div>`
    : '';

  abrirModal(`
    <div class="no-print flex items-start justify-between gap-3">
      <div class="flex items-start gap-3">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
          ${icono('circle-check', 'h-5 w-5')}
        </span>
        <div>
          <h2 class="font-display text-lg font-bold tracking-tight text-white">Venta registrada</h2>
          <p class="mt-0.5 text-xs text-slate-500">Comprobante ${esc(venta.numero)} · ${fmtHora(venta.fecha)}</p>
        </div>
      </div>
      <button type="button" data-action="cerrar-modal" class="icon-btn shrink-0" aria-label="Cerrar">${icono('x', 'h-4 w-4')}</button>
    </div>

    <div class="ticket-wrap mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
      <div id="ticket" class="ticket">
        <div class="text-center">
          <p class="text-sm font-bold uppercase tracking-wide">${esc(config.negocio || 'Mi tienda')}</p>
          ${config.telefono ? `<p class="text-[10px] text-slate-600">${esc(config.telefono)}</p>` : ''}
          <p class="mt-2 text-[10px] uppercase tracking-[0.18em] text-slate-500">Comprobante de venta</p>
          <p class="text-[10px] text-slate-600">${esc(venta.numero)} · ${fmtFechaHora(venta.fecha)}</p>
        </div>
        <hr />
        <div class="space-y-0.5 text-[10px]">
          <div class="flex justify-between gap-3"><span>Local</span><span class="text-right font-semibold">${esc(nombreLocal(venta.local, 'Sin local'))}</span></div>
          <div class="flex justify-between gap-3"><span>Cliente</span><span class="text-right font-semibold">${esc(venta.cliente)}</span></div>
          <div class="flex justify-between gap-3"><span>Pago</span><span class="text-right">${esc(venta.metodoPago)}</span></div>
        </div>
        <hr />
        <div class="space-y-1.5">
          ${venta.items.map((it) => `<div class="flex items-start justify-between gap-2 text-[10px]">
            <span class="min-w-0"><span class="font-semibold">${it.cantidad}×</span> ${esc(it.nombre)}</span>
            <span class="shrink-0 tabular-nums">${fmtUsd(it.precioUsd * it.cantidad)}</span>
          </div>`).join('')}
        </div>
        <hr />
        <div class="space-y-1 text-[10px]">
          <div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">${fmtUsd(venta.subtotal)}</span></div>
          ${descuento}
          <div class="flex justify-between pt-1 text-xs font-bold"><span>Total USD</span><span class="tabular-nums">${fmtUsd(venta.total)}</span></div>
          ${tasa > 0 ? `<div class="flex justify-between text-[10px] text-slate-600"><span>Total Bs</span><span class="tabular-nums">${fmtBs(venta.total * tasa)}</span></div>` : ''}
        </div>
        <hr />
        <p class="text-center text-[10px] leading-relaxed text-slate-600">¡Gracias por su compra!<br />Conserva este comprobante.</p>
      </div>
    </div>

    <div class="no-print mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <button type="button" data-action="cerrar-modal" data-autofocus class="btn btn-secondary">Cerrar</button>
      <button type="button" data-action="imprimir-ticket" class="btn btn-primary">
        ${icono('printer', 'h-4 w-4')} Imprimir comprobante
      </button>
    </div>
  `, { ancho: 'max-w-md', etiqueta: 'Comprobante de venta' });
}

/* -------------------------------------------------------------------------
   22. EXPORTAR / IMPORTAR / CONFIGURACIÓN
   ------------------------------------------------------------------------- */
function descargarArchivo(nombre, contenido, tipoMime) {
  const blob = new Blob([contenido], { type: tipoMime });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportarCSV() {
  if (!state.datos.productos.length) {
    toast('No hay productos para exportar', 'warn');
    return;
  }
  const escaparCSV = (valor) => `"${String(valor ?? '').replace(/"/g, '""')}"`;
  const encabezados = [
    'SKU', 'Nombre', 'Categoría', 'Modelo', 'Costo USD', 'Precio USD',
    'Stock San Martín', 'Stock DoralBaralt', 'Stock total', 'Stock mínimo',
    'Estado (total)', 'Valor a costo USD', 'Margen %', 'Imagen',
  ];
  const filas = [...state.datos.productos]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map((p) => {
      const margen = p.precioUsd > 0
        ? redondear(((p.precioUsd - p.costoUsd) / p.precioUsd) * 100)
        : 0;
      const stockSanMartin = stockProducto(p, 'SanMartin');
      const stockDoralBaralt = stockProducto(p, 'DoralBaralt');
      const stockTotal = stockSanMartin + stockDoralBaralt;
      return [
        p.sku,
        p.nombre,
        p.categoria,
        p.modelo,
        p.costoUsd.toFixed(2).replace('.', ','),
        p.precioUsd.toFixed(2).replace('.', ','),
        stockSanMartin,
        stockDoralBaralt,
        stockTotal,
        p.stockMinimo,
        estadoStock(p, LOCAL_TODOS).etiqueta,
        (p.costoUsd * stockTotal).toFixed(2).replace('.', ','),
        String(margen).replace('.', ','),
        p.imagen || '',
      ];
    });
  const contenido = '\uFEFF' + [encabezados, ...filas]
    .map((fila) => fila.map(escaparCSV).join(';'))
    .join('\r\n');
  const fecha = new Date().toISOString().slice(0, 10);
  descargarArchivo(`inventario-${fecha}.csv`, contenido, 'text/csv;charset=utf-8');
  toast('Inventario exportado', 'ok', `${state.datos.productos.length} productos en el archivo CSV.`);
}

function exportarJSON() {
  const respaldo = {
    app: 'Eduardo Inventario',
    version: 2,
    exportadoEn: new Date().toISOString(),
    productos: state.datos.productos,
    movimientos: state.datos.movimientos,
    servicios: state.datos.servicios,
    config: state.datos.config,
  };
  const fecha = new Date().toISOString().slice(0, 10);
  descargarArchivo(
    `respaldo-inventario-${fecha}.json`,
    JSON.stringify(respaldo, null, 2),
    'application/json;charset=utf-8'
  );
  toast('Respaldo descargado', 'ok', 'Guarda el archivo en un lugar seguro.');
}

async function importarArchivo(archivo) {
  if (state.modo !== 'demo') {
    toast('Importación no disponible', 'warn', 'Desactiva la API para usar el modo demo.');
    return;
  }
  let datos;
  try {
    const texto = await archivo.text();
    datos = JSON.parse(texto);
  } catch {
    toast('Archivo inválido', 'error', 'El respaldo debe ser un archivo JSON válido.');
    return;
  }

  if (!datos || !Array.isArray(datos.productos)) {
    toast('Respaldo inválido', 'error', 'El archivo no contiene una lista de productos.');
    return;
  }

  const skus = new Set();
  const productos = [];
  for (const bruto of datos.productos) {
    const producto = normalizarProducto(bruto);
    if (!producto.sku || !producto.nombre) continue;
    if (skus.has(producto.sku)) continue;
    skus.add(producto.sku);
    productos.push(producto);
  }

  if (!productos.length) {
    toast('Respaldo vacío', 'error', 'No se encontraron productos válidos en el archivo.');
    return;
  }

  const movimientos = Array.isArray(datos.movimientos)
    ? datos.movimientos.map(normalizarMovimiento)
    : [];

  const servicios = [];
  const idsServicios = new Set();
  let maxServicio = 0;
  const serviciosBrutos = Array.isArray(datos.servicios) ? datos.servicios : [];
  serviciosBrutos.forEach((bruto) => {
    const s = normalizarServicio(bruto);
    const m = s.id.match(/^SRV-(\d+)$/i);
    if (m) maxServicio = Math.max(maxServicio, Number(m[1]));
  });
  serviciosBrutos.forEach((bruto) => {
    const s = normalizarServicio(bruto);
    if (!s.cliente && !s.telefonoEquipo) return;
    if (!s.id || idsServicios.has(s.id)) {
      maxServicio += 1;
      s.id = 'SRV-' + String(maxServicio).padStart(4, '0');
    }
    idsServicios.add(s.id);
    servicios.push(s);
  });

  const confirmado = await pedirConfirmacion({
    titulo: 'Importar respaldo',
    mensaje: `Se reemplazarán los ${state.datos.productos.length} productos actuales por <strong class="text-slate-200">${productos.length} productos</strong>, ${movimientos.length} movimientos y ${servicios.length} servicios del archivo. Esta acción no se puede deshacer.`,
    confirmar: 'Importar y reemplazar',
    peligro: true,
  });
  if (!confirmado) return;

  state.datos.productos = productos;
  state.datos.movimientos = movimientos;
  state.datos.servicios = servicios;
  if (datos.config && typeof datos.config === 'object') {
    const actual = state.datos.config;
    const importada = datos.config;
    const localImportado = normalizarLocalId(importada.local);
    const ventaLocalImportado = normalizarLocalId(importada.ventaLocal);
    state.datos.config = {
      negocio: String(importada.negocio ?? actual.negocio).trim().slice(0, 40) || actual.negocio,
      telefono: String(importada.telefono ?? actual.telefono).trim().slice(0, 30),
      tasa: importada.tasa !== undefined && importada.tasa !== null && String(importada.tasa).trim() !== ''
        ? Math.max(0, numero(importada.tasa))
        : actual.tasa,
      porPagina: [5, 10, 20, 50].includes(Number(importada.porPagina))
        ? Number(importada.porPagina)
        : actual.porPagina,
      local: localImportado || actual.local,
      ventaLocal: ventaLocalImportado && ventaLocalImportado !== LOCAL_TODOS
        ? ventaLocalImportado
        : actual.ventaLocal,
    };
  }
  state.carrito = [];
  state.venta.descuento = 0;
  state.venta.cliente = '';
  state.filtros.pagina = 1;
  state.movPagina = 1;
  state.servPagina = 1;
  state.servFiltro = 'todos';
  state.servBusqueda = '';
  state.origenDatos = 'demo';
  sincronizarLocalDesdeConfig();
  guardarDatos();
  render();
  toast('Respaldo importado', 'ok', `${productos.length} productos, ${movimientos.length} movimientos y ${servicios.length} servicios restaurados.`);
}

function guardarConfig(form) {
  const fd = new FormData(form);
  const nombre = String(fd.get('negocio') || '').trim();
  if (!nombre) {
    toast('El nombre del negocio es obligatorio', 'warn');
    return;
  }
  const porPagina = Number(fd.get('porPagina'));
  state.datos.config = {
    ...state.datos.config,
    negocio: nombre,
    telefono: String(fd.get('telefono') || '').trim(),
    tasa: Math.max(0, numero(fd.get('tasa'))),
    porPagina: [5, 10, 20, 50].includes(porPagina) ? porPagina : 10,
    local: state.local,
    ventaLocal: state.venta.local,
  };
  guardarDatos();
  render();
  toast('Ajustes guardados', 'ok');
}

async function recargarDatos() {
  if (state.procesando) return;
  toast('Recargando datos…', 'info');
  await cargarDatos();
  render();
  if (state.modo === 'offline') {
    toast('No se pudo conectar con la API', 'warn', state.errorApi);
  } else {
    toast('Datos actualizados', 'ok', state.modo === 'demo' ? 'Datos locales cargados.' : 'Sincronizado con Apps Script.');
  }
}

async function restaurarDemo() {
  if (state.modo !== 'demo') {
    toast('Acción no disponible', 'warn', 'Desactiva la API para gestionar los datos locales.');
    return;
  }
  const confirmado = await pedirConfirmacion({
    titulo: 'Restaurar datos demo',
    mensaje: 'Se reemplazarán todos los productos, movimientos y servicios actuales por los datos de demostración. Tu configuración del negocio se conservará.',
    confirmar: 'Restaurar demo',
    peligro: true,
  });
  if (!confirmado) return;

  const configActual = { ...state.datos.config };
  state.datos = crearDemo();
  state.datos.config = configActual;
  state.carrito = [];
  state.venta.descuento = 0;
  state.venta.cliente = '';
  state.filtros.pagina = 1;
  state.movPagina = 1;
  state.servPagina = 1;
  state.servFiltro = 'todos';
  state.servBusqueda = '';
  state.origenDatos = 'demo';
  sincronizarLocalDesdeConfig();
  guardarDatos();
  render();
  toast('Datos demo restaurados', 'ok');
}

async function borrarTodo() {
  if (state.modo === 'api') {
    toast('Acción no disponible', 'warn', 'Los datos provienen de tu API. Edita o elimina los registros en tu hoja de cálculo.');
    return;
  }
  const confirmado = await pedirConfirmacion({
    titulo: 'Borrar inventario, movimientos y servicios',
    mensaje: 'Se eliminarán todos los productos, movimientos y servicios técnicos de este dispositivo. La configuración del negocio se mantendrá. Exporta un respaldo antes de continuar.',
    confirmar: 'Borrar todo',
    peligro: true,
  });
  if (!confirmado) return;

  state.datos.productos = [];
  state.datos.movimientos = [];
  state.datos.servicios = [];
  state.carrito = [];
  state.venta.descuento = 0;
  state.venta.cliente = '';
  state.filtros = {
    busqueda: '',
    categoria: 'Todas',
    estado: 'todos',
    orden: 'nombre-asc',
    pagina: 1,
  };
  state.movFiltro = 'todos';
  state.movPagina = 1;
  state.servFiltro = 'todos';
  state.servBusqueda = '';
  state.servPagina = 1;
  state.origenDatos = 'demo';
  guardarDatos();
  render();
  toast('Datos eliminados', 'ok', 'El inventario, los movimientos y los servicios quedaron vacíos.');
}

/* -------------------------------------------------------------------------
   23. NAVEGACIÓN Y SIDEBAR
   ------------------------------------------------------------------------- */
function navegar(vista) {
  if (!TITULOS_VISTA[vista]) return;
  state.vista = vista;
  cerrarSidebar();
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function abrirSidebar() {
  const sidebar = $('#sidebar');
  const overlay = $('#sidebar-overlay');
  sidebar?.classList.remove('-translate-x-full');
  overlay?.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function cerrarSidebar() {
  const sidebar = $('#sidebar');
  const overlay = $('#sidebar-overlay');
  sidebar?.classList.add('-translate-x-full');
  overlay?.classList.add('hidden');
  const modal = $('#modal-root');
  if (!modal || !modal.innerHTML.trim()) {
    document.body.classList.remove('overflow-hidden');
  }
}

function cambiarLocalGlobal(valor) {
  const nuevo = normalizarLocalId(valor) || LOCAL_TODOS;
  if (nuevo === state.local) return;

  const ventaAntes = localVenta();
  state.local = nuevo;
  if (nuevo !== LOCAL_TODOS) state.venta.local = nuevo;
  const ventaDespues = localVenta();

  let carritoVaciado = false;
  if (ventaAntes !== ventaDespues && state.carrito.length) {
    state.carrito = [];
    state.venta.descuento = 0;
    carritoVaciado = true;
  }

  state.datos.config.local = state.local;
  state.datos.config.ventaLocal = state.venta.local;
  state.filtros.pagina = 1;
  state.movPagina = 1;
  state.servPagina = 1;

  guardarDatos();
  render();

  if (carritoVaciado) {
    toast('Carrito vaciado', 'info', `Ahora vendes en ${nombreLocal(state.venta.local)}.`);
  }
}

function cambiarLocalVenta(valor) {
  if (state.local !== LOCAL_TODOS) return;
  const nuevo = normalizarLocalId(valor);
  if (!nuevo || nuevo === LOCAL_TODOS || nuevo === state.venta.local) return;

  const carritoVaciado = state.carrito.length > 0;
  state.venta.local = nuevo;
  if (carritoVaciado) {
    state.carrito = [];
    state.venta.descuento = 0;
  }
  state.datos.config.ventaLocal = nuevo;

  guardarDatos();
  render();

  if (carritoVaciado) {
    toast('Carrito vaciado', 'info', `Ahora vendes en ${nombreLocal(nuevo)}.`);
  }
}

/* -------------------------------------------------------------------------
   24. MANEJADORES DE EVENTOS
   ------------------------------------------------------------------------- */
async function manejarClick(evento) {
  const nav = evento.target.closest('[data-nav]');
  if (nav) {
    evento.preventDefault();
    navegar(nav.dataset.nav);
    return;
  }

  const objetivo = evento.target.closest('[data-action]');
  if (!objetivo) return;
  const accion = objetivo.dataset.action;
  const sku = objetivo.dataset.sku;

  switch (accion) {
    case 'abrir-sidebar':
      abrirSidebar();
      break;
    case 'cerrar-sidebar':
      cerrarSidebar();
      break;
    case 'nueva-venta':
      navegar('ventas');
      break;
    case 'alertas':
      if (!state.datos.productos.length) {
        toast('Inventario vacío', 'info', 'Agrega productos o revisa la conexión con tu API.');
        break;
      }
      if (!productosAlerta().length) {
        toast('Sin alertas de stock', 'ok', 'Todos los productos están por encima de su mínimo.');
        break;
      }
      state.filtros.estado = 'alertas';
      state.filtros.pagina = 1;
      navegar('inventario');
      break;
    case 'filtrar-estado':
      state.filtros.estado = objetivo.dataset.estado || 'todos';
      state.filtros.pagina = 1;
      render();
      break;
    case 'reset-filtros':
      state.filtros = {
        busqueda: '',
        categoria: 'Todas',
        estado: 'todos',
        orden: 'nombre-asc',
        pagina: 1,
      };
      render();
      break;
    case 'limpiar-busqueda':
      state.filtros.busqueda = '';
      state.filtros.pagina = 1;
      render();
      $('[data-input="buscar-inventario"]')?.focus();
      break;
    case 'limpiar-busqueda-venta':
      state.venta.busqueda = '';
      state.venta.categoria = 'Todas';
      render();
      $('[data-input="buscar-venta"]')?.focus();
      break;
    case 'categoria-venta':
      state.venta.categoria = objetivo.dataset.categoria || 'Todas';
      render();
      break;
    case 'filtrar-mov':
      state.movFiltro = objetivo.dataset.tipo || 'todos';
      state.movPagina = 1;
      render();
      break;
    case 'filtrar-servicio':
      state.servFiltro = objetivo.dataset.estado || 'todos';
      state.servPagina = 1;
      render();
      break;
    case 'limpiar-busqueda-servicio':
      state.servBusqueda = '';
      state.servPagina = 1;
      render();
      $('[data-input="buscar-servicio"]')?.focus();
      break;
    case 'limpiar-filtros-servicio':
      state.servBusqueda = '';
      state.servFiltro = 'todos';
      state.servPagina = 1;
      render();
      break;
    case 'pagina': {
      const destino = objetivo.dataset.destino;
      const numeroPagina = Math.max(1, Number.parseInt(objetivo.dataset.pagina, 10) || 1);
      if (destino === 'movimientos') state.movPagina = numeroPagina;
      else if (destino === 'servicios') state.servPagina = numeroPagina;
      else state.filtros.pagina = numeroPagina;
      render();
      break;
    }
    case 'nuevo-producto':
      modalProducto();
      break;
    case 'editar-producto':
      if (sku) modalProducto(sku);
      break;
    case 'eliminar-producto':
      if (sku) await eliminarProducto(sku);
      break;
    case 'reabastecer':
      if (sku) modalReabastecer(sku);
      break;
    case 'nuevo-servicio':
      modalServicio();
      break;
    case 'editar-servicio': {
      const idServicio = objetivo.dataset.id;
      if (idServicio) modalServicio(idServicio);
      break;
    }
    case 'eliminar-servicio': {
      const idServicio = objetivo.dataset.id;
      if (idServicio) await eliminarServicio(idServicio);
      break;
    }
    case 'generar-sku': {
      const categoria = String($('#prod-categoria')?.value || 'Otros');
      const inputSku = $('#prod-sku');
      if (inputSku) {
        inputSku.value = skuSugerido(categoria);
        inputSku.focus();
        inputSku.select();
      }
      break;
    }
    case 'seleccionar-imagen':
      $('#prod-imagen-file')?.click();
      break;
    case 'quitar-imagen':
      quitarImagenProducto();
      break;
    case 'borrar-token-github': {
      if (!state.githubConfig?.token) break;
      const confirmado = await pedirConfirmacion({
        titulo: 'Quitar token de GitHub',
        mensaje: 'Se borrará el token guardado en este navegador. No podrás subir ni eliminar imágenes hasta que configures otro.',
        confirmar: 'Quitar token',
        peligro: true,
      });
      if (!confirmado) break;
      state.githubConfig = { ...state.githubConfig, token: '' };
      escribirStorage(STORAGE.github, state.githubConfig);
      render();
      toast('Token eliminado', 'ok', 'La conexión con GitHub quedó desactivada.');
      break;
    }
    case 'agregar-carrito': {
      if (!sku) break;
      const estabaEnVentas = state.vista === 'ventas';
      if (!agregarAlCarrito(sku)) break;
      const producto = buscarProducto(sku);
      if (estabaEnVentas) {
        render();
      } else {
        navegar('ventas');
        toast('Agregado al carrito', 'info', producto?.nombre || '');
      }
      break;
    }
    case 'cart-mas':
      if (sku && agregarAlCarrito(sku)) render();
      break;
    case 'cart-menos': {
      const item = state.carrito.find((i) => i.sku === sku);
      if (!item) break;
      item.cantidad -= 1;
      if (item.cantidad <= 0) state.carrito = state.carrito.filter((i) => i.sku !== sku);
      render();
      break;
    }
    case 'cart-quitar':
      state.carrito = state.carrito.filter((i) => i.sku !== sku);
      render();
      break;
    case 'limpiar-carrito':
      state.carrito = [];
      state.venta.descuento = 0;
      render();
      break;
    case 'cobrar':
      abrirCheckout();
      break;
    case 'confirmar-venta':
      await procesarVenta();
      break;
    case 'confirmar-ok':
      responderConfirmacion(true);
      break;
    case 'cerrar-modal':
      cerrarModal();
      break;
    case 'imprimir-ticket':
      window.print();
      break;
    case 'exportar-csv':
      exportarCSV();
      break;
    case 'exportar-json':
      exportarJSON();
      break;
    case 'importar-json': {
      const input = $('#input-importar');
      if (input) input.click();
      break;
    }
    case 'restaurar-demo':
      await restaurarDemo();
      break;
    case 'borrar-todo':
      await borrarTodo();
      break;
    case 'recargar':
      await recargarDatos();
      break;
    case 'ir-carrito':
      document.querySelector('aside[aria-label="Carrito de venta"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    default:
      break;
  }
}

function manejarInput(evento) {
  if (evento.isComposing) return;
  const objetivo = evento.target;
  const clave = objetivo?.dataset?.input;

  const form = objetivo.closest?.('form');
  if (form) {
    const error = form.querySelector('[data-form-error]');
    if (error) error.classList.add('hidden');
  }

  if (!clave && !objetivo?.id) return;

  switch (clave) {
    case 'buscar-inventario':
      state.filtros.busqueda = objetivo.value;
      state.filtros.pagina = 1;
      render();
      break;
    case 'buscar-venta':
      state.venta.busqueda = objetivo.value;
      render();
      break;
    case 'buscar-servicio':
      state.servBusqueda = objetivo.value;
      state.servPagina = 1;
      render();
      break;
    case 'descuento':
      state.venta.descuento = Math.max(0, numero(objetivo.value));
      actualizarResumenCarrito();
      break;
    case 'cliente-venta':
      state.venta.cliente = objetivo.value;
      break;
    default:
      break;
  }

  if (objetivo.id === 'prod-costo' || objetivo.id === 'prod-precio') {
    actualizarPreviewMargen();
  }
  if (objetivo.id === 'prod-stock-sm' || objetivo.id === 'prod-stock-db') {
    actualizarPreviewStockTotal();
  }
  if (objetivo.id === 'restock-cantidad' || objetivo.id === 'restock-costo') {
    actualizarPreviewRestock();
  }
}

async function manejarChange(evento) {
  const objetivo = evento.target;
  const clave = objetivo?.dataset?.input;

  switch (clave) {
    case 'filtro-categoria':
      state.filtros.categoria = objetivo.value;
      state.filtros.pagina = 1;
      render();
      break;
    case 'filtro-estado':
      state.filtros.estado = objetivo.value;
      state.filtros.pagina = 1;
      render();
      break;
    case 'orden-inventario':
      state.filtros.orden = objetivo.value;
      state.filtros.pagina = 1;
      render();
      break;
    case 'metodo-venta':
      state.venta.metodo = objetivo.value;
      break;
    case 'local-global':
      cambiarLocalGlobal(objetivo.value);
      break;
    case 'local-venta':
      cambiarLocalVenta(objetivo.value);
      break;
    case 'servicio-tipo':
      actualizarDetalleServicio();
      break;
    case 'servicio-estado':
      await cambiarEstadoServicio(objetivo.dataset.id, objetivo.value);
      break;
    case 'restock-local':
      actualizarPreviewRestock();
      break;
    case 'prod-imagen': {
      const archivo = objetivo.files?.[0];
      objetivo.value = '';
      if (archivo) await seleccionarImagenProducto(archivo);
      break;
    }
    default:
      break;
  }

  if (objetivo?.id === 'input-importar') {
    const archivo = objetivo.files?.[0];
    objetivo.value = '';
    if (archivo) importarArchivo(archivo);
  }
}

async function manejarSubmit(evento) {
  const form = evento.target.closest('form[data-form]');
  if (!form) return;
  evento.preventDefault();
  const tipo = form.dataset.form;
  if (tipo === 'producto') await guardarDesdeFormulario(form);
  else if (tipo === 'reabastecer') await reabastecerDesdeFormulario(form);
  else if (tipo === 'servicio') await guardarServicioDesdeFormulario(form);
  else if (tipo === 'config') guardarConfig(form);
  else if (tipo === 'github') guardarGithubConfig(form);
}

function manejarTeclado(evento) {
  const root = $('#modal-root');
  const modalAbierto = Boolean(root && root.innerHTML.trim());

  if (evento.key === 'Escape') {
    if (modalAbierto) {
      evento.preventDefault();
      cerrarModal();
    } else {
      cerrarSidebar();
    }
    return;
  }

  if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
    evento.preventDefault();
    if (modalAbierto) return;
    if (state.vista !== 'ventas' && state.vista !== 'inventario') {
      navegar('inventario');
    }
    window.requestAnimationFrame(() => {
      const selector = state.vista === 'ventas'
        ? '[data-input="buscar-venta"]'
        : '[data-input="buscar-inventario"]';
      document.querySelector(selector)?.focus();
    });
    return;
  }

  if (modalAbierto && evento.key === 'Tab') {
    const enfocables = Array.from(root.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((el) => el.offsetParent !== null);
    if (!enfocables.length) return;
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  }
}

function vincularEventos() {
  document.addEventListener('click', manejarClick);
  document.addEventListener('input', manejarInput);
  document.addEventListener('change', manejarChange);
  document.addEventListener('submit', manejarSubmit);
  document.addEventListener('keydown', manejarTeclado);

  const modalRoot = $('#modal-root');
  modalRoot?.addEventListener('click', (evento) => {
    const overlay = evento.target.closest('.modal-overlay');
    if (overlay && evento.target === overlay) cerrarModal();
  });
}

/* -------------------------------------------------------------------------
   25. INICIO
   ------------------------------------------------------------------------- */
async function iniciarApp() {
  const boot = $('#boot');
  try {
    await cargarDatos();
    vincularEventos();
    render();
  } catch (error) {
    console.error('Error al iniciar la aplicación:', error);
    if (boot) {
      boot.innerHTML = `<div class="mx-4 max-w-md text-center">
        <p class="font-display text-lg font-bold text-white">No se pudo cargar el inventario</p>
        <p class="mt-2 text-sm leading-relaxed text-slate-400">${esc(error?.message || 'Ocurrió un error inesperado.')}</p>
        <button type="button" onclick="location.reload()" class="btn btn-primary mt-5">Recargar página</button>
      </div>`;
      refrescarIconos();
    }
    return;
  }

  if (boot) {
    boot.style.transition = 'opacity .3s ease';
    boot.style.opacity = '0';
    window.setTimeout(() => boot.remove(), 320);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciarApp);
} else {
  iniciarApp();
}


