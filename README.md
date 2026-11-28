# Lara Travel — Website (Shymkent, Kazakhstan)

Static, high-converting draft website for **Lara Travel** (Shymkent, BC Altura, Office 105) published via GitHub Pages from `/docs`.

## Project Structure

```text
LaraTravel/
├── README.md
└── docs/
    ├── .nojekyll
    ├── index.html          # Main landing page, inquiry builder, explorer, contacts & 2GIS
    ├── styles.css          # Day / Night theme design system & responsive styles
    ├── app.js              # Theme toggle, catalog filters, dynamic child ages & WhatsApp builder
    ├── data/
    │   └── catalog.js      # Standalone catalog config (cities, operators, seasons, flights, destinations)
    └── assets/             # Place custom logo file here (docs/assets/logo.jpg)
```

## Updating Directions, Seasons & Operators (`docs/data/catalog.js`)

All travel data lives in `docs/data/catalog.js` so you do not need to edit HTML or CSS:

- **Departure cities**: edit `departureCities` (`CIT`, `ALA`, or add new cities).
- **Tour operators**: edit `tourOperators` (`Selfie Travel`, `Kazunion`, `PEGAS Touristik`, `ANEX Tour`, `KOMPAS`, `ABK`, etc.).
- **Seasonal windows**: each destination in `destinations` contains a `departures` array.
  - Set `active: false` to hide a closed seasonal charter without deleting it.
  - Set `flightType` to `"direct-charter"`, `"direct-regular"`, or `"connecting"`.
  - Update `windowLabel`, `resorts`, `operators`, or `nightsHint` at any time.

## Adding Your Custom Logo Image

Until a raster logo is placed, the site renders an inline SVG circular orange-to-teal badge with the `"Lara"` script, palm silhouette, and `"- TRAVEL -"` wordmark.

To use your own logo image:

1. Save your circular logo file to:
   ```text
   docs/assets/logo.jpg
   ```
   *(PNG or JPEG also works, e.g., `docs/assets/logo.png`.)*
2. Open `docs/data/catalog.js` and set:
   ```js
   customLogoPath: "assets/logo.jpg"
   ```
3. Commit and push to `main` — GitHub Pages updates automatically.

## Optional Tourvisor Widget Embed

An optional commented placeholder block for a future **Tourvisor** search widget is included directly below the inquiry builder inside `docs/index.html`.
