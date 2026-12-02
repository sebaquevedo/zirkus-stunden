# Auth y landing — Google, Apple, Facebook, email y magic link

Acceso real con cuentas (quién es dueño de cada dato) y una página pública que presente la app. El
proveedor elegido es **Supabase Auth** (Google/Apple/Facebook + email y magic link) sobre **Supabase
Postgres** con RLS; la app ya tiene los datos detrás de `DataStore`, así que el cambio de "local" a
"Supabase" no toca la UI. Sin claves todavía: se implementa el `AuthProvider` real y un adaptador
local para desarrollar, y se activa cambiando una línea.

Guía operativa de configuración: `docs/auth-supabase-setup.md`.

## Specs

**S1** — Métodos de acceso: Google, Apple, Facebook, email con contraseña y magic link.
> "google apple facebook email y magic link"

**S2** — Landing pública completa.
> "Landing pública completa (recomendado)": hero, qué resuelve, cómo funciona, para quién, CTA.

**S3** — Login y logout visibles en la app.
> "le creamos el login y diseñamos el login/logout? tanto las vistas de login como el landing page? mas el login de google y de redes sociales?"

**S4** — Configuración guiada de los proveedores.
> "no tengo pero me daras el paso a paso para hacerlo en supabase google auth y todos los demas proveedores"

**S5** — Apple y Facebook aparecen en la UI aunque sus claves lleguen después: botón visible y, si el
proveedor no está configurado, deshabilitado con la leyenda "Próximamente" (nunca un error crudo).

## Tasks

| ID | Specs | Tarea | Commit |
| --- | --- | --- | --- |
| T1 | S1 S3 | `AuthProvider` + adaptador local con sesión simulada y banderas de rol | `feat(auth): provider interface and local session` |
| T2 | S1 | Adaptador Supabase (PKCE, OAuth, password, magic link, logout) | `feat(auth): supabase adapter` |
| T3 | S2 | *Landing* público: hero, qué resuelve, cómo funciona, para quién, CTA | `feat(landing): public page` |
| T4 | S3 | Rutas `/login`, `/signup`, `/auth/callback` y guardas de sesión | `feat(auth): login, signup and callback routes` |
| T5 | S3 | Menú de cuenta en la barra con **Salir** | `feat(auth): account menu with sign out` |
| T6 | S1 S5 | Botones de proveedores con estado "Próximamente" y mensajes de error claros | `feat(auth): provider buttons and errors` |
| T7 | S4 | `docs/auth-supabase-setup.md` con el paso a paso de cada proveedor y RLS | `docs(auth): supabase setup guide` |
| T8 | S1 | Tests del provider, guardas y textos; verificación en navegador | `test(auth): provider and route guards` |

## Log

**L1** — Pedido del usuario:
> "ok, le creamos el login y diseñamos el login/logout? tanto las vistas de login como el landing page? mas el login de google y de redes sociales?"

**L2** — Decisiones: proveedores **Google + Apple + Facebook + email con contraseña + magic link**;
landing **completa**; sin claves de Supabase todavía → adaptador local + guía paso a paso.

**L3** — Contexto de plataforma ya verificado: Supabase Free = 500 MB, 50k MAU, 2 proyectos, pausa a los
7 días de inactividad; Google OAuth es el camino más corto; Apple requiere cuenta paga y Facebook,
revisión de permisos.

**L4** — Diseño: artboards `06-acceso.html` (split marca + formulario: Google, Apple, Facebook con
"Próximamente", email+contraseña y bloque de enlace mágico) y `07-landing.html` (nav, hero con mock de la
app, problema con la hoja real, tres pasos, para quién, CTA y pie). Ambos en el manifiesto del diseño.

**L5** — Compliance Alemania (pedido: "debemos ser sumamente estrictos con la legislacion y la privacidad de datos en alemania... para los terminos y condiciones debemos tener el compliance en orden... iras a internet a leer"). Se investigó con fuentes primarias y quedó documentado en `docs/compliance/alemania-baseline.md`: inventario real de datos personales, roles y base legal, obligaciones verificadas (§ 5 DDG vigente desde 14.05.2024, § 25 TDDDG sobre localStorage y su excepción de "unbedingt erforderlich", Art. 13/30/32/33, DPA y región Fráncfort de Supabase, § 38 BDSG), gaps de producto (falta `/impressum`, `/datenschutz`, exportación y borrado de cuenta) y checklist previo a operar con datos de terceros. Nota: búsquedas sobre § 38 BDSG, Widerrufsrecht y plazos de conservación quedaron bloqueadas por rate limit del buscador; figuran como pendientes de verificación.

**L6** — Avatar/cuenta (pedido: "como usaremos los datos que nos da el provider para un icono del usuario... consumir la imagen del perfil? y su nombre"). Diseño en `08-cuenta.html` (agregado al manifiesto): avatar en la barra entre reemplazos y tema, orden de imagen `avatar_url` → `picture` → iniciales → icono genérico, iniciales máx. 2 letras sobre `--accent-soft`, menú de cuenta con avatar grande + nombre + email + chip del proveedor + Ajustes/Impressum/Datenschutz + Cerrar sesión (hoja inferior en móvil, popover en ≥720), y reemplaza el bloque "Cuenta" de Ajustes. Login Google ya funcionando (sesión `sb-…-auth-token` verificada, datos por UUID).
