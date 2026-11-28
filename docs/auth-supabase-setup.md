# Supabase Auth — paso a paso (Google, Apple, Facebook, email y magic link)

Guía para dejar el acceso funcionando. La app ya está preparada detrás de un `AuthProvider`
(`src/auth/`), así que cuando existan las claves sólo se cambia la implementación activa.

> **Hoy la app arranca en modo dispositivo**: sin cuentas ni login, con los datos en el navegador
> (ver `docs/modo-dispositivo.md`). Esta guía es para cuando quieras volver a tener cuentas: además
> de las claves hace falta `VITE_AUTH_MODE=supabase`, porque tenerlas cargadas ya no activa el login.

> Tiempos reales: Google + email + magic link ≈ 30 min. Apple exige cuenta de desarrollador paga
> (99 USD/año) y Facebook exige revisión de permisos para producción; se pueden activar después sin
> tocar el código.

---

## 1. Crear el proyecto en Supabase

1. Entrá a <https://supabase.com/dashboard> y creá una organización (plan **Free**).
2. **New project**: nombre `zirkus-stunden`, contraseña de base fuerte (guardala), región
   **Frankfurt (eu-central-1)** — es la más cercana a Dresden.
3. Esperá ~2 min a que aprovisione.

**Dónde están las claves**: Project Settings → API

Supabase renombró las claves: la **publishable** (`sb_publishable_…`) reemplaza a la vieja `anon`, y la
**secret** (`sb_secret_…`) a `service_role`. Los proyectos viejos siguen mostrando `anon`.

- `Project URL` → `VITE_SUPABASE_URL`
- `publishable key` (o `anon`) → `VITE_SUPABASE_PUBLISHABLE_KEY` — es pública, viaja en el bundle.
  **Nunca** la `secret` / `service_role`: esa no sale del servidor.

En el repo, copiá `.env.example` a `.env.local`:

```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_AUTH_REDIRECT=http://127.0.0.1:5173/auth/callback
VITE_AUTH_PROVIDERS=google
```

`.env.local` ya está en `.gitignore`.

**La connection string NO va al front.** `postgresql://postgres:…@db.<ref>.supabase.co:5432/postgres` sólo
sirve para correr migraciones por `psql` o la CLI. Ojo: la conexión **directa es IPv6**; si tu red no tiene
IPv6, usá la **Session pooler** (mismo puerto 5432) que aparece justo debajo en el panel.

**Migraciones, dos caminos** (elegí uno):
1. **SQL Editor** (cero configuración): pegar `supabase/migrations/0001_init.sql` completo → Run.
2. **CLI**: `supabase login` → `supabase init` → `supabase link --project-ref <ref>` →
   `supabase db push`. Requiere la contraseña de la base y conexión IPv4/pooler.

---

## 2. URLs de redirección (Authentication → URL Configuration)

- **Site URL**: `http://127.0.0.1:5173` en desarrollo; tu dominio cuando despliegues.
- **Redirect URLs** (agregá las dos):
  - `http://127.0.0.1:5173/auth/callback`
  - `https://<tu-dominio>/auth/callback`

Sin esto, el OAuth vuelve con `#error=redirect_uri_mismatch`.

---

## 3. Google (el más rápido)

1. <https://console.cloud.google.com/> → creá un proyecto `zirkus-stunden`.
2. **APIs & Services → OAuth consent screen**: tipo **External**, nombre de la app, mail de soporte,
   scopes `email` y `profile`. En “Test users” agregá tu mail mientras la app esté en *Testing*.
3. **Credentials → Create credentials → OAuth client ID → Web application**.
   - **Authorized redirect URI** (exacto): `https://<project-ref>.supabase.co/auth/v1/callback`
     (`<project-ref>` es el subdominio de tu Project URL).
4. Copiá **Client ID** y **Client secret**.
5. En Supabase: **Authentication → Providers → Google** → activar, pegar ambos, **Save**.

En la app el botón “Continuar con Google” dispara
`supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } })`.

---

## 4. Email + contraseña

**Authentication → Providers → Email**: activá *Email* y dejá *Confirm email* encendido
(la app muestra “revisá tu correo” tras registrarse).

Para probar sin SMTP propio, Supabase manda mails con su servidor limitado (pocos por hora y sólo a
direcciones del equipo). Para producción: **Project Settings → Auth → SMTP** con Resend, SendGrid o
Amazon SES, y personalizá las plantillas.

Política de contraseña sugerida: **Authentication → Policies** → mínimo 8, sin exigir símbolos
(mejor UX y fricción justa).

---

## 5. Magic link (sin contraseña)

Es el mismo proveedor Email: la app llama `signInWithOtp({ email, options: { emailRedirectTo } })`.
No hay nada extra que activar; sólo cuidá el SMTP del paso 4 (los enlaces salen por ahí).

---

## 6. Apple (requiere cuenta paga)

1. <https://developer.apple.com/account> → **Certificates, Identifiers & Profiles**.
2. **Identifiers → App ID**: habilitá *Sign in with Apple*.
3. **Services ID** nuevo (p. ej. `cl.zirkus.stunden.web`) → **Configure**:
   - Domains: `<project-ref>.supabase.co`
   - **Return URL**: `https://<project-ref>.supabase.co/auth/v1/callback`
4. **Keys → +**: habilitá *Sign in with Apple*, descargá el `.p8` (se descarga **una sola vez**).
5. En Supabase → **Providers → Apple**: Service ID, Team ID, Key ID y el contenido del `.p8`.
6. El “client secret” de Apple es un JWT que **expira cada 6 meses**: anotá el vencimiento para
   regenerarlo (Supabase lo pide como campo).

---

## 7. Facebook

1. <https://developers.facebook.com/apps> → **Create app** → tipo *Consumer*.
2. **Add product → Facebook Login → Settings**:
   - **Valid OAuth Redirect URIs**: `https://<project-ref>.supabase.co/auth/v1/callback`
   - Client OAuth Login: on · Web OAuth Login: on
3. Copiá **App ID** y **App Secret** → Supabase **Providers → Facebook** → activar.
4. En *modo desarrollo* sólo entran administradores/testers. Para producción: **App Review** del
   permiso `email` + dominio verificado.

---

## 8. Modelo de datos y RLS (lo que da sentido al login)

Cada usuario es dueño de sus datos; los profesores ven sólo sus solicitudes.

```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  created_at timestamptz default now()
);

-- trigger: al registrarse, crear el perfil
create function public.handle_new_user() returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end; $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create table orgs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  name text not null,
  place text, contact text, owner_name text, phone text,
  rate numeric default 0, deadline_day int default 10
);

create table days (
  org_id uuid references orgs on delete cascade,
  day date not null,
  hours numeric,
  note text,
  primary key (org_id, day)
);

create table absences (
  org_id uuid references orgs on delete cascade,
  day date not null,
  teacher_id uuid references auth.users,
  status text not null check (status in ('requested','taken')),
  primary key (org_id, day)
);

alter table orgs enable row level security;
alter table days enable row level security;
alter table absences enable row level security;

create policy orgs_owner on orgs for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy days_owner on days for all
  using (exists (select 1 from orgs o where o.id = org_id and o.owner_id = auth.uid()))
  with check (exists (select 1 from orgs o where o.id = org_id and o.owner_id = auth.uid()));

create policy absences_read_substitute on absences for select
  using (teacher_id = auth.uid()
         or exists (select 1 from orgs o where o.id = org_id and o.owner_id = auth.uid()));

create policy absences_owner on absences for all
  using (exists (select 1 from orgs o where o.id = org_id and o.owner_id = auth.uid()))
  with check (exists (select 1 from orgs o where o.id = org_id and o.owner_id = auth.uid()));
```

Y un índice útil: `create index on absences (teacher_id) where status = 'requested';`

---

## 9. Qué queda del lado de la app (ya escrito en el plan)

- `src/auth/types.ts` — `AuthProvider`: `session()`, `onChange(cb)`, `signInWithPassword`,
  `signUp`, `signInWithOAuth(provider)`, `sendMagicLink`, `signOut`.
- `src/auth/supabase.ts` — implementación real con `@supabase/supabase-js` y PKCE.
- `src/auth/local.ts` — sesión simulada para desarrollar sin claves.
- `src/features/auth/` — `/login`, `/signup`, `/auth/callback`, y el menú de cuenta con **Salir**.

---

## 10. Checklist de verificación

- [ ] `/login` → Google → vuelve a `/auth/callback` → entra a la app con sesión.
- [ ] Recargar la página mantiene la sesión (persistida por `supabase-js`).
- [ ] Crear cuenta con email → llega el correo → confirmar → entrar.
- [ ] Magic link: pedir enlace → abrir desde el mail → sesión iniciada.
- [ ] **Salir** limpia la sesión y vuelve al landing.
- [ ] Con dos usuarios: B no puede leer los días de A (probar `select * from days` desde el SQL editor
      con `set role authenticated; set request.jwt.claims = '{"sub":"<uuid-B>"}'`).
- [ ] Apple/Facebook: sólo si están configurados; si no, sus botones aparecen deshabilitados con la
      leyenda “Próximamente”.

## Límites del plan Free (para decidir con datos)

500 MB de base · 50.000 usuarios activos/mes · 2 proyectos · 5 GB de egress · pausa del proyecto tras
**7 días sin actividad** (se evita con un ping cada 3 días o entrando al dashboard).
