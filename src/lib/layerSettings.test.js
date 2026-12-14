import {
    applyLayerSettings,
    NO_BASEMAP,
    SAVED_BASEMAP,
} from './layerSettings.js'

const map = {
    id: 'mapId',
    basemap: 'osmLight',
    basemaps: [{ id: 'osmLight', opacity: 1, hidden: false }],
    mapViews: [
        { id: 'a', layer: 'orgUnit', opacity: 1 },
        { id: 'b', layer: 'thematic', opacity: 0.9 },
    ],
}

describe('applyLayerSettings', () => {
    it('writes visibility as hidden and keeps the saved basemap', () => {
        const result = applyLayerSettings(
            map,
            { b: { hidden: true, opacity: 0.5 } },
            SAVED_BASEMAP
        )

        expect(result.mapViews).toEqual([
            { id: 'a', layer: 'orgUnit', opacity: 1 },
            { id: 'b', layer: 'thematic', opacity: 0.5, hidden: true },
        ])
        expect(result.basemaps).toBe(map.basemaps)
    })

    it('replaces basemaps, which the plugin reads before basemap', () => {
        const result = applyLayerSettings(map, {}, 'openStreetMap')

        expect(result.basemap).toEqual({ id: 'openStreetMap', isVisible: true })
        expect(result.basemaps).toBeUndefined()
    })

    it('hides the basemap', () => {
        expect(applyLayerSettings(map, {}, NO_BASEMAP).basemap).toEqual({
            isVisible: false,
        })
    })
})
