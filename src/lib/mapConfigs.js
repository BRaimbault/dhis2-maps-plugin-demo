// Builders for map layers (mapViews) in the shape the Maps app saves them,
// so the plugin can render a map that was never saved.
// The shapes are copied from saved maps in src/lib/fixtures.

// Maps app defaults for an automatic legend: equal intervals, 5 classes,
// the YlOrBr colour scale
const EQUAL_INTERVALS = 2
const DEFAULT_CLASSES = 5
const DEFAULT_COLOR_SCALE = '#ffffd4,#fed98e,#fe9929,#d95f0e,#993404'

const getOrgUnitLevelRows = (level) => [
    {
        dimension: 'ou',
        dimensionType: 'ORGANISATION_UNIT',
        items: [{ id: `LEVEL-${level}`, name: `LEVEL-${level}` }],
    },
]

// A choropleth of an indicator for the org units at one level, in one period
export const getThematicLayer = ({
    id = 'thematicLayer',
    indicator,
    periodId,
    level,
    method = EQUAL_INTERVALS,
}) => ({
    id,
    layer: 'thematic',
    name: indicator.name,
    columns: [
        {
            dimension: 'dx',
            dimensionType: 'DATA_X',
            items: [
                {
                    id: indicator.id,
                    name: indicator.name,
                    dimensionItemType: 'INDICATOR',
                },
            ],
        },
    ],
    rows: getOrgUnitLevelRows(level),
    filters: [
        {
            dimension: 'pe',
            dimensionType: 'PERIOD',
            items: [{ id: periodId, name: periodId, dimensionItemType: 'PERIOD' }],
        },
    ],
    thematicMapType: 'CHOROPLETH',
    renderingStrategy: 'SINGLE',
    method,
    classes: DEFAULT_CLASSES,
    colorScale: DEFAULT_COLOR_SCALE,
    opacity: 0.9,
})

// The outlines of the org units at one level
export const getBoundaryLayer = ({ id = 'boundaryLayer', level, name }) => ({
    id,
    layer: 'orgUnit',
    name,
    columns: [],
    rows: getOrgUnitLevelRows(level),
    filters: [],
    opacity: 1,
})

// WorldPop population total, as in maps-app
// constants/earthEngineLayers/population_total_Worldpop-Global2.js
export const WORLDPOP_POPULATION = {
    datasetId: 'projects/sat-io/open-datasets/WORLDPOP/pop',
    name: 'Population WorldPop Global2',
    band: 'population',
    style: {
        min: 0,
        max: 25,
        palette: ['#fee5d9', '#fcbba1', '#fc9272', '#fb6a4a', '#de2d26', '#a50f15'],
    },
    firstYear: 2015,
    lastYear: 2030,
}

const getYearPeriod = (year) => ({
    id: String(year),
    startDate: `${year}-01-01T00:00:00.000Z`,
    endDate: `${year}-12-31T00:00:00.000Z`,
    year,
    name: String(year),
})

// An Earth Engine dataset for one year, aggregated to the org units at one
// level. The plugin finds the dataset only when config is a JSON string, as
// the Maps app saves it.
export const getEarthEngineLayer = ({
    id = 'earthEngineLayer',
    dataset = WORLDPOP_POPULATION,
    year,
    level,
    aggregationType = ['sum'],
}) => ({
    id,
    layer: 'earthEngine',
    name: dataset.name,
    config: JSON.stringify({
        id: dataset.datasetId,
        style: dataset.style,
        band: dataset.band,
        aggregationType,
        period: getYearPeriod(year),
    }),
    columns: [],
    rows: getOrgUnitLevelRows(level),
    filters: [],
    opacity: 0.9,
})

// Facilities: the org units with point coordinates among orgUnits (org units,
// LEVEL-n and OU_GROUP-id items), each with a buffer of areaRadius meters
export const getFacilityLayer = ({
    id = 'facilityLayer',
    name,
    orgUnits,
    areaRadius,
    opacity = 1,
}) => ({
    id,
    layer: 'facility',
    name,
    columns: [],
    rows: [
        {
            dimension: 'ou',
            dimensionType: 'ORGANISATION_UNIT',
            items: orgUnits,
        },
    ],
    filters: [],
    ...(areaRadius && { areaRadius }),
    opacity,
})

// One facility layer per radius, the largest first and lightest, so the
// buffers read as rings. Then the facilities without a buffer, on top.
export const getBufferRingLayers = ({ name, orgUnits, radii }) => {
    const largestFirst = [...radii].sort((a, b) => b - a)
    const rings = largestFirst.map((areaRadius, index) =>
        getFacilityLayer({
            id: `bufferRing-${areaRadius}`,
            name: `${name}, ${areaRadius / 1000} km`,
            orgUnits,
            areaRadius,
            opacity: 0.35 + 0.25 * index,
        })
    )
    return [...rings, getFacilityLayer({ name, orgUnits })]
}

// Layer types of the external map services, as in maps-app util/external.js
const MAP_SERVICE_TYPES = {
    WMS: 'wmsLayer',
    XYZ: 'tileLayer',
    TMS: 'tileLayer',
    VECTOR_STYLE: 'vectorStyle',
    GEOJSON_URL: 'geoJson',
}

// The layer config of an external map layer from /api/externalMapLayers, as
// the Maps app builds it
export const getExternalLayerConfig = ({
    id,
    name,
    attribution,
    mapService,
    url,
    layers,
    imageFormat,
    legendSet,
    legendSetUrl,
}) => ({
    id,
    type: MAP_SERVICE_TYPES[mapService],
    url,
    attribution,
    name,
    layers,
    tms: mapService === 'TMS',
    format: imageFormat === 'JPG' ? 'image/jpeg' : 'image/png',
    legendSet,
    legendSetUrl,
})

const NO_ORG_UNITS = [
    { dimension: 'ou', dimensionType: 'ORGANISATION_UNIT', items: [] },
]

// A tile, WMS or vector style overlay. With a config id, the plugin also
// fetches the registered layer; without one, it uses the config as is.
export const getExternalLayer = ({ id = 'externalLayer', config, opacity = 1 }) => ({
    id,
    layer: 'external',
    name: config.name,
    config: JSON.stringify(config),
    columns: [],
    rows: NO_ORG_UNITS,
    filters: [],
    opacity,
})

// The features of a GeoJSON file, fetched by the browser from config.url.
// featureStyle: color (fill), strokeColor, weight, pointSize. The plugin's
// legend reads featureStyle inside config only when config is a JSON string.
export const getGeoJsonUrlLayer = ({
    id = 'geoJsonUrlLayer',
    config,
    featureStyle,
    opacity = 1,
}) => ({
    id,
    layer: 'geoJsonUrl',
    name: config.name,
    config: JSON.stringify({ ...config, featureStyle }),
    columns: [],
    rows: NO_ORG_UNITS,
    filters: [],
    opacity,
})

// A map for the plugin's visualization prop. As in the Maps app, the last
// layer is drawn on top.
export const getMapConfig = ({ name, basemapId = 'osmLight', mapViews }) => ({
    name,
    basemap: { id: basemapId },
    mapViews,
})
