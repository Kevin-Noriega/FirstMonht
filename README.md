# Un mes contigo ♡

Página romántica en React y Vite. El ramo animado utiliza el video original en `public/videos/ramo.mp4`.

## Personalizar

- Edita `PARA`, `FECHA` y `MENSAJES` en `src/main.jsx`.
- La canción está en `public/music/our-song.mp3`. Comienza al pulsar «Abrir mi regalo» y se repite en bucle. Los navegadores requieren una interacción inicial para permitir el sonido.
- La paleta y los estilos adaptables están en `src/styles.css`.
- El generador original está en `src/assets/tulip_bouquet_original.py`.

El video se reproduce en bucle, silenciado y sin controles. Un lienzo compone los fotogramas sobre el fondo de la página. La máscara identifica el fondo oscuro y sus rayos ámbar desde los bordes. Es una aproximación y puede dejar pequeños restos o afectar detalles oscuros conectados al fondo. Para transparencia exacta conviene exportar una máscara desde el renderizador Python.

## Ejecutar localmente

Con Node.js 20.19+ o 22.12+:

```bash
npm install
npm run dev
```

Abre la dirección que indique Vite y pulsa «Abrir mi regalo».

## Compilar y previsualizar

```bash
npm run build
npm run preview
```

## GitHub Pages

En Settings → Pages, selecciona GitHub Actions. El flujo existente publica la compilación. Si el repositorio cambia de nombre, actualiza `base` en `vite.config.js`.

