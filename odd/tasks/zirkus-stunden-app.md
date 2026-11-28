# Zirkus-Stunden — app real (artboard 01)

Stack nuevo, sin código previo: SPA/PWA en Vite + React + TypeScript, datos locales tras un repositorio sustituible, deploy estático en Cloudflare Pages y Supabase (Auth + Postgres) cuando llegue el login. Artboard de referencia: `design/zirkus-stunden/01-semana-toque.html`.

## Specs

**S1** — Visual: implementar el artboard como spec visual, mapeando sus partes a componentes y estilos reales, sin copiar el HTML del artboard.
> "Implement it in the project's real stack. Use the artboard as the visual spec: map its parts to the project's existing components and styles, and do not copy the artboard HTML verbatim."

**S2** — Cuentas: el diseño de datos debe permitir registro y propiedad de la información, con login social/Google rápido.
> "necesitamos al menos control de cuentas de usuario para que se puedan registrar a quien pertenece cada informacion, usa la que lo tenga y donde podamos ademas implementar login de red social o de google rapidamente"

**S3** — Datos de esta versión: locales, detrás de un repositorio sustituible; Supabase entra después sin cambiar UI ni tipos.
> "Local ahora, Supabase después (recomendado)"

**S4** — Repositorio git dentro del proyecto, con rama de trabajo y commits por unidad.
> "Inicializar git en SportJugend/"

**S6** — Excel de salida: la app genera el archivo `.xlsx` **idéntico** a `Abrechnung ÜL-Geld 2026.xlsx` (hoja `Tabelle1`: filas = día del mes 1–31, columnas = `Jan. … Dez.` + `Bemerkung`, fila `Ges.` al final, avisos y pie del club), descargable, con las horas registradas en la app por mes; los meses sin datos quedan vacíos. Decidido por el usuario (2026-11-28): salida = «Archivo .xlsx descargable, idéntico al original»; contenido = «Horas registradas en la app, por mes».

**S7** — Uso en el teléfono: la app se abre directo en el teléfono, sin login, sin Supabase y sin conexiones extra; los datos viven en el propio dispositivo.

**S8** — Horas a medida: el diálogo del día ofrece, además de las cantidades por defecto (1, 1,5, 2 y 3 h), una fila para escribir cualquier cantidad de horas con números; la cantidad escrita queda seleccionada como el resto de las opciones y se puede volver a cambiar.

**S9** — App instalable en el teléfono: la app se publica en un origen HTTPS (Cloudflare Pages, decidido por el usuario) con manifest, iconos y service worker, de modo que se instale en la pantalla de inicio y abra sin red, con los datos en el propio dispositivo. Incluye un icono de app diseñado en el canvas (direcciones a elección del usuario) y la guía de deploy.

**S10** — Mes en «A recibir» (pedido literal):
> "en el a recibir, indicale el mes tambien? dale un label del mes"

La cifra de dinero del período lleva el mes al que corresponde ese monto, junto al label «A recibir»: en las vistas Día y Mes es el mes del día/mes visible, y en la vista Semana es el mes con más días de la semana visible (así una semana que cruza de mes no miente sobre a qué liquidación pertenece).

**S5** — Comportamiento heredado del artboard (todos los comentarios aplicados): mes/semana/día con un selector; flechas de período; horas y tarifa destacadas; "hoy" real; engranaje; idioma es-CL/de/en con banderas; encargado + teléfono con WhatsApp; hoja del día con chips y "No puedo asistir" (profesores disponibles con horario y teléfono, sin distancia, mensaje corto de WhatsApp que pide confirmación); reemplazos con estados **Pendiente**/**Confirmado** (`requested` → `taken`), aceptación solo del profesor, cancelación solo mientras está pendiente; historial con badge de una línea y colores de estado; la asociación no se repite en el historial.

## Tasks

| ID | Specs | Tarea | Commit |
| --- | --- | --- | --- |
| T1 | S4 | Scaffold Vite + React + TS + Vitest, tokens del artboard, git init + rama | `chore: scaffold vite react app` |
| T2 | S5 | Dominio puro: claves de día UTC, períodos, totales, transiciones de reemplazo | `feat(domain): day keys, periods and totals` |
| T3 | S5 | i18n es-CL/de/en con `Intl`, dinero `de-DE` EUR | `feat(i18n): es-cl, de and en` |
| T4 | S3 | Persistencia local versionada + seed de datos reales | `feat(store): local persisted store` |
| T5 | S1 S5 | Barra superior, cabecera de período y selector de vista | `feat(shell): org bar and period header` |
| T6 | S1 S5 | Vistas Mes / Semana / Día | `feat(calendar): month, week and day views` |
| T7 | S1 S5 | Hoja del día: horas, "No puedo asistir", profesores y preview de WhatsApp | `feat(day-sheet): hours and cover request` |
| T8 | S1 S5 | Hoja de reemplazos con estados y vista del profesor | `feat(replacements): requests and teacher view` |
| T9 | S1 S2 S5 | Ajustes, historial, verificación en navegador | `feat(settings): org settings and history` |
| T10 | S5 | Avatar de cuenta y menú según `08-cuenta.html`: botón en la barra, orden de imagen `avatar_url` → `picture` → iniciales → icono, menú con identidad + Cerrar sesión (hoja en móvil, popover en ≥720) | `feat(account): avatar in the org bar and account menu per artboard 08` |
| T11 | S7 | Modo dispositivo: sin Supabase la app abre directo (sin login), servidores `dev`/`preview` en la red local para el teléfono | `feat(app): open directly without auth and serve on the local network` |
| T13 | S8 | Fila de horas a medida en el diálogo del día (artboard `09-horas-custom.html` y luego la app) | `feat(day-sheet): custom hours row` |
| T14 | S9 | Icono de app (artboard `10-icono.html`) + manifest, iconos, service worker y guía de deploy en Cloudflare Pages | `feat(pwa): installable app icon and offline shell` |
| T12 | S6 | Salida `.xlsx`: escritor zip sin dependencias, plantilla de `Tabelle1` copiada del original, horas por día y mes, `Bemerkung` y `Ges.`, descarga desde la app | `feat(output): generate the identical monthly excel sheet` |
| T15 | S9 | Publicación real en Cloudflare Pages: login, proyecto Pages, deploy de `dist/` y verificación en vivo (HTTPS, service worker, `/app`, offline) | `docs(deploy): publish to Cloudflare Pages` |
| T16 | S10 | Mes junto a «A recibir»: función pura del mes del período, label en `Totals` y estilos | `feat(period): month label on the money to receive` |
| T17 | S11 | Zoom del icono: menos crema alrededor, marca al 74 % × 83 %, maskable al 98 % del radio seguro, PNG regenerados | `feat(pwa): bigger app icon with less padding` |

## Log

**L1** — Pedido original:
> "Implement the design artboard design/zirkus-stunden/01-semana-toque.html — Artboard: design/zirkus-stunden/01-semana-toque.html, Title: Semana a un toque, Tradeoff: Registrar cuesta dos toques y el mes entero entra en una pantalla; un solo selector abajo cambia entre día, semana y mes y las flechas junto al título mueven el período. Se pierde detalle por clase (horario, grupo, notas largas). Implement it in the project's real stack. Use the artboard as the visual spec: map its parts to the project's existing components and styles, and do not copy the artboard HTML verbatim. Report progress with the gentle_design tool: action "handoff", target "zirkus-stunden/01-semana-toque.html", status "in_progress" when you start; status "implemented" when it is done, with previewUrl set to the running app's loopback URL (localhost, 127.0.0.1 or [::1]) when one is running, so the canvas can compare it with the artboard. This design is not linked to an ODD feature document: size it under the project's ODD rules as usual. This handoff itself commits nothing."

**L2** — El proyecto no tenía código ni stack; se preguntó y el usuario eligió: deploy con cuentas/login social (se resolvió Cloudflare Pages + Supabase Auth/Postgres para la fase 2), datos locales ahora, repo git en `SportJugend/`.

**L3** — Verificación de plataforma: Supabase Free = 500 MB DB, 50k MAU, 2 proyectos, pausa tras 7 días de inactividad; Cloudflare Pages = hosting estático gratis e ilimitado. Neon Free = 1 GB sin pausa pero sin auth.

**L4** — Implementación (commits en `feat/zirkus-stunden-app`): `09b7984` dominio con tests, `cfee843` i18n, `6a3c5a9` store local con datos reales de la hoja, `cdb08fb` tokens + primitivas + vistas, `efb0e4b` hojas (día/reemplazos/ajustes/pickers) y wiring. Verificado en el navegador (390×844, claro/oscuro, es/de): registrar horas actualiza totales y día, solicitud de reemplazo con preview de WhatsApp, aceptación desde la vista del profesor, estados en calendario e historial, ajustes con el resumen del mes y del año real, persistencia tras recargar. `npm test` = 41 tests verdes, `tsc --noEmit` limpio, `vite build` OK. Deploy pendiente (Cloudflare Pages) y fase 2 de cuentas (Supabase Auth + Postgres) fuera de este slice.

**L5** — Responsivo (pedido: "tienes que presentar un diseño para todas los tamaños de dispositivos o volver responsivo el diseño que ya tenemos" + "la version mobile, la dejas como originalmente estaba"). Reglas por ancho, sin tocar móvil:

- **0–719 px** (móvil): idéntico al artboard 01. Una columna, `.period` con título + cifras + selector, un único scroller con el historial adentro, acción fija abajo, diálogos como hoja inferior. Medido a 390×844 y comparado con el artboard: app 390×844, período 166, cifras 56, selector 358, calendario 366, acción 73, celda 49×52, primario 366×50 — **mismas cifras**.
- **720–1099 px**: barra compacta (pill de 300), `.period` y `.scroll` en dos columnas centradas `640 + 340` con gap 24; cifras en tarjeta y selector en la columna derecha, historial en panel fijo (`position: sticky`), acción alineada a esa columna; celdas `min-height: 68px` sin `aspect-ratio`; diálogos **centrados** (520 px) en lugar de hoja inferior.
- **1100+ px**: mismas piezas con `720 + 380`, título 24, cifras 30/22 y celdas `min-height: 72px`.

Arreglo de base necesario: `body` era `flex` y `#root` se encogía al contenido (la app medía 351 px en un viewport de 390). Ahora `body` es bloque y `#app` centra con `margin-inline:auto`, así el 100% resuelve contra el viewport.

Verificado con ego-browser: 390 (paridad con el artboard), 360, 834, 1024 y 1280; sin overflow horizontal en ninguno; diálogo centrado a 1280 (520 px, x=380); 41 tests verdes, `tsc` limpio, build OK. Nuevo artboard `05-responsivo.html` con los tres tamaños (container queries + frames a escala) y las reglas por ancho.

**L6** — Regla de borrado (pedido: "lo de sin clase o borrar debe ocurrir solo cuando ya tiene una clase en ese dia que ha tappeado/clickeado"). `canClear(entry)` en `src/domain/entries.ts` (testeado); el chip "Sin clase / borrar" se renderiza **sólo si el día ya tiene horas**, tanto en la hoja del día como en la vista Día. Deja de ser un estado presionado: es una acción. Verificado: día sin horas → 4 chips; con 2 h → 5 chips y el chip borra y desaparece; 42 tests verdes.

**L7** — Acción a la vista en laptop (pedido: "en la version de laptop puedes subir un poco el calendario? para no tener que scrollear a buscar el boton de registrar hoy? o sube el boton justo arriba del calendario?"). Desde 720 px el botón vive en la columna derecha, **arriba del calendario** (`.rail-action`, junto al selector de vista) y el dock inferior se oculta; el calendario gana esa altura. Además, regla para laptops bajas (`min-width:720` + `max-height:760`): celdas 52 px, cabecera compacta. Verificado sin scroll en 1024×768, 1280×720, 1366×768 y 1440×900 (pageH = viewportH) con el botón entre y=170 e y=259. Móvil intacto: dock abajo, `.rail-action` oculto, 390×844 sin scroll.

**L8** — Cajas del día más grandes en la vista Mes (pedido: "crece la caja del dia en la vision de mes"). Desde 720 px la grilla del mes ocupa la altura disponible: `grid-template-rows: auto repeat(6, minmax(64px, 1fr))` (76 px en ≥1100, 54 px en laptops bajas) y `.scroll` pasa a `flex: 1 1 auto` con `align-content: stretch`. Medido con ego-browser: 1024×768 → 85×71, 1280×720 → 115×65, 1440×900 → 137×81, 1920×1080 → 190×101, sin scroll en ningún caso (`pageH == viewportH`). Móvil intacto (49×52, artboard).

**L9** — Ajustes de la vista Mes (pedido: "pero en su alto y no en su ancho, los botones de dia semana y mes deben quedar arriba del calendario en versiones mas grandes igual que en mobile, traduce el mensaje de desarrollado con amor por devconcept.cl en los idiomas disponibles solo no traduces el enlace"). (1) Las cajas del día crecen **en alto** (filas `1fr` con piso 64/76/54 px) y el ancho deja de estirarse sin límite: el `app` tope 1440 px centrado, así a 1920 la celda queda 122×97 en vez de 190×101. (2) El selector Día·Semana·Mes pasó a la columna del calendario, **justo encima de la grilla** (`.period-views`, máx 420 px), igual que en móvil; la columna lateral queda con cifras e historial. (3) La firma se traduce con `credit` en `Messages`: «Desarrollado con ♥ amor por» / «Mit ♥ Liebe entwickelt von» / «Developed with ♥ love by», siempre con el enlace `DevConcept.cl` sin traducir (app y landing).

**L10** — T10 cerrada: avatar y menú en `ead8cbe` (`feat(account): avatar in the org bar and account menu per artboard 08`, 5 archivos, 315 líneas), con el plomo de sesión (`avatarUrl`/`provider`) en los dos adaptadores de auth; verificado por DOM a 1280 y 390, 47 tests verdes, `tsc` limpio, `vite build` OK.

**L11** — Excel de salida (pedido literal):
> "te pasare un archivo que es donde los resultados de esta aplicacion deben aterrizar a final de mes para ser enviados, es el formato original de excel, es el excel que esta en este directorio D:\documentos\trabajo\sportjugend, y deberiamos hacer una hoja identica, aun no llenada por mes."

Relevado del original `Abrechnung ÜL-Geld 2026.xlsx`: A4 vertical, hoja `Tabelle1` con meses `Jan.…Dez.` en B1:M1, `Bemerkung` en N1, días 1–31 en A2:A32, horas por día/mes en B2:M32, `Ges.` en A34 con totales por mes, fila 35 de importe vacía, avisos en A36/A38/A39 y pie del club en A41/A42; filas de 12,75 pt, Verdana 11 en cabeceras, Arial 10 en el resto, borde fino con marco medio. `Tabelle2` y `Tabelle3` del original están completamente vacías (no son la hoja). Decisión del usuario: archivo descargable idéntico + horas registradas por mes, meses sin datos vacíos.

**L12** — Uso en el teléfono (pedido literal):
> "y simplifiquemos, quiero poder correr la app en mi telefono sin mas conexiones complejas, ni login ni suabase ni nada de eso"

Alcance: sin variables de Supabase la app entra directa al espacio de trabajo con un usuario local estable (los datos siguen en el `localStorage` del dispositivo) y los servidores `dev`/`preview` escuchan en la red local para abrirla desde el teléfono. La capa Supabase queda en el repo, inactiva sin entorno.


**L13** — T11 cerrada en `96e0e4d` (`feat(app): open directly without auth and serve on the local network`): sin `VITE_AUTH_MODE=supabase` la app arranca en modo dispositivo (auth local, ruta directa a `/app`, sin botón de cuenta ni «Cerrar sesión»), `vite.config.ts` escucha en toda la red (`host: true`) y `docs/modo-dispositivo.md` explica abrirla en el teléfono. Verificado con ego-browser contra `http://192.168.2.215:5173`: `path=/app`, sin formulario de acceso, `SportJugend e.V.` en la barra, ajustes sin bloque de cuenta, claves `zirkus-stunden/data` + `zirkus-stunden/lang` y datos intactos tras recargar. 49 tests verdes, `tsc` limpio, build OK.

**L14** — T12 cerrada: `feat(output): generate the identical monthly excel sheet`. Generador propio en `src/features/abrechnung/` (zip "store" + CRC-32 sin dependencias), plantilla `Tabelle1` del original como asset (`template/sheet.xml` más estilos, tema, sharedStrings, workbook y content-types sin las hojas vacías `Tabelle2/3` ni los restos de Google) y bloque «Salida · Excel» en Ajustes con el botón de descarga y los textos es/de/en. Reglas: hora cargada → celda del mes y del día (fila = día + 1, columnas B–M = enero–diciembre), `Bemerkung` en la columna N de la fila del día con el formato del original («Freitag 16: Vertretung Franziska»), total por mes en la fila `Ges.` y meses sin horas vacíos. Verificado: 60 tests verdes (11 nuevos, incluido el cotejo celda por celda y de estilos contra la estructura del archivo original), `tsc` limpio, build OK; el archivo descargado desde la app (68 134 B) es idéntico byte por byte al generado en Node (md5 `f7b1d53799c486e838419f25b7ab6bb1`), `unzip -t` sin errores, 9 partes OOXML bien formadas y los valores esperados en `K3`, `K17`, `K30`, `K31`, `K34`, `M6`, `M34`, `N17`.

**L15** — Horas a medida (pedido literal):
> "necesitamos añadirle un boton al dialogo que se abre , lanzate un gentle-design, este boton deberia permitirme añadir mas horas, hasta ahora solo tenemos unas para elegir por default, dale una linea mas donde pueda añadir custom osea, meter numeros"

Alcance: `DaySheet` (hoja que abre al tocar un día) suma una fila de cantidad libre — campo numérico decimal con confirmación — junto a los chips 1 / 1,5 / 2 / 3 h y al chip de borrado; la cantidad cargada se marca igual que un preset. Diseño en `design/zirkus-stunden/09-horas-custom.html`; la vista Día del calendario no cambia en esta tarea.

**L16** — T13 implementada desde el artboard `09-horas-custom.html` (handoff `implemented`, preview `http://127.0.0.1:5173`): quinto chip `+` en la fila del diálogo que abre un grupo en su propia línea (campo decimal de 52 px con sufijo «h», `Guardar`, ayuda siempre visible) con la regla pura en `src/features/hoursDraft.ts` (coma o punto, 0,5–12 h, paso 0,5; errores `empty` / `not-a-number` / `out-of-range` / `not-half-step`) y 7 tests. Cuando el día tiene una cantidad que no es preset, el mismo chip la muestra presionada. Verificado en navegador: `15` → «Entre 0,5 y 12 h.» con el valor conservado y el grupo abierto; `2,3` → «En pasos de 0,5 h.»; `2,5` + Enter → guarda, cierra la hoja, el mes pasa a `2,5 h` / `37,50 €` y al reabrir el día el chip muestra `2,5 h` presionado junto a «Sin clase / borrar». 67 tests verdes, `tsc` limpio, build OK. Comentario del canvas `up80xmpf` aplicado: el recorte 1:1 del diálogo con el grupo abierto aparece en oscuro como primera pieza del tablero (constructor `detailFigure` reutilizado con ids únicos).

**L17** — App al teléfono (decisión del usuario, 2026-11-28): publicar en **Cloudflare Pages** con manifest, iconos y service worker para que quede instalable y abra sin red; los datos siguen en el teléfono. Contexto técnico relevante: un origen `http://192.168.x.x` no es contexto seguro, así que instalar y funcionar sin red exige HTTPS.

**L18** — Icono (pedido literal):
> "vale le diseñamos un icono en el gentle-design?"

Alcance: artboard con direcciones de icono de app en el lenguaje del proyecto (monograma «Z», motivo de circo, marca de calendario), a 180/120/60/32 px, sobre claro y oscuro, con prueba de zona segura para iconos *maskable*; después de que el usuario elija, se rasterizan los PNG en `public/` y se cablean manifest y service worker.

**L19** — T14 (icono): artboard `design/zirkus-stunden/10-icono.html` con tres direcciones — A monograma «Z» (más dos variantes: Z de tres trazos y Z en contrafondo), B marca de horas (tres barras 1 · 1,5 · 2), C aro de circo —, cada una a 180/120/60/32 px sobre crema y casi negro, prueba de máscara *maskable* (círculo r 204,8 = 40 %), dos tiras de pantalla de inicio con vecinos neutros, el compromiso y las notas de producción (512×512, márgenes 124/104/68, radio 115 para `purpose: any`, los cuatro PNG y el par `theme_color` #f7f4ee / #0f1312). Contraste medido: A y B 14,61:1 sobre el tile, C 4,57:1. Sin rasterizar y sin tocar `src/` ni `public/`: falta la elección del usuario; las otras dos quedan como alternativas.

**L20** — Segunda vuelta del icono (pedido literal):
> "estan muy aburridos, usa algo de circo y calendario"

Rechazadas las tres direcciones del artboard 10 por demasiado sobrias. La vuelta nueva tiene que mostrar **circo y calendario a la vez**: silueta grande y reconocible, color del sistema (acento/ink/crema), nada de tipografía ni números dentro del icono (no sobreviven a 32 px), máximo dos ideas en una. Candidatas a explorar en `design/zirkus-stunden/11-icono-circo.html`: carpa sobre celda de día, aro-partidor de la semana con un día marcado, y celda de día con check + confeti.

**L21** — Segunda vuelta del icono en `design/zirkus-stunden/11-icono-circo.html` (1055 líneas): **D** carpa de pico 90,84° con 5 franjas sobre una celda de día crema de 180 px (alero 276 > celda 180 para no leerse «casa»), **E** aro de pared 56 px partido en 7 segmentos de 42,43° con hueco de 9° y el de las doce en ámbar, **F** celda de 264 px con tilde de trazo 72 y cuatro papeles de confeti. Todas con 180/120/60/32 reales sobre crema y casi negro, máscara r 204,8 + velo, tira de pantalla de inicio con vecinos neutros, construcción, tarjeta Promete/Renuncia/Se rompe, tabla de contraste WCAG medida (mínimo 3,46:1; el borde de D/E sobre casi negro 1,08:1, declarado) y sección «Qué mirar a 32 px». Verificado por auditoría numérica (31 PASS / 3 FAIL corregidos: radio de D 181,8, confeti de F a 26 px del tilde, redondeos de las franjas) y por montaje simulado sobre los 13 hosts. Sin renderizar en navegador y sin rasterizar: la lectura visual la decide el usuario.

**L22** — T14 cerrada: `feat(pwa): installable app icon and offline shell`. Icono elegido por el usuario (Gemini, «carpa dentro de la hoja de calendario con argollas»), vectorizado a `design/zirkus-stunden/icono-svg.svg` (viewBox 1024, tres colores, geometría medida del raster: hoja 235–789 × 236–810, borde 24, banda 260–360, argollas 54×130 r27, punta 421,5, alero 550, base 712) y rasterizado desde el SVG a los cuatro PNG (512, 192, apple-touch 180, maskable al 84 % sobre crema, todos RGB sin alfa y esquinas `#f7f4ee`). Diferencia medida contra el raster: 0,39 % de píxeles, sin corrimiento; argollas y puerta legibles hasta 32 px, solapas separadas hasta 48 px. Instalable: `manifest.webmanifest` (start_url `/app`, 3 iconos), `_redirects` para enlaces profundos en Pages, service worker generado en el build (`src/pwa/serviceWorker.ts` + plugin en `vite.config.ts`, `CACHE_NAME` derivado de los assets) con registro sólo en producción. Verificado en `127.0.0.1:4173`: SW activado con scope raíz, caché `zirkus-stunden-b67baa0e` con 7 entradas y, con `offline: true` por CDP, la app carga en `/app` con la barra y las 42 celdas del mes. 85 tests verdes (18 nuevos), `tsc` limpio, build OK. Guía `docs/deploy-cloudflare.md`; `docs/modo-dispositivo.md` suma «Instalarla en el teléfono». El usuario decidió dejar el vector tal como quedó.

**L23** — T15 cerrada: publicado en **Cloudflare Pages** (https://zirkus-stunden.pages.dev, proyecto `zirkus-stunden`, rama de producción `main`, deploy `056f1005`). Lo que hizo falta y no estaba en la guía: (1) `npx wrangler` aborta sin `--yes` en esta máquina; (2) `wrangler@4` ya no crea proyectos Pages — su `pages project create` «delega a Workers», instala `wrangler` + `@cloudflare/vite-plugin` como devDependencies y reescribe `package.json`, `vite.config.ts`, `.gitignore` y `wrangler.jsonc` (revertido con `git checkout` y `rm wrangler.jsonc`, sin cambios en el repo); (3) el proyecto se creó con `wrangler@3.112.0 pages project create zirkus-stunden --production-branch main` y se publicó con `wrangler@3.112.0 pages deploy dist --project-name zirkus-stunden --branch main --commit-dirty=true`. Verificado: `GET /` y `/app` → 200 `text/html` con `<title>Zirkus-Stunden</title>` (`_redirects` sirve `index.html` en la ruta profunda), `manifest.webmanifest` → 200 `application/manifest+json`, `sw.js` → 200 `application/javascript`, `icon-512.png` → 200 `image/png`; en el navegador sobre HTTPS: contexto seguro, service worker `activated` con scope raíz, caché `zirkus-stunden-b67baa0e` con 7 entradas, 42 celdas del mes y barra «SportJugend e.V.»; con la red emulada offline (CDP) y recargando `/app`, la app vuelve a cargar desde la caché con las 42 celdas. 85 tests verdes, `tsc` limpio, build OK. La guía quedó reescrita con los comandos que efectivamente funcionan y con la advertencia sobre `wrangler@4`.


**L24** — T16 cerrada: `receiveMonth(view, anchor, lang)` en `src/features/periodText.ts` (6 tests en `periodText.test.ts`, RED observado antes de implementar) devuelve el mes corto del ancla en Día y en Mes, y en Semana el mes con más días del rango contando desde el lunes (empate → el mes que cierra, aunque 7 días nunca empatan); `Totals` lo recibe como `monthText` y lo pinta como `<i>` dentro del label de «A recibir», separado por un `·` de `::before` y con `white-space: nowrap`, así el label nunca se parte. Verificado en el navegador sobre `127.0.0.1:5173`: a 390×844 y 1280×800 el label queda en una línea (13 px), `stats` sin desborde (`scrollWidth - clientWidth = 0`) y página sin overflow; en Semana, la semana 26 oct – 1 nov muestra `A recibir · OCT` (seis días de octubre) y 2 nov – 8 nov muestra `A recibir · NOV`; en es/de/en sale `A recibir · nov` (91 px), `Zu erhalten · Nov` (111 px) y `To receive · Nov` (99 px), todas en una línea. 87 tests verdes, `tsc` limpio.

**S11** — Icono con menos aire (pedido literal):
> "mejora el icono, como que esta muy en el centro , quiza puedes remover bastante del blanco que lo rodea y zoomearlo"

La marca del icono deja de flotar en el centro: la hoja de calendario pasa de ocupar 54 % × 61 % del lienzo a 74 % × 83 %, con 13 % de margen a los lados y 8,5 % arriba y abajo, a 512, 192, 180 y 32 px. La variante *maskable* crece hasta el 98 % del radio de la zona segura (círculo r 40 %), sin que el recorte del launcher toque la tinta.

**L25** — T17 cerrada: zoom de la marca sin redibujar geometría. En `design/zirkus-stunden/icono-svg.svg` la tinta queda envuelta en `<g transform="translate(512 512) scale(1.36) translate(-512 -498)">`, que escala 1,36 alrededor del centro real de la tinta (512, 498) y la vuelve a centrar en el lienzo; los comentarios de geometría (hoja 235..789 × 236..810, argollas, carpa, puerta) siguen midiendo en el sistema original y el comentario del grupo deja escrito el resultado (135..889 × 87..937). Rasterizado con `scripts/rasterize-icon.mjs` (nuevo, versionado: usa `sharp`, mide la caja de tinta e imprime márgenes y semidiagonal para poder repetir y auditar la generación): `icon-512.png` (tinta 378×426 px, 17 141 B), `icon-192.png` (142×160), `apple-touch-icon.png` (134×150) y `icon-512-maskable.png` (marca renderizada a 361 px y centrada sobre crema, semidiagonal 201 px contra un radio seguro de 204,8 px = 98 %); `public/icon.svg` es copia del vector. Medido tras el cambio: márgenes 67/43 px en 512 (antes 118/86), la tinta no entra en las esquinas que recorta la máscara *squircle* de iOS (esquina de la caja a 23/15 px del borde del PNG de 180, dentro del círculo de radio 40,3) y a 32 px se leen argollas, banda y carpa. 87 tests verdes, `tsc` limpio, build OK; `dist/` lleva los cuatro PNG nuevos y `icon.svg`.

**L26** — Publicados el label del mes y el icono nuevo (deploy `e7f2e4e1`, https://e7f2e4e1.zirkus-stunden.pages.dev, producción https://zirkus-stunden.pages.dev). Verificado en vivo: los cinco archivos de icono remotos coinciden byte por byte con `dist/` (md5 de `icon-512.png` `dcc409b7`, 17 141 B; `icon-512-maskable.png` `74e02cdb`; `apple-touch-icon.png` `a6b09866`; `icon-192.png` `821bda97`; `icon.svg` `aeb9e21e`), el HTML sirve `assets/index-C7AIWCyO.js` + `index-myL9HYFq.css` (build nuevo), y tras desregistrar el service worker viejo y borrar su caché —el estado de un teléfono que abre la app por primera vez— el navegador registra `zirkus-stunden-c6f61c18` con scope raíz, pinta `A recibir nov` en 91 px de ancho y sirve `icon-512.png` de 17 141 B; con la red emulada offline y recargando `/app`, la app carga desde caché con el label y las 42 celdas.
