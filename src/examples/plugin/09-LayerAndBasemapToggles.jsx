import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import {
    SingleSelect,
    SingleSelectField,
    SingleSelectOption,
    Switch,
} from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { SavedMapSelect } from '../../components/SavedMapSelect.jsx'
import { DEFAULT_LAYERS_MAP_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import {
    applyLayerSettings,
    NO_BASEMAP,
    SAVED_BASEMAP,
} from '../../lib/layerSettings.js'
import { EXTERNAL_BASEMAPS_QUERY } from '../../queries.js'
import { useSavedMap } from '../../useSavedMap.js'
import classes from '../examples.module.css'

// The choices, plus the saved opacity of the layer
const getOpacityOptions = (opacity = 1) =>
    [...new Set([1, 0.75, 0.5, 0.25, opacity])]
        .sort((a, b) => b - a)
        .map(String)

const getBasemapOptions = (externalBasemaps) => [
    { id: SAVED_BASEMAP, name: i18n.t('As saved') },
    { id: 'osmLight', name: i18n.t('OSM Light') },
    { id: 'openStreetMap', name: i18n.t('OSM Detailed') },
    { id: NO_BASEMAP, name: i18n.t('No basemap') },
    ...externalBasemaps,
]

// Saved layers often have no name: fall back to their data item
const getLayerLabel = ({ name, columns, layer }) =>
    name ?? columns?.[0]?.items[0]?.name ?? layer

export const LayerAndBasemapToggles = () => {
    const [mapId, setMapId] = useState(DEFAULT_LAYERS_MAP_ID)
    const { loading, error, map } = useSavedMap(mapId)
    const { data } = useDataQuery(EXTERNAL_BASEMAPS_QUERY)
    const basemaps = getBasemapOptions(
        data?.externalMapLayers.externalMapLayers ?? []
    )

    // { [mapView id]: { hidden, opacity } }, set by the host
    const [layerSettings, setLayerSettings] = useState({})
    const [basemapId, setBasemapId] = useState(SAVED_BASEMAP)

    const onMapChange = (id) => {
        setMapId(id)
        setLayerSettings({})
        setBasemapId(SAVED_BASEMAP)
    }

    const setLayer = (id, setting) =>
        setLayerSettings((settings) => ({
            ...settings,
            [id]: { ...settings[id], ...setting },
        }))

    // The host rewrites the visualization prop
    const pluginProps = useMemo(
        () =>
            map &&
            getDashboardItemProps(
                applyLayerSettings(map, layerSettings, basemapId)
            ),
        [map, layerSettings, basemapId]
    )

    return (
        <ExamplePage
            title={i18n.t('Layer and basemap toggles')}
            description={[
                i18n.t(
                    'A saved map whose layer visibility, layer opacity and basemap are set from this page.'
                ),
                i18n.t(
                    'The app rewrites the layers and the basemap it sends, and lists the basemaps an administrator added.'
                ),
                i18n.t(
                    'The plugin changes the basemap in place, but a layer change gets a new iframe. The toggles in its own legend stay inside the plugin.'
                ),
            ]}
            file="plugin/09-LayerAndBasemapToggles.jsx"
        >
            <div className={classes.controls}>
                <SavedMapSelect selected={mapId} onChange={onMapChange} />
                <SingleSelectField
                    label={i18n.t('Basemap')}
                    selected={basemapId}
                    onChange={({ selected }) => setBasemapId(selected)}
                    className={classes.select}
                >
                    {basemaps.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
            </div>
            <LoadStatus
                loading={loading}
                error={error}
                errorTitle={i18n.t('Could not load the map')}
            />
            {map && (
                <ul className={classes.layers}>
                    {map.mapViews.map((mapView) => {
                        const { id, hidden, opacity } = {
                            ...mapView,
                            ...layerSettings[mapView.id],
                        }
                        return (
                            <li key={id} className={classes.layer}>
                                <Switch
                                    label={getLayerLabel(mapView)}
                                    checked={!hidden}
                                    onChange={({ checked }) =>
                                        setLayer(id, { hidden: !checked })
                                    }
                                    className={classes.layerSwitch}
                                />
                                <SingleSelect
                                    dense
                                    prefix={i18n.t('Opacity')}
                                    selected={String(opacity ?? 1)}
                                    onChange={({ selected }) =>
                                        setLayer(id, {
                                            opacity: Number(selected),
                                        })
                                    }
                                    className={classes.opacity}
                                >
                                    {getOpacityOptions(opacity).map((value) => (
                                        <SingleSelectOption
                                            key={value}
                                            value={value}
                                            label={`${Math.round(value * 100)}%`}
                                        />
                                    ))}
                                </SingleSelect>
                            </li>
                        )
                    })}
                </ul>
            )}

            {pluginProps && (
                // New iframe per map and layer settings: the plugin reloads
                // layers only when their rows or filters change. A new basemap
                // keeps the iframe.
                <MapsPlugin
                    key={`${map.id}-${JSON.stringify(layerSettings)}`}
                    pluginProps={pluginProps}
                    width={800}
                    height={500}
                />
            )}
        </ExamplePage>
    )
}
