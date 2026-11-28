# Lara Travel — Apple Liquid Glass Website & Admin Cabinet (Shymkent, Kazakhstan)

Static, mobile-native website and manager cabinet for **Lara Travel** (Shymkent, BC Altura, Office 105), published on GitHub Pages from `/docs`.

## Architecture

- **Customer Site (`docs/index.html`)**:
  - 4 clean Apple Liquid Glass sections (Header, Hero + Services + Country Launcher, Hot Tours, Bento Grid with Kaspi/Halyk, KZ operators, Office & 2GIS 5.0).
  - Step-by-Step Interactive Wizard (iOS bottom sheet on mobile, custom Apple Calendar, iOS steppers + dynamic child ages, live matching against Laura's tours in `docs/data/content.json`).
- **Central Content Store (`docs/data/content.json`)**:
  - Holds editable agency `settings` and structured `tours` (active status, hot status, hotel, stars, meal, flight type, dates, nights, price, promo badge, image).
- **Manager Cabinet (`docs/admin.html`)**:
  - Draft login gate (`admin` / `admin` in `sessionStorage`), 3 tabs (**Туры и акции**, **Данные сайта**, **Публикация**).
  - Supports instant local draft preview (`localStorage`), JSON download, and 1-click live publishing to GitHub Pages via GitHub Contents API using a browser-local Fine-Grained Personal Access Token (never stored in the repository).
