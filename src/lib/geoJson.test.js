import {
    analyticsRowsToGeoJson,
    clusterRowsToGeoJson,
    colorFeatures,
    geoFeaturesToGeoJson,
    getBounds,
    getEqualIntervalLegends,
    getLegendColor,
    joinAnalyticsValues,
    NO_DATA_COLOR,
    trackerItemsToGeoJson,
} from './geoJson.js'

const polygon = [
    [
        [-11.6, 8.5],
        [-11.5, 8.5],
        [-11.5, 8.4],
        [-11.6, 8.5],
    ],
]

describe('geoFeaturesToGeoJson', () => {
    it('parses points and polygons, and names them as GeoJSON', () => {
        const result = geoFeaturesToGeoJson([
            {
                id: 'O6uvpzGd5pu',
                na: 'Bo',
                le: 2,
                ty: 2,
                co: JSON.stringify(polygon),
            },
            {
                id: 'FLjwMPWLrL2',
                na: 'Baomahun CHC',
                le: 4,
                ty: 1,
                co: '[-11.6677,8.4165]',
            },
        ])
        expect(result.features).toEqual([
            {
                type: 'Feature',
                id: 'O6uvpzGd5pu',
                properties: { id: 'O6uvpzGd5pu', name: 'Bo', level: 2 },
                geometry: { type: 'Polygon', coordinates: polygon },
            },
            {
                type: 'Feature',
                id: 'FLjwMPWLrL2',
                properties: {
                    id: 'FLjwMPWLrL2',
                    name: 'Baomahun CHC',
                    level: 4,
                },
                geometry: { type: 'Point', coordinates: [-11.6677, 8.4165] },
            },
        ])
    })

    it('names a polygon with several parts a MultiPolygon', () => {
        const [feature] = geoFeaturesToGeoJson([
            {
                id: 'a',
                na: 'Islands',
                le: 3,
                ty: 2,
                co: JSON.stringify([polygon, polygon]),
            },
        ]).features
        expect(feature.geometry.type).toBe('MultiPolygon')
    })

    it('leaves out org units without coordinates', () => {
        expect(
            geoFeaturesToGeoJson([{ id: 'a', na: 'A', le: 2, ty: 2 }]).features
        ).toEqual([])
    })
})

describe('analyticsRowsToGeoJson', () => {
    const toRow = (psi, geometry) => ({ psi, ouname: 'Bo', geometry })

    it('parses the geometry of points and polygons, keyed by their id', () => {
        const point = { type: 'Point', coordinates: [-11.7, 8.4] }
        const area = { type: 'Polygon', coordinates: polygon }
        const rows = [
            toRow('a', JSON.stringify(point)),
            toRow('b', JSON.stringify(area)),
        ]
        const result = analyticsRowsToGeoJson(rows, 'psi')
        expect(result.features).toEqual([
            {
                type: 'Feature',
                id: 'a',
                properties: { id: 'a', orgUnitName: 'Bo' },
                geometry: point,
            },
            {
                type: 'Feature',
                id: 'b',
                properties: { id: 'b', orgUnitName: 'Bo' },
                geometry: area,
            },
        ])
    })

    it('leaves out rows without a location or at [0, 0]', () => {
        const atZero = { type: 'Point', coordinates: [0.0, 0.0] }
        expect(
            analyticsRowsToGeoJson(
                [toRow('a', ''), toRow('b', JSON.stringify(atZero))],
                'psi'
            ).features
        ).toEqual([])
    })
})

describe('clusterRowsToGeoJson', () => {
    it('places each cluster at its center with its count as a number', () => {
        const center = { type: 'Point', coordinates: [-12.99, 8.92] }
        expect(
            clusterRowsToGeoJson([
                { count: '57', center: JSON.stringify(center), extent: '' },
            ]).features
        ).toEqual([
            {
                type: 'Feature',
                properties: { count: 57 },
                geometry: center,
            },
        ])
    })
})

describe('trackerItemsToGeoJson', () => {
    it('keeps the items that have a geometry, keyed by their id', () => {
        const area = { type: 'Polygon', coordinates: polygon }
        expect(
            trackerItemsToGeoJson(
                [
                    { trackedEntity: 'a', geometry: area },
                    { trackedEntity: 'b' },
                ],
                'trackedEntity'
            ).features
        ).toEqual([
            {
                type: 'Feature',
                id: 'a',
                properties: { id: 'a' },
                geometry: area,
            },
        ])
    })
})

describe('joinAnalyticsValues', () => {
    const features = {
        type: 'FeatureCollection',
        features: [
            { type: 'Feature', id: 'bo', properties: { name: 'Bo' } },
            { type: 'Feature', id: 'kono', properties: { name: 'Kono' } },
        ],
    }
    const analytics = {
        headers: [{ name: 'dx' }, { name: 'ou' }, { name: 'value' }],
        rows: [['Uvn6LCg7dVU', 'bo', '142.27']],
    }

    it('adds each value to the feature of its org unit, as a number', () => {
        const result = joinAnalyticsValues(features, analytics)
        expect(result.features[0].properties).toEqual({
            name: 'Bo',
            value: 142.27,
        })
    })

    it('leaves the value of an org unit without data undefined', () => {
        const result = joinAnalyticsValues(features, analytics)
        expect(result.features[1].properties.value).toBeUndefined()
    })
})

describe('colorFeatures', () => {
    it('colors features by value, and those without one as no data', () => {
        const result = colorFeatures(
            {
                features: [
                    { properties: { value: 10 } },
                    { properties: {} },
                ],
            },
            [{ startValue: 0, endValue: 50, color: 'red' }]
        )
        expect(result.features.map((f) => f.properties.color)).toEqual([
            'red',
            NO_DATA_COLOR,
        ])
    })
})

describe('getEqualIntervalLegends', () => {
    it('splits the range of the values into classes of equal width', () => {
        expect(
            getEqualIntervalLegends([10, undefined, 20, 30], ['a', 'b'])
        ).toEqual([
            { startValue: 10, endValue: 20, color: 'a' },
            { startValue: 20, endValue: 30, color: 'b' },
        ])
    })

    it('has no classes without values', () => {
        expect(getEqualIntervalLegends([undefined])).toEqual([])
    })
})

describe('getBounds', () => {
    it('returns the box around points and polygons', () => {
        expect(
            getBounds({
                features: [
                    { geometry: { type: 'Polygon', coordinates: polygon } },
                    { geometry: { type: 'Point', coordinates: [-12, 9] } },
                ],
            })
        ).toEqual([
            [-12, 8.4],
            [-11.5, 9],
        ])
    })

    it('returns no box without features', () => {
        expect(getBounds({ features: [] })).toBeUndefined()
    })
})

describe('getLegendColor', () => {
    const legends = [
        { startValue: 50, endValue: 100, color: 'green' },
        { startValue: 0, endValue: 50, color: 'red' },
    ]

    it('returns the color of the class the value falls in', () => {
        expect(getLegendColor(10, legends)).toBe('red')
        expect(getLegendColor(50, legends)).toBe('green')
    })

    it('includes the end value in the last class only', () => {
        expect(getLegendColor(100, legends)).toBe('green')
    })

    it('returns no color outside the classes or without a value', () => {
        expect(getLegendColor(120, legends)).toBeUndefined()
        expect(getLegendColor(undefined, legends)).toBeUndefined()
    })
})
