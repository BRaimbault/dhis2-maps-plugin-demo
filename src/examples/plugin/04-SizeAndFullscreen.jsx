import i18n from '@dhis2/d2-i18n'
import { Button, ButtonStrip } from '@dhis2/ui'
import React, { useEffect, useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { SavedMapSelect } from '../../components/SavedMapSelect.jsx'
import { DEFAULT_MAP_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import { useSavedMap } from '../../useSavedMap.js'
import classes from '../examples.module.css'

const getSizePresets = () => [
    // About the plugin area of a new dashboard item
    { name: i18n.t('Dashboard item'), width: 400, height: 520 },
    { name: i18n.t('Wide'), width: 800, height: 500 },
    { name: i18n.t('Small'), width: 300, height: 300 },
]

// Space the Dashboard keeps for its fullscreen controls
const FULLSCREEN_CONTROLS_HEIGHT = 40

// The approach of the Maps app's plugin host, src/pluginHost/PluginHost.jsx
// in github.com/dhis2/maps-app
export const SizeAndFullscreen = () => {
    const [mapId, setMapId] = useState(DEFAULT_MAP_ID)
    const { loading, error, map } = useSavedMap(mapId)
    const sizePresets = getSizePresets()
    const [size, setSize] = useState(sizePresets[0])
    const [isFullscreen, setIsFullscreen] = useState(false)
    // A callback ref: the frame only exists once the map has loaded
    const [frame, setFrame] = useState(null)

    useEffect(() => {
        const onFullscreenChange = () =>
            setIsFullscreen(Boolean(frame) && document.fullscreenElement === frame)
        document.addEventListener('fullscreenchange', onFullscreenChange)
        return () =>
            document.removeEventListener('fullscreenchange', onFullscreenChange)
    }, [frame])

    // Follows the frame when it's resized by hand, like a dashboard item in
    // edit mode
    useEffect(() => {
        if (!frame) {
            return
        }
        const observer = new ResizeObserver(([entry]) => {
            if (document.fullscreenElement) {
                return
            }
            const width = Math.round(entry.contentRect.width)
            const height = Math.round(entry.contentRect.height)
            setSize((current) =>
                current.width === width && current.height === height
                    ? current
                    : { width, height }
            )
        })
        observer.observe(frame)
        return () => observer.disconnect()
    }, [frame])

    // The plugin re-fits the map when its iframe is resized
    const { width, height } = isFullscreen
        ? {
              width: '100%',
              height: window.innerHeight - FULLSCREEN_CONTROLS_HEIGHT,
          }
        : size

    const pluginProps = useMemo(() => map && getDashboardItemProps(map), [map])

    return (
        <ExamplePage
            title={i18n.t('Size and fullscreen')}
            description={[
                i18n.t(
                    'A saved map resized with the size buttons, by dragging its bottom right corner, or in fullscreen.'
                ),
                i18n.t(
                    'The app only changes the width and height of the iframe.'
                ),
                i18n.t(
                    'The plugin fits the map to the new size, in the same iframe.'
                ),
            ]}
            file="plugin/04-SizeAndFullscreen.jsx"
        >
            <div className={classes.controls}>
                <SavedMapSelect selected={mapId} onChange={setMapId} />
                <ButtonStrip>
                    {sizePresets.map((preset) => (
                        <Button key={preset.name} onClick={() => setSize(preset)}>
                            {`${preset.name} (${preset.width} × ${preset.height})`}
                        </Button>
                    ))}
                    <Button
                        primary
                        disabled={!frame}
                        onClick={() => frame.requestFullscreen()}
                    >
                        {i18n.t('View fullscreen')}
                    </Button>
                </ButtonStrip>
            </div>
            <LoadStatus
                loading={loading}
                error={error}
                errorTitle={i18n.t('Could not load the map')}
            />
            <p className={classes.hint}>
                {i18n.t(
                    'Size {{width}} × {{height}}. Drag the bottom right corner to resize; press Esc to leave fullscreen.',
                    { width: size.width, height: size.height }
                )}
            </p>
            {pluginProps && (
                // New iframe per map, like a new dashboard item. A new size
                // keeps the iframe.
                <MapsPlugin
                    key={map.id}
                    pluginProps={pluginProps}
                    width={width}
                    height={height}
                    frameRef={setFrame}
                    frameClassName={isFullscreen ? undefined : classes.resizable}
                />
            )}
        </ExamplePage>
    )
}
