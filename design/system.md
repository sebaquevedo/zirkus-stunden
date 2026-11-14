# Zirkus-Stunden — sistema de diseño

> Generado desde `src/styles/tokens.css` (la fuente de verdad de la app). Estos tokens son **reales**,
> no propuestos: se usan en producción.

## Colores (claro)

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#f7f4ee` | Fondo de la app y superficies cálidas |
| `--surface` | `#fffdf9` | Tarjetas, celdas, barras |
| `--ink` | `#1c1a17` | Texto principal, botón primario |
| `--ink-soft` | `#5d564c` | Texto secundario, labels |
| `--line` | `#e2dbcf` | Bordes y divisores |
| `--accent` | `#b45309` | Acento (horas, activo, badge) |
| `--accent-soft` | `#fde9c8` | Fondo de acento suave |
| `--accent-line` | `#f0cf9a` | Borde de acento |
| `--ok` | `#1f6b45` | Nota / estado positivo |
| `--wa` | `#128c4e` | WhatsApp / reemplazo tomado |
| `--wa-bg` | `#e8f7ee` | Fondo verde WhatsApp |
| `--wa-line` | `#b7e4c7` | Borde verde |
| `--day-req` | `#2563eb` | Reemplazo pendiente |
| `--day-req-bg` | `#e8f0fe` | Fondo pendiente |
| `--day-req-line` | `#b9d3f0` | Borde pendiente |
| `--shadow` | `0 1px 2px rgba(28,26,23,.06), 0 8px 24px rgba(28,26,23,.06)` | Elevación suave |
| `--page` | `#ded7ca` | Fondo fuera de la app |

## Tema oscuro (mismo contrato, `html[data-theme="dark"]`)

`--bg #0f1312` · `--surface #191f1d` · `--ink #eef3f0` · `--ink-soft #93a29b` · `--line #2b332f` ·
`--accent #f5b544` · `--accent-soft #2a2416` · `--wa #5ee39a` · `--wa-bg #10251a` · `--day-req #7cc4ff` ·
`--day-req-bg #111c2c` · `--page #050706` · `color-scheme: dark`.

## Tipografía

`ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif` (solo sistema).
Escala: título de período 20–24 · números de día 14–16 · cuerpo 13–13.5 · labels uppercase 9.5–10 con
`letter-spacing: .1em` · cifras tabulares `font-variant-numeric: tabular-nums`.

## Radio y sombra

- Píldoras/botones redondos: `999px` (orgsel, rate, badges, tags)
- Botones y campos: `11–14px`
- Tarjetas: `14–20px`
- Hojas: `20px 20px 0 0` (móvil) o `20px` centrado (escritorio)

## Reglas de componentes

- Botón primario: fondo `--ink`, texto blanco (oscuro: texto `#0f1312`), `min-height 50px`.
- Estado activo de vistas: `--accent-soft` + borde `--accent-line` + texto `--accent` (nunca relleno `--ink`).
- Estados de reemplazo: azul (`--day-req-*`) = pendiente, verde (`--wa-*`) = confirmado. El historial
  reutiliza exactamente esos tokens.
- Diálogos: scrim + hoja inferior en móvil; centrados 520px en ≥720. Escape cierra y el foco vuelve al disparador.
- Páginas legales: encabezado + aviso de borrador `#fdf2f0/#a3271f` (oscuro `rgba(255,180,171,.08)/#ffb4ab`).
- Firma: "Desarrollado con ♥ amor por DevConcept.cl" al final de cada pantalla; el enlace no se traduce.
