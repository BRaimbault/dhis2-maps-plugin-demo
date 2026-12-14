import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { DEFAULT_EVENT_PROGRAM_ID } from '../../demoDefaults.js'
import { rowsToObjects } from '../../lib/apiRequests.js'
import { EVENT_PROGRAMS_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const getPeriods = () => [
    { id: 'LAST_5_YEARS', name: i18n.t('Last 5 years') },
    { id: 'LAST_YEAR', name: i18n.t('Last year') },
    { id: 'THIS_YEAR', name: i18n.t('This year') },
    { id: 'LAST_12_MONTHS', name: i18n.t('Last 12 months') },
]

// The first stage whose events store a point: coordinatesOnly leaves out
// polygons
const getMappedStage = (program) =>
    program?.programStages.find(({ featureType }) => featureType === 'POINT')

const toObjects = ({ events }) => rowsToObjects(events)

export const EventsWithCoordinates = () => {
    const { data } = useDataQuery(EVENT_PROGRAMS_QUERY)
    const programs = (data?.programs.programs ?? []).filter(getMappedStage)
    const [programId, setProgramId] = useState(DEFAULT_EVENT_PROGRAM_ID)
    const [periodId, setPeriodId] = useState('LAST_5_YEARS')

    const program = programs.find(({ id }) => id === programId)
    const stageId = getMappedStage(program)?.id

    const eventsQuery = useMemo(
        () => ({
            events: {
                resource: 'analytics/events/query',
                id: programId,
                params: {
                    stage: stageId,
                    dimension: ['ou:USER_ORGUNIT', `pe:${periodId}`],
                    coordinatesOnly: true,
                    pageSize: 100,
                },
            },
        }),
        [programId, stageId, periodId]
    )

    const countsQuery = useMemo(
        () => ({
            counts: {
                resource: 'analytics/events/aggregate',
                id: programId,
                params: {
                    stage: stageId,
                    dimension: 'ou:USER_ORGUNIT;LEVEL-2',
                    filter: `pe:${periodId}`,
                },
            },
        }),
        [programId, stageId, periodId]
    )

    return (
        <ExamplePage
            title={i18n.t('Events with coordinates')}
            description={[
                i18n.t(
                    'The events of a program stage that store a point, and their number per org unit.'
                ),
                i18n.t(
                    'The app asks event analytics for events with coordinates, a page at a time, or for counts.'
                ),
                i18n.t(
                    'The server returns rows with named columns, among them geometry, longitude and latitude.'
                ),
            ]}
            file="api/05-EventsWithCoordinates.jsx"
        >
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Program')}
                    loading={!data}
                    selected={program ? programId : ''}
                    onChange={({ selected }) => setProgramId(selected)}
                    className={classes.wideSelect}
                >
                    {programs.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
                <SingleSelectField
                    label={i18n.t('Period')}
                    selected={periodId}
                    onChange={({ selected }) => setPeriodId(selected)}
                    className={classes.select}
                >
                    {getPeriods().map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
            </div>
            <p className={classes.hint}>
                {i18n.t(
                    'Programs with a stage whose events store a point. Requests use the first such stage.'
                )}
            </p>
            {stageId && (
                <>
                    <ApiRequestCard
                        title={i18n.t('Events with coordinates')}
                        description={i18n.t(
                            'The events under the user’s org units with a location, 100 per page, shown here with each row keyed by its header. Some events have [0, 0] as location, which the app should leave out.'
                        )}
                        queries={eventsQuery}
                        transform={toObjects}
                    />
                    <ApiRequestCard
                        title={i18n.t('Events per org unit')}
                        description={i18n.t(
                            'The number of events in each org unit at level 2 (LEVEL-2), with or without a location, as rows of org unit id and count.'
                        )}
                        queries={countsQuery}
                    />
                </>
            )}
        </ExamplePage>
    )
}
