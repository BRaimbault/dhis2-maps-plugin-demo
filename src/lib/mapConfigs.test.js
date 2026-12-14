import earthEngineMap from './fixtures/earthEngineMap.json'
import externalLayersMap from './fixtures/externalLayersMap.json'
import externalMapLayers from './fixtures/externalMapLayers.json'
import facilityBufferMap from './fixtures/facilityBufferMap.json'
import savedMap from './fixtures/thematicMap.json'
import {
    getBoundaryLayer,
    getBufferRingLayers,
    getEarthEngineLayer,
    getExternalLayer,
    getExternalLayerConfig,
    getFacilityLayer,
    getGeoJsonUrlLayer,
    getMapConfig,
    getThematicLayer,
} from './mapConfigs.js'

const [savedLayer] = savedMap.mapViews

describe('getThematicLayer', () => {
    it('builds the data, style and legend fields of a layer saved by the Maps app', () => {
        const [indicator] = savedLayer.columns[0].items

        const layer = getThematicLayer({
            indicator,
            periodId: 'LAST_12_MONTHS',
            level: 4,
            method: savedLayer.method,
        })

        // The saved layer has its own id and a custom name
        // eslint-disable-next-line no-unused-vars
        const { id, name, ...fields } = layer
        const savedFields = Object.fromEntries(
            Object.keys(fields).map((key) => [key, savedLayer[key]])
        )
        expect(fields).toEqual(savedFields)
        expect(name).toBe(indicator.name)
    })

    it('uses equal intervals by default, like the Maps app', () => {
        const layer = getThematicLayer({
            indicator: { id: 'Uvn6LCg7dVU', name: 'ANC 1 Coverage' },
            periodId: 'THIS_YEAR',
            level: 2,
        })

        expect(layer.method).toBe(2)
        expect(layer.rows[0].items).toEqual([{ id: 'LEVEL-2', name: 'LEVEL-2' }])
    })
})

describe('getBoundaryLayer', () => {
    it('builds an org unit layer with the axes the plugin compares', () => {
        expect(getBoundaryLayer({ level: 3, name: 'Chiefdoms' })).toEqual({
            id: 'boundaryLayer',
            layer: 'orgUnit',
            name: 'Chiefdoms',
            columns: [],
            rows: [
                {
                    dimension: 'ou',
                    dimensionType: 'ORGANISATION_UNIT',
                    items: [{ id: 'LEVEL-3', name: 'LEVEL-3' }],
                },
            ],
            filters: [],
            opacity: 1,
        })
    })
})

describe('getEarthEngineLayer', () => {
    const [savedLayer] = earthEngineMap.mapViews

    it('builds the fields and the JSON string config of a layer saved by the Maps app', () => {
        const layer = getEarthEngineLayer({
            year: 2026,
            level: 2,
            aggregationType: ['sum', 'mean'],
        })

        // eslint-disable-next-line no-unused-vars
        const { id, config, ...fields } = layer
        const savedFields = Object.fromEntries(
            Object.keys(fields).map((key) => [key, savedLayer[key]])
        )
        expect(fields).toEqual(savedFields)
        expect(typeof config).toBe('string')
        expect(JSON.parse(config)).toEqual(JSON.parse(savedLayer.config))
    })

    it('sums population per org unit by default', () => {
        const layer = getEarthEngineLayer({ year: 2020, level: 3 })

        expect(JSON.parse(layer.config)).toMatchObject({
            id: 'projects/sat-io/open-datasets/WORLDPOP/pop',
            aggregationType: ['sum'],
            period: { id: '2020', year: 2020 },
        })
    })
})

describe('getFacilityLayer', () => {
    const [savedLayer] = facilityBufferMap.mapViews

    it('builds the org units and buffer of a facility layer saved by the Maps app', () => {
        const layer = getFacilityLayer({
            name: 'Facilities',
            orgUnits: savedLayer.rows[0].items,
            areaRadius: 5000,
        })

        const savedFields = ['layer', 'name', 'rows', 'filters', 'areaRadius']
        savedFields.forEach((key) => expect(layer[key]).toEqual(savedLayer[key]))
        expect(layer.opacity).toBe(savedLayer.opacity)
    })

    it('leaves areaRadius out when there is no buffer', () => {
        const layer = getFacilityLayer({
            name: 'Facilities',
            orgUnits: [{ id: 'LEVEL-4' }],
        })

        expect(layer).not.toHaveProperty('areaRadius')
    })
})

describe('getBufferRingLayers', () => {
    const orgUnits = [{ id: 'Vth0fbpFcsO' }, { id: 'OU_GROUP-CXw2yu5fodb' }]

    it('draws the largest ring first and lightest, with the facilities on top', () => {
        const layers = getBufferRingLayers({
            name: 'CHC',
            orgUnits,
            radii: [5000, 10000],
        })

        expect(
            layers.map(({ name, areaRadius, opacity }) => ({
                name,
                areaRadius,
                opacity,
            }))
        ).toEqual([
            { name: 'CHC, 10 km', areaRadius: 10000, opacity: 0.35 },
            { name: 'CHC, 5 km', areaRadius: 5000, opacity: 0.6 },
            { name: 'CHC', areaRadius: undefined, opacity: 1 },
        ])
    })

    it('gives each layer its own id and the same org units', () => {
        const layers = getBufferRingLayers({
            name: 'CHC',
            orgUnits,
            radii: [2000, 15000, 5000],
        })

        expect(new Set(layers.map(({ id }) => id)).size).toBe(4)
        layers.forEach((layer) => expect(layer.rows[0].items).toBe(orgUnits))
    })
})

describe('external map layers', () => {
    const getRegistered = (name) =>
        externalMapLayers.externalMapLayers.find((l) => l.name === name)
    const getSaved = (layer) =>
        externalLayersMap.mapViews.find((view) => view.layer === layer)

    // The axes and the parsed config; opacity and ids are the user's
    const getSavedFields = ({ layer, name, columns, rows, filters, config }) => ({
        layer,
        name,
        columns,
        rows,
        filters,
        config: JSON.parse(config),
    })

    it('builds a WMS overlay as the Maps app saves it', () => {
        const savedLayer = getSaved('external')
        const layer = getExternalLayer({
            config: getExternalLayerConfig(getRegistered('Malaria Pf')),
        })

        expect(getSavedFields(layer)).toEqual(getSavedFields(savedLayer))
    })

    it('builds a GeoJSON URL overlay with its feature style as the Maps app saves it', () => {
        const savedLayer = getSaved('geoJsonUrl')
        const layer = getGeoJsonUrlLayer({
            config: getExternalLayerConfig(getRegistered('GeoJSON Test')),
            featureStyle: JSON.parse(savedLayer.config).featureStyle,
        })

        expect(typeof layer.config).toBe('string')
        expect(getSavedFields(layer)).toEqual(getSavedFields(savedLayer))
    })

    it('maps XYZ and TMS services to tile layers, TMS with flipped rows', () => {
        const xyz = getExternalLayerConfig(getRegistered('Labels overlay'))
        const tms = getExternalLayerConfig({
            ...getRegistered('Labels overlay'),
            mapService: 'TMS',
        })

        expect([xyz.type, xyz.tms]).toEqual(['tileLayer', false])
        expect([tms.type, tms.tms]).toEqual(['tileLayer', true])
    })

    it('keeps an ad hoc config without an id, so the plugin fetches nothing', () => {
        const config = {
            type: 'geoJson',
            url: 'https://example.org/catchments.geojson',
            name: 'Catchments',
        }
        const layer = getGeoJsonUrlLayer({ config, featureStyle: { weight: 2 } })

        expect(JSON.parse(layer.config)).toEqual({
            ...config,
            featureStyle: { weight: 2 },
        })
    })
})

describe('getMapConfig', () => {
    it('returns an unsaved map: no id, a basemap and the layers', () => {
        const mapViews = [getBoundaryLayer({ level: 2, name: 'Districts' })]

        expect(getMapConfig({ name: 'My map', mapViews })).toEqual({
            name: 'My map',
            basemap: { id: 'osmLight' },
            mapViews,
        })
    })
})
