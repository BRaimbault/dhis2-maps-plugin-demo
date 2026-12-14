import i18n from '@dhis2/d2-i18n'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { SavedMapSelect } from '../../components/SavedMapSelect.jsx'
import { DEFAULT_MAP_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import { useSavedMap } from '../../useSavedMap.js'
import classes from '../examples.module.css'

export const DashboardItem = () => {
    const [mapId, setMapId] = useState(DEFAULT_MAP_ID)
    // The map with its layers (mapViews), loaded with the Dashboard's fields
    const { loading, error, map } = useSavedMap(mapId)

    const pluginProps = useMemo(() => map && getDashboardItemProps(map), [map])

    return (
        <ExamplePage
            title={i18n.t('Dashboard item')}
            description={[
                i18n.t(
                    'The same saved map, loaded the way the Dashboard app loads a map item.'
                ),
                i18n.t(
                    'The app loads the map and its layers with the Dashboard app fields and sends them in visualization.'
                ),
                i18n.t(
                    'The plugin draws the layers it gets, so the app can filter or change them first, as the next examples do.'
                ),
            ]}
            file="plugin/02-DashboardItem.jsx"
        >
            <div className={classes.controls}>
                <SavedMapSelect selected={mapId} onChange={setMapId} />
            </div>
            <LoadStatus
                loading={loading}
                error={error}
                errorTitle={i18n.t('Could not load the map')}
            />
            {pluginProps && (
                // New iframe per map, like a new dashboard item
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
