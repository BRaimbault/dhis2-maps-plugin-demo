import { intersect } from '@turf/intersect'
import { isobands } from '@turf/isobands'
import { nearestPoint } from '@turf/nearest-point'
import { pointGrid } from '@turf/point-grid'
import { simplify } from '@turf/simplify'
import { union } from '@turf/union'
import { getBounds } from './geoJson.js'

// Upper limits of the bands in km; the last band has none
export const DISTANCE_LIMITS = [5, 10, 20]
// ColorBrewer PuBu, from near to far
export const BAND_COLORS = ['#f1eef6', '#bdc9e1', '#74a9cf', '#0570b0']

const GRID_CELL_KM = 3
// In degrees, about 200 m: keeps clipping fast, finer detail is not visible
const SIMPLIFY_TOLERANCE = 0.002

const NO_BANDS = { type: 'FeatureCollection', features: [] }

const isArea = ({ geometry }) =>
    geometry?.type === 'Polygon' || geometry?.type === 'MultiPolygon'

// One simplified outline of all areas, to clip the bands to
export const getOutline = (boundaries) => {
    const areas = boundaries.features.filter(isArea)
    if (!areas.length) {
        return undefined
    }
    const outline =
        areas.length === 1
            ? areas[0]
            : union({ type: 'FeatureCollection', features: areas })
    return simplify(outline, { tolerance: SIMPLIFY_TOLERANCE })
}

// Bands of straight-line distance to the nearest facility, from a grid of
// points over the outline, clipped to it
export const getDistanceBands = (facilities, outline) => {
    if (!facilities.features.length || !outline) {
        return NO_BANDS
    }
    const [[west, south], [east, north]] = getBounds({
        type: 'FeatureCollection',
        features: [outline],
    })
    const grid = pointGrid([west, south, east, north], GRID_CELL_KM, {
        units: 'kilometers',
    })
    grid.features.forEach((point) => {
        point.properties.distance = nearestPoint(
            point,
            facilities
        ).properties.distanceToPoint
    })
    const maxDistance = Math.max(
        ...grid.features.map(({ properties }) => properties.distance)
    )
    const breaks = [
        0,
        ...DISTANCE_LIMITS.filter((limit) => limit < maxDistance),
        maxDistance,
    ]
    const bands = simplify(
        isobands(grid, breaks, { zProperty: 'distance' }),
        { tolerance: SIMPLIFY_TOLERANCE }
    )
    return {
        type: 'FeatureCollection',
        features: bands.features
            .map((band, index) => ({
                band: intersect({
                    type: 'FeatureCollection',
                    features: [band, outline],
                }),
                color: BAND_COLORS[index],
            }))
            .filter(({ band }) => band)
            .map(({ band, color }) => ({ ...band, properties: { color } })),
    }
}
