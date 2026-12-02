# Deploy en Cloudflare Pages

La app es un sitio estático: `npm run build` genera `dist/` y Cloudflare Pages lo sirve por HTTPS,
que es lo que hace posible instalarla en el teléfono y abrirla sin red.

**Estado:** publicada el 2026-11-28 en https://zirkus-stunden.pages.dev (proyecto Pages
`zirkus-stunden`, rama de producción `main`).

## Requisitos

- Node 20 o superior y las dependencias instaladas (`npm install`).
- Una cuenta de Cloudflare. El plan gratuito alcanza: tráfico estático ilimitado.
- `wrangler` no hace falta instalarlo global: `npx` lo baja la primera vez. En esta máquina
  `npx wrangler` aborta pidiendo confirmación, así que abajo los comandos van con `npx --yes`.
- **Usá wrangler 3 para Pages.** Con `wrangler@4` (`pages project create` o `pages deploy`) el
  comando «delega a la última versión de Cloudflare Pages, ahora parte de Workers»: instala
  `wrangler` y `@cloudflare/vite-plugin` como devDependencies, reescribe `package.json`,
  `vite.config.ts` y `.gitignore`, y crea un `wrangler.jsonc`. Eso no es lo que queremos en un
  sitio estático, así que los comandos de abajo fijan `wrangler@3.112.0`.

## Iniciar sesión en Cloudflare

Una sola vez por máquina; abre el navegador y espera la confirmación (vence en unos dos minutos):

```bash
npx --yes wrangler login
```

La credencial queda guardada y la usan tanto wrangler 4 como wrangler 3.

## Publicar

```bash
npm run build
npx --yes wrangler@3.112.0 pages deploy dist --project-name zirkus-stunden --branch main --commit-dirty=true
```

Cada corrida imprime la URL del deploy (`https://<hash>.zirkus-stunden.pages.dev`); la URL estable
es siempre:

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

`--commit-dirty=true` evita que wrangler frene cuando el árbol de trabajo tiene cambios sin
commitear (por ejemplo, un build recién hecho). `--branch main` publica en producción; sin eso
el deploy queda como preview.

## Crear el proyecto (ya hecho, sólo si hubiera que rehacerlo)

El proyecto `zirkus-stunden` se creó con wrangler 3, sin tocar el repo:

```bash
npx --yes wrangler@3.112.0 pages project create zirkus-stunden --production-branch main
```

Después de un cambio, alcanza con volver a publicar. Cada deploy lleva su propio `sw.js` (cambia
cuando cambian los archivos), así que al abrir la app con red el service worker nuevo reemplaza al
anterior y borra la caché vieja. Si el teléfono todavía muestra la versión anterior, cerrá y abrí la
app.

## Verificación hecha (2026-11-28)

- `GET /` y `GET /app` → `200 text/html` con `<title>Zirkus-Stunden</title>` (el `_redirects`
  sirve `index.html` en la ruta profunda).
- `GET /manifest.webmanifest` → `200 application/manifest+json`; `GET /sw.js` →
  `200 application/javascript`; `GET /icon-512.png` → `200 image/png`.
- En el navegador, en `https://zirkus-stunden.pages.dev/app`: contexto seguro, service worker
  `activated` con scope raíz, caché `zirkus-stunden-<hash>` con 7 entradas, 42 celdas del mes y la
  barra «SportJugend e.V.».
- Con la red emulada en offline (CDP) y recargando `/app`: la app vuelve a cargar con la barra y
  las 42 celdas desde la caché.

## Notas

- Sin HTTPS no hay instalación ni caché offline: el origen `http://192.168.x.x` del modo
  dispositivo sirve para probar, no para instalar (ver `docs/modo-dispositivo.md`).
- Los datos siguen en el navegador del teléfono (`localStorage`): publicar una versión nueva no
  los toca.
- No commitees `wrangler.jsonc` ni las devDependencies que agrega `wrangler@4`: este proyecto se
  publica como sitio estático de Pages.
