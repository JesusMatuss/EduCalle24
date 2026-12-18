# Imágenes de productos

Esta carpeta guarda las imágenes de los productos en formato **`.webp`**.

- La app convierte la imagen a `.webp` en el navegador (máximo 900 px de lado, calidad 82 %) antes de subirla, para reducir el espacio que ocupa en GitHub.
- Cada archivo se sube desde **Inventario → Nuevo/Editar producto → Subir imagen** usando la API de GitHub.
- La URL de la imagen se guarda en la columna `Imagen` de la hoja `Inventario`.
- Al reemplazar una imagen, quitarla o eliminar el producto, la app intenta borrar el archivo anterior de esta carpeta para no acumular espacio.

Para activar la subida, configura el token de GitHub en **Ajustes → Imágenes de productos · GitHub**. El token debe ser un *fine-grained token* con permiso **Contents: Read and write** sobre este repositorio y se guarda solo en el navegador.
