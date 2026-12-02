# Compliance Alemania — base de trabajo (2026-11-13)

> **Borrador interno, no es asesoría legal.** Las fuentes están citadas y fechadas. Antes de publicar
> términos o recolectar datos reales de terceros, esto lo revisa un abogado alemán / Datenschutzbeauftragter.

Contexto: la app opera en **Alemania** (SportJugend e.V., Dresden) y la ofrece **DevConcept**. La versión
actual guarda todo **en el dispositivo** (localStorage); Supabase (Auth + Postgres, región Frankfurt) entra
en la fase de cuentas.

---

## 1. Inventario real de datos personales

Esto es lo que la app trata hoy o va a tratar — nada más:

| Dato | Dónde | Fase |
| --- | --- | --- |
| Email de la cuenta | Supabase Auth | 2 |
| Nombre de la asociación, escuela/sede | perfil / org | 1 (local) |
| Persona de contacto + teléfono (p. ej. Jule) | ajustes de la org | 1 (local) |
| Nombres y teléfonos de profesores de reemplazo | roster | 1 (local) |
| Fechas y horas dictadas, notas de clase | días | 1 (local) |
| Estado de reemplazo (solicitado/confirmado) | ausencias | 1 (local) |
| Idioma y tema elegidos | preferencias | 1 (local) |

**No se tratan** datos de niños, datos de salud, datos biométricos, ni geolocalización (la distancia a los
profesores se quitó justamente por eso). No hay decisiones automatizadas (Art. 22).

## 2. Roles y base legal

- **Titular de los datos**: el profesor que registra sus horas es quien los introduce; la asociación es
  destinataria del entregable.
- **DevConcept** es **responsable** (Art. 4 Nr. 7 DSGVO) de los datos de cuenta y de uso del servicio.
- Si una asociación carga su plantilla de profesores y DevConcept sólo aloja, DevConcept pasa a ser
  **encargado** (Art. 28) → hace falta **AVV** con esa asociación. **Decisión pendiente** con el modelo
  comercial (SaaS propio vs herramienta por cuenta).
- Bases: **Art. 6(1)(b)** (ejecución del contrato: cuenta y registro de horas), **Art. 6(1)(f)** (interés
  legítimo: seguridad y logs, con ponderación documentada), **Art. 6(1)(a)** sólo para lo no necesario
  (analítica, si algún día se agrega).

## 3. Obligaciones aplicables (verificadas con fuente)

### 3.1 Impressum — § 5 DDG
El **TMG fue sustituido por el DDG el 14.05.2024**; el rótulo correcto pasa a ser “Angaben gemäß §§ 5, 6 DDG”.
Obligatorio para servicios digitales operados con fines comerciales: nombre/razón social, dirección postal,
contacto rápido (email y teléfono), representante legal, registro mercantil y USt-IdNr si existen, y
responsable de contenido si aplica. Debe ser **fácilmente reconocible y permanentemente accesible** (un link
“Impressum” en el pie alcanza).
Fuentes: § 5 DDG (gesetze-im-internet), IHK Hanau/Köln (Pflichtangaben, sustitución del TMG).

### 3.2 Cookies y almacenamiento local — § 25 TDDDG (antes TTDSG)
Guardar o leer información en el dispositivo del usuario (cookies, **localStorage**, sessionStorage, píxeles)
requiere **información clara y consentimiento previo**, salvo que sea **“unbedingt erforderlich”** para un
servicio digital **solicitado expresamente por el usuario** (§ 25 Abs. 2 Nr. 2). La norma es tecnológicamente
neutral: alcanza a localStorage igual que a cookies.
Fuentes: § 25 TDDDG; Sächsische Datenschutzbeauftragte (Cookies und Tracking); BfDI; DSK
Orientierungshilfe Digitale Dienste.

Aplicación a esta app:
- **Sesión de login**: estrictamente necesaria → exenta.
- **Idioma y tema**: el usuario los elige explícitamente; se pueden sostener como funcionalidad solicitada
  (documentarlo), pero es el punto que un DSB puede cuestionar. Alternativa conservadora: banner de
  consentimiento por categorías.
- Analítica o cualquier píxel: **requiere consentimiento previo** → hoy no existe y no se agrega sin banner.

### 3.3 Información al interesado — Art. 13 DSGVO
Datenschutzerklärung con: identidad y contacto del responsable, fines y bases legales por tratamiento,
destinatarios, transferencias a terceros países y su fundamento, plazos de conservación, derechos
(Art. 15–21), derecho a reclamar ante la autoridad de control (en Sajonia: **Sächsische Datenschutz- und
Transparenzbeauftragte**), y la inexistencia de decisiones automatizadas.

### 3.4 Registro de actividades — Art. 30 DSGVO
Verzeichnis von Verarbeitungstätigkeiten. La excepción para <250 empleados **no** aplica cuando el
tratamiento es parte de la actividad habitual y no ocasional, como aquí.

### 3.5 Seguridad — Art. 32 DSGVO
TOMs documentadas. Hoy: datos sólo locales, sin transferencia. Fase 2: TLS, RLS por fila (ya diseñado),
gestión de claves del proveedor, backups, principio de mínimo privilegio.

### 3.6 Encargados y transferencias — Art. 28 y 44 ff.
Supabase actúa como **encargado/subencargado** con **DPA estándar**; publica **lista de subprocesadores**
(actualizada 2026-10-12) con aviso de cambios y ventana de objeción; permite elegir **región primaria
UE (Fráncfort, Irlanda, París, Estocolmo)** donde viven Postgres, Auth y Storage, con backups en la misma
región. Para el proveedor matriz en EE. UU. hay que archivar el fundamento de transferencia (DPF o SCC).
Fuentes: Supabase DPA, Subprocessor List, Data Residency FAQ, guía GDPR de Supabase.

### 3.7 Brechas de seguridad — Art. 33/34
Proceso y plantilla de notificación a la autoridad en **72 h** y a los afectados cuando haya alto riesgo.

### 3.8 Delegado de protección de datos — § 38 BDSG
Obligatorio a partir de **20 personas** que tratan datos personales de forma automática de manera constante.
DevConcept es una persona → **probablemente no obligatorio**, pero hay que **verificar el umbral vigente y
documentar la decisión** (pendiente, ver §7).

### 3.9 Contrato con consumidores — §§ 312i, 355, 356 BGB
Si el servicio se ofrece a particulares: información precontractual (BGB § 312i), **Widerrufsrecht** de 14
días y su extinción en servicios digitales con consentimiento expreso e inicio del servicio (§ 356 Abs. 5).
Si el cliente es siempre una asociación (B2B), el régimen es distinto → **decisión pendiente** B2B vs B2C.

### 3.10 Conservación
Plazos de retención: las horas facturadas suelen caer bajo deberes de conservación contable alemanes
(§ 147 AO / § 257 HGB, 6–10 años). Hay que fijar plazo por tipo de dato y reflejarlo en el borrado de cuenta
(¿se conservan las horas y se borra la cuenta? **decisión pendiente con el asesor**).

## 4. Qué le falta a la app para cumplir

| Gap | Impacto | Acción |
| --- | --- | --- |
| No hay `/impressum` | § 5 DDG | Publicar página con datos reales |
| No hay `/datenschutz` | Art. 13 | Publicar política en DE + ES/EN |
| Links del landing/login apuntan a `#` | Info al usuario | Enlazar a las dos páginas |
| Sin exportación ni borrado de cuenta | Art. 15/17/20 | Botón en ajustes + endpoint/export JSON |
| Sin registro de consentimiento | § 25 TDDDG (si se agrega analítica) | CMP simple + log de aceptación |
| DPA de Supabase sin aceptar | Art. 28 | Aceptar y archivar versión + subprocesadores |
| Sin VVT ni TOMs escritas | Art. 30/32 | Documentos internos |

## 5. Checklist antes de operar con datos reales de terceros

- [ ] Datos reales del Impressum (nombre, dirección en Dresden, email, teléfono, USt-IdNr si existe).
- [ ] `Impressum` (§ 5 DDG) publicado y enlazado desde el pie de la app, el landing y el login.
- [ ] `Datenschutzerklärung` (Art. 13) en alemán (obligatorio) y en español/inglés (cortesía).
- [ ] Rol definido (responsable vs encargado) y AVV modelo para asociaciones.
- [ ] DPA de Supabase aceptado, con versión y lista de subprocesadores archivadas.
- [ ] Fundamento de transferencia documentado (DPF/SCC) para el proveedor en EE. UU.
- [ ] VVT (Art. 30), concepto de borrado y plazos de conservación.
- [ ] TOMs (Art. 32) por escrito.
- [ ] Proceso de brecha con plantilla y contactos.
- [ ] Decisión sobre § 38 BDSG documentada.
- [ ] Aviso de privacidad dentro de la app (ajustes) + consentimiento si se agrega analítica.
- [ ] Revisión final por abogado/DSB alemán.

## 6. Fuentes (consultadas 2026-11-13)

- § 5 DDG — <https://www.gesetze-im-internet.de/ddg/__5.html>
- IHK Hanau, *Pflichtangaben Impressum* (TMG → DDG desde 14.05.2024) — <https://www.ihk.de/hanau/recht/rechtsgebiete/internetrecht/pflichtangaben-im-internet-impressum-6981984>
- IHK Köln, *Impressum – Pflichtangaben* — <https://www.ihk.de/koeln/hauptnavigation/recht-steuern/impressum-pflichtangaben-auf-websites-5271690>
- § 25 TDDDG — <https://www.gesetze-im-internet.de/ttdsg/__25.html>
- Sächsische Datenschutz- und Transparenzbeauftragte, *Cookies und Tracking* — <https://www.datenschutz.sachsen.de/cookies-und-tracking.html>
- BfDI, *Cookies und andere Tracking-Technologien* — <https://www.bfdi.bund.de/DE/Buerger/Inhalte/Telemedien/Cookies.html>
- DSK, *Orientierungshilfe für Anbieter:innen von digitalen Diensten* — <https://www.bfdi.bund.de/SharedDocs/Downloads/DE/DSK/Orientierungshilfen/OH_Digitale-Dienste.pdf>
- Supabase, *Data Processing Addendum* — <https://supabase.com/legal/customer-resources/data-processing-addendum>
- Supabase, *Subprocessor List* (actualizada 2026-10-12) — <https://supabase.com/legal/customer-resources/subprocessor-list>
- Supabase, *Data Residency and Transfers FAQ* — <https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq>
- Supabase, *GDPR compliance* — <https://supabase.com/docs/guides/security/gdpr-compliance>

## 7. Límites de esta investigación

- Varias búsquedas quedaron bloqueadas por **rate limit del proveedor de búsqueda** (Exa). Quedan por
  verificar con fuente primaria: umbral exacto del **§ 38 BDSG**, requisitos concretos de **Widerrufsrecht**
  para este servicio y plazos de conservación (**§ 147 AO / § 257 HGB**).
- Nada de esto sustituye la revisión de un abogado alemán ni la del Datenschutzbeauftragter del Verein.
