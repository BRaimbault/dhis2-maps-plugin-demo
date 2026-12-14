export const SAVED_BASEMAP = 'saved'
export const NO_BASEMAP = 'none'

// The map with the host's layer and basemap settings written in.
// - Layer visibility goes in `hidden`: the plugin sets isVisible from it, as
//   for a saved map (getMigratedMapConfig in the Maps app).
// - A basemap replaces both basemap and basemaps: saved maps on 2.43 and
//   later store it in basemaps, which the plugin reads first.
export const applyLayerSettings = (map, layerSettings, basemapId) => ({
    ...map,
    mapViews: map.mapViews.map((mapView) => ({
        ...mapView,
        ...layerSettings[mapView.id],
    })),
    ...(basemapId !== SAVED_BASEMAP && {
        basemap:
            basemapId === NO_BASEMAP
                ? { isVisible: false }
                : { id: basemapId, isVisible: true },
        basemaps: undefined,
    }),
})
