# Earthquakes Monitoring 3D App

DTS25 (Frankfurt) | From Raw Data to Web App: A Holistic View

## Overview

This application visualizes recent significant earthquakes in an interactive 3D globe scene using the ArcGIS Maps SDK for JavaScript (Map Components + Core API) and Calcite Design System UI components. It demonstrates the full journey “from raw data to web app”: ingesting authoritative earthquake and boundary datasets, styling them for spatial insight, and delivering a clean interactive user experience.

## Key Features

- 3D scene (`<arcgis-scene>`) with transparent background for visual layering effects.
- Country borders rendered as a custom `FeatureLayer` base layer.
- Earthquake layer loaded from an ArcGIS Online portal item (preprocessed dataset with magnitude, depth, place, timestamp).
- Depth exaggeration (factor 6) via `elevationInfo.featureExpressionInfo` to emphasize sub-surface variation.
- 3D sphere symbols sized and colored with visual variables (magnitude-driven size & color ramp).
- Dynamic tile list (Calcite Tile Group) showing the top N earthquakes based on selected sort mode.
- Segmented control switching between sorting by:
  - Magnitude (largest first)
  - Depth (deepest first)
  - Recent (most recently edited / occurred)
- Inline live stats chips: total earthquakes loaded and last update timestamp (`editingInfo.lastEditDate`).
- Popup integration with highlight on selection (zoom & focus + attribute display).
- Responsive layout driven by a CSS custom property for width.

## Data Sources

| Dataset                                                      | Source                       | Usage                                               |
| ------------------------------------------------------------ | ---------------------------- | --------------------------------------------------- |
| Earthquakes (Portal Item `51f8e1bea7484d07bccb87d313d9e519`) | ArcGIS Online / USGS derived | Core thematic layer (magnitude, depth, time, place) |
| Country Borders                                              | Living Atlas Feature Service | Basemap contextualization                           |
| (Commented optional) Plate Tectonic Boundaries               | ArcGIS Feature Service       | Potential additional contextual layer               |

## Real-time Data Updates

The earthquake portal item is kept up to date in near real time via **ArcGIS Data Pipelines**, which ingest and transform the upstream USGS earthquake feed into a curated FeatureLayer. Each pipeline run refreshes attributes (magnitude, depth, place, timestamp), and the app reflects freshness by showing the layer's `editingInfo.lastEditDate` in the “Updated” chip. This enables the scene to act as a live situational awareness view without manual data refresh steps.

## Architecture at a Glance

| Layer             | Type               | Notes                                                                             |
| ----------------- | ------------------ | --------------------------------------------------------------------------------- |
| `earthquakeLayer` | `FeatureLayer`     | Portal item; elevation exaggerated; 3D spheres with size & color visual variables |
| `countryBorders`  | `FeatureLayer`     | Polygon 3D simple fill with outline only (transparent interior)                   |
| UI                | Calcite Components | Segmented control, chips, notice, tiles, shell panel                              |
| Scene             | Map Components     | `<arcgis-scene>` wrapper + ArcGIS Core modules imported dynamically               |

### Data Flow

1. Scene initializes and awaits readiness (`viewOnReady`).
2. Earthquake portal item layer is added and a layer view is fetched.
3. A feature query (`queryFeatures`) retrieves all earthquakes with `mag > 1` and stores them in memory.
4. Tiles are rendered by sorting the in-memory array and slicing to the top 10.
5. User interaction (tile select) triggers highlight + `goTo` + popup open.

Result set is truncated (`slice(0, 10)`) to keep UI concise.

## File Guide in the "Step 5 - Complete app" folder

| File         | Purpose                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------- |
| `index.html` | Shell layout, component declarations, segmented control & stats chips                       |
| `main.js`    | Layer setup, feature querying, sorting, tile creation, popup & highlight logic              |
| `style.css`  | Layout and styling (full-width panel, tile flex behavior, newline handling in descriptions) |

## Using This App

1. Clone or download the repository.
2. Serve or simply open `index.html` in a modern browser (ES modules + HTTPS ArcGIS CDN resources). A lightweight static HTTP server is recommended for consistent caching.
3. Interact with the segmented control to change ranking criteria.
4. Click a tile to zoom and open the popup for detailed attributes.

### Optional Local Dev Server (Windows CMD)

```cmd
:: Using npx to spin up a quick static server (requires Node.js installed)
npx serve .
```

Then browse to `http://localhost:3000` (or printed port).

## Customization

- Change exaggeration: adjust `expression: "-$feature.depth * 6"` in `exaggeratedElevation`.
- Adjust tile count: modify `slice(0, 10)` in `renderTiles`.
- Add new sort metric: extend `renderTiles` with another mode and add a segmented-control item.
- Styling: replace `100vw` variable with `100%` if you encounter horizontal scroll issues.

## Next Steps / Ideas

- Add depth “shallowest” alternative sort.
- Integrate tectonic plate boundaries layer (currently commented out) with toggle.
- Persist selected sort mode using `localStorage`.
- Provide magnitude/depth histograms or mini charts with Calcite panels.
- Add accessibility enhancements (ARIA labels for dynamic chips if needed).

## License & Attribution

Data attribution: USGS (earthquake events), Esri Living Atlas (country borders). Symbols & UI components provided by ArcGIS Maps SDK and Calcite Design System. Please ensure compliance with respective service terms when adapting or redistributing.

This project was inspired by [https://github.com/RalucaNicola/JSAPI_demos](https://github.com/RalucaNicola/JSAPI_demos) thanks to Raluca for the amazing works!

---
