(async () => {
  // Import necessary modules from the ArcGIS API for JavaScript.
  const [FeatureLayer, Basemap, Graphic, PopupTemplate] = await $arcgis.import([
    "@arcgis/core/layers/FeatureLayer.js",
    "@arcgis/core/Basemap.js",
    "@arcgis/core/Graphic.js",
    "@arcgis/core/PopupTemplate.js",
  ]);

  /*****************************************************************
   * Component and view setup
   *****************************************************************/
  const viewElement = document.querySelector("arcgis-scene");

  viewElement.ground = {
    opacity: 0,
  };

  const countryBorders = new FeatureLayer({
    url: "https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/World_Countries_(Generalized)/FeatureServer/0",
    renderer: {
      type: "simple",
      symbol: {
        type: "polygon-3d",
        symbolLayers: [
          {
            type: "fill",
            outline: {
              color: [255, 255, 255, 0.8],
              size: 0.5,
            },
          },
        ],
      },
    },
  });

  viewElement.basemap = new Basemap({
    baseLayers: [countryBorders],
  });

  await viewElement.viewOnReady();

  viewElement.environment = {
    background: {
      type: "color",
      color: [0, 0, 0, 0],
    },
    starsEnabled: false,
    atmosphereEnabled: false,
  };

  /*****************************************************************
   * Earthquake symbology explanation message setup
   *****************************************************************/

  const button = document.getElementById("info-button");
  const notice = document.getElementById("info-notice");

  button?.addEventListener("click", function () {
    notice.open = true;
    button.hidden = true;
  });

  notice?.addEventListener("calciteNoticeClose", function () {
    button.hidden = false;
  });

  /*****************************************************************
   * Earthquake layer setup
   *****************************************************************/

  const exaggeratedElevation = {
    mode: "absolute-height",
    featureExpressionInfo: {
      expression: "-$feature.depth * 6",
    },
    unit: "kilometers",
  };

  const earthquakesLayer = viewElement.map.allLayers.find(
    (layer) => layer.title === "Earthquakes"
  );
  // Filter to only earthquakes from the last 365 days (TIMESTAMP is a date field)
  const DAYS_BACK = 365;
  const ONE_DAY_MS = 86400000;
  const cutoffDate = new Date(Date.now() - DAYS_BACK * ONE_DAY_MS);
  function esriDateLiteral(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `DATE '${y}-${m}-${d}'`;
  }
  earthquakesLayer.definitionExpression = `TIMESTAMP >= ${esriDateLiteral(cutoffDate)}`;
  earthquakesLayer.elevationInfo = exaggeratedElevation;
  earthquakesLayer.renderer = {
    type: "simple",
    symbol: {
      type: "point-3d",
      symbolLayers: [
        {
          type: "object",
          resource: {
            primitive: "sphere",
          },
          material: { color: [255, 250, 239, 0.8] },
          depth: 10000,
          height: 10000,
          width: 10000,
        },
      ],
    },
    visualVariables: [
      {
        type: "size",
        field: "mag",
        axis: "all",
        legendOptions: {
          title: "Magnitude - Size",
        },
        stops: [
          { value: 6, size: 70000, label: "1 - 6" },
          { value: 7, size: 250000, label: ">7" },
        ],
      },
      {
        type: "color",
        field: "mag",
        legendOptions: {
          title: "Magnitude - Color",
        },
        stops: [
          { value: 6, color: [254, 240, 217], label: "1 - 6" },
          { value: 7, color: [179, 0, 0], label: ">7" },
        ],
      },
    ],
  };

  earthquakesLayer.popupTemplate = new PopupTemplate({
    content:
      "Magnitude {mag} {type} hit {place} on {TIMESTAMP} at a depth of {depth} km.",
    title: "Earthquake info",
    fieldInfos: [
      {
        fieldName: "time",
        format: {
          dateFormat: "short-date-long-time-24",
        },
      },
      {
        fieldName: "mag",
        format: {
          places: 1,
          digitSeparator: true,
        },
      },
      {
        fieldName: "depth",
        format: {
          places: 1,
          digitSeparator: true,
        },
      },
    ],
  });

  /*****************************************************************
   * Earthquake info panel setup
   *****************************************************************/

  const earthquakesLayerView = await viewElement.whenLayerView(
    earthquakesLayer
  );

  const lastUpdateEl = document.getElementById("last-update-value");
  try {
    const last = earthquakesLayer?.editingInfo?.lastEditDate;
    if (last && lastUpdateEl)
      lastUpdateEl.textContent = new Date(last).toLocaleString();
  } catch (e) { }
  let highlightHandler = null;
  let allEarthquakeFeatures = [];

  function clearTiles(container) {
    while (container?.firstChild) {
      container.removeChild(container.firstChild);
    }
  }

  function createTileForEarthquake(feature, container) {
    const attr = feature.attributes;
    const heading = attr.place;
    const description = `Mag ${attr.mag} | Depth ${attr.depth} km | ${formatDate(attr.time ?? attr.TIMESTAMP)}`;
    const tileSelect = document.createElement("calcite-tile");
    tileSelect.setAttribute("input-alignment", "end");
    tileSelect.setAttribute("heading", heading);
    tileSelect.setAttribute("description", description);
    tileSelect.setAttribute("input-enabled", "true");

    tileSelect.addEventListener("calciteTileSelect", () => {
      // remove previous highlight
      highlightHandler?.remove();
      highlightHandler = earthquakesLayerView?.highlight(feature);
      // Wrap feature in a Graphic ensuring layer & popupTemplate context
      const graphic = new Graphic({
        geometry: feature.geometry,
        attributes: feature.attributes,
        layer: earthquakesLayer,
        popupTemplate: earthquakesLayer.popupTemplate,
      });
      viewElement
        .goTo({ target: feature, zoom: 4 }, { speedFactor: 0.5 })
        .then(() => {
          viewElement.openPopup({
            features: [graphic],
            location: feature.geometry,
          });
        })
        .catch((err) => console.warn("goTo failed", err));
    });
    container.appendChild(tileSelect);
  }

  function renderTiles(mode = "topMag") {
    const footprintSelectTileGroup = document.getElementById(
      "footprintSelectTileGroup"
    );
    if (!footprintSelectTileGroup) return;
    clearTiles(footprintSelectTileGroup);
    if (!allEarthquakeFeatures.length) return;

    let subset = [...allEarthquakeFeatures];
    if (mode === "topMag") {
      subset.sort((a, b) => b.attributes.mag - a.attributes.mag);
    } else if (mode === "latest") {
      // Parse TIMESTAMP as date strings
      subset.sort((a, b) => new Date(b.attributes.TIMESTAMP) - new Date(a.attributes.TIMESTAMP));
    } else if (mode === "depth") {
      // Deepest first (descending depth). Handle missing values robustly.
      subset.sort((a, b) => {
        const da = Number(a.attributes.depth);
        const db = Number(b.attributes.depth);
        if (isNaN(da) && isNaN(db)) return 0;
        if (isNaN(da)) return 1; // push undefined depths to bottom
        if (isNaN(db)) return -1;
        return db - da; // descending
      });
    }
    subset
      .slice(0, 8)
      .forEach((f) => createTileForEarthquake(f, footprintSelectTileGroup));
  }

  function formatDate(date) {
    const fDate = new Date(date);
    const year = fDate.getFullYear();
    const month = new Intl.DateTimeFormat("en-US", { month: "long" }).format(
      fDate
    );
    const day = fDate.getDate();
    const hours = fDate.getHours();
    const minutes = fDate.getMinutes();
    const prefix = minutes < 10 ? "0" : "";
    return `${day} ${month} ${year}, at ${hours}:${prefix}${minutes}`;
  }

  // Count only features within the last 365 days (definitionExpression applied)
  const totalNumberOfFeatures = await earthquakesLayer.queryFeatureCount();
  const totalEl = document.getElementById("total-count-value");
  if (totalEl) totalEl.textContent = String(totalNumberOfFeatures);

  earthquakesLayer
    .queryFeatures({
      where: `TIMESTAMP >= ${esriDateLiteral(cutoffDate)}`,
      returnGeometry: true,
      outFields: ["*"],
      maxRecordCountFactor: 5,
    })
    .then((result) => {
      allEarthquakeFeatures = result.features;
      // update last edit date from layer if available
      const lastUpdateEl = document.getElementById("last-update-value");
      try {
        const last = earthquakesLayer?.editingInfo?.lastEditDate;
        if (last && lastUpdateEl)
          lastUpdateEl.textContent = new Date(last).toLocaleString();
      } catch (e) {
        // ignore
      }
      renderTiles("topMag");
      const segmentedControl = document.getElementById("tile-mode");
      segmentedControl?.addEventListener(
        "calciteSegmentedControlChange",
        () => {
          const mode = segmentedControl.value; // "topMag" | "latest" | "depth"
          renderTiles(mode);
        }
      );
    })
    .catch(console.error);
})();
