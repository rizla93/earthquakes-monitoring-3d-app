(async () => {
  // Import necessary modules from the ArcGIS API for JavaScript.
  const [FeatureLayer, Basemap] = await $arcgis.import([
    "@arcgis/core/layers/FeatureLayer.js",
    "@arcgis/core/Basemap.js",
  ]);

  /*****************************************************************
   * Component and view setup
   *****************************************************************/
  // const viewElement = document.querySelector("arcgis-scene");

  // viewElement.ground = {
  //   opacity: 0,
  // };

  // const countryBorders = new FeatureLayer({
  //   url: "https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/World_Countries_(Generalized)/FeatureServer/0",
  //   renderer: {
  //     type: "simple",
  //     symbol: {
  //       type: "polygon-3d",
  //       symbolLayers: [
  //         {
  //           type: "fill",
  //           outline: {
  //             color: [255, 255, 255, 0.8],
  //             size: 0.5,
  //           },
  //         },
  //       ],
  //     },
  //   },
  // });

  // viewElement.basemap = new Basemap({
  //   baseLayers: [countryBorders],
  // });

  // await viewElement.viewOnReady();

  // viewElement.environment = {
  //   background: {
  //     type: "color",
  //     color: [0, 0, 0, 0],
  //   },
  //   starsEnabled: false,
  //   atmosphereEnabled: false,
  // };

})();
