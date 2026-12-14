import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { GeoJsonPreview } from '../../components/GeoJsonPreview.jsx'
import {
    DEFAULT_EVENT_PROGRAM_ID,
    DEFAULT_TRACKER_PROGRAM_ID,
} from '../../demoDefaults.js'
import { rowsToObjects } from '../../lib/apiRequests.js'
import {
    analyticsRowsToGeoJson,
    clusterRowsToGeoJson,
    trackerItemsToGeoJson,
} from '../../lib/geoJson.js'
import { EVENT_PROGRAMS_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const DOCS_URL =
    'https://docs.dhis2.org/en/develop/using-the-api/dhis-core-version-master/analytics.html#webapi_event_analytics'
const TRACKER_DOCS_URL =
    'https://docs.dhis2.org/en/develop/using-the-api/dhis-core-version-master/tracker.html#webapi_tracker_export_tracked_entities'

const getPeriods = () => [
    { id: 'LAST_5_YEARS', name: i18n.t('Last 5 years') },
    { id: 'LAST_YEAR', name: i18n.t('Last year') },
    { id: 'THIS_YEAR', name: i18n.t('This year') },
    { id: 'LAST_12_MONTHS', name: i18n.t('Last 12 months') },
]

const getSources = () => [
    {
        topic: i18n.t('Requests'),
        analytics: 'analytics/events/query, aggregate, count, cluster; analytics/enrollments/query; analytics/trackedEntities/query',
        captured: 'tracker/events, tracker/enrollments, tracker/trackedEntities',
    },
    {
        topic: i18n.t('Only records with a location'),
        analytics: i18n.t(
            'coordinatesOnly, or geometryOnly for tracked entities: there coordinatesOnly leaves out polygons'
        ),
        captured: i18n.t(
            'No parameter: the app pages through every record and skips those without geometry'
        ),
    },
    {
        topic: i18n.t('Counts and clusters'),
        analytics: i18n.t(
            'Per org unit and period, and clusters of nearby events for large numbers'
        ),
        captured: i18n.t('None: one record at a time'),
    },
    {
        topic: i18n.t('Confidentiality'),
        analytics: i18n.t(
            'Counts and clusters show no single record. Records come from the user’s data output and analysis org units.'
        ),
        captured: i18n.t(
            'Every record the user may read: search org units for open programs, capture org units for protected and closed ones'
        ),
    },
    {
        topic: i18n.t('Up to date'),
        analytics: i18n.t(
            'As of the last analytics tables export, a scheduled job'
        ),
        captured: i18n.t('Immediately'),
    },
    {
        topic: i18n.t('Speed'),
        analytics: i18n.t('Fast for many records, from prepared tables'),
        captured: i18n.t('Slower: every record, page by page'),
    },
    {
        topic: i18n.t('Geometry'),
        analytics: i18n.t(
            'GeoJSON text, with 6 decimals. WKT for tracked entities.'
        ),
        captured: i18n.t('A GeoJSON object, as stored'),
    },
]

const MAPPED_FEATURE_TYPES = new Set(['POINT', 'POLYGON', 'MULTI_POLYGON'])
const isMapped = (featureType) => MAPPED_FEATURE_TYPES.has(featureType)

// The first stage whose events store a point or a polygon
const getMappedStage = (program) =>
    program?.programStages.find(({ featureType }) => isMapped(featureType))

// Tracker programs whose enrollments or tracked entities store a location
const hasMappedEntities = ({ programType, featureType, trackedEntityType }) =>
    programType === 'WITH_REGISTRATION' &&
    (isMapped(featureType) || isMapped(trackedEntityType?.featureType))

const toObjects = (data) => rowsToObjects(Object.values(data)[0])

const previewEvents = ({ rows }) => (
    <GeoJsonPreview data={analyticsRowsToGeoJson(rows, 'psi')} />
)

const previewClusters = ({ rows }) => (
    <GeoJsonPreview data={clusterRowsToGeoJson(rows)} />
)

const previewTrackerEvents = ({ events }) => (
    <GeoJsonPreview data={trackerItemsToGeoJson(events, 'event')} />
)

const previewEnrollments = ({ rows }) => (
    <GeoJsonPreview data={analyticsRowsToGeoJson(rows, 'pi')} />
)

const previewTrackedEntities = ({ trackedEntities }) => (
    <GeoJsonPreview
        data={trackerItemsToGeoJson(trackedEntities, 'trackedEntity')}
    />
)

// The same program stage and period for every event request
const useEventQueries = (programId, stageId, periodId) =>
    useMemo(() => {
        const params = {
            stage: stageId,
            dimension: ['ou:USER_ORGUNIT', `pe:${periodId}`],
            coordinatesOnly: true,
        }
        return {
            events: {
                events: {
                    resource: 'analytics/events/query',
                    id: programId,
                    params: { ...params, pageSize: 100 },
                },
            },
            counts: {
                counts: {
                    resource: 'analytics/events/aggregate',
                    id: programId,
                    params: {
                        stage: stageId,
                        dimension: 'ou:USER_ORGUNIT;LEVEL-2',
                        filter: `pe:${periodId}`,
                    },
                },
            },
            count: {
                count: {
                    resource: 'analytics/events/count',
                    id: programId,
                    params,
                },
            },
            clusters: {
                clusters: {
                    resource: 'analytics/events/cluster',
                    id: programId,
                    params: {
                        ...params,
                        clusterSize: 200000,
                        bbox: '-180,-85,180,85',
                    },
                },
            },
            captured: {
                events: {
                    resource: 'tracker/events',
                    params: {
                        program: programId,
                        programStage: stageId,
                        orgUnitMode: 'ACCESSIBLE',
                        fields: 'event,occurredAt,orgUnit,geometry',
                        pageSize: 100,
                        totalPages: true,
                    },
                },
            },
        }
    }, [programId, stageId, periodId])

const SourcesTable = () => (
    <section className={classes.section}>
        <h2 className={classes.sectionTitle}>
            {i18n.t('Analytics or data as captured')}
        </h2>
        <p className={classes.hint}>
            {i18n.t(
                'The Maps app reads events and tracked entities from analytics. The tracker API returns them as captured.'
            )}
        </p>
        <table className={classes.requestTable}>
            <thead>
                <tr>
                    <th />
                    <th>{i18n.t('Analytics')}</th>
                    <th>{i18n.t('Data as captured, tracker API')}</th>
                </tr>
            </thead>
            <tbody>
                {getSources().map(({ topic, analytics, captured }) => (
                    <tr key={topic}>
                        <th>{topic}</th>
                        <td>{analytics}</td>
                        <td>{captured}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </section>
)

const EventRequests = ({ queries }) => (
    <>
        <ApiRequestCard
            title={i18n.t('Events with a location')}
            description={i18n.t(
                'The events under the user’s org units with a location (coordinatesOnly), 100 per page, shown here with each row keyed by its header. Read the location from geometry: an event that stores a polygon has 0.0 as longitude and latitude. Some events have [0, 0] as location, which the app should leave out, as the map does.'
            )}
            queries={queries.events}
            transform={toObjects}
            preview={previewEvents}
        />
        <ApiRequestCard
            title={i18n.t('Events per org unit')}
            description={i18n.t(
                'The number of events in each org unit at level 2 (LEVEL-2), with or without a location, as rows of org unit id (ou) and count (value).'
            )}
            queries={queries.counts}
            transform={toObjects}
        />
        <ApiRequestCard
            title={i18n.t('Number of events and their extent')}
            description={i18n.t(
                'How many events have a location, and the box around them. The Maps app asks this first: above 2,000 events, it asks for clusters instead of every event.'
            )}
            queries={queries.count}
        />
        <ApiRequestCard
            title={i18n.t('Clusters of nearby events')}
            description={i18n.t(
                'Groups of nearby events with their count, center and extent. The Maps app asks for them per map tile, with the tile’s box (bbox) and a cluster size that follows the zoom; this request covers the world.'
            )}
            queries={queries.clusters}
            transform={toObjects}
            preview={previewClusters}
        />
        <ApiRequestCard
            title={i18n.t('Events as captured')}
            description={i18n.t(
                'The same program stage from the tracker API, 100 per page, every event the user may read (ACCESSIBLE), with or without a location, and no period. Its geometry is a GeoJSON object: the map draws the events of this page that have one. When few events store a location, a page often has none.'
            )}
            queries={queries.captured}
            preview={previewTrackerEvents}
        />
    </>
)

EventRequests.propTypes = {
    queries: PropTypes.object.isRequired,
}

const TrackedEntityRequests = ({ program }) => {
    const queries = useMemo(
        () => ({
            enrollments: {
                enrollments: {
                    resource: 'analytics/enrollments/query',
                    id: program.id,
                    params: {
                        dimension: 'ou:USER_ORGUNIT',
                        startDate: '2000-01-01',
                        endDate: `${new Date().getFullYear()}-12-31`,
                        coordinatesOnly: true,
                        pageSize: 100,
                    },
                },
            },
            analytics: {
                trackedEntities: {
                    resource: 'analytics/trackedEntities/query',
                    id: program.trackedEntityType.id,
                    params: {
                        dimension: 'ou:USER_ORGUNIT',
                        program: program.id,
                        geometryOnly: true,
                        pageSize: 100,
                    },
                },
            },
            captured: {
                trackedEntities: {
                    resource: 'tracker/trackedEntities',
                    params: {
                        program: program.id,
                        orgUnitMode: 'ACCESSIBLE',
                        fields: 'trackedEntity,orgUnit,geometry,enrollments[enrollment,geometry]',
                        pageSize: 100,
                        totalPages: true,
                    },
                },
            },
        }),
        [program]
    )

    return (
        <>
            <ApiRequestCard
                title={i18n.t('Enrollments with a location')}
                description={i18n.t(
                    'The enrollments of the program with a location, as rows keyed by header, with geometry as GeoJSON text. A program whose enrollments store no location returns none.'
                )}
                queries={queries.enrollments}
                transform={toObjects}
                preview={previewEnrollments}
            />
            <ApiRequestCard
                title={i18n.t('Tracked entities with a location')}
                description={i18n.t(
                    'The tracked entities of the program with a location (geometryOnly), as rows keyed by header. Their geometry is WKT text, such as SRID=4326;POLYGON((…)), for a library such as wellknown to convert.'
                )}
                queries={queries.analytics}
                transform={toObjects}
            />
            <ApiRequestCard
                title={i18n.t('Tracked entities as captured')}
                description={i18n.t(
                    'The same tracked entities from the tracker API, with their enrollments, each geometry a GeoJSON object. The map draws the tracked entities of this page that have one.'
                )}
                queries={queries.captured}
                preview={previewTrackedEntities}
            />
        </>
    )
}

TrackedEntityRequests.propTypes = {
    program: PropTypes.shape({
        id: PropTypes.string.isRequired,
        trackedEntityType: PropTypes.shape({ id: PropTypes.string })
            .isRequired,
    }).isRequired,
}

export const EventsAndTrackedEntities = () => {
    const { data } = useDataQuery(EVENT_PROGRAMS_QUERY)
    const allPrograms = data?.programs.programs ?? []
    const programs = allPrograms.filter(getMappedStage)
    const trackerPrograms = allPrograms.filter(hasMappedEntities)
    const [programId, setProgramId] = useState(DEFAULT_EVENT_PROGRAM_ID)
    const [periodId, setPeriodId] = useState('LAST_5_YEARS')
    const [trackerProgramId, setTrackerProgramId] = useState(
        DEFAULT_TRACKER_PROGRAM_ID
    )

    const program = programs.find(({ id }) => id === programId)
    const stageId = getMappedStage(program)?.id
    const trackerProgram = trackerPrograms.find(
        ({ id }) => id === trackerProgramId
    )
    const eventQueries = useEventQueries(programId, stageId, periodId)

    return (
        <ExamplePage
            title={i18n.t('Events and tracked entities')}
            description={[
                i18n.t(
                    'The locations of events, enrollments and tracked entities, and the number of events per org unit.'
                ),
                i18n.t(
                    'The app reads them from analytics, or as captured from the tracker API.'
                ),
                i18n.t(
                    'Analytics sends each geometry as text, the tracker API as a GeoJSON object.'
                ),
            ]}
            file="api/05-EventsAndTrackedEntities.jsx"
            docsUrl={DOCS_URL}
        >
            <SourcesTable />
            <section className={classes.section}>
                <h2 className={classes.sectionTitle}>{i18n.t('Events')}</h2>
                <div className={classes.controls}>
                    <SingleSelectField
                        label={i18n.t('Program')}
                        loading={!data}
                        selected={program ? programId : ''}
                        onChange={({ selected }) => setProgramId(selected)}
                        className={classes.wideSelect}
                    >
                        {programs.map(({ id, name }) => (
                            <SingleSelectOption
                                key={id}
                                value={id}
                                label={name}
                            />
                        ))}
                    </SingleSelectField>
                    <SingleSelectField
                        label={i18n.t('Period')}
                        helpText={i18n.t('For the analytics requests')}
                        selected={periodId}
                        onChange={({ selected }) => setPeriodId(selected)}
                        className={classes.select}
                    >
                        {getPeriods().map(({ id, name }) => (
                            <SingleSelectOption
                                key={id}
                                value={id}
                                label={name}
                            />
                        ))}
                    </SingleSelectField>
                </div>
                <p className={classes.hint}>
                    {i18n.t(
                        'Programs with a stage whose events store a point or a polygon. Requests use the first such stage.'
                    )}
                </p>
                <p className={classes.hint}>
                    {i18n.t(
                        'coordinateField picks the location analytics reads: psigeometry, the event’s (default); pigeometry, the enrollment’s; teigeometry, the tracked entity’s; ougeometry, the org unit’s; or the id of a coordinate data element or attribute, as the Maps app’s event layer offers.'
                    )}
                </p>
                {stageId && <EventRequests queries={eventQueries} />}
            </section>
            <section className={classes.section}>
                <h2 className={classes.sectionTitle}>
                    {i18n.t('Enrollments and tracked entities')}
                </h2>
                <div className={classes.controls}>
                    <SingleSelectField
                        label={i18n.t('Tracker program')}
                        loading={!data}
                        selected={trackerProgram ? trackerProgramId : ''}
                        onChange={({ selected }) =>
                            setTrackerProgramId(selected)
                        }
                        className={classes.wideSelect}
                    >
                        {trackerPrograms.map(({ id, name }) => (
                            <SingleSelectOption
                                key={id}
                                value={id}
                                label={name}
                            />
                        ))}
                    </SingleSelectField>
                </div>
                <p className={classes.hint}>
                    {i18n.t(
                        'Tracker programs whose enrollments or tracked entities store a location.'
                    )}{' '}
                    <a href={TRACKER_DOCS_URL} target="_blank" rel="noreferrer">
                        {i18n.t('Tracker API docs')}
                    </a>
                </p>
                {trackerProgram && (
                    <TrackedEntityRequests program={trackerProgram} />
                )}
            </section>
        </ExamplePage>
    )
}
