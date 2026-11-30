name: admin-dark
description: Premium dark SaaS admin dashboard — deep navy, blue accents, collapsible icon sidebar, KPI cards, charts, tables, responsive.

# Admin dashboard — dark premium direction

## Palette (dark by default, light optional)
- Canvas `#0B1220`, sidebar `#0A101C`, panels `#111A2B`, raised `#16223A`
- Hairline `rgba(255,255,255,.07)`, text `#E8EDF6`, muted `#8FA0B8`
- Accent blue `#4C82F7` → `#7AA2FF`, success `#3DD68C`, warn `#F5B547`, danger `#F2705F`
- Subtle gradient sheen on panels: `radial-gradient(120% 100% at 100% 0, rgba(76,130,247,.10), transparent 60%)`

## Structure
- Fixed 264px sidebar, collapses to 76px icon rail on desktop (persisted), off-canvas drawer on ≤980px.
- Sticky top bar: page title + breadcrumb, global search, notification bell with count, admin avatar menu.
- Content max-width 1440px, 24px gutters, 20px card radius, 1px hairlines, no heavy shadows.

## Typography
- Instrument Sans for UI, Newsreader for big numbers/page titles. Tabular numerals for money.
- Labels 11px uppercase tracking .09em in muted; KPI values 30px/1.1 semibold.

## Motion
- 160ms ease on hover/focus only. Respect `prefers-reduced-motion`. No layout-thrashing animation.

## Components
- KPI card: label, value, delta chip, sparkline (inline SVG, no library).
- Tables: sticky head, zebra-free, row hover, right-aligned money, pill badges.
- Empty/loading/error states always designed, never blank.
- Dialogs: 18px radius, dark scrim, focus trapped.
