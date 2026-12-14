import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { DEFAULT_INDICATOR_ID } from '../../demoDefaults.js'
import { joinAnalyticsValues } from '../../lib/geoJson.js'
import { getRelativePeriods } from '../../lib/periods.js'
import { MAP_BUILDER_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const joinValues = ({ boundaries, values }) =>
    joinAnalyticsValues(boundaries, values)

export const ValuesPerOrgUnit = () => {
    const { data } = useDataQuery(MAP_BUILDER_QUERY)
    const indicators = data?.indicators.indicators ?? []
    const levels = data?.levels.organisationUnitLevels ?? []
    const periods = getRelativePeriods()

    const [indicatorId, setIndicatorId] = useState(DEFAULT_INDICATOR_ID)
    const [periodId, setPeriodId] = useState('LAST_YEAR')
    const [level, setLevel] = useState('2')

    // One value per org unit at the level, under the user's org units
    const valuesQuery = useMemo(
        () => ({
            values: {
                resource: 'analytics',
                params: {
                    dimension: [
                        `dx:${indicatorId}`,
                        `ou:USER_ORGUNIT;LEVEL-${level}`,
                    ],
                    filter: `pe:${periodId}`,
                },
            },
        }),
        [indicatorId, periodId, level]
    )

    const joinedQuery = useMemo(
        () => ({
            boundaries: {
                resource: 'organisationUnits.geojson',
                params: { level },
            },
            ...valuesQuery,
        }),
        [level, valuesQuery]
    )

    return (
        <ExamplePage
            title={i18n.t('Values per org unit')}
            description={[
                i18n.t(
                    'The value of an indicator for a period in each org unit at a level, and on its boundary.'
                ),
                i18n.t(
                    'The app asks analytics for one value per org unit, then joins the values to the boundaries by id.'
                ),
                i18n.t(
                    'The server returns values as text, and no row for an org unit without data.'
                ),
            ]}
            file="api/03-ValuesPerOrgUnit.jsx"
        >
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Indicator')}
                    filterable
                    noMatchText={i18n.t('No indicators found')}
                    loading={!data}
                    selected={data ? indicatorId : ''}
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
                    selected={data ? level : ''}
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
            <ApiRequestCard
                title={i18n.t('Values from analytics')}
                description={i18n.t(
                    'Rows of data item, org unit id and value, for the org units at the level under the user’s org units (USER_ORGUNIT).'
                )}
                queries={valuesQuery}
            />
            <ApiRequestCard
                title={i18n.t('Values joined to the boundaries')}
                description={i18n.t(
                    'Both requests, with each value added to the feature of its org unit as properties.value (joinAnalyticsValues). A map library colors the features from it.'
                )}
                queries={joinedQuery}
                transform={joinValues}
            />
        </ExamplePage>
    )
}
