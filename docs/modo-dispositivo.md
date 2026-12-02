# Modo dispositivo — abrir la app en el teléfono

La app no necesita cuentas, ni login, ni Supabase: abre directo y guarda todo en el navegador
del propio dispositivo (`localStorage`, clave `zirkus-stunden/data`).

## Desde la laptop, en el teléfono

1. Laptop y teléfono en la **misma red Wi-Fi**.
2. En la laptop:

   ```bash
   npm run dev
   ```

3. Vite imprime dos líneas `Network:`; abrí en el teléfono la que empiece con `192.168.…`:

   ```
   ➜  Network:  http://192.168.2.215:5173/
   ```

4. Para dejarla con el build de producción (más rápido, sin recarga en caliente):

   ```bash
   npm run build
   npm run preview
   ```

   y abrí en el teléfono la `Network:` del puerto `4173`.

Los servidores escuchan en toda la red local (`host: true` en `vite.config.ts`), por eso la IP
de la laptop es alcanzable desde el teléfono. Si el teléfono no abre, casi siempre es el firewall
de Windows bloqueando Node o los dos dispositivos en redes distintas.

## Instalarla en el teléfono

Con la app publicada por HTTPS (ver `docs/deploy-cloudflare.md`), abrí en el teléfono:

```
https://zirkus-stunden.pages.dev
```

1. En Chrome (Android): menú **⋮** → **Añadir a pantalla de inicio**.
   En Safari (iPhone): botón **Compartir** → **Añadir a pantalla de inicio**.
2. Abrí el icono «Zirkus» desde la pantalla de inicio: entra directo, sin barra del navegador.

La primera visita necesita red: descarga la app y la deja en caché. Después abre sin conexión.
Los datos siguen en el navegador de ese teléfono (no viajan a ningún servidor); borrar los datos
del navegador los pierde.

## Qué cambia sin Supabase

- No hay pantalla de acceso: la app entra al espacio de trabajo.
- No se muestra el botón de cuenta ni «Cerrar sesión» (no hay cuenta).
- Los datos son los del dispositivo: cambiar de teléfono o borrar los datos del navegador los pierde.

## Volver a tener cuentas

El acceso con Supabase quedó en el repo pero inactivo. Con las claves cargadas alcanza con pedirlo
explícitamente:

```bash
VITE_AUTH_MODE=supabase
VITE_SUPABASE_URL=…
VITE_SUPABASE_PUBLISHABLE_KEY=…
```

Sin `VITE_AUTH_MODE=supabase` la app sigue en modo dispositivo aunque las claves estén presentes.
