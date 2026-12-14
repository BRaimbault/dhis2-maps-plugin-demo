import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import {
    Button,
    MultiSelectField,
    MultiSelectOption,
    NoticeBox,
    SingleSelectField,
    SingleSelectOption,
} from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { SavedMapSelect } from '../../components/SavedMapSelect.jsx'
import { DEFAULT_MAP_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import {
    applyDashboardFilters,
    getFilterPlaceholder,
    getFilters,
    hasFilterableLayer,
} from '../../lib/filters.js'
import { getRelativePeriods } from '../../lib/periods.js'
import { ORG_UNITS_QUERY } from '../../queries.js'
import { useSavedMap } from '../../useSavedMap.js'
import classes from '../examples.module.css'

export const DashboardFilters = () => {
    const [mapId, setMapId] = useState(DEFAULT_MAP_ID)
    const { loading, error, map } = useSavedMap(mapId)
    const { data } = useDataQuery(ORG_UNITS_QUERY)
    const orgUnits = data?.orgUnits.organisationUnits ?? []
    const periods = getRelativePeriods()

    // What the pickers show, and what was applied with the Apply button
    const [periodId, setPeriodId] = useState('')
    const [orgUnitIds, setOrgUnitIds] = useState([])
    const [filters, setFilters] = useState({})

    const onApply = () =>
        setFilters(getFilters(periodId, orgUnitIds, periods, orgUnits))

    const onClear = () => {
        setPeriodId('')
        setOrgUnitIds([])
        setFilters({})
    }

    const onMapChange = (id) => {
        setMapId(id)
        onClear()
    }

    // The same map with the dashboard filters written into its thematic and
    // event layers. A new visualization prop on the same iframe: the plugin
    // reloads the changed layers in place.
    const pluginProps = useMemo(
        () => map && getDashboardItemProps(applyDashboardFilters(map, filters)),
        [map, filters]
    )

    return (
        <ExamplePage
            title={i18n.t('Dashboard filters')}
            description={[
                i18n.t(
                    'A saved map with a period and org unit filter, applied as a dashboard applies them.'
                ),
                i18n.t(
                    'The app writes the filters into the thematic and event layers and sends the map again.'
                ),
                i18n.t(
                    'The plugin reloads those layers in place, in the same iframe.'
                ),
            ]}
            file="plugin/03-DashboardFilters.jsx"
        >
            <div className={classes.controls}>
                <SavedMapSelect selected={mapId} onChange={onMapChange} />
            </div>
            <LoadStatus
                loading={loading}
                error={error}
                errorTitle={i18n.t('Could not load the map')}
            />

            {map && !hasFilterableLayer(map) && (
                <NoticeBox warning className={classes.note}>
                    {i18n.t(
                        'No filterable layer. Dashboard filters only apply to thematic and event layers.'
                    )}
                </NoticeBox>
            )}

            {map && (
                <div className={classes.controls}>
                    <SingleSelectField
                        label={i18n.t('Period filter')}
                        placeholder={getFilterPlaceholder(map, 'pe')}
                        selected={periodId}
                        onChange={({ selected }) => setPeriodId(selected)}
                        className={classes.select}
                    >
                        {periods.map(({ id, name }) => (
                            <SingleSelectOption
                                key={id}
                                value={id}
                                label={name}
                            />
                        ))}
                    </SingleSelectField>
                    <MultiSelectField
                        label={i18n.t('Org unit filter')}
                        placeholder={getFilterPlaceholder(map, 'ou')}
                        filterable
                        noMatchText={i18n.t('No org units found')}
                        loading={!data}
                        // Selected ids must be among the options
                        selected={data ? orgUnitIds : []}
                        onChange={({ selected }) => setOrgUnitIds(selected)}
                        className={classes.wideSelect}
                    >
                        {orgUnits.map(({ id, name }) => (
                            <MultiSelectOption
                                key={id}
                                value={id}
                                label={name}
                            />
                        ))}
                    </MultiSelectField>
                    <Button primary onClick={onApply}>
                        {i18n.t('Apply')}
                    </Button>
                    <Button onClick={onClear}>{i18n.t('Clear')}</Button>
                </div>
            )}

            {pluginProps && (
                // New iframe per map only: filters reload the layers in
                // place, like a dashboard item
                <MapsPlugin
                    key={map.id}
                    pluginProps={pluginProps}
                    width={800}
                    height={500}
                />
            )}
        </ExamplePage>
    )
}
