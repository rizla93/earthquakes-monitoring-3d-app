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
   * Earthquake layer setup
   *****************************************************************/

  // const exaggeratedElevation = {
  //   mode: "absolute-height",
  //   featureExpressionInfo: {
  //     expression: "-$feature.depth * 6",
  //   },
  //   unit: "kilometers",
  // };

  // const earthquakesLayer = viewElement.map.allLayers.find(
  //   (layer) => layer.title === "Earthquakes"
  // );
  // earthquakesLayer.elevationInfo = exaggeratedElevation;
  // earthquakesLayer.renderer = {
  //   type: "simple",
  //   symbol: {
  //     type: "point-3d",
  //     symbolLayers: [
  //       {
  //         type: "object",
  //         resource: {
  //           primitive: "sphere",
  //         },
  //         material: { color: [255, 250, 239, 0.8] },
  //         depth: 10000,
  //         height: 10000,
  //         width: 10000,
  //       },
  //     ],
  //   },
  //   visualVariables: [
  //     {
  //       type: "size",
  //       field: "mag",
  //       axis: "all",
  //       legendOptions: {
  //         title: "Magnitude - Size",
  //       },
  //       stops: [
  //         { value: 6, size: 70000, label: "1 - 6" },
  //         { value: 7, size: 250000, label: ">7" },
  //       ],
  //     },
  //     {
  //       type: "color",
  //       field: "mag",
  //       legendOptions: {
  //         title: "Magnitude - Color",
  //       },
  //       stops: [
  //         { value: 6, color: [254, 240, 217], label: "1 - 6" },
  //         { value: 7, color: [179, 0, 0], label: ">7" },
  //       ],
  //     },
  //   ],
  // };

  // earthquakesLayer.popupTemplate = new PopupTemplate({
  //   content:
  //     "Magnitude {mag} {type} hit {place} on {TIMESTAMP} at a depth of {depth} km.",
  //   title: "Earthquake info",
  //   fieldInfos: [
  //     {
  //       fieldName: "time",
  //       format: {
  //         dateFormat: "short-date-long-time-24",
  //       },
  //     },
  //     {
  //       fieldName: "mag",
  //       format: {
  //         places: 1,
  //         digitSeparator: true,
  //       },
  //     },
  //     {
  //       fieldName: "depth",
  //       format: {
  //         places: 1,
  //         digitSeparator: true,
  //       },
  //     },
  //   ],
  // });

  /*****************************************************************
   * Earthquake symbology explanation message setup
   *****************************************************************/

  // const button = document.getElementById("info-button");
  // const notice = document.getElementById("info-notice");

  // button?.addEventListener("click", function () {
  //   notice.open = true;
  //   button.hidden = true;
  // });

  // notice?.addEventListener("calciteNoticeClose", function () {
  //   button.hidden = false;
  // });
})();
