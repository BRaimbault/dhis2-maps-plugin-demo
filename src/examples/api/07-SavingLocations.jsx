import i18n from '@dhis2/d2-i18n'
import { NoticeBox } from '@dhis2/ui'
import React from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { GeoJsonPreview } from '../../components/GeoJsonPreview.jsx'
import { DEFAULT_AREA_ID } from '../../demoDefaults.js'
import { geoFeaturesToGeoJson } from '../../lib/geoJson.js'
import classes from '../examples.module.css'

const DOCS_URL =
    'https://docs.dhis2.org/en/develop/using-the-api/dhis-core-version-master/metadata.html#geojson-import'
const TRACKER_DOCS_URL =
    'https://docs.dhis2.org/en/develop/using-the-api/dhis-core-version-master/tracker.html#webapi_tracker_import'

// Catchment area, an org unit attribute of value type GeoJSON in the Sierra
// Leone demo database
const CATCHMENT_ATTRIBUTE_ID = 'ihn1wb9eho8'

// Ngelehun CHC, a facility in Bo
const FACILITY_ID = 'DiszpKrYNg8'

const square = (x, y, size) => ({
    type: 'Polygon',
    coordinates: [
        [
            [x, y],
            [x + size, y],
            [x + size, y + size],
            [x, y + size],
            [x, y],
        ],
    ],
})

const BOUNDARIES_MUTATION = {
    resource: 'organisationUnits/geometry',
    type: 'create',
    data: {
        type: 'FeatureCollection',
        features: [
            {
                type: 'Feature',
                id: DEFAULT_AREA_ID,
                geometry: square(-12, 7.6, 0.8),
            },
        ],
    },
}

const BOUNDARIES_BY_CODE_MUTATION = {
    resource: 'organisationUnits/geometry',
    type: 'create',
    params: {
        geoJsonId: false,
        geoJsonProperty: 'code',
        orgUnitProperty: 'code',
    },
    data: {
        type: 'FeatureCollection',
        features: [
            {
                type: 'Feature',
                properties: { code: 'OU_264' },
                geometry: square(-12, 7.6, 0.8),
            },
        ],
    },
}

const LOCATION_MUTATION = {
    resource: `organisationUnits/${FACILITY_ID}/geometry`,
    type: 'create',
    data: { type: 'Point', coordinates: [-11.7896, 8.0219] },
}

const CATCHMENT_MUTATION = {
    resource: 'organisationUnits/geometry',
    type: 'create',
    params: { attributeId: CATCHMENT_ATTRIBUTE_ID },
    data: {
        type: 'FeatureCollection',
        features: [
            {
                type: 'Feature',
                id: FACILITY_ID,
                geometry: square(-11.81, 8.0, 0.04),
            },
        ],
    },
}

const CATCHMENTS_QUERY = {
    catchments: {
        resource: 'geoFeatures',
        params: {
            ou: `ou:${DEFAULT_AREA_ID};LEVEL-4`,
            coordinateField: CATCHMENT_ATTRIBUTE_ID,
        },
    },
}

// An event of Inpatient morbidity and mortality moved to a new location,
// checked by the tracker import without saving it
const EVENT_MUTATION = {
    resource: 'tracker',
    type: 'create',
    params: { async: false, importMode: 'VALIDATE', importStrategy: 'UPDATE' },
    data: {
        events: [
            {
                event: 'sniJazVXa53',
                program: 'eBAyeGv0exc',
                programStage: 'Zj7UnCAulEk',
                orgUnit: 'XzmWizbR343',
                occurredAt: '2025-12-09',
                geometry: { type: 'Point', coordinates: [-11.97, 8.94] },
            },
        ],
    },
}

const previewCatchments = (geoFeatures) => (
    <GeoJsonPreview data={geoFeaturesToGeoJson(geoFeatures)} />
)

const toTrackerReport = ({ status, stats, validationReport }) => ({
    status,
    stats,
    errors: validationReport.errorReports.map(({ message }) => message),
})

export const SavingLocations = () => (
    <ExamplePage
        title={i18n.t('Saving locations')}
        description={[
            i18n.t(
                'Saving where things are: the boundary or location of org units, a catchment area, the location of an event.'
            ),
            i18n.t(
                'The app sends GeoJSON to the org unit geometry import (2.39 and later), or to the tracker import.'
            ),
            i18n.t(
                'This page runs only requests that change nothing. The others are shown with their body.'
            ),
        ]}
        file="api/07-SavingLocations.jsx"
        docsUrl={DOCS_URL}
    >
        <NoticeBox
            warning
            title={i18n.t('Try writes on a server of your own')}
            className={classes.note}
        >
            {i18n.t(
                'The geometry import has a dryRun parameter, but on 2.43.3 it saved the geometry anyway. The tracker import’s importMode=VALIDATE saves nothing.'
            )}
        </NoticeBox>
        <section className={classes.section}>
            <h2 className={classes.sectionTitle}>
                {i18n.t('Org unit boundaries and locations')}
            </h2>
            <ApiRequestCard
                title={i18n.t('Boundaries of many org units')}
                description={i18n.t(
                    'A FeatureCollection, each feature with the id of its org unit. Its geometry replaces the boundary, and a null geometry clears it. The report counts the org units imported, updated, ignored and deleted.'
                )}
                mutation={BOUNDARIES_MUTATION}
                runnable={false}
            />
            <ApiRequestCard
                title={i18n.t('Boundaries matched by code')}
                description={i18n.t(
                    'The same import for a file from elsewhere, such as a GIS export: geoJsonId=false, geoJsonProperty names the feature property that holds the org unit’s code (orgUnitProperty), or its name or id.'
                )}
                mutation={BOUNDARIES_BY_CODE_MUTATION}
                runnable={false}
            />
            <ApiRequestCard
                title={i18n.t('The location of one org unit')}
                description={i18n.t(
                    'One geometry for one org unit, such as the point of a facility.'
                )}
                mutation={LOCATION_MUTATION}
                runnable={false}
            />
        </section>
        <section className={classes.section}>
            <h2 className={classes.sectionTitle}>
                {i18n.t('A catchment area, beside the boundary')}
            </h2>
            <p className={classes.hint}>
                {i18n.t(
                    'An org unit attribute of value type GeoJSON holds a second geometry, such as the area a facility serves. In the Maps app, thematic, boundary, facility and Earth Engine layers draw it with Use associated geometry.'
                )}
            </p>
            <ApiRequestCard
                title={i18n.t('Save catchment areas')}
                description={i18n.t(
                    'The same import with attributeId: the geometry goes to that attribute, and the boundary stays as it is.'
                )}
                mutation={CATCHMENT_MUTATION}
                runnable={false}
            />
            <ApiRequestCard
                title={i18n.t('Read catchment areas')}
                description={i18n.t(
                    'geoFeatures with coordinateField reads the attribute instead of the boundary: here the catchment areas of the facilities in Bo.'
                )}
                queries={CATCHMENTS_QUERY}
                preview={previewCatchments}
            />
        </section>
        <section className={classes.section}>
            <h2 className={classes.sectionTitle}>
                {i18n.t('The location of an event')}
            </h2>
            <ApiRequestCard
                title={i18n.t('Move an event, validated only')}
                description={i18n.t(
                    'The event with its id, program, stage, org unit, date and new geometry, sent with importStrategy=UPDATE. importMode=VALIDATE runs every check and saves nothing; without it, the event moves. Enrollments and tracked entities take a geometry the same way.'
                )}
                mutation={EVENT_MUTATION}
                transform={toTrackerReport}
            />
            <p className={classes.hint}>
                <a href={TRACKER_DOCS_URL} target="_blank" rel="noreferrer">
                    {i18n.t('Tracker import docs')}
                </a>
            </p>
        </section>
    </ExamplePage>
)
