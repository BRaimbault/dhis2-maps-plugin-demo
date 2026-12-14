import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { GeoJsonPreview } from '../../components/GeoJsonPreview.jsx'
import { getLegendItems, MapLegend } from '../../components/MapLegend.jsx'
import { MapSteps } from '../../components/MapSteps.jsx'
import { DEFAULT_INDICATOR_ID } from '../../demoDefaults.js'
import { rowsToObjects } from '../../lib/apiRequests.js'
import {
    colorFeatures,
    geoFeaturesToGeoJson,
    getEqualIntervalLegends,
    joinAnalyticsValues,
    NO_DATA_COLOR,
} from '../../lib/geoJson.js'
import { getRelativePeriods } from '../../lib/periods.js'
import { MAP_BUILDER_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const DOCS_URL =
    'https://docs.dhis2.org/en/develop/using-the-api/dhis-core-version-master/analytics.html#webapi_analytics'

const getSources = () => [
    {
        topic: i18n.t('Data items'),
        analytics: i18n.t(
            'Data elements, indicators, program indicators, reporting rates'
        ),
        captured: i18n.t('Data elements only: indicators are computed'),
    },
    {
        topic: i18n.t('One value per org unit and period'),
        analytics: i18n.t(
            'Yes, summed or averaged over the org units below and the period'
        ),
        captured: i18n.t(
            'No: one row per org unit, period and category option combo, as entered. The app adds them up.'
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
        analytics: i18n.t('Fast at any level, from prepared tables'),
        captured: i18n.t('Slower as the org units below add up'),
    },
]

const toObjects = ({ values }) => rowsToObjects(values)

const joinValues = ({ boundaries, values }) =>
    joinAnalyticsValues(geoFeaturesToGeoJson(boundaries), values)

// The joined org units colored by five equal intervals, as the Maps app does
// for a data item without a legend set
const ValuesPreview = ({ orgUnits }) => {
    const { colored, legendItems } = useMemo(() => {
        const legends = getEqualIntervalLegends(
            orgUnits.features.map((feature) => feature.properties.value)
        )
        return {
            colored: colorFeatures(orgUnits, legends),
            legendItems: [
                ...getLegendItems(legends),
                { color: NO_DATA_COLOR, label: i18n.t('No data') },
            ],
        }
    }, [orgUnits])
    return (
        <>
            <GeoJsonPreview data={colored} />
            <MapLegend items={legendItems} />
        </>
    )
}

ValuesPreview.propTypes = {
    orgUnits: PropTypes.shape({ features: PropTypes.array.isRequired })
        .isRequired,
}

const previewValues = (orgUnits) => <ValuesPreview orgUnits={orgUnits} />

export const ValuesPerOrgUnit = () => {
    const { data } = useDataQuery(MAP_BUILDER_QUERY)
    const indicators = data?.indicators.indicators ?? []
    const levels = data?.levels.organisationUnitLevels ?? []
    const periods = getRelativePeriods()

    const [indicatorId, setIndicatorId] = useState(DEFAULT_INDICATOR_ID)
    const [periodId, setPeriodId] = useState('LAST_YEAR')
    const [level, setLevel] = useState('2')

    // The org units at the level under the user's org units, for both
    // requests, so that every value has its boundary
    const ou = `ou:USER_ORGUNIT;LEVEL-${level}`

    const valuesQuery = useMemo(
        () => ({
            values: {
                resource: 'analytics',
                params: {
                    dimension: [`dx:${indicatorId}`, ou],
                    filter: `pe:${periodId}`,
                },
            },
        }),
        [indicatorId, periodId, ou]
    )

    const joinedQuery = useMemo(
        () => ({
            boundaries: { resource: 'geoFeatures', params: { ou } },
            ...valuesQuery,
        }),
        [ou, valuesQuery]
    )

    return (
        <ExamplePage
            title={i18n.t('Values per org unit')}
            description={[
                i18n.t(
                    'The value of an indicator for a period in each org unit at a level, and on its boundary.'
                ),
                i18n.t(
                    'The app asks analytics for one value per org unit, and geoFeatures for the boundaries of the same org units, then joins them by id.'
                ),
                i18n.t(
                    'The server returns values as text, and no row for an org unit without data.'
                ),
            ]}
            file="api/03-ValuesPerOrgUnit.jsx"
            docsUrl={DOCS_URL}
        >
            <MapSteps current="api-values" />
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
                    helpText={i18n.t(
                        'A value and a boundary for every org unit at this level under yours'
                    )}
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
                    'Rows of data item (dx), org unit id (ou) and value, for the org units at the level under the user’s org units (USER_ORGUNIT). The server sends each row as a list in the order of its headers; here each row is keyed by its header.'
                )}
                queries={valuesQuery}
                transform={toObjects}
            />
            <ApiRequestCard
                title={i18n.t('Values joined to the boundaries')}
                description={i18n.t(
                    'The values, and the boundaries of the same org units from geoFeatures with the same ou, converted to GeoJSON. Each value is added to the feature of its org unit as properties.value (joinAnalyticsValues). The map colors the features from it in five equal intervals, as the Maps app does for a data item without a legend set.'
                )}
                queries={joinedQuery}
                transform={joinValues}
                preview={previewValues}
            />
            <section className={classes.section}>
                <h2 className={classes.sectionTitle}>
                    {i18n.t('Analytics or data as captured')}
                </h2>
                <p className={classes.hint}>
                    {i18n.t(
                        'The Maps app reads values from analytics. The values as entered come from dataValueSets: /api/dataValueSets?dataElement=s46m5MS0hxu&period=202511&orgUnit=O6uvpzGd5pu&children=true returns 31 rows of BCG doses given in Bo in November 2025, one per facility and category option combo.'
                    )}
                </p>
                <table className={classes.requestTable}>
                    <thead>
                        <tr>
                            <th />
                            <th>
                                {i18n.t('Analytics')} <code>/api/analytics</code>
                            </th>
                            <th>
                                {i18n.t('Data as captured')}{' '}
                                <code>/api/dataValueSets</code>
                            </th>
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
        </ExamplePage>
    )
}
