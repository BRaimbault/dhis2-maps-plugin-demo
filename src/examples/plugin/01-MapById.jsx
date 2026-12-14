import i18n from '@dhis2/d2-i18n'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { SavedMapSelect } from '../../components/SavedMapSelect.jsx'
import { DEFAULT_MAP_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import classes from '../examples.module.css'

export const MapById = () => {
    const [mapId, setMapId] = useState(DEFAULT_MAP_ID)

    // A visualization with an id and no mapViews: the plugin fetches the
    // saved map itself (fetchMap in the Maps app's MapContainer.jsx)
    const pluginProps = useMemo(
        () => mapId && getDashboardItemProps({ id: mapId }),
        [mapId]
    )

    return (
        <ExamplePage
            title={i18n.t('Map by id')}
            description={[
                i18n.t(
                    'A saved map, any layer type, rendered by the Maps app plugin.'
                ),
                i18n.t(
                    'The app sends only visualization = { id }, so it needs no map query.'
                ),
                i18n.t(
                    'The plugin loads the map and its layers itself, so the app never sees them and cannot change them.'
                ),
            ]}
            file="plugin/01-MapById.jsx"
        >
            <div className={classes.controls}>
                <SavedMapSelect selected={mapId} onChange={setMapId} />
            </div>
            {pluginProps && (
                // New iframe per map, like a new dashboard item
                <MapsPlugin
                    key={mapId}
                    pluginProps={pluginProps}
                    width={800}
                    height={500}
                />
            )}
        </ExamplePage>
    )
}
