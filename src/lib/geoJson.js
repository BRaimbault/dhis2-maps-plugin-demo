// geoFeatures geometry types (ty) and their GeoJSON names
const GEOMETRY_TYPES = { 1: 'Point', 2: 'Polygon' }

// A polygon is a list of rings, a multipolygon a list of polygons
const getPolygonType = (coordinates) =>
    Array.isArray(coordinates[0]?.[0]?.[0]) ? 'MultiPolygon' : 'Polygon'

// geoFeatures items ({ id, na, le, ty, co }) as a GeoJSON FeatureCollection,
// with co parsed: the server sends it as a JSON string
export const geoFeaturesToGeoJson = (geoFeatures) => ({
    type: 'FeatureCollection',
    features: geoFeatures
        .filter((item) => GEOMETRY_TYPES[item.ty] && item.co)
        .map(({ id, na, le, ty, co }) => {
            const coordinates = JSON.parse(co)
            const type =
                GEOMETRY_TYPES[ty] === 'Point'
                    ? 'Point'
                    : getPolygonType(coordinates)
            return {
                type: 'Feature',
                id,
                properties: { id, name: na, level: le },
                geometry: { type, coordinates },
            }
        }),
})

const isAtZero = ({ type, coordinates }) =>
    type === 'Point' && coordinates[0] === 0 && coordinates[1] === 0

// Event or enrollment rows keyed by header (their id, ouname, geometry as
// GeoJSON text) as a FeatureCollection, without those that have no location
// or [0, 0]
export const analyticsRowsToGeoJson = (rows, idKey) => ({
    type: 'FeatureCollection',
    features: rows
        .filter((row) => row.geometry)
        .map((row) => ({
            type: 'Feature',
            id: row[idKey],
            properties: { id: row[idKey], orgUnitName: row.ouname },
            geometry: JSON.parse(row.geometry),
        }))
        .filter((feature) => !isAtZero(feature.geometry)),
})

// Event clusters keyed by header (count, center as GeoJSON text) as a
// FeatureCollection of their centers
export const clusterRowsToGeoJson = (rows) => ({
    type: 'FeatureCollection',
    features: rows.map(({ count, center }) => ({
        type: 'Feature',
        properties: { count: Number(count) },
        geometry: JSON.parse(center),
    })),
})

// Tracker API items (events, enrollments, tracked entities), whose geometry
// is a GeoJSON object, as a FeatureCollection of those that have one
export const trackerItemsToGeoJson = (items, idKey) => ({
    type: 'FeatureCollection',
    features: items
        .filter((item) => item.geometry)
        .map((item) => ({
            type: 'Feature',
            id: item[idKey],
            properties: { id: item[idKey] },
            geometry: item.geometry,
        })),
})

// Analytics values ({ headers, rows }) added to the features of their org
// unit as properties.value; features without a value get none
export const joinAnalyticsValues = (featureCollection, analytics) => {
    const names = analytics.headers.map((header) => header.name)
    const ouIndex = names.indexOf('ou')
    const valueIndex = names.indexOf('value')
    const values = new Map(
        analytics.rows.map((row) => [row[ouIndex], Number(row[valueIndex])])
    )
    return {
        ...featureCollection,
        features: featureCollection.features.map((feature) => ({
            ...feature,
            properties: {
                ...feature.properties,
                value: values.get(feature.id),
            },
        })),
    }
}

// The color of org units without data in the Maps app
export const NO_DATA_COLOR = '#cccccc'

// Each feature with properties.color, from the legend class of its value
export const colorFeatures = (featureCollection, legends) => ({
    ...featureCollection,
    features: featureCollection.features.map((feature) => ({
        ...feature,
        properties: {
            ...feature.properties,
            color:
                getLegendColor(feature.properties.value, legends) ??
                NO_DATA_COLOR,
        },
    })),
})

// Yellow to brown in five steps, the Maps app's default color scale
const DEFAULT_COLORS = ['#ffffd4', '#fed98e', '#fe9929', '#d95f0e', '#993404']

// Five classes of equal width between the lowest and the highest value, as
// the Maps app makes for a data item without a legend set
export const getEqualIntervalLegends = (values, colors = DEFAULT_COLORS) => {
    const defined = values.filter((value) => value !== undefined)
    if (!defined.length) {
        return []
    }
    const min = Math.min(...defined)
    const step = (Math.max(...defined) - min) / colors.length
    return colors.map((color, index) => ({
        startValue: min + step * index,
        endValue: min + step * (index + 1),
        color,
    }))
}

const forEachPosition = (coordinates, callback) => {
    if (typeof coordinates[0] === 'number') {
        callback(coordinates)
    } else {
        coordinates.forEach((item) => forEachPosition(item, callback))
    }
}

// The [[west, south], [east, north]] box around all features
export const getBounds = (featureCollection) => {
    const box = [Infinity, Infinity, -Infinity, -Infinity]
    featureCollection.features.forEach(({ geometry }) =>
        forEachPosition(geometry.coordinates, ([x, y]) => {
            box[0] = Math.min(box[0], x)
            box[1] = Math.min(box[1], y)
            box[2] = Math.max(box[2], x)
            box[3] = Math.max(box[3], y)
        })
    )
    return box[0] === Infinity
        ? undefined
        : [
              [box[0], box[1]],
              [box[2], box[3]],
          ]
}

// The color of the legend class a value falls in: from its start value up to
// its end value, the end included in the last class only
export const getLegendColor = (value, legends) => {
    if (value === undefined) {
        return undefined
    }
    const sorted = [...legends].sort((a, b) => a.startValue - b.startValue)
    const legend = sorted.find(
        (item, index) =>
            value >= item.startValue &&
            (value < item.endValue ||
                (index === sorted.length - 1 && value === item.endValue))
    )
    return legend?.color
}
