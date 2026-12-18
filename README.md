# Eduardo Inventario

SPA de inventario, punto de venta y servicios técnicos para **Eduardo Store**. Funciona sin frameworks ni compilación, con Tailwind CSS y Lucide por CDN, y está conectada a **Google Apps Script**. Gestiona dos locales con stock separado: **Local San Martín** y **Local DoralBaralt**.

## Características

- **Selector global de local** en el encabezado: `Todos`, `Local San Martín`, `Local DoralBaralt`. Filtra panel, inventario, punto de venta, movimientos y servicios.
- **Panel de control** con ventas del día, ingresos de 7 días, valor del inventario, margen potencial, alertas y resumen de servicios técnicos del local activo.
- **Inventario** con stock independiente por local, búsqueda, filtros, orden, paginación, edición, eliminación, **imagen por producto** y exportación CSV con columnas por local.
- **Imágenes de productos** en formato `.webp`: se seleccionan desde el formulario del producto, se convierten y comprimen en el navegador (máx. 900 px) y se suben a la carpeta `images/` del repositorio de GitHub mediante la API de GitHub.
- **Punto de venta** con catálogo, carrito, descuentos, métodos de pago, control de stock por local y comprobante imprimible. Si el local global es `Todos`, se elige el local de venta en “Vender en”.
- **Servicios técnicos** con alta, edición, eliminación, cambio rápido de estado, filtros, búsqueda, paginación y enlace directo a WhatsApp del cliente.
- **Movimientos** de ventas, entradas, ajustes y creaciones, con la columna `Local` y filtro por local.
- **Stock crítico** con alertas calculadas según el stock del local activo y reabastecimiento por local.
- **Ajustes** del negocio, tasa Bs/USD, respaldo JSON (productos, movimientos, servicios y configuración) e importación.
- **Modo demo** con datos realistas guardados en `localStorage` cuando `API_URL` está vacía.
- Diseño oscuro responsive con acento esmeralda, accesible y con atajos de teclado.
- Toda la interfaz está en español.

## Archivos

```text
index.html                    Estructura, Tailwind CDN, Lucide y estilos.
app.js                        Estado, vistas, carrito, servicios, imágenes y capa API.
google-apps-script/Code.gs    Backend de Apps Script (v4) para pegar en tu hoja.
images/                       Carpeta de imágenes .webp de los productos.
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

## Importante: actualiza Code.gs (v4) y vuelve a implementar

El frontend usa funciones del backend **v4** (stock separado por local, hoja `Servicios_Tecnicos` y columna `Imagen`). Si la implementación publicada sigue en v2 o v3, la app no verá el stock por local, los servicios o las imágenes guardadas, y algunas acciones devolverán `Acción no reconocida`.

1. Abre tu hoja de cálculo → **Extensiones → Apps Script**.
2. Reemplaza todo el contenido de `Code.gs` por el archivo `google-apps-script/Code.gs` del proyecto.
3. Ve a **Implementar → Administrar implementaciones → Editar**.
4. En versión elige **Nueva versión** y vuelve a implementar.
5. Ejecuta como **tú** y permite acceso a **Cualquier persona**.
6. Copia la nueva URL `/exec`. Si cambió, actualízala en `API_URL` dentro de `app.js`.
7. Recarga la app. Debe aparecer **API conectada** y tus productos con el stock migrado.

La implementación v4:

- Detecta la fila de encabezados y las columnas **por nombre**, sin importar si hay una columna vacía a la izquierda, filas de resumen arriba o columnas extra como `Precio_Bs`.
- Ignora filas de resumen, encabezados repetidos y filas sin SKU.
- Lee `Inventario`, `Movimientos` y `Servicios_Tecnicos`.
- Agrega automáticamente `Stock_SanMartin` y `Stock_DoralBaralt` a `Inventario` la primera vez que lee productos. El stock existente de `Stock_Actual` se asigna a **San Martín** y **DoralBaralt** queda en `0`; luego puedes redistribuirlo editando cada producto.
- Agrega automáticamente la columna `Imagen` a `Inventario` para guardar la URL de la imagen `.webp` del producto.
- Mantiene `Stock_Actual` como el total (`Stock_SanMartin + Stock_DoralBaralt`).
- Agrega automáticamente la columna `Local` y las columnas de historial a `Movimientos` (`Grupo`, `Numero`, `Cliente`, `MetodoPago`, `Descuento`, `Ganancia`, `Costo_Unitario`). Tus columnas y datos existentes se conservan.
- Crea la hoja `Servicios_Tecnicos` con sus encabezados si no existe.
- Mantiene compatibilidad con las acciones antiguas `movimiento`, `crear_producto` y `editar_producto`.
- Agrupa las ventas de varios artículos para que el historial las muestre como una sola venta.

## Estructura de la hoja

La app usa estas tres pestañas:

- **`Inventario`**
- **`Movimientos`**
- **`Servicios_Tecnicos`**

### Inventario

La fila de encabezados puede estar en cualquier fila (por ejemplo, debajo de un resumen). Se detectan por nombre estas columnas:

| Columna | Requerida | Uso |
| --- | --- | --- |
| `ID_SKU` | Sí | Identificador único del producto. |
| `Producto` | Sí | Nombre visible. |
| `Precio_Venta_USD` | Sí | Precio de venta en dólares. |
| `Stock_Actual` | Sí | Existencias totales (`Stock_SanMartin + Stock_DoralBaralt`). |
| `Categoría` | No | Filtros y gráficos; por defecto `Otros`. |
| `Marca_Modelo` | No | Compatibilidad o modelo. |
| `Costo_USD` | No | Costo para calcular ganancias. |
| `Stock_Minimo` | No | Umbral de alerta por local; por defecto `0`. |
| `Stock_SanMartin` | No | Se agrega automáticamente. Stock del Local San Martín. |
| `Stock_DoralBaralt` | No | Se agrega automáticamente. Stock del Local DoralBaralt. |
| `Imagen` | No | Se agrega automáticamente. URL pública de la imagen `.webp` del producto. |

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
| `Local` | `SanMartin` o `DoralBaralt`. Se agrega automáticamente si no existe. |

La API agrega, si no existen, las columnas `Local`, `Grupo`, `Numero`, `Cliente`, `MetodoPago`, `Descuento`, `Ganancia` y `Costo_Unitario`. `Grupo` permite reconstruir una venta con varios artículos en una sola tarjeta del historial.

> Las filas antiguas sin `Local` o sin `Grupo` se muestran como movimientos individuales en `Todos`. Los movimientos sin local no aparecen al filtrar por un local específico porque no hay forma de inferirlo. Es esperable.

### Servicios_Tecnicos

La hoja se crea automáticamente con estos encabezados:

| Columna | Uso |
| --- | --- |
| `ID` | Identificador `SRV-0001`, `SRV-0002`, etc. |
| `Fecha` | Fecha de recepción del equipo. |
| `Local` | `SanMartin` o `DoralBaralt`. |
| `Cliente` | Nombre del cliente. |
| `Numero_Cliente` | WhatsApp/teléfono del cliente. |
| `Telefono_Equipo` | Modelo o descripción del equipo recibido. |
| `Servicio` | Una de las 6 opciones del taller. |
| `Detalle_Extra` | Solo se usa cuando el servicio es `Otro servicio`. |
| `Precio_USD` | Precio del servicio en dólares. |
| `Estado` | `Pendiente`, `Listo` o `Entregado`. |
| `Fecha_Entrega` | Se completa al pasar a `Entregado`. |

Opciones de servicio: `Cambio de pantalla`, `Reparación puerto de carga`, `Vidrio Templado`, `Reparación de flex`, `Revisión` y `Otro servicio`.

Los ingresos por servicios técnicos se calculan como la suma de `Precio_USD` de los servicios con estado **Entregado** del local activo. Se muestran como resumen separado (panel y vista de servicios), sin mezclarse con las ventas de productos.

## Contrato de la API

### Consultas (`GET`)

| Acción | URL | Respuesta |
| --- | --- | --- |
| Productos | `?action=productos` | `{ "ok": true, "version": 4, "productos": [...] }` |
| Movimientos | `?action=movimientos` | `{ "ok": true, "version": 4, "movimientos": [...] }` |
| Servicios | `?action=servicios` | `{ "ok": true, "version": 4, "servicios": [...] }` |
| Estado | `?action=ping` | `{ "ok": true, "version": 4 }` |

Si `ok` es `false`, incluye `error`:

```json
{ "ok": false, "error": "No se encontró la fila de encabezados en la hoja Inventario." }
```

### Mutaciones (`POST`)

| Acción | Cuerpo | Responsabilidad del backend |
| --- | --- | --- |
| `guardarProducto` | `{ action, producto, originalSku, movimientos, movimiento }` | Crear o actualizar con stock por local. `originalSku` va vacío al crear y contiene el SKU anterior al editar; permite cambiar el SKU. Anexa los movimientos de ajuste/creación si llegan. |
| `eliminarProducto` | `{ action, sku }` | Eliminar la fila del producto. |
| `reabastecer` | `{ action, sku, cantidad, costoUsd, local, movimiento }` | Sumar stock solo al local indicado, actualizar `Stock_Actual`, actualizar costo y anexar la entrada con `Local`. |
| `registrarVenta` | `{ action, venta }` | Validar stock del local de la venta, descontar solo ese local, actualizar el total y guardar la venta agrupada con `Local`. Devuelve `stocks`. |
| `guardarServicio` | `{ action, servicio }` | Crear (sin `id`) o actualizar un servicio técnico. Devuelve `{ ok: true, creado, servicio }`. |
| `eliminarServicio` | `{ action, id }` | Eliminar un servicio por su `ID`. |

Todas las mutaciones exitosas responden `{ "ok": true }`. `registrarVenta` además devuelve el stock resultante por SKU y local:

```json
{
  "ok": true,
  "local": "DoralBaralt",
  "stocks": {
    "ACC-001": { "stockSanMartin": 10, "stockDoralBaralt": 7, "stock": 17 }
  },
  "total": 120
}
```

Acciones antiguas compatibles: `movimiento`, `crear_producto`, `editar_producto`. En clientes antiguos, si un producto no envía `stockSanMartin`/`stockDoralBaralt`, el stock recibido se asigna a San Martín.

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
  "stockSanMartin": 9,
  "stockDoralBaralt": 6,
  "stockMinimo": 5,
  "imagen": "https://raw.githubusercontent.com/JesusMatuss/EduCalle24/main/images/acc-001-abc123.webp"
}
```

### Objeto Movimiento

```json
{
  "id": "uuid",
  "tipo": "venta",
  "local": "DoralBaralt",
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

### Objeto Servicio

```json
{
  "id": "SRV-0001",
  "fecha": "2026-12-18T15:49:00.000Z",
  "local": "SanMartin",
  "cliente": "Toño el amable",
  "numeroCliente": "04142302881",
  "telefonoEquipo": "Tecno Spark 8C",
  "servicio": "Cambio de pantalla",
  "detalleExtra": "",
  "precioUsd": 35,
  "estado": "Pendiente",
  "fechaEntrega": ""
}
```

Estados válidos: `Pendiente`, `Listo`, `Entregado`.

## Imágenes de productos (`images/*.webp`)

La carpeta **`images/`** del repositorio guarda las fotos de los productos en formato `.webp`. La subida se hace **desde el navegador** usando la API de GitHub, sin servidores adicionales.

### Cómo funciona

1. En **Inventario → Nuevo producto / Editar producto**, pulsa **Subir imagen** y elige un JPG, PNG o WebP (máximo 15 MB).
2. El navegador redimensiona la imagen a un máximo de **900 px** por lado y la convierte a **`.webp`** con calidad **82 %**. Verás el peso original, el peso final y el porcentaje de ahorro antes de guardar.
3. Al guardar el producto, la app sube el archivo a `images/<sku>-<marca>.webp` en GitHub y guarda su URL pública en la columna `Imagen` de la hoja `Inventario`.
4. La imagen se muestra como miniatura en inventario, punto de venta, carrito y reabastecimiento.
5. Si reemplazas la imagen, la quitas o eliminas el producto, la app intenta borrar el archivo anterior de `images/` para no acumular espacio en GitHub.

### Configurar el token de GitHub (una sola vez)

En **Ajustes → Imágenes de productos · GitHub**:

1. **Repositorio**: `JesusMatuss/EduCalle24` (o el tuyo).
2. **Rama**: `main`.
3. **Token de GitHub**:
   - GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
   - **Repository access**: solo el repositorio del proyecto.
   - **Repository permissions → Contents: Read and write**.
   - Genera el token, cópialo y pégalo en Ajustes. Pulsa **Guardar**.
4. Sube una imagen desde el formulario de un producto.

> **Seguridad y requisitos**: el token se guarda solo en `localStorage` de este navegador, no se incluye en los respaldos JSON y no se envía a Google Apps Script. Usa un token *fine-grained* limitado a este repositorio y revócalo si se filtra. El repositorio debe ser público para que las URLs `raw.githubusercontent.com` de las imágenes se vean sin autenticación. La app no permite subir imágenes sin token configurado.

## Modo demo

La app usa la API porque `API_URL` está configurada. Para trabajar sin conexión o probar la interfaz con datos de ejemplo, deja la constante vacía:

```js
const API_URL = '';
```

En modo demo se cargan **27 productos** (con stock dividido entre ambos locales), un historial de ejemplo y **6 servicios técnicos**. Los datos se guardan en:

- `eduardo_inventario_productos_v1`
- `eduardo_inventario_movimientos_v1`
- `eduardo_inventario_servicios_v1`
- `eduardo_inventario_config_v1`
- `eduardo_inventario_origen_v1`
- `eduardo_inventario_github_v1` (solo configuración de repo/rama/token de GitHub; nunca se exporta en respaldos)

La configuración guarda también el local activo (`local`) y el local de venta (`ventaLocal`). Puedes restaurar la demo o borrar inventario, movimientos y servicios desde **Ajustes → Respaldo y datos**.

## Persistencia y errores

- **Modo API**: productos, movimientos y servicios se leen del servidor. La configuración visual (nombre, teléfono, tasa, paginación, local activo) y la configuración de GitHub se guardan localmente.
- **Imágenes**: los archivos `.webp` viven en `images/` de GitHub y la URL se guarda en la columna `Imagen` de la hoja y en la caché local. Las imágenes no se guardan como base64 en la hoja ni en `localStorage`.
- Se mantiene una **caché local** de los últimos datos cargados desde la API (incluidos servicios). Si el endpoint falla, la app muestra esa copia con un aviso y permite reintentar. Nunca mezcla datos demo con datos de la API.
- Si la API devuelve filas sin SKU válido, la app muestra un error de configuración en lugar de inventario incorrecto.
- Si una mutación falla, el backend revierte el stock cuando corresponde y la app no actualiza su estado local.
- Las ventas guardan el costo unitario del momento para que las ganancias históricas no cambien al actualizar el costo.
- Cambiar el local global o el local de venta cuando hay artículos en el carrito lo vacía para evitar vender stock del local equivocado.

## Respaldo JSON

El respaldo exporta la versión 2 del formato e incluye `productos`, `movimientos`, `servicios` y `config`. Al importar un respaldo antiguo sin `servicios`, la app lo carga con una lista vacía; los productos antiguos sin stock por local asignan todo su stock a San Martín.

## Solución de problemas

**La app dice “Sin conexión” o “Ningún producto tiene un SKU válido”.**
Actualiza `Code.gs` con la versión v4 del proyecto, publica una nueva versión y recarga. Verifica que la hoja se llame `Inventario` y que existan los encabezados `ID_SKU`, `Producto`, `Precio_Venta_USD` y `Stock_Actual`.

**No se puede subir una imagen / error de token en GitHub.**
Revisa en **Ajustes → Imágenes de productos · GitHub** que el repositorio y la rama existan y que el token sea un *fine-grained token* con permiso **Contents: Read and write**. Errores `401` indican token inválido o expirado; `403`, falta de permisos; `404`, repositorio/rama incorrectos. Si la imagen se subió pero no se ve, verifica que el repositorio sea público y que la URL en la columna `Imagen` sea `https://raw.githubusercontent.com/.../images/...webp`.

**La columna `Imagen` no aparece en la hoja.**
La agrega automáticamente `Code.gs` v4 la primera vez que lee el inventario. Si sigues con la implementación anterior, vuelve a desplegar el backend.

**La API responde `Acción no reconocida` al usar servicios o guardar productos.**
La implementación publicada es la anterior (v2). Vuelve a implementar `google-apps-script/Code.gs` y usa la URL `/exec` de la nueva versión.

**DoralBaralt aparece con stock 0 después de actualizar.**
Es la migración inicial: todo el stock existente de `Stock_Actual` quedó en San Martín. Edita cada producto y redistribuye las unidades en `Stock San Martín` y `Stock DoralBaralt`.

**No aparecen los movimientos antiguos al filtrar por un local.**
Los movimientos antiguos no tienen columna `Local`; solo se ven en `Todos`. Los movimientos nuevos sí guardan el local.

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
