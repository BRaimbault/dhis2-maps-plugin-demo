import {
    BAND_COLORS,
    getDistanceBands,
    getOutline,
} from './distanceBands.js'
import { getBounds } from './geoJson.js'

const toFeature = (geometry) => ({ type: 'Feature', properties: {}, geometry })
const toCollection = (features) => ({ type: 'FeatureCollection', features })

const square = (west, south, size) =>
    toFeature({
        type: 'Polygon',
        coordinates: [
            [
                [west, south],
                [west + size, south],
                [west + size, south + size],
                [west, south + size],
                [west, south],
            ],
        ],
    })

const point = (coordinates) => toFeature({ type: 'Point', coordinates })

// About 55 km wide, with one facility in the middle
const AREA = square(-11.5, 8, 0.5)
const FACILITY = [-11.25, 8.25]

describe('getOutline', () => {
    it('merges adjacent areas into one outline and skips points', () => {
        const outline = getOutline(
            toCollection([
                square(-11.5, 8, 0.5),
                square(-11, 8, 0.5),
                point(FACILITY),
            ])
        )
        expect(outline.geometry.type).toBe('Polygon')
        expect(getBounds(toCollection([outline]))).toEqual([
            [-11.5, 8],
            [-10.5, 8.5],
        ])
    })

    it('returns nothing without areas', () => {
        expect(getOutline(toCollection([point(FACILITY)]))).toBeUndefined()
    })
})

describe('getDistanceBands', () => {
    it('returns one band per distance class, colored from near to far', () => {
        const bands = getDistanceBands(toCollection([point(FACILITY)]), AREA)
        expect(bands.features.map(({ properties }) => properties.color)).toEqual(
            BAND_COLORS
        )
    })

    it('clips the bands to the outline', () => {
        const bands = getDistanceBands(toCollection([point(FACILITY)]), AREA)
        bands.features.forEach((band) => {
            const [[west, south], [east, north]] = getBounds(
                toCollection([band])
            )
            expect(west).toBeGreaterThanOrEqual(-11.5)
            expect(south).toBeGreaterThanOrEqual(8)
            expect(east).toBeLessThanOrEqual(-11)
            expect(north).toBeLessThanOrEqual(8.5)
        })
    })

    it('draws the first band about 5 km around the facility', () => {
        const [first] = getDistanceBands(
            toCollection([point(FACILITY)]),
            AREA
        ).features
        const [[west, south], [east, north]] = getBounds(toCollection([first]))
        expect(west).toBeLessThan(FACILITY[0])
        expect(east).toBeGreaterThan(FACILITY[0])
        expect(south).toBeLessThan(FACILITY[1])
        expect(north).toBeGreaterThan(FACILITY[1])
        // 10 km is about 0.09 degrees here; the grid makes the edge approximate
        expect(east - west).toBeGreaterThan(0.06)
        expect(east - west).toBeLessThan(0.13)
    })

    it('leaves out the classes beyond the farthest point', () => {
        // About 11 km wide: no point is 10 km or more from the facility
        const bands = getDistanceBands(
            toCollection([point([-11.2, 8.2])]),
            square(-11.25, 8.15, 0.1)
        )
        expect(bands.features.map(({ properties }) => properties.color)).toEqual(
            BAND_COLORS.slice(0, 2)
        )
    })

    it('returns no bands without facilities', () => {
        expect(getDistanceBands(toCollection([]), AREA).features).toEqual([])
    })
})
