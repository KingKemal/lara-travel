# Lara Travel — Apple Liquid Glass Website (Shymkent, Kazakhstan)

Ultra-clean, clutter-free static website for **Lara Travel** (Shymkent, BC Altura, Office 105) published on GitHub Pages from `/docs`.

## Architecture

- **4 Floating Liquid Glass Sections**:
  1. **Floating Glass Header** (logo, 3 nav links, iOS Day/Night toggle, WhatsApp pill).
  2. **Clean Hero + 4 Service Cards + Interactive Country Launcher** (8 top countries + expandable 16 destinations).
  3. **Curated Hot Tours** (strictly 4 cards with local photography and 1-click launch into the wizard).
  4. **Apple-Style Bento Grid** (Kaspi 12/24 & Halyk Bank installments, KZ tour operators, Shymkent office contacts, verified 5.0 2GIS card).
- **Floating Step-by-Step Interactive Wizard**:
  - Conversational iOS/macOS modal sheet supporting **Туры**, **Авиабилеты**, **Визы**, and **Медстраховка**.
  - Custom Apple Calendar component (single date & range), iOS segmented controls, iOS steppers with dynamic child age pickers, iOS toggle switches, live summary chips, and direct WhatsApp (`+7 775 541 44 48`) + 1-click Copy delivery.
  - Zero native `<select>`, zero native `<input type="date">`, zero emoji chrome, zero external image hotlinks.

## Updating Data & Custom Logo (`docs/data/catalog.js`)

Edit `docs/data/catalog.js` to update:
- `hotOffers` (the 4 curated hot tour cards),
- `destinations` (all 16 countries, resorts, default city & flight types),
- `tourOperators` and `departureCities`,
- `agency.customLogoPath`: place your logo file at `docs/assets/logo.jpg` and set `customLogoPath: "assets/logo.jpg"`.
