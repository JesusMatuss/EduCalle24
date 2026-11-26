/**
 * Eduardo Inventario · API de Google Apps Script (v2)
 * -------------------------------------------------------------------------
 * Compatible con la hoja existente:
 *  - Detecta la fila de encabezados y las columnas por nombre (no por posición).
 *  - Ignora filas de resumen o encabezados repetidos.
 *  - Mantiene las acciones antiguas (movimiento, crear_producto, editar_producto)
 *    y agrega las que usa el dashboard (guardarProducto, reabastecer,
 *    eliminarProducto, registrarVenta) y la lectura de movimientos.
 *
 * Cómo instalar:
 *  1. Abre tu hoja → Extensiones → Apps Script.
 *  2. Reemplaza todo el contenido de Code.gs por este archivo.
 *  3. Implementar → Administrar implementaciones → Editar → Nueva versión.
 *  4. Implementar como Web App, ejecutar como tú, acceso "Cualquier persona".
 *  5. Copia la nueva URL /exec y colócala en API_URL de app.js si cambió.
 * -------------------------------------------------------------------------
 */

const SHEET_INVENTARIO = 'Inventario';
const SHEET_MOVIMIENTOS = 'Movimientos';
const API_VERSION = 2;

const INVENTORY_ALIASES = {
  sku: ['idsku', 'sku', 'codigo', 'codigosku', 'codigoproducto'],
  nombre: ['producto', 'nombre', 'descripcion', 'nombreproducto'],
  categoria: ['categoria', 'rubro', 'linea'],
  modelo: ['marcamodelo', 'marca', 'modelo', 'compatibilidad'],
  costo: ['costousd', 'costo', 'costodolar'],
  precio: ['precioventausd', 'precioventa', 'precio', 'preciousd'],
  stock: ['stockactual', 'stock', 'existencia', 'existencias', 'unidades'],
  stockMinimo: ['stockminimo', 'minimo', 'stockmin', 'minimostock']
};

const MOVEMENT_ALIASES = {
  fecha: ['fecha', 'fechahora', 'fechamovimiento', 'timestamp'],
  sku: ['idsku', 'sku', 'codigo'],
  tipo: ['tipo', 'tipomovimiento', 'movimiento'],
  cantidad: ['cantidad', 'unidades', 'qty'],
  total: ['totalusd', 'total', 'monto', 'montousd'],
  nota: ['nota', 'notas', 'observacion', 'observaciones', 'detalle'],
  grupo: ['grupo', 'group', 'idmovimiento', 'movimientoid', 'lote'],
  numero: ['numero', 'nro', 'folio', 'numeroventa', 'idventa'],
  cliente: ['cliente', 'nombrecliente'],
  metodoPago: ['metodopago', 'metodo', 'pago', 'formapago'],
  descuento: ['descuento', 'descuentousd'],
  ganancia: ['ganancia', 'utilidad'],
  costoUnitario: ['costounitario', 'costousd', 'costo']
};

const MOVEMENT_EXTRA_HEADERS = {
  grupo: 'Grupo',
  numero: 'Numero',
  cliente: 'Cliente',
  metodoPago: 'MetodoPago',
  descuento: 'Descuento',
  ganancia: 'Ganancia',
  costoUnitario: 'Costo_Unitario'
};

const SKU_RESERVADOS = [
  'idsku', 'sku', 'producto', 'total', 'totales', 'totaldeskus',
  'subtotal', 'resumen', 'valorinventario', 'codigo'
];

/* =========================================================================
   ENDPOINTS
   ========================================================================= */

function doGet(e) {
  try {
    const accion = String((e && e.parameter && e.parameter.action) || 'productos')
      .trim()
      .toLowerCase();

    if (accion === 'ping') {
      return jsonResponse_({
        ok: true,
        version: API_VERSION,
        timestamp: new Date().toISOString()
      });
    }

    if (accion === 'movimientos' || accion === 'historial') {
      const layout = getMovementLayout_(false);
      const movimientos = readMovements_(layout, getInventoryProducts_());
      return jsonResponse_({
        ok: true,
        version: API_VERSION,
        movimientos: movimientos
      });
    }

    if (accion === 'productos' || accion === 'inventario' || accion === '') {
      return jsonResponse_({
        ok: true,
        version: API_VERSION,
        productos: getInventoryProducts_()
      });
    }

    return jsonResponse_({ ok: false, error: 'Acción no reconocida: ' + accion });
  } catch (err) {
    return jsonResponse_({ ok: false, error: mensajeError_(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let bloqueado = false;

  try {
    lock.waitLock(30000);
    bloqueado = true;

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Payload vacío' });
    }

    let body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (err) {
      return jsonResponse_({ ok: false, error: 'El cuerpo debe ser JSON válido.' });
    }

    if (!body || typeof body !== 'object') {
      return jsonResponse_({ ok: false, error: 'Payload inválido.' });
    }

    const action = String(body.action || '').trim();

    switch (action) {
      case 'guardarProducto':
      case 'guardar_producto':
        return handleGuardarProducto_(body);

      case 'crear_producto':
        return handleGuardarProducto_({
          producto: body.data || body,
          originalSku: ''
        });

      case 'editar_producto':
        return handleGuardarProducto_({
          producto: body.data || body,
          originalSku: String((body.data || body).sku || '')
        });

      case 'eliminarProducto':
      case 'eliminar_producto':
        return handleEliminarProducto_(body);

      case 'reabastecer':
        return handleReabastecer_(body);

      case 'registrarVenta':
      case 'registrar_venta':
        return handleRegistrarVenta_(body);

      case 'movimiento':
        return handleMovimientoLegacy_(body);

      default:
        return jsonResponse_({ ok: false, error: 'Acción no reconocida: ' + action });
    }
  } catch (err) {
    return jsonResponse_({ ok: false, error: mensajeError_(err) });
  } finally {
    if (bloqueado) {
      try { lock.releaseLock(); } catch (err) { /* nada */ }
    }
  }
}

/* =========================================================================
   RESPUESTAS Y UTILIDADES
   ========================================================================= */

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function mensajeError_(err) {
  return String((err && err.message) || err || 'Error inesperado');
}

function norm_(value) {
  return String(value == null ? '' : value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function toNumber_(value, fallback) {
  const respaldo = fallback === undefined ? 0 : fallback;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : respaldo;
  }
  const limpio = String(value == null ? '' : value)
    .replace(/[^\d.,-]/g, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(',', '.');
  const n = Number(limpio);
  return Number.isFinite(n) ? n : respaldo;
}

function round2_(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function toISODate_(value) {
  if (value instanceof Date && !isNaN(value.getTime())) {
    return value.toISOString();
  }
  const date = new Date(value);
  return isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function toSheetDate_(value) {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  const date = new Date(value);
  return isNaN(date.getTime()) ? new Date() : date;
}

function tipoMovimiento_(value) {
  const n = norm_(value);
  if (n.indexOf('venta') === 0) return 'venta';
  if (n.indexOf('entrada') === 0) return 'entrada';
  if (n.indexOf('creacion') === 0 || n.indexOf('alta') === 0) return 'creacion';
  if (n.indexOf('ajuste') === 0) return 'ajuste';
  return 'ajuste';
}

function tipoLabel_(tipo) {
  switch (tipo) {
    case 'venta': return 'Venta';
    case 'entrada': return 'Entrada';
    case 'creacion': return 'Creacion';
    default: return 'Ajuste';
  }
}

function isProductSku_(value) {
  const texto = String(value == null ? '' : value).trim();
  if (!texto) return false;
  return SKU_RESERVADOS.indexOf(norm_(texto)) === -1;
}

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getSheet_(name) {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  return sheet;
}

/* =========================================================================
   DETECCIÓN DE ENCABEZADOS
   ========================================================================= */

function findLayout_(sheet, aliases, requiredKeys, maxScan) {
  const lastRow = sheet.getLastRow();
  if (!lastRow) return null;

  const lastCol = Math.max(1, sheet.getLastColumn());
  const scanRows = Math.min(lastRow, maxScan || 60);
  const aliasKeys = Object.keys(aliases);
  let best = null;

  for (let rowIndex = 1; rowIndex <= scanRows; rowIndex++) {
    const row = sheet.getRange(rowIndex, 1, 1, lastCol).getValues()[0];
    const cols = {};

    for (let col = 0; col < row.length; col++) {
      const header = norm_(row[col]);
      if (!header) continue;

      for (let k = 0; k < aliasKeys.length; k++) {
        const key = aliasKeys[k];
        if (cols[key]) continue;
        if (aliases[key].indexOf(header) !== -1) {
          cols[key] = col + 1;
          break;
        }
      }
    }

    let cumple = true;
    for (let k = 0; k < requiredKeys.length; k++) {
      if (!cols[requiredKeys[k]]) {
        cumple = false;
        break;
      }
    }
    if (!cumple) continue;

    const score = Object.keys(cols).length;
    if (!best || score > best.score) {
      best = {
        sheet: sheet,
        headerRow: rowIndex,
        cols: cols,
        score: score,
        lastCol: lastCol
      };
    }
  }

  return best;
}

/* =========================================================================
   INVENTARIO
   ========================================================================= */

function getInventoryLayout_() {
  const sheet = getSheet_(SHEET_INVENTARIO);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'ID_SKU',
      'Producto',
      'Categoría',
      'Marca_Modelo',
      'Costo_USD',
      'Precio_Venta_USD',
      'Stock_Actual',
      'Stock_Minimo'
    ]);
    sheet.setFrozenRows(1);
  }

  const layout = findLayout_(
    sheet,
    INVENTORY_ALIASES,
    ['sku', 'nombre', 'precio', 'stock'],
    80
  );

  if (!layout) {
    throw new Error(
      'No se encontró la fila de encabezados en la hoja "' + SHEET_INVENTARIO + '". ' +
      'Debe contener al menos las columnas ID_SKU, Producto, Precio_Venta_USD y Stock_Actual.'
    );
  }

  layout.lastCol = Math.max(layout.lastCol, maxColumn_(layout.cols));
  layout.lastProductRow = findLastProductRow_(layout);
  return layout;
}

function maxColumn_(cols) {
  let max = 1;
  const keys = Object.keys(cols);
  for (let i = 0; i < keys.length; i++) {
    if (cols[keys[i]] > max) max = cols[keys[i]];
  }
  return max;
}

function findLastProductRow_(layout) {
  const sheet = layout.sheet;
  const headerRow = layout.headerRow;
  const lastRow = sheet.getLastRow();

  if (lastRow <= headerRow) return headerRow;

  const values = sheet
    .getRange(headerRow + 1, layout.cols.sku, lastRow - headerRow, 1)
    .getValues();

  let last = headerRow;
  for (let i = 0; i < values.length; i++) {
    if (isProductSku_(values[i][0])) last = headerRow + 1 + i;
  }
  return last;
}

function getInventoryProducts_() {
  const layout = getInventoryLayout_();
  const sheet = layout.sheet;
  const cols = layout.cols;

  if (layout.lastProductRow <= layout.headerRow) return [];

  const lastCol = Math.max(layout.lastCol, maxColumn_(cols));
  const values = sheet
    .getRange(layout.headerRow + 1, 1, layout.lastProductRow - layout.headerRow, lastCol)
    .getValues();

  const productos = [];
  const vistos = {};

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const sku = String(row[cols.sku - 1] == null ? '' : row[cols.sku - 1]).trim();
    if (!isProductSku_(sku)) continue;

    const clave = norm_(sku);
    if (vistos[clave]) continue;
    vistos[clave] = true;

    const nombre = String(row[cols.nombre - 1] == null ? '' : row[cols.nombre - 1]).trim() || sku;
    let modelo = cols.modelo
      ? String(row[cols.modelo - 1] == null ? '' : row[cols.modelo - 1]).trim()
      : '';
    if (modelo === '0') modelo = '';

    productos.push({
      sku: sku,
      nombre: nombre,
      categoria: cols.categoria
        ? (String(row[cols.categoria - 1] == null ? '' : row[cols.categoria - 1]).trim() || 'Otros')
        : 'Otros',
      modelo: modelo,
      costoUsd: round2_(Math.max(0, toNumber_(cols.costo ? row[cols.costo - 1] : 0, 0))),
      precioUsd: round2_(Math.max(0, toNumber_(row[cols.precio - 1], 0))),
      stock: Math.max(0, Math.round(toNumber_(row[cols.stock - 1], 0))),
      stockMinimo: cols.stockMinimo
        ? Math.max(0, Math.round(toNumber_(row[cols.stockMinimo - 1], 0)))
        : 0
    });
  }

  return productos;
}

function findRowBySku_(layout, sku) {
  const target = norm_(sku);
  if (!target) return -1;

  const sheet = layout.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow <= layout.headerRow) return -1;

  const values = sheet
    .getRange(layout.headerRow + 1, layout.cols.sku, lastRow - layout.headerRow, 1)
    .getValues();

  for (let i = 0; i < values.length; i++) {
    if (norm_(values[i][0]) === target) {
      return layout.headerRow + 1 + i;
    }
  }
  return -1;
}

function readProductRow_(layout, rowIndex) {
  const lastCol = Math.max(layout.lastCol, maxColumn_(layout.cols));
  const row = layout.sheet.getRange(rowIndex, 1, 1, lastCol).getValues()[0];
  const cols = layout.cols;
  let modelo = cols.modelo
    ? String(row[cols.modelo - 1] == null ? '' : row[cols.modelo - 1]).trim()
    : '';
  if (modelo === '0') modelo = '';

  return {
    sku: String(row[cols.sku - 1] == null ? '' : row[cols.sku - 1]).trim(),
    nombre: String(row[cols.nombre - 1] == null ? '' : row[cols.nombre - 1]).trim(),
    categoria: cols.categoria
      ? (String(row[cols.categoria - 1] == null ? '' : row[cols.categoria - 1]).trim() || 'Otros')
      : 'Otros',
    modelo: modelo,
    costoUsd: round2_(Math.max(0, toNumber_(cols.costo ? row[cols.costo - 1] : 0, 0))),
    precioUsd: round2_(Math.max(0, toNumber_(row[cols.precio - 1], 0))),
    stock: Math.max(0, Math.round(toNumber_(row[cols.stock - 1], 0))),
    stockMinimo: cols.stockMinimo
      ? Math.max(0, Math.round(toNumber_(row[cols.stockMinimo - 1], 0)))
      : 0
  };
}

function sanitizeProduct_(data, skuFallback) {
  const raw = data && typeof data === 'object' ? data : {};
  const sku = String(raw.sku == null ? (skuFallback || '') : raw.sku).trim();
  const nombre = String(raw.nombre == null ? '' : raw.nombre).trim();

  if (!sku) throw new Error('El SKU es obligatorio.');
  if (!nombre) throw new Error('El nombre del producto es obligatorio.');

  return {
    sku: sku,
    nombre: nombre,
    categoria: String(raw.categoria == null ? 'Otros' : raw.categoria).trim() || 'Otros',
    modelo: String(raw.modelo == null ? '' : raw.modelo).trim(),
    costoUsd: round2_(Math.max(0, toNumber_(raw.costoUsd, 0))),
    precioUsd: round2_(Math.max(0, toNumber_(raw.precioUsd, 0))),
    stock: Math.max(0, Math.round(toNumber_(raw.stock, 0))),
    stockMinimo: Math.max(0, Math.round(toNumber_(raw.stockMinimo, 0)))
  };
}

function writeProductCells_(layout, rowIndex, producto) {
  const sheet = layout.sheet;
  const cols = layout.cols;
  const cells = [
    ['sku', producto.sku],
    ['nombre', producto.nombre],
    ['categoria', producto.categoria],
    ['modelo', producto.modelo],
    ['costo', producto.costoUsd],
    ['precio', producto.precioUsd],
    ['stock', producto.stock],
    ['stockMinimo', producto.stockMinimo]
  ];

  for (let i = 0; i < cells.length; i++) {
    const col = cols[cells[i][0]];
    if (col) sheet.getRange(rowIndex, col).setValue(cells[i][1]);
  }
}

function createProductRow_(layout, producto) {
  const sheet = layout.sheet;
  const targetRow = layout.lastProductRow + 1;

  sheet.insertRowAfter(layout.lastProductRow);

  if (layout.lastProductRow > layout.headerRow) {
    try {
      sheet
        .getRange(layout.lastProductRow, 1, 1, layout.lastCol)
        .copyFormatToRange(sheet, 1, layout.lastCol, targetRow, targetRow);
    } catch (err) {
      // Si el formato no se puede copiar, no bloquea la creación.
    }
  }

  writeProductCells_(layout, targetRow, producto);
  layout.lastProductRow = targetRow;
  return targetRow;
}

/* =========================================================================
   MOVIMIENTOS
   ========================================================================= */

function getMovementLayout_(forWrite) {
  const sheet = getSheet_(SHEET_MOVIMIENTOS);

  if (sheet.getLastRow() === 0) {
    const headers = [
      'Fecha',
      'ID_SKU',
      'Tipo',
      'Cantidad',
      'Total_USD',
      'Nota',
      'Grupo',
      'Numero',
      'Cliente',
      'MetodoPago',
      'Descuento',
      'Ganancia',
      'Costo_Unitario'
    ];
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }

  const layout = findLayout_(
    sheet,
    MOVEMENT_ALIASES,
    ['fecha', 'sku', 'tipo'],
    30
  );

  if (!layout) {
    throw new Error(
      'No se encontró la fila de encabezados en la hoja "' + SHEET_MOVIMIENTOS + '". ' +
      'Debe contener al menos las columnas Fecha, ID_SKU y Tipo.'
    );
  }

  if (forWrite) ensureMovementExtras_(layout);

  layout.lastCol = Math.max(layout.lastCol, sheet.getLastColumn(), maxColumn_(layout.cols));
  return layout;
}

function ensureMovementExtras_(layout) {
  const sheet = layout.sheet;
  const headerRow = layout.headerRow;
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const row = sheet.getRange(headerRow, 1, 1, lastCol).getValues()[0];
  const existing = {};

  for (let i = 0; i < row.length; i++) {
    existing[norm_(row[i])] = i + 1;
  }

  let nextCol = lastCol;

  Object.keys(MOVEMENT_EXTRA_HEADERS).forEach(function (key) {
    if (layout.cols[key]) return;

    const header = MOVEMENT_EXTRA_HEADERS[key];
    const found = existing[norm_(header)];
    if (found) {
      layout.cols[key] = found;
      return;
    }

    nextCol += 1;
    sheet.getRange(headerRow, nextCol).setValue(header);
    layout.cols[key] = nextCol;
    existing[norm_(header)] = nextCol;
  });
}

function normalizeIncomingMovement_(movimiento) {
  if (!movimiento || typeof movimiento !== 'object') return null;
  if (!Array.isArray(movimiento.items) || !movimiento.items.length) return null;

  const tipo = tipoMovimiento_(movimiento.tipo);
  const items = [];

  for (let i = 0; i < movimiento.items.length; i++) {
    const item = movimiento.items[i] || {};
    const sku = String(item.sku == null ? '' : item.sku).trim();
    if (!sku) continue;

    const cantidad = toNumber_(item.cantidad, 0);
    const precioUsd = round2_(Math.max(0, toNumber_(item.precioUsd, 0)));
    const costoUsd = round2_(Math.max(0, toNumber_(item.costoUsd, 0)));

    items.push({
      sku: sku,
      nombre: String(item.nombre == null ? sku : item.nombre).trim() || sku,
      cantidad: tipo === 'ajuste' ? cantidad : Math.abs(cantidad),
      precioUsd: precioUsd,
      costoUsd: costoUsd
    });
  }

  if (!items.length) return null;

  const subtotal = round2_(items.reduce(function (sum, item) {
    return sum + item.precioUsd * Math.abs(item.cantidad);
  }, 0));
  const costoTotal = round2_(items.reduce(function (sum, item) {
    return sum + item.costoUsd * Math.abs(item.cantidad);
  }, 0));
  const descuento = Math.max(0, toNumber_(movimiento.descuento, 0));
  const total = tipo === 'venta'
    ? Math.max(0, round2_(subtotal - descuento))
    : tipo === 'entrada'
      ? subtotal
      : 0;

  return {
    id: String(movimiento.id || ('MOV-' + Date.now() + '-' + Math.floor(Math.random() * 100000))),
    tipo: tipo,
    numero: String(movimiento.numero == null ? '' : movimiento.numero).trim(),
    fecha: toISODate_(movimiento.fecha),
    items: items,
    subtotal: subtotal,
    descuento: round2_(descuento),
    total: total,
    costoTotal: costoTotal,
    ganancia: movimiento.ganancia !== undefined && movimiento.ganancia !== null
      ? round2_(toNumber_(movimiento.ganancia, total - costoTotal))
      : round2_(total - costoTotal),
    metodoPago: String(movimiento.metodoPago == null ? '' : movimiento.metodoPago).trim(),
    cliente: String(movimiento.cliente == null ? '' : movimiento.cliente).trim(),
    nota: String(movimiento.nota == null ? '' : movimiento.nota).trim()
  };
}

function appendMovement_(layout, movimiento) {
  const mov = normalizeIncomingMovement_(movimiento);
  if (!mov) return false;

  const sheet = layout.sheet;
  const cols = layout.cols;
  const maxCol = Math.max(layout.lastCol, maxColumn_(cols), 1);
  const rows = [];
  const fecha = toSheetDate_(mov.fecha);
  const tipoLabel = tipoLabel_(mov.tipo);

  for (let i = 0; i < mov.items.length; i++) {
    const item = mov.items[i];
    const row = new Array(maxCol).fill('');
    const cantidad = mov.tipo === 'ajuste' ? item.cantidad : Math.abs(item.cantidad);
    const totalItem = mov.tipo === 'venta' || mov.tipo === 'entrada'
      ? round2_(item.precioUsd * Math.abs(cantidad))
      : 0;

    if (cols.fecha) row[cols.fecha - 1] = fecha;
    if (cols.sku) row[cols.sku - 1] = item.sku;
    if (cols.tipo) row[cols.tipo - 1] = tipoLabel;
    if (cols.cantidad) row[cols.cantidad - 1] = cantidad;
    if (cols.total) row[cols.total - 1] = totalItem;
    if (cols.nota) row[cols.nota - 1] = mov.nota || (tipoLabel + ' desde dashboard');
    if (cols.grupo) row[cols.grupo - 1] = mov.id;
    if (cols.numero) row[cols.numero - 1] = mov.numero;
    if (cols.cliente) row[cols.cliente - 1] = mov.cliente;
    if (cols.metodoPago) row[cols.metodoPago - 1] = mov.metodoPago;
    if (cols.descuento) row[cols.descuento - 1] = mov.descuento;
    if (cols.ganancia) row[cols.ganancia - 1] = mov.ganancia;
    if (cols.costoUnitario) row[cols.costoUnitario - 1] = item.costoUsd;

    rows.push(row);
  }

  if (!rows.length) return false;

  const startRow = Math.max(sheet.getLastRow() + 1, layout.headerRow + 1);
  const maxRows = sheet.getMaxRows();
  if (startRow + rows.length - 1 > maxRows) {
    sheet.insertRowsAfter(maxRows, startRow + rows.length - 1 - maxRows);
  }

  sheet
    .getRange(startRow, 1, rows.length, maxCol)
    .setValues(rows);

  return true;
}

function readMovements_(layout, productos) {
  const sheet = layout.sheet;
  const cols = layout.cols;
  const lastRow = sheet.getLastRow();

  if (lastRow <= layout.headerRow) return [];

  const lastCol = Math.max(layout.lastCol, sheet.getLastColumn(), maxColumn_(cols));
  const values = sheet
    .getRange(layout.headerRow + 1, 1, lastRow - layout.headerRow, lastCol)
    .getValues();

  const productMap = {};
  for (let i = 0; i < productos.length; i++) {
    productMap[norm_(productos[i].sku)] = productos[i];
  }

  const groups = {};
  const order = [];

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const sku = String(row[cols.sku - 1] == null ? '' : row[cols.sku - 1]).trim();
    const tipoRaw = String(row[cols.tipo - 1] == null ? '' : row[cols.tipo - 1]).trim();
    if (!sku || !tipoRaw) continue;

    const grupo = cols.grupo
      ? String(row[cols.grupo - 1] == null ? '' : row[cols.grupo - 1]).trim()
      : '';
    const key = grupo || ('row-' + (layout.headerRow + 1 + i));

    if (!groups[key]) {
      groups[key] = {
        id: key,
        fecha: toISODate_(row[cols.fecha - 1]),
        tipo: tipoMovimiento_(tipoRaw),
        numero: cols.numero ? String(row[cols.numero - 1] == null ? '' : row[cols.numero - 1]).trim() : '',
        cliente: cols.cliente ? String(row[cols.cliente - 1] == null ? '' : row[cols.cliente - 1]).trim() : '',
        metodoPago: cols.metodoPago ? String(row[cols.metodoPago - 1] == null ? '' : row[cols.metodoPago - 1]).trim() : '',
        nota: cols.nota ? String(row[cols.nota - 1] == null ? '' : row[cols.nota - 1]).trim() : '',
        descuento: cols.descuento ? Math.max(0, toNumber_(row[cols.descuento - 1], 0)) : 0,
        gananciaRaw: cols.ganancia ? row[cols.ganancia - 1] : '',
        items: []
      };
      order.push(key);
    }

    const grupoObj = groups[key];
    const cantidad = toNumber_(row[cols.cantidad - 1], 0);
    const totalRow = round2_(toNumber_(row[cols.total - 1], 0));
    const product = productMap[norm_(sku)];
    const quantityAbs = Math.abs(cantidad);
    const rawCosto = cols.costoUnitario ? row[cols.costoUnitario - 1] : '';
    const costoUnit = rawCosto !== '' && rawCosto !== null && rawCosto !== undefined
      ? round2_(Math.max(0, toNumber_(rawCosto, 0)))
      : round2_(product ? product.costoUsd : 0);
    const precioUnit = quantityAbs > 0 && totalRow !== 0
      ? round2_(totalRow / quantityAbs)
      : costoUnit;

    grupoObj.items.push({
      sku: sku,
      nombre: product ? product.nombre : sku,
      cantidad: grupoObj.tipo === 'ajuste' ? cantidad : quantityAbs,
      precioUsd: precioUnit,
      costoUsd: costoUnit
    });
  }

  const movimientos = [];

  for (let i = 0; i < order.length; i++) {
    const raw = groups[order[i]];
    const items = raw.items;
    if (!items.length) continue;

    const subtotal = raw.tipo === 'venta'
      ? round2_(items.reduce(function (sum, item) {
          return sum + item.precioUsd * Math.abs(item.cantidad);
        }, 0))
      : raw.tipo === 'entrada'
        ? round2_(items.reduce(function (sum, item) {
            return sum + item.precioUsd * Math.abs(item.cantidad);
          }, 0))
        : 0;

    const descuento = Math.min(raw.descuento, subtotal);
    const total = raw.tipo === 'venta'
      ? Math.max(0, round2_(subtotal - descuento))
      : raw.tipo === 'entrada'
        ? subtotal
        : 0;
    const costoTotal = round2_(items.reduce(function (sum, item) {
      return sum + item.costoUsd * Math.abs(item.cantidad);
    }, 0));
    const ganancia = raw.gananciaRaw !== '' && raw.gananciaRaw !== null && raw.gananciaRaw !== undefined
      ? round2_(toNumber_(raw.gananciaRaw, total - costoTotal))
      : round2_(total - costoTotal);

    movimientos.push({
      id: raw.id,
      tipo: raw.tipo,
      numero: raw.numero,
      fecha: raw.fecha,
      items: items,
      subtotal: subtotal,
      descuento: descuento,
      total: total,
      costoTotal: costoTotal,
      ganancia: raw.tipo === 'venta' ? ganancia : raw.tipo === 'entrada' ? 0 : 0,
      metodoPago: raw.metodoPago,
      cliente: raw.cliente,
      nota: raw.nota
    });
  }

  movimientos.sort(function (a, b) {
    return new Date(b.fecha) - new Date(a.fecha);
  });

  return movimientos;
}

/* =========================================================================
   ACCIONES DEL DASHBOARD
   ========================================================================= */

function handleGuardarProducto_(payload) {
  const layout = getInventoryLayout_();
  const data = payload.producto || payload.data || {};
  const originalSku = String(payload.originalSku || '').trim();
  const sku = String(data.sku || originalSku || '').trim();

  if (!sku) throw new Error('El SKU es obligatorio.');

  const existingRow = originalSku ? findRowBySku_(layout, originalSku) : -1;
  const skuRow = findRowBySku_(layout, sku);

  if (originalSku && existingRow === -1) {
    throw new Error('Producto no encontrado para editar: ' + originalSku);
  }

  if (existingRow === -1) {
    if (skuRow !== -1) {
      throw new Error('Ya existe un producto con el SKU ' + sku + '.');
    }

    const producto = sanitizeProduct_(data, sku);

    let mov = normalizeIncomingMovement_(payload.movimiento);
    if (!mov && producto.stock > 0) {
      mov = {
        id: 'MOV-' + Date.now(),
        tipo: 'creacion',
        fecha: new Date().toISOString(),
        items: [{
          sku: producto.sku,
          nombre: producto.nombre,
          cantidad: producto.stock,
          precioUsd: producto.costoUsd,
          costoUsd: producto.costoUsd
        }],
        subtotal: 0,
        descuento: 0,
        total: 0,
        costoTotal: 0,
        ganancia: 0,
        metodoPago: '',
        cliente: '',
        nota: 'Stock inicial al crear producto'
      };
    }

    const movLayout = mov ? getMovementLayout_(true) : null;
    const targetRow = createProductRow_(layout, producto);

    try {
      if (mov) appendMovement_(movLayout, mov);
    } catch (err) {
      try { layout.sheet.deleteRow(targetRow); } catch (rollbackErr) { /* nada */ }
      throw err;
    }

    return jsonResponse_({
      ok: true,
      creado: true,
      sku: producto.sku,
      stock: producto.stock
    });
  }

  if (skuRow !== -1 && skuRow !== existingRow) {
    throw new Error('Ya existe otro producto con el SKU ' + sku + '.');
  }

  const actual = readProductRow_(layout, existingRow);
  const producto = sanitizeProduct_(
    Object.assign({}, actual, data, { sku: sku }),
    sku
  );

  let mov = normalizeIncomingMovement_(payload.movimiento);
  if (!mov && producto.stock !== actual.stock) {
    mov = {
      id: 'MOV-' + Date.now(),
      tipo: 'ajuste',
      fecha: new Date().toISOString(),
      items: [{
        sku: producto.sku,
        nombre: producto.nombre,
        cantidad: producto.stock - actual.stock,
        precioUsd: producto.costoUsd,
        costoUsd: producto.costoUsd
      }],
      subtotal: 0,
      descuento: 0,
      total: 0,
      costoTotal: 0,
      ganancia: 0,
      metodoPago: '',
      cliente: '',
      nota: 'Ajuste manual al editar el producto'
    };
  }

  const movLayout = mov ? getMovementLayout_(true) : null;
  writeProductCells_(layout, existingRow, producto);

  try {
    if (mov) appendMovement_(movLayout, mov);
  } catch (err) {
    try { writeProductCells_(layout, existingRow, actual); } catch (rollbackErr) { /* nada */ }
    throw err;
  }

  return jsonResponse_({
    ok: true,
    creado: false,
    sku: producto.sku,
    stock: producto.stock
  });
}

function handleEliminarProducto_(payload) {
  const sku = String(payload.sku || '').trim();
  if (!sku) throw new Error('El SKU es obligatorio.');

  const layout = getInventoryLayout_();
  const row = findRowBySku_(layout, sku);
  if (row === -1) throw new Error('Producto no encontrado: ' + sku);

  layout.sheet.deleteRow(row);

  return jsonResponse_({ ok: true, sku: sku });
}

function handleReabastecer_(payload) {
  const sku = String(payload.sku || '').trim();
  if (!sku) throw new Error('El SKU es obligatorio.');

  const cantidad = Math.round(toNumber_(payload.cantidad, 0));
  if (cantidad <= 0) throw new Error('La cantidad debe ser mayor que 0.');

  const layout = getInventoryLayout_();
  const row = findRowBySku_(layout, sku);
  if (row === -1) throw new Error('Producto no encontrado: ' + sku);

  const actual = readProductRow_(layout, row);
  const nuevoStock = actual.stock + cantidad;
  const costo = payload.costoUsd !== undefined && payload.costoUsd !== null && String(payload.costoUsd).trim() !== ''
    ? round2_(Math.max(0, toNumber_(payload.costoUsd, actual.costoUsd)))
    : actual.costoUsd;

  let mov = normalizeIncomingMovement_(payload.movimiento);
  if (!mov) {
    mov = {
      id: 'MOV-' + Date.now(),
      tipo: 'entrada',
      fecha: new Date().toISOString(),
      items: [{
        sku: actual.sku,
        nombre: actual.nombre,
        cantidad: cantidad,
        precioUsd: costo,
        costoUsd: costo
      }],
      subtotal: round2_(costo * cantidad),
      descuento: 0,
      total: round2_(costo * cantidad),
      costoTotal: round2_(costo * cantidad),
      ganancia: 0,
      metodoPago: '',
      cliente: '',
      nota: 'Reabastecimiento de stock'
    };
  }

  const movLayout = getMovementLayout_(true);
  layout.sheet.getRange(row, layout.cols.stock).setValue(nuevoStock);
  if (layout.cols.costo) {
    layout.sheet.getRange(row, layout.cols.costo).setValue(costo);
  }

  try {
    appendMovement_(movLayout, mov);
  } catch (err) {
    try {
      layout.sheet.getRange(row, layout.cols.stock).setValue(actual.stock);
      if (layout.cols.costo) {
        layout.sheet.getRange(row, layout.cols.costo).setValue(actual.costoUsd);
      }
    } catch (rollbackErr) { /* nada */ }
    throw err;
  }

  return jsonResponse_({
    ok: true,
    sku: actual.sku,
    nuevoStock: nuevoStock,
    totalUsd: round2_(costo * cantidad)
  });
}

function handleRegistrarVenta_(payload) {
  const venta = payload.venta || payload;
  if (!venta || !Array.isArray(venta.items) || !venta.items.length) {
    throw new Error('La venta no contiene artículos.');
  }

  const layout = getInventoryLayout_();
  const agrupados = {};
  const orden = [];

  for (let i = 0; i < venta.items.length; i++) {
    const item = venta.items[i] || {};
    const sku = String(item.sku || '').trim();
    const cantidad = Math.round(toNumber_(item.cantidad, 0));
    if (!sku) throw new Error('Artículo sin SKU en la venta.');
    if (cantidad <= 0) throw new Error('Cantidad inválida para ' + sku + '.');

    const key = norm_(sku);
    if (!agrupados[key]) {
      agrupados[key] = {
        sku: sku,
        cantidad: 0
      };
      orden.push(key);
    }
    agrupados[key].cantidad += cantidad;
  }

  const cambios = [];
  const stocks = {};

  for (let i = 0; i < orden.length; i++) {
    const item = agrupados[orden[i]];
    const row = findRowBySku_(layout, item.sku);
    if (row === -1) throw new Error('Producto no encontrado: ' + item.sku);

    const actual = readProductRow_(layout, row);
    if (actual.stock < item.cantidad) {
      throw new Error(
        'Stock insuficiente para ' + actual.sku + ' (disponible: ' + actual.stock + ').'
      );
    }

    const nuevoStock = actual.stock - item.cantidad;
    cambios.push({ row: row, anterior: actual.stock, nuevo: nuevoStock });
    stocks[actual.sku] = nuevoStock;
  }

  try {
    for (let i = 0; i < cambios.length; i++) {
      layout.sheet
        .getRange(cambios[i].row, layout.cols.stock)
        .setValue(cambios[i].nuevo);
    }

    appendMovement_(getMovementLayout_(true), venta);
  } catch (err) {
    for (let i = 0; i < cambios.length; i++) {
      try {
        layout.sheet
          .getRange(cambios[i].row, layout.cols.stock)
          .setValue(cambios[i].anterior);
      } catch (restoreErr) { /* nada */ }
    }
    throw err;
  }

  return jsonResponse_({
    ok: true,
    stocks: stocks,
    total: round2_(toNumber_(venta.total, 0))
  });
}

/* =========================================================================
   COMPATIBILIDAD CON LAS ACCIONES ANTERIORES
   ========================================================================= */

function handleMovimientoLegacy_(payload) {
  const sku = String(payload.sku || '').trim();
  const tipoRaw = String(payload.tipo || '').trim();
  const cantidad = Math.round(toNumber_(payload.cantidad, 0));
  const nota = String(payload.nota || '').trim();

  if (!sku) throw new Error('SKU requerido');
  if (cantidad <= 0) throw new Error('La cantidad debe ser mayor que 0');

  const layout = getInventoryLayout_();
  const row = findRowBySku_(layout, sku);
  if (row === -1) throw new Error('Producto no encontrado: ' + sku);

  const actual = readProductRow_(layout, row);
  const tipoNorm = norm_(tipoRaw);
  let tipo = 'ajuste';
  let nuevoStock = actual.stock;
  let montoUnitario = actual.precioUsd;

  if (tipoNorm === 'venta') {
    if (actual.stock < cantidad) {
      throw new Error('Stock insuficiente para ' + sku + ' (disponible: ' + actual.stock + ')');
    }
    tipo = 'venta';
    nuevoStock = actual.stock - cantidad;
    montoUnitario = actual.precioUsd;
  } else if (tipoNorm === 'entrada') {
    tipo = 'entrada';
    nuevoStock = actual.stock + cantidad;
    montoUnitario = actual.costoUsd;
  } else if (tipoNorm === 'ajuste') {
    tipo = 'ajuste';
    nuevoStock = cantidad;
    montoUnitario = actual.costoUsd;
  } else {
    throw new Error('Tipo de movimiento inválido: ' + tipoRaw);
  }

  const totalUsd = round2_(montoUnitario * cantidad);
  const mov = {
    id: 'MOV-' + Date.now(),
    tipo: tipo,
    fecha: new Date().toISOString(),
    items: [{
      sku: actual.sku,
      nombre: actual.nombre,
      cantidad: cantidad,
      precioUsd: montoUnitario,
      costoUsd: actual.costoUsd
    }],
    subtotal: tipo === 'venta' || tipo === 'entrada' ? totalUsd : 0,
    descuento: 0,
    total: tipo === 'venta' || tipo === 'entrada' ? totalUsd : 0,
    costoTotal: round2_(actual.costoUsd * cantidad),
    ganancia: tipo === 'venta' ? round2_(totalUsd - actual.costoUsd * cantidad) : 0,
    metodoPago: '',
    cliente: '',
    nota: nota || 'Movimiento ' + tipoRaw + ' desde dashboard'
  };

  const movLayout = getMovementLayout_(true);
  layout.sheet.getRange(row, layout.cols.stock).setValue(nuevoStock);

  try {
    appendMovement_(movLayout, mov);
  } catch (err) {
    try {
      layout.sheet.getRange(row, layout.cols.stock).setValue(actual.stock);
    } catch (rollbackErr) { /* nada */ }
    throw err;
  }

  return jsonResponse_({
    ok: true,
    sku: actual.sku,
    nuevoStock: nuevoStock,
    totalUsd: totalUsd
  });
}
