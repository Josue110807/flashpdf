# FlashPDF

Aplicación web creada con React, Vite y `pdf-lib` para trabajar con documentos PDF directamente en el navegador.

## Herramientas incluidas

- Unir varios PDF y cambiar su orden.
- Dividir o extraer páginas específicas.
- Rotar páginas seleccionadas 90°, 180° o 270°.
- Procesamiento local: los archivos no se suben a un servidor.
- Diseño adaptable para computadora y celular.

## Ejecutar el proyecto

1. Abre la carpeta en Visual Studio Code.
2. Abre una terminal dentro de la carpeta.
3. Ejecuta:

```bash
npm install
npm run dev
```

4. Abre la dirección mostrada por Vite, normalmente `http://localhost:5173`.

## Comprobar la versión de producción

```bash
npm run build
npm run preview
```

## Subir cambios a GitHub

```bash
git add .
git commit -m "Actualizar FlashPDF"
git push
```

Si el repositorio está conectado a Vercel, el despliegue se actualizará automáticamente.

## Reemplazar el proyecto anterior

Puedes conservar tu carpeta anterior como respaldo y usar esta carpeta como la nueva versión. No copies `node_modules`; ejecuta `npm install` en la nueva carpeta.
