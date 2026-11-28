# Lara Travel — Website (Shymkent, Kazakhstan)

Production-ready static website for **Lara Travel** (Shymkent, BC Altura, Office 105) published via GitHub Pages from `/docs`.

## Features & Architecture

```text
LaraTravel/
├── README.md
└── docs/
    ├── .nojekyll
    ├── index.html          # Unified flow: Hero search -> Directions & Tourvisor -> Trust/2GIS -> 4-tab WhatsApp form + Chat Assistant
    ├── styles.css          # Day / Night theme, tactile spring buttons, cursor glow sheen & responsive layout
    ├── app.js              # Theme toggle, magnetic/glow micro-animations, filters, dynamic child ages & interactive Laura chat
    ├── data/
    │   └── catalog.js      # Standalone config for cities, KZ operators, seasons, flights, local imagery & optional Tourvisor ID
    └── assets/
        ├── hero-backdrop.jpg
        ├── cat-beach.jpg
        ├── cat-city.jpg
        ├── cat-family.jpg
        ├── cat-mountains.jpg
        └── cat-tropical.jpg
```

## Updating Catalog & Connecting Tourvisor (`docs/data/catalog.js`)

All travel data and visuals live in `docs/data/catalog.js`:

- **Tourvisor live search module**: paste your public numeric module ID into `tourvisor.moduleId` (e.g. `"123456"`). When empty, the site uses the built-in interactive catalog filters + direct Tourvisor search launcher with zero broken placeholders.
- **Departure cities & operators**: edit `departureCities` (`CIT`, `ALA`) and `tourOperators`.
- **Seasonal windows**: set `active: false` on any departure entry to hide a closed charter without deleting it.
- **Custom Logo**: drop your circular logo at `docs/assets/logo.jpg` and set `agency.customLogoPath: "assets/logo.jpg"`.
