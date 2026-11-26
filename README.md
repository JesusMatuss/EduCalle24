# Eduardo Inventario

SPA de inventario y punto de venta para una tienda de celulares y accesorios. Funciona sin frameworks ni compilación, con Tailwind CSS y Lucide por CDN, y está conectada a **Google Apps Script**.

## Características

- **Panel de control** con ventas del día, ingresos de 7 días, valor del inventario, margen potencial y alertas.
- **Inventario** con búsqueda, filtros por categoría/estado, orden, paginación, edición, eliminación y exportación CSV.
- **Punto de venta** con catálogo, carrito, descuentos, métodos de pago, control de stock y comprobante imprimible.
- **Movimientos** de ventas, entradas, ajustes y creaciones, leídos desde la hoja.
- **Stock crítico** con alertas de productos agotados o bajo el mínimo y reabastecimiento rápido.
- **Ajustes** del negocio, tasa Bs/USD, respaldo JSON e importación.
- **Modo demo** con datos realistas guardados en `localStorage` cuando `API_URL` está vacía.
- Diseño oscuro responsive con acento esmeralda, accesible y con atajos de teclado.
- Toda la interfaz está en español.

## Archivos

```text
index.html                    Estructura, Tailwind CDN, Lucide y estilos.
app.js                        Estado, vistas, carrito y capa API.
google-apps-script/Code.gs    Backend de Apps Script (v2) para pegar en tu hoja.
README.md                     Documentación y contrato de la API.
```

## Inicio rápido

Sirve la carpeta con cualquier servidor estático:

```bash
python -m http.server 4173
```

Abre `http://localhost:4173`.

> Requiere internet para cargar Tailwind, Lucide y las fuentes desde CDN.

La app ya apunta a tu implementación:

```js
const API_URL = 'https://script.google.com/macros/s/AKfycbyeP_6KXkTbdYTlarAMS7RnozvBe6h768SxopeJCklD1FfIpnN36rKAeX3uoRdFVeOMvw/exec';
```

## Importante: actualiza Code.gs y vuelve a implementar

La implementación anterior devolvía las filas de la hoja desplazadas: los SKU llegaban vacíos, las filas de resumen se mezclaban con los productos y no se leían `Stock_Actual` ni `Stock_Minimo`. Por eso, mientras no se actualice, la app muestra un aviso de configuración en lugar de datos incorrectos.

La solución está en **`google-apps-script/Code.gs`**:

1. Abre tu hoja de cálculo → **Extensiones → Apps Script**.
2. Reemplaza todo el contenido de `Code.gs` por el archivo del proyecto.
3. Ve a **Implementar → Administrar implementaciones → Editar**.
4. En versión elige **Nueva versión** y vuelve a implementar.
5. Ejecuta como **tú** y permite acceso a **Cualquier persona**.
6. Copia la nueva URL `/exec`. Si cambió, actualízala en `API_URL` dentro de `app.js`.
7. Recarga la app. Debe aparecer **API conectada** y tus 10 productos reales.

La nueva implementación:

- Detecta la fila de encabezados y las columnas **por nombre**, sin importar si hay una columna vacía a la izquierda, filas de resumen arriba o columnas extra como `Precio_Bs`.
- Ignora filas de resumen, encabezados repetidos y filas sin SKU.
- Lee `Inventario` y `Movimientos`.
- Añade automáticamente columnas de historial a `Movimientos` la primera vez que registra un movimiento (`Grupo`, `Numero`, `Cliente`, `MetodoPago`, `Descuento`, `Ganancia`, `Costo_Unitario`). Tus columnas y datos existentes se conservan.
- Mantiene compatibilidad con las acciones antiguas `movimiento`, `crear_producto` y `editar_producto`.
- Agrupa las ventas de varios artículos para que el historial las muestre como una sola venta.

## Estructura de la hoja

La app usa estas dos pestañas:

- **`Inventario`**
- **`Movimientos`**

### Inventario

La fila de encabezados puede estar en cualquier fila (por ejemplo, debajo de un resumen). Se detectan por nombre estas columnas:

| Columna | Requerida | Uso |
| --- | --- | --- |
| `ID_SKU` | Sí | Identificador único del producto. |
| `Producto` | Sí | Nombre visible. |
| `Precio_Venta_USD` | Sí | Precio de venta en dólares. |
| `Stock_Actual` | Sí | Existencias actuales. |
| `Categoría` | No | Filtros y gráficos; por defecto `Otros`. |
| `Marca_Modelo` | No | Compatibilidad o modelo. |
| `Costo_USD` | No | Costo para calcular ganancias. |
| `Stock_Minimo` | No | Umbral de alerta; por defecto `0`. |

Columnas adicionales, como `Precio_Bs` o campos propios, se ignoran para la lectura. Al crear un producto desde el dashboard, esas columnas extra quedan vacías en la fila nueva; si usas fórmulas, puedes arrastrarlas o usar `ARRAYFORMULA`. Los datos existentes no se modifican.

### Movimientos

Encabezados base:

| Columna | Uso |
| --- | --- |
| `Fecha` | Fecha y hora del movimiento. |
| `ID_SKU` | Producto afectado. |
| `Tipo` | `Venta`, `Entrada`, `Ajuste` o `Creacion`. |
| `Cantidad` | Unidades del movimiento. En ajustes nuevos es el delta con signo. |
| `Total_USD` | Importe del artículo. En ventas es el subtotal antes del descuento. |
| `Nota` | Detalle libre. |

La API agrega, si no existen, las columnas `Grupo`, `Numero`, `Cliente`, `MetodoPago`, `Descuento`, `Ganancia` y `Costo_Unitario`. `Grupo` permite reconstruir una venta con varios artículos en una sola tarjeta del historial.

> Las filas antiguas que no tengan `Grupo` se muestran como movimientos individuales. Es esperable: no hay forma de reconstruir el agrupamiento anterior.

## Contrato de la API

### Consultas (`GET`)

| Acción | URL | Respuesta |
| --- | --- | --- |
| Productos | `?action=productos` | `{ "ok": true, "productos": [...] }` |
| Movimientos | `?action=movimientos` | `{ "ok": true, "movimientos": [...] }` |
| Estado | `?action=ping` | `{ "ok": true, "version": 2 }` |

Si `ok` es `false`, incluye `error`:

```json
{ "ok": false, "error": "No se encontró la fila de encabezados en la hoja Inventario." }
```

### Mutaciones (`POST`)

| Acción | Cuerpo | Responsabilidad del backend |
| --- | --- | --- |
| `guardarProducto` | `{ action, producto, originalSku, movimiento }` | Crear o actualizar. `originalSku` va vacío al crear y contiene el SKU anterior al editar; permite cambiar el SKU. Anexa el movimiento si llega. |
| `eliminarProducto` | `{ action, sku }` | Eliminar la fila del producto. |
| `reabastecer` | `{ action, sku, cantidad, costoUsd, movimiento }` | Sumar stock, actualizar costo y anexar la entrada. |
| `registrarVenta` | `{ action, venta }` | Validar stock, descontar todo y guardar la venta agrupada. Devuelve `stocks`. |

Todas las mutaciones exitosas responden `{ "ok": true }`. `registrarVenta` además devuelve el stock resultante:

```json
{ "ok": true, "stocks": { "ACC-001": 8 }, "total": 120 }
```

Acciones antiguas compatibles: `movimiento`, `crear_producto`, `editar_producto`.

> El frontend envía los `POST` con `Content-Type: text/plain;charset=utf-8` para evitar el preflight CORS que Apps Script no gestiona bien. El backend lee el cuerpo con `JSON.parse(e.postData.contents)`.

### Objeto Producto

```json
{
  "sku": "ACC-001",
  "nombre": "Forro Silicona Antigolpe",
  "categoria": "Forros",
  "modelo": "iPhone 13 / 14",
  "costoUsd": 2.5,
  "precioUsd": 8,
  "stock": 15,
  "stockMinimo": 5
}
```

### Objeto Movimiento

```json
{
  "id": "uuid",
  "tipo": "venta",
  "numero": "VTA-0018",
  "fecha": "2026-11-26T15:49:00.000Z",
  "items": [
    {
      "sku": "FOR-001",
      "nombre": "Forro Silicona Antigolpe",
      "cantidad": 1,
      "precioUsd": 8,
      "costoUsd": 2.5
    }
  ],
  "subtotal": 8,
  "descuento": 0,
  "total": 8,
  "costoTotal": 2.5,
  "ganancia": 5.5,
  "metodoPago": "Efectivo USD",
  "cliente": "Cliente general",
  "nota": ""
}
```

Tipos válidos: `venta`, `entrada`, `ajuste`, `creacion`.

## Modo demo

La app usa la API porque `API_URL` está configurada. Para trabajar sin conexión o probar la interfaz con datos de ejemplo, deja la constante vacía:

```js
const API_URL = '';
```

En modo demo se cargan **27 productos** y un historial de ejemplo. Los datos se guardan en:

- `eduardo_inventario_productos_v1`
- `eduardo_inventario_movimientos_v1`
- `eduardo_inventario_config_v1`
- `eduardo_inventario_origen_v1`

Puedes restaurar la demo o borrar inventario y movimientos desde **Ajustes → Respaldo y datos**.

## Persistencia y errores

- **Modo API**: productos y movimientos se leen del servidor. La configuración visual (nombre, teléfono, tasa, paginación) se guarda localmente.
- Se mantiene una **caché local** de los últimos datos cargados desde la API. Si el endpoint falla, la app muestra esa copia con un aviso y permite reintentar. Nunca mezcla datos demo con datos de la API.
- Si la API devuelve filas sin SKU válido, la app muestra un error de configuración en lugar de inventario incorrecto.
- Si una mutación falla, el backend revierte el stock cuando corresponde y la app no actualiza su estado local.
- Las ventas guardan el costo unitario del momento para que las ganancias históricas no cambien al actualizar el costo.

## Solución de problemas

**La app dice “Sin conexión” o “Ningún producto tiene un SKU válido”.**
Actualiza `Code.gs` con la versión del proyecto, publica una nueva versión y recarga. Verifica que la hoja se llame `Inventario` y que existan los encabezados `ID_SKU`, `Producto`, `Precio_Venta_USD` y `Stock_Actual`.

**La API responde `Acción no reconocida`.**
La implementación publicada es la anterior. Vuelve a implementar `google-apps-script/Code.gs` y usa la URL `/exec` de la nueva versión.

**No aparecen los movimientos antiguos.**
La versión anterior no tenía lectura de movimientos. La nueva la incorpora. Las filas antiguas sin `Grupo` se muestran como movimientos individuales.

**Un producto nuevo no tiene valor en `Precio_Bs`.**
Esa columna no forma parte del contrato y no se escribe. Usa una fórmula por fila o `ARRAYFORMULA` en la hoja.

**Cambié la URL de implementación.**
Actualiza `API_URL` al inicio de `app.js`.

## Atajos

- `Ctrl/Cmd + K`: enfocar la búsqueda de la vista actual.
- `Esc`: cerrar modales o el menú móvil.
- `Tab` dentro de un modal: el foco queda atrapado en el diálogo.

## Notas de producción

- Tailwind se carga por CDN; para producción a gran escala conviene compilarlo y servirlo localmente.
- La impresión usa CSS `@media print` y aísla el comprobante para impresoras térmicas de 80 mm.
- El frontend no tiene autenticación: cualquiera con la URL del Web App puede invocar las acciones. Mantén la hoja privada, valida los datos en el servidor y considera un token compartido si el endpoint será público.
- Formatos: precios en USD con dos decimales y equivalencia opcional en Bs según la tasa configurada.

## Compatibilidad

Navegadores modernos con soporte para ES2020, `fetch`, `Intl` e `IntersectionObserver` (Chrome, Edge, Firefox y Safari recientes).
