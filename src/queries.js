// Saved maps the current user can see, for the map picker
export const MAPS_QUERY = {
    maps: {
        resource: 'maps',
        params: {
            fields: 'id,displayName~rename(name)',
            order: 'displayName:asc',
            paging: false,
        },
    },
}

// A short-lived Earth Engine token: it fails when the instance has no Google
// service account
export const GOOGLE_TOKEN_QUERY = {
    token: {
        resource: 'tokens/google',
    },
}

// The country and its regions (districts in Sierra Leone), for the org unit
// filter. As in the Maps app's plugin host (SUGGESTIONS_QUERY).
export const ORG_UNITS_QUERY = {
    orgUnits: {
        resource: 'organisationUnits',
        params: {
            fields: 'id,displayName~rename(name)',
            filter: 'level:le:2',
            order: 'level:asc,displayName:asc',
            paging: false,
        },
    },
}

const LEVELS_RESOURCE = {
    resource: 'organisationUnitLevels',
    params: {
        fields: 'level,displayName~rename(name)',
        order: 'level:asc',
        paging: false,
    },
}

// Org unit levels, for layers built in code
export const ORG_UNIT_LEVELS_QUERY = { levels: LEVELS_RESOURCE }

// Areas, org unit groups and levels, for the facilities around which the
// buffer rings are drawn
export const FACILITY_SELECTION_QUERY = {
    ...ORG_UNITS_QUERY,
    groups: {
        resource: 'organisationUnitGroups',
        params: {
            fields: 'id,displayName~rename(name)',
            order: 'displayName:asc',
            paging: false,
        },
    },
    levels: LEVELS_RESOURCE,
}

// Indicators and org unit levels, for the map built in code
export const MAP_BUILDER_QUERY = {
    indicators: {
        resource: 'indicators',
        params: {
            fields: 'id,displayName~rename(name)',
            order: 'displayName:asc',
            paging: false,
        },
    },
    levels: LEVELS_RESOURCE,
}

// Programs with the feature type of their stages, enrollments and tracked
// entity type, for the events page
export const EVENT_PROGRAMS_QUERY = {
    programs: {
        resource: 'programs',
        params: {
            fields: 'id,displayName~rename(name),programType,featureType,trackedEntityType[id,featureType],programStages[id,displayName~rename(name),featureType]',
            order: 'displayName:asc',
            paging: false,
        },
    },
}

// The same org units as the analytics values: organisationUnits.geojson
// would return the whole level, also outside the user's org units
const BOUNDARIES_RESOURCE = {
    resource: 'geoFeatures',
    params: ({ level }) => ({ ou: `ou:USER_ORGUNIT;LEVEL-${level}` }),
}

const FACILITIES_RESOURCE = {
    resource: 'geoFeatures',
    params: ({ groupId }) => ({ ou: `ou:USER_ORGUNIT;OU_GROUP-${groupId}` }),
}

// Everything a thematic map drawn with MapLibre needs: boundaries, values,
// the legend set of the indicator and facilities
export const THEMATIC_MAP_QUERY = {
    boundaries: BOUNDARIES_RESOURCE,
    values: {
        resource: 'analytics',
        params: ({ indicatorId, periodId, level }) => ({
            dimension: [
                `dx:${indicatorId}`,
                `ou:USER_ORGUNIT;LEVEL-${level}`,
            ],
            filter: `pe:${periodId}`,
        }),
    },
    indicator: {
        resource: 'indicators',
        id: ({ indicatorId }) => indicatorId,
        params: {
            fields: 'legendSets[legends[name,startValue,endValue,color]]',
        },
    },
    facilities: FACILITIES_RESOURCE,
}

// Loaded apart, so a new facility group doesn't reload the boundaries
export const BOUNDARIES_QUERY = { boundaries: BOUNDARIES_RESOURCE }

export const FACILITIES_QUERY = { facilities: FACILITIES_RESOURCE }

// Basemaps added by the instance administrator
export const EXTERNAL_BASEMAPS_QUERY = {
    externalMapLayers: {
        resource: 'externalMapLayers',
        params: {
            fields: 'id,displayName~rename(name)',
            filter: 'mapLayerPosition:eq:BASEMAP',
            paging: false,
        },
    },
}

// Overlays added by the instance administrator, with the fields the Maps app
// builds a layer config from (EXTERNAL_MAP_LAYER_QUERY)
export const EXTERNAL_OVERLAYS_QUERY = {
    externalMapLayers: {
        resource: 'externalMapLayers',
        params: {
            fields: 'id,displayName~rename(name),url,attribution,mapService,layers,imageFormat,legendSet,legendSetUrl',
            filter: 'mapLayerPosition:eq:OVERLAY',
            order: 'displayName:asc',
            paging: false,
        },
    },
}

// The installed apps, to find where the Maps app serves its plugin
export const APPS_QUERY = {
    apps: {
        resource: 'apps',
    },
}

// The fields the Dashboard app loads for a map item. Copied from the Maps
// app's own plugin host (src/pluginHost/pluginHostQueries.js in
// github.com/dhis2/maps-app), which mirrors the Dashboard app.
const DIMENSION_FIELDS =
    'dimension,legendSet[id],filter,programStage,items[dimensionItem~rename(id),displayName~rename(name),dimensionItemType],dimensionType,program[id],optionSet[id],valueType'

const AXES_FIELDS = ['columns', 'rows', 'filters']
    .map((axis) => `${axis}[${DIMENSION_FIELDS}]`)
    .join(',')

const FAVORITE_FIELDS = [
    'id',
    'displayName~rename(name)',
    'type',
    'displayDescription~rename(description)',
    AXES_FIELDS,
    '*',
    '!attributeDimensions',
    '!attributeValues',
    '!category',
    '!categoryDimensions',
    '!categoryOptionGroupSetDimensions',
    '!columnDimensions',
    '!dataDimensionItems',
    '!dataElementDimensions',
    '!dataElementGroupSetDimensions',
    '!filterDimensions',
    '!itemOrganisationUnitGroups',
    '!lastUpdatedBy',
    '!organisationUnitGroupSetDimensions',
    '!organisationUnitLevels',
    '!organisationUnits',
    '!programIndicatorDimensions',
    '!relativePeriods',
    '!reportParams',
    '!rowDimensions',
    '!translations',
    '!userOrganisationUnit',
    '!userOrganisationUnitChildren',
    '!userOrganisationUnitGrandChildren',
].join(',')

const MAP_VIEW_FIELDS = [
    FAVORITE_FIELDS,
    'program[id,displayName~rename(name)]',
    'programStage[id,displayName~rename(name)]',
    'trackedEntityType[id,displayName~rename(name)]',
].join(',')

const MAP_FIELDS = `id,displayName~rename(name),user,longitude,latitude,zoom,basemap,basemaps,mapViews[${MAP_VIEW_FIELDS}]`

// Saved charts and pivot tables, for "view as map"
export const VISUALIZATIONS_QUERY = {
    visualizations: {
        resource: 'visualizations',
        params: {
            fields: 'id,displayName~rename(name)',
            order: 'displayName:asc',
            paging: false,
        },
    },
}

// One visualization with the dimensions the plugin converts to a layer
export const VISUALIZATION_QUERY = {
    visualization: {
        resource: 'visualizations',
        id: ({ id }) => id,
        params: {
            fields: `id,displayName~rename(name),type,aggregationType,yearlySeries,${AXES_FIELDS}`,
        },
    },
}

// One saved map with its layers (map views)
export const MAP_QUERY = {
    map: {
        resource: 'maps',
        id: ({ id }) => id,
        params: { fields: MAP_FIELDS },
    },
}
