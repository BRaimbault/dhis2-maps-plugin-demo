import i18n from '@dhis2/d2-i18n'
import { Checkbox, Field } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { SavedMapSelect } from '../../components/SavedMapSelect.jsx'
import { DEFAULT_MAP_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import { useSavedMap } from '../../useSavedMap.js'
import classes from '../examples.module.css'

// The control types of @dhis2/maps-gl that the Maps app shows on its own
// maps (src/constants/mapControls.js in github.com/dhis2/maps-app)
const CONTROL_TYPES = [
    'zoom',
    'fullscreen',
    'fitBounds',
    'scale',
    'search',
    'measure',
]

export const Controls = () => {
    const [mapId, setMapId] = useState(DEFAULT_MAP_ID)
    const { loading, error, map } = useSavedMap(mapId)
    const [selected, setSelected] = useState(['zoom', 'fullscreen', 'scale'])

    const onToggle = (type, checked) =>
        setSelected(
            CONTROL_TYPES.filter((t) =>
                t === type ? checked : selected.includes(t)
            )
        )

    const pluginProps = useMemo(() => {
        // With no controls, the plugin shows its default: zoom only
        const controls = selected.length
            ? selected.map((type) => ({ type }))
            : undefined
        return map && getDashboardItemProps({ ...map, controls })
    }, [map, selected])

    return (
        <ExamplePage
            title={i18n.t('Map controls')}
            description={[
                i18n.t(
                    'A saved map with the map controls you tick, such as measure for straight-line distances.'
                ),
                i18n.t('The app sends them in visualization.controls.'),
                i18n.t(
                    'The plugin adds controls only when it creates the map, so each change gets a new iframe.'
                ),
            ]}
            file="plugin/05-Controls.jsx"
        >
            <div className={classes.controls}>
                <SavedMapSelect selected={mapId} onChange={setMapId} />
                <Field label={i18n.t('Controls')}>
                    <div className={classes.checkboxes}>
                        {CONTROL_TYPES.map((type) => (
                            <Checkbox
                                key={type}
                                label={type}
                                checked={selected.includes(type)}
                                onChange={({ checked }) =>
                                    onToggle(type, checked)
                                }
                            />
                        ))}
                    </div>
                </Field>
            </div>
            <LoadStatus
                loading={loading}
                error={error}
                errorTitle={i18n.t('Could not load the map')}
            />
            {pluginProps && (
                // New iframe per map and control selection: the plugin adds
                // controls only when it creates the map
                <MapsPlugin
                    key={`${map.id}-${selected.join()}`}
                    pluginProps={pluginProps}
                    width={800}
                    height={500}
                />
            )}
        </ExamplePage>
    )
}
