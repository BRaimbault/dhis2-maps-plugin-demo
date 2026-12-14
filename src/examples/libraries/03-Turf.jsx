import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import { distance } from '@turf/distance'
import { nearestPoint } from '@turf/nearest-point'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapLegend } from '../../components/MapLegend.jsx'
import { MapLibreMap } from '../../components/MapLibreMap.jsx'
import { DEFAULT_FACILITY_GROUP_ID } from '../../demoDefaults.js'
import {
    BAND_COLORS,
    DISTANCE_LIMITS,
    getDistanceBands,
    getOutline,
} from '../../lib/distanceBands.js'
import { geoFeaturesToGeoJson, getBounds } from '../../lib/geoJson.js'
import {
    BOUNDARIES_QUERY,
    FACILITIES_QUERY,
    FACILITY_SELECTION_QUERY,
} from '../../queries.js'
import { useQueryData } from '../../useQueryData.js'
import classes from '../examples.module.css'

const LAYERS = [
    {
        id: 'distance-bands',
        type: 'fill',
        source: 'bands',
        paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.7 },
    },
    {
        id: 'org-units-outline',
        type: 'line',
        source: 'orgUnits',
        paint: { 'line-color': '#555555', 'line-width': 1 },
    },
    {
        id: 'facilities',
        type: 'circle',
        source: 'facilities',
        paint: {
            'circle-radius': 4,
            'circle-color': '#333333',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1,
        },
    },
    {
        id: 'nearest-line',
        type: 'line',
        source: 'nearest',
        filter: ['==', ['geometry-type'], 'LineString'],
        paint: {
            'line-color': '#d95f0e',
            'line-width': 2,
            'line-dasharray': [2, 1],
        },
    },
    {
        id: 'nearest-points',
        type: 'circle',
        source: 'nearest',
        filter: ['==', ['geometry-type'], 'Point'],
        paint: {
            'circle-radius': 6,
            'circle-color': '#d95f0e',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2,
        },
    },
]

const NO_SOURCES = {}
const NO_LAYERS = []
const NO_FEATURES = { type: 'FeatureCollection', features: [] }
const BOUNDARY_VARIABLES = { level: '2' }

const LEGEND_ITEMS = BAND_COLORS.map((color, index) => ({
    color,
    label:
        index < DISTANCE_LIMITS.length
            ? i18n.t('{{start}} to {{end}} km', {
                  start: [0, ...DISTANCE_LIMITS][index],
                  end: DISTANCE_LIMITS[index],
              })
            : i18n.t('Over {{distance}} km', {
                  distance: DISTANCE_LIMITS.at(-1),
              }),
}))

const toFeature = (geometry) => ({ type: 'Feature', properties: {}, geometry })

// The clicked point, the nearest facility, and the line between them
const getNearestFeatures = (from, facility) => ({
    type: 'FeatureCollection',
    features: [
        toFeature({ type: 'Point', coordinates: from }),
        toFeature(facility.geometry),
        toFeature({
            type: 'LineString',
            coordinates: [from, facility.geometry.coordinates],
        }),
    ],
})

export const Turf = () => {
    const { data: pickerData } = useDataQuery(FACILITY_SELECTION_QUERY)
    const groups = pickerData?.groups.organisationUnitGroups ?? []
    const [groupId, setGroupId] = useState(DEFAULT_FACILITY_GROUP_ID)
    const [nearest, setNearest] = useState()

    const boundariesResult = useQueryData(BOUNDARIES_QUERY, BOUNDARY_VARIABLES)
    const facilityVariables = useMemo(() => ({ groupId }), [groupId])
    const facilitiesResult = useQueryData(FACILITIES_QUERY, facilityVariables)
    const boundaries = useMemo(
        () =>
            boundariesResult.data &&
            geoFeaturesToGeoJson(boundariesResult.data.boundaries),
        [boundariesResult.data]
    )

    // A new group clears the previous result
    useEffect(() => setNearest(), [groupId])

    // Facilities stored as points
    const facilities = useMemo(() => {
        if (!facilitiesResult.data) {
            return undefined
        }
        const geoJson = geoFeaturesToGeoJson(facilitiesResult.data.facilities)
        return {
            ...geoJson,
            features: geoJson.features.filter(
                (feature) => feature.geometry.type === 'Point'
            ),
        }
    }, [facilitiesResult.data])

    const outline = useMemo(
        () => boundaries && getOutline(boundaries),
        [boundaries]
    )
    const bands = useMemo(
        () => facilities && getDistanceBands(facilities, outline),
        [facilities, outline]
    )

    const sources = useMemo(
        () =>
            boundaries && facilities
                ? {
                      bands,
                      orgUnits: boundaries,
                      facilities,
                      nearest: nearest?.features ?? NO_FEATURES,
                  }
                : NO_SOURCES,
        [boundaries, facilities, bands, nearest]
    )
    const bounds = useMemo(
        () => boundaries && getBounds(boundaries),
        [boundaries]
    )

    const onClick = useCallback(
        ({ lngLat }) => {
            if (!facilities?.features.length) {
                return
            }
            const from = [lngLat.lng, lngLat.lat]
            const facility = nearestPoint(from, facilities)
            setNearest({
                name: facility.properties.name,
                kilometers: distance(from, facility, { units: 'kilometers' }),
                features: getNearestFeatures(from, facility),
            })
        },
        [facilities]
    )

    return (
        <ExamplePage
            title={i18n.t('Turf')}
            description={[
                i18n.t(
                    'Bands of distance to the nearest facility of a group. Click the map for the exact distance from any point.'
                ),
                i18n.t(
                    'Computing the bands for a group pauses the page. To keep the demo simple, it uses no Web Worker or cache.'
                ),
                i18n.t(
                    'Turf measures straight-line distances, not along roads, on a 3 km grid for the bands and exactly on each click.'
                ),
            ]}
            file="libraries/03-Turf.jsx"
        >
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Facilities')}
                    loading={!pickerData}
                    selected={pickerData ? groupId : ''}
                    onChange={({ selected }) => setGroupId(selected)}
                    className={classes.select}
                >
                    {groups.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
            </div>
            <p className={classes.hint}>
                {nearest
                    ? i18n.t(
                          '{{name}} is the nearest facility, {{distance}} km in a straight line.',
                          {
                              name: nearest.name,
                              distance: nearest.kilometers.toFixed(1),
                          }
                      )
                    : i18n.t('Click anywhere on the map.')}
            </p>
            <LoadStatus
                loading={boundariesResult.loading || facilitiesResult.loading}
                error={boundariesResult.error ?? facilitiesResult.error}
                errorTitle={i18n.t('Could not load the facilities')}
            />
            <MapLibreMap
                sources={sources}
                layers={sources === NO_SOURCES ? NO_LAYERS : LAYERS}
                bounds={bounds}
                onClick={onClick}
                width={800}
                height={500}
            />
            {bands && <MapLegend items={LEGEND_ITEMS} />}
        </ExamplePage>
    )
}
