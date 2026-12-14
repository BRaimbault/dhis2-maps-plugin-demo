import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { getLegendItems, MapLegend } from '../../components/MapLegend.jsx'
import { MapSteps } from '../../components/MapSteps.jsx'
import { DEFAULT_INDICATOR_ID } from '../../demoDefaults.js'
import { MAP_BUILDER_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const LEGEND_FIELDS = 'id,name,legends[name,startValue,endValue,color]'

const LEGEND_SETS_QUERY = {
    legendSets: {
        resource: 'legendSets',
        params: { fields: LEGEND_FIELDS, paging: false },
    },
}

// The swatches of the first legend set, as a map legend draws them
const LegendSetPreview = ({ legendSets }) =>
    legendSets[0] ? (
        <MapLegend items={getLegendItems(legendSets[0].legends)} />
    ) : null

LegendSetPreview.propTypes = {
    legendSets: PropTypes.arrayOf(
        PropTypes.shape({ legends: PropTypes.array.isRequired })
    ).isRequired,
}

const previewIndicatorLegend = (indicator) => (
    <LegendSetPreview legendSets={indicator.legendSets} />
)

const previewFirstLegendSet = (result) => (
    <LegendSetPreview legendSets={result.legendSets} />
)

export const LegendColors = () => {
    const { data } = useDataQuery(MAP_BUILDER_QUERY)
    const indicators = data?.indicators.indicators ?? []
    const [indicatorId, setIndicatorId] = useState(DEFAULT_INDICATOR_ID)

    const indicatorQuery = useMemo(
        () => ({
            indicator: {
                resource: 'indicators',
                id: indicatorId,
                params: { fields: `id,name,legendSets[${LEGEND_FIELDS}]` },
            },
        }),
        [indicatorId]
    )

    return (
        <ExamplePage
            title={i18n.t('Legend colors')}
            description={[
                i18n.t(
                    'The legend classes and colors an administrator set for an indicator, and all legend sets.'
                ),
                i18n.t(
                    'The app reads the legend set of the data item, and colors each value by the class it falls in.'
                ),
                i18n.t(
                    'The Maps app uses the same legend set by default, and equal intervals when there is none.'
                ),
            ]}
            file="api/04-LegendColors.jsx"
        >
            <MapSteps current="api-legends" />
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
            </div>
            <ApiRequestCard
                title={i18n.t('Legend set of an indicator')}
                description={i18n.t(
                    'The indicator with its legend sets, each with classes from a start value to an end value and a color, drawn here as swatches. An indicator without one returns an empty list.'
                )}
                queries={indicatorQuery}
                preview={previewIndicatorLegend}
            />
            <ApiRequestCard
                title={i18n.t('All legend sets')}
                description={i18n.t(
                    'Every legend set on the server, for an app that lets users pick one, as the Maps app does. The swatches show the first one.'
                )}
                queries={LEGEND_SETS_QUERY}
                preview={previewFirstLegendSet}
            />
        </ExamplePage>
    )
}
