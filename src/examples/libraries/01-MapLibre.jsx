import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { NoticeBox, SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import maplibregl from 'maplibre-gl'
import React, { useCallback, useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapLegend } from '../../components/MapLegend.jsx'
import { MapLibreMap } from '../../components/MapLibreMap.jsx'
import {
    DEFAULT_FACILITY_GROUP_ID,
    DEFAULT_INDICATOR_ID,
} from '../../demoDefaults.js'
import {
    colorFeatures,
    geoFeaturesToGeoJson,
    getBounds,
    getEqualIntervalLegends,
    joinAnalyticsValues,
    NO_DATA_COLOR,
} from '../../lib/geoJson.js'
import { getRelativePeriods } from '../../lib/periods.js'
import { MAP_BUILDER_QUERY, THEMATIC_MAP_QUERY } from '../../queries.js'
import { useQueryData } from '../../useQueryData.js'
import classes from '../examples.module.css'

// Org units filled with the color of their value, then their outline, then
// the facilities on top
const LAYERS = [
    {
        id: 'org-units-fill',
        type: 'fill',
        source: 'orgUnits',
        paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.8 },
    },
    {
        id: 'org-units-outline',
        type: 'line',
        source: 'orgUnits',
        paint: { 'line-color': '#333333', 'line-width': 0.5 },
    },
    {
        id: 'facilities',
        type: 'circle',
        source: 'facilities',
        paint: {
            'circle-radius': 3,
            'circle-color': '#333333',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1,
        },
    },
]

const NO_SOURCES = {}
const NO_LAYERS = []
const CLICKABLE_LAYERS = ['org-units-fill']

// Boundaries with their value and color, the legend, and the facilities
const getMapData = ({ boundaries, values, indicator, facilities }) => {
    const orgUnits = joinAnalyticsValues(boundaries, values)
    const legends =
        indicator.legendSets[0]?.legends ??
        getEqualIntervalLegends(
            orgUnits.features.map((feature) => feature.properties.value)
        )
    const sortedLegends = [...legends].sort(
        (a, b) => a.startValue - b.startValue
    )
    return {
        sources: {
            orgUnits: colorFeatures(orgUnits, legends),
            facilities: geoFeaturesToGeoJson(facilities),
        },
        legendItems: [
            ...sortedLegends.map(({ startValue, endValue, color }) => ({
                color,
                label: i18n.t('{{start}} to {{end}}', {
                    start: formatNumber(startValue),
                    end: formatNumber(endValue),
                }),
            })),
            { color: NO_DATA_COLOR, label: i18n.t('No data') },
        ],
        bounds: getBounds(boundaries),
    }
}

const formatNumber = (value) =>
    Number.isInteger(value) ? String(value) : value.toFixed(1)

export const MapLibre = () => {
    const { data: pickerData } = useDataQuery(MAP_BUILDER_QUERY)
    const indicators = pickerData?.indicators.indicators ?? []
    const levels = pickerData?.levels.organisationUnitLevels ?? []
    const periods = getRelativePeriods()

    const [indicatorId, setIndicatorId] = useState(DEFAULT_INDICATOR_ID)
    const [periodId, setPeriodId] = useState('LAST_YEAR')
    const [level, setLevel] = useState('2')

    const variables = useMemo(
        () => ({
            indicatorId,
            periodId,
            level,
            groupId: DEFAULT_FACILITY_GROUP_ID,
        }),
        [indicatorId, periodId, level]
    )
    const { loading, error, data } = useQueryData(
        THEMATIC_MAP_QUERY,
        variables
    )
    const mapData = useMemo(() => data && getMapData(data), [data])

    // A popup with the name and value of the org unit under the click
    const onClick = useCallback((event, map) => {
        const [feature] = map.queryRenderedFeatures(event.point, {
            layers: CLICKABLE_LAYERS,
        })
        if (!feature) {
            return
        }
        const { name, value } = feature.properties
        new maplibregl.Popup()
            .setLngLat(event.lngLat)
            .setText(`${name}, ${value ?? i18n.t('No data')}`)
            .addTo(map)
    }, [])

    return (
        <ExamplePage
            title={i18n.t('MapLibre GL JS')}
            description={[
                i18n.t(
                    'The value of an indicator in each org unit, colored by its legend, with facilities, drawn without the plugin.'
                ),
                i18n.t(
                    'The app loads boundaries, values, legend set and facilities with the requests of the DHIS2 API section.'
                ),
                i18n.t(
                    'MapLibre GL JS draws them with WebGL on the Maps app basemap. Click an org unit to see its value.'
                ),
            ]}
            file="libraries/01-MapLibre.jsx"
        >
            <NoticeBox
                title={i18n.t('When to draw your own map')}
                className={classes.note}
            >
                {i18n.t(
                    'Start with the Maps plugin. When it doesn’t give your app enough flexibility, such as its own interactions or analysis on click, draw the map with these libraries and the requests of the DHIS2 API section.'
                )}
            </NoticeBox>
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Indicator')}
                    filterable
                    noMatchText={i18n.t('No indicators found')}
                    loading={!pickerData}
                    selected={pickerData ? indicatorId : ''}
                    onChange={({ selected }) => setIndicatorId(selected)}
                    className={classes.wideSelect}
                >
                    {indicators.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
                <SingleSelectField
                    label={i18n.t('Period')}
                    selected={periodId}
                    onChange={({ selected }) => setPeriodId(selected)}
                    className={classes.select}
                >
                    {periods.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
                <SingleSelectField
                    label={i18n.t('Org unit level')}
                    selected={pickerData ? level : ''}
                    onChange={({ selected }) => setLevel(selected)}
                    className={classes.select}
                >
                    {levels.map(({ level, name }) => (
                        <SingleSelectOption
                            key={level}
                            value={String(level)}
                            label={name}
                        />
                    ))}
                </SingleSelectField>
            </div>
            <LoadStatus
                loading={loading}
                error={error}
                errorTitle={i18n.t('Could not load the map data')}
            />
            <MapLibreMap
                sources={mapData?.sources ?? NO_SOURCES}
                layers={mapData ? LAYERS : NO_LAYERS}
                bounds={mapData?.bounds}
                clickableLayers={CLICKABLE_LAYERS}
                onClick={onClick}
                width={800}
                height={500}
            />
            {mapData && <MapLegend items={mapData.legendItems} />}
        </ExamplePage>
    )
}
