import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { DEFAULT_INDICATOR_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import {
    getBoundaryLayer,
    getMapConfig,
    getThematicLayer,
} from '../../lib/mapConfigs.js'
import { getRelativePeriods } from '../../lib/periods.js'
import { MAP_BUILDER_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const NO_BOUNDARIES = 'none'

export const BuildMapInCode = () => {
    const { data } = useDataQuery(MAP_BUILDER_QUERY)
    const indicators = data?.indicators.indicators ?? []
    const levels = data?.levels.organisationUnitLevels ?? []
    const periods = getRelativePeriods()

    const [indicatorId, setIndicatorId] = useState(DEFAULT_INDICATOR_ID)
    const [periodId, setPeriodId] = useState('LAST_YEAR')
    const [level, setLevel] = useState('2')
    const [boundaryLevel, setBoundaryLevel] = useState(NO_BOUNDARIES)

    const indicator = indicators.find(({ id }) => id === indicatorId)

    // A map that was never saved: no id, a basemap and hand-built layers
    const pluginProps = useMemo(() => {
        if (!indicator) {
            return null
        }
        const thematicLayer = getThematicLayer({ indicator, periodId, level })
        const boundaryLayer =
            boundaryLevel !== NO_BOUNDARIES &&
            getBoundaryLayer({
                level: boundaryLevel,
                name: levels.find((l) => String(l.level) === boundaryLevel)
                    ?.name,
            })
        const map = getMapConfig({
            name: indicator.name,
            mapViews: boundaryLayer
                ? [thematicLayer, boundaryLayer]
                : [thematicLayer],
        })
        return getDashboardItemProps(map, {
            cacheId: 'maps-plugin-demo-built-map',
        })
    }, [indicator, periodId, level, boundaryLevel, levels])

    return (
        <ExamplePage
            title={i18n.t('Build a map in code')}
            description={[
                i18n.t(
                    'A thematic map of an indicator for a period and an org unit level, with optional boundaries, never saved.'
                ),
                i18n.t(
                    'The app builds the layers in the shape the Maps app saves them and sends the map without an id.'
                ),
                i18n.t(
                    'The plugin reloads the layers in place when the period or level changes. A new indicator or boundary choice gets a new iframe.'
                ),
            ]}
            file="plugin/06-BuildMapInCode.jsx"
        >
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Indicator')}
                    filterable
                    noMatchText={i18n.t('No indicators found')}
                    loading={!data}
                    selected={indicator ? indicatorId : ''}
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
                    loading={!data}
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
                <SingleSelectField
                    label={i18n.t('Boundaries on top')}
                    loading={!data}
                    selected={data ? boundaryLevel : ''}
                    onChange={({ selected }) => setBoundaryLevel(selected)}
                    className={classes.select}
                >
                    <SingleSelectOption
                        value={NO_BOUNDARIES}
                        label={i18n.t('None')}
                    />
                    {levels.map(({ level, name }) => (
                        <SingleSelectOption
                            key={level}
                            value={String(level)}
                            label={name}
                        />
                    ))}
                </SingleSelectField>
            </div>

            {pluginProps && (
                // New iframe per indicator and boundary choice: the plugin
                // reloads layers in place only when their rows or filters
                // change
                <MapsPlugin
                    key={`${indicatorId}-${boundaryLevel}`}
                    pluginProps={pluginProps}
                    width={800}
                    height={500}
                />
            )}
        </ExamplePage>
    )
}
