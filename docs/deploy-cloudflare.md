# Deploy en Cloudflare Pages

La app es un sitio estático: `npm run build` genera `dist/` y Cloudflare Pages lo sirve por HTTPS,
que es lo que hace posible instalarla en el teléfono y abrirla sin red.

## Requisitos

- Node 20 o superior y las dependencias instaladas (`npm install`).
- Una cuenta de Cloudflare. El plan gratuito alcanza: tráfico estático ilimitado.
- `wrangler` no hace falta instalarlo global: `npx wrangler` lo baja la primera vez.

## Primer deploy

1. Compilá la app:

   ```bash
   npm run build
   ```

2. Publicá el resultado:

   ```bash
   npx wrangler pages deploy dist --project-name zirkus-stunden
   ```

   La primera vez Wrangler abre el navegador para iniciar sesión en Cloudflare y crea el proyecto
   `zirkus-stunden` si todavía no existe. Al terminar imprime la URL del deploy.

La app queda publicada en:

```
https://zirkus-stunden.pages.dev
```

Abrí esa URL: la app se instala desde ahí. El `dist/` lleva todo lo necesario para que funcione
como app del teléfono:

- `manifest.webmanifest` y los iconos (`icon-192.png`, `icon-512.png`,
  `icon-512-maskable.png`, `apple-touch-icon.png`): nombre, colores e icono al instalarla.
- `sw.js`: se genera en cada build con los nombres de archivo de esa compilación y guarda el
  shell en caché, así la app abre sin red después de la primera visita.
- `_redirects`: hace que un enlace profundo como `/app` reciba `index.html` en vez de un 404.

## Volver a publicar después de un cambio

```bash
npm run build
npx wrangler pages deploy dist --project-name zirkus-stunden
```

Cada deploy lleva su propio `sw.js` (cambia cuando cambian los archivos), así que al abrir la app
con red el service worker nuevo reemplaza al anterior y borra la caché vieja. Si el teléfono
todavía muestra la versión anterior, cerrá y abrí la app.

## Notas

- Sin HTTPS no hay instalación ni caché offline: el origen `http://192.168.x.x` del modo
  dispositivo sirve para probar, no para instalar (ver `docs/modo-dispositivo.md`).
- Los datos siguen en el navegador del teléfono (`localStorage`): publicar una versión nueva no
  los toca.
