import i18n from '@dhis2/d2-i18n'
import { NoticeBox } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapsPlugin, MapsPluginDetails } from '../../components/MapsPlugin.jsx'
import { SavedMapSelect } from '../../components/SavedMapSelect.jsx'
import { DEFAULT_MAP_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import {
    applyDashboardFilters,
    getPeriodYear,
    hasFilterableLayer,
} from '../../lib/filters.js'
import { getQuarters } from '../../lib/periods.js'
import { useSavedMap } from '../../useSavedMap.js'
import classes from '../examples.module.css'

const SIZE = { width: 380, height: 320 }

export const SmallMultiples = () => {
    const [mapId, setMapId] = useState(DEFAULT_MAP_ID)
    const { loading, error, map } = useSavedMap(mapId)

    // One plugin per quarter: the same map with a period filter, and a cache
    // key of its own, like separate dashboard items
    const items = useMemo(() => {
        if (!map) {
            return []
        }
        return getQuarters(getPeriodYear(map)).map((period) => ({
            period,
            pluginProps: getDashboardItemProps(
                applyDashboardFilters(map, { pe: [period] }),
                { cacheId: `maps-plugin-demo-${map.id}-${period.id}` }
            ),
        }))
    }, [map])

    return (
        <ExamplePage
            title={i18n.t('Small multiples')}
            description={[
                i18n.t(
                    'One saved map for each quarter of its year, or of last year when its period is relative.'
                ),
                i18n.t(
                    'The app writes a quarter as period filter into copies of the map and renders one plugin per quarter.'
                ),
                i18n.t(
                    'Each plugin is an iframe that loads the Maps app and its data, so four maps cost four plugin loads.'
                ),
            ]}
            file="plugin/08-SmallMultiples.jsx"
        >
            <div className={classes.controls}>
                <SavedMapSelect selected={mapId} onChange={setMapId} />
            </div>
            <LoadStatus
                loading={loading}
                error={error}
                errorTitle={i18n.t('Could not load the map')}
            />

            {map && !hasFilterableLayer(map) && (
                <NoticeBox warning className={classes.note}>
                    {i18n.t(
                        'No filterable layer. The period filter only applies to thematic and event layers, so all maps are the same.'
                    )}
                </NoticeBox>
            )}
            <div className={classes.twoByTwo}>
                {items.map(({ period, pluginProps }) => (
                    <figure
                        key={`${map.id}-${period.id}`}
                        className={classes.cell}
                        style={{ width: SIZE.width }}
                    >
                        <figcaption className={classes.caption}>
                            {period.name}
                        </figcaption>
                        <MapsPlugin
                            pluginProps={pluginProps}
                            width={SIZE.width}
                            height={SIZE.height}
                            showProps={false}
                        />
                    </figure>
                ))}
            </div>
            {items.length > 0 && (
                // The props of the first map stand for all
                <MapsPluginDetails
                    pluginProps={items[0].pluginProps}
                    width={SIZE.width}
                    height={SIZE.height}
                />
            )}
        </ExamplePage>
    )
}
