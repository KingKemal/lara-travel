# Lara Travel — Website (Shymkent, Kazakhstan)

Static, high-converting website for **Lara Travel** (Shymkent, BC Altura, Office 105) published via GitHub Pages from `/docs`.

## Project Structure

```text
LaraTravel/
├── README.md
└── docs/
    ├── .nojekyll
    ├── index.html              # Unified landing flow: Hero search -> Directions -> Trust/2GIS -> WhatsApp inquiry
    ├── styles.css              # Day / Night design system & responsive layout
    ├── app.js                  # Theme toggle, quick search, filters, dynamic child ages & WhatsApp builder
    ├── data/
    │   └── catalog.js          # Standalone catalog config (cities, operators, seasons, flights, visuals, offers)
    └── assets/
        ├── theme-beach.svg     # Local thematic SVG: beach & sunset resort
        ├── theme-city.svg      # Local thematic SVG: modern gulf city skyline
        ├── theme-tropical.svg  # Local thematic SVG: tropical island & lagoon
        └── theme-mountains.svg # Local thematic SVG: coastal bay & mountains
```

## Updating Directions, Visuals & Operators (`docs/data/catalog.js`)

All travel data and card visuals are configured in `docs/data/catalog.js` without editing HTML or CSS:

- **Departure cities**: edit `departureCities` (`CIT`, `ALA`, or add new cities).
- **Tour operators**: edit `tourOperators` (`Selfie Travel`, `Kazunion`, `PEGAS Touristik`, `ANEX Tour`, `KOMPAS`, `ABK`, etc.).
- **Thematic visuals**: each destination maps an `image` path inside `docs/assets/` (defaulting to the local SVG presets, with graceful CSS gradient fallback). To use custom photos, place `.jpg`/`.webp` files in `docs/assets/` and update `image` on the destination or individual departure entry.
- **Seasonal windows**: each destination's `departures` array controls visible cards.
  - Set `active: false` to hide a closed seasonal charter without deleting it.
  - Set `flightType` to `"direct-charter"`, `"direct-regular"`, or `"connecting"`.
  - Update `windowLabel`, `resorts`, `operators`, `offerHint`, or `nightsHint` at any time.

## Adding Your Custom Logo Image

Until a custom logo file is added, the site displays an inline SVG circular orange-to-teal badge with the `"Lara"` script, palm silhouette, and `"- TRAVEL -"` wordmark.

To use your own logo image:

1. Save your logo file to:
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

An optional commented placeholder block for a future **Tourvisor** search widget is included directly below the inquiry builder in `docs/index.html`.
