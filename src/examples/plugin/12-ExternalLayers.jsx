import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import {
    Checkbox,
    InputField,
    NoticeBox,
    SingleSelectField,
    SingleSelectOption,
} from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import {
    getBoundaryLayer,
    getExternalLayer,
    getExternalLayerConfig,
    getGeoJsonUrlLayer,
    getMapConfig,
} from '../../lib/mapConfigs.js'
import { EXTERNAL_OVERLAYS_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

// The Maps app's defaults for a GeoJSON layer
const DEFAULT_FEATURE_STYLE = {
    color: 'transparent',
    strokeColor: '#333333',
    weight: 1,
    pointSize: 5,
}
const DEFAULT_FILL = '#eeeeee'

const CATCHMENTS_STYLE = {
    color: '#ffb74d',
    strokeColor: '#e65100',
    weight: 2,
    pointSize: 5,
}

// The plugin accepts a URL on the DHIS2 server only under /api/routes, so
// the copy of this file that the app serves can't be used here. GitHub
// serves the repository's copy with CORS.
const CATCHMENTS_URL =
    'https://raw.githubusercontent.com/BRaimbault/dhis2-maps-plugin-demo/main/public/demo-catchments.geojson'

// A tile service that allows CORS; no registration in DHIS2
const TOPO_TILES = {
    type: 'tileLayer',
    url: 'https://tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution:
        'Map data: © OpenStreetMap contributors, SRTM | Map style: © OpenTopoMap (CC-BY-SA)',
    name: 'OpenTopoMap',
    format: 'image/png',
}

const MAP_PROPS = { cacheId: 'maps-plugin-demo-external-layers' }

const getDistricts = () =>
    getBoundaryLayer({ level: 2, name: i18n.t('Districts') })

// The Maps app's GeoJSON style fields. idPrefix keeps the field ids unique
// on the page.
const FeatureStyleFields = ({ idPrefix, featureStyle, onChange }) => {
    const set = (key, value) => onChange({ ...featureStyle, [key]: value })
    const hasFill = featureStyle.color !== 'transparent'

    return (
        <div className={classes.controls}>
            <div className={classes.colorField}>
                <Checkbox
                    label={i18n.t('Fill color')}
                    checked={hasFill}
                    onChange={({ checked }) =>
                        set('color', checked ? DEFAULT_FILL : 'transparent')
                    }
                />
                {hasFill && (
                    <input
                        type="color"
                        aria-label={i18n.t('Fill color')}
                        value={featureStyle.color}
                        onChange={(event) => set('color', event.target.value)}
                    />
                )}
            </div>
            <label className={classes.colorField}>
                {i18n.t('Line/stroke color')}
                <input
                    type="color"
                    value={featureStyle.strokeColor}
                    onChange={(event) =>
                        set('strokeColor', event.target.value)
                    }
                />
            </label>
            <InputField
                label={i18n.t('Line/stroke width')}
                name={`${idPrefix}-weight`}
                type="number"
                min="0"
                max="10"
                value={String(featureStyle.weight)}
                onChange={({ value }) => set('weight', Number(value))}
                inputWidth="80px"
            />
            <InputField
                label={i18n.t('Point radius')}
                name={`${idPrefix}-pointSize`}
                type="number"
                min="1"
                max="20"
                value={String(featureStyle.pointSize)}
                onChange={({ value }) => set('pointSize', Number(value))}
                inputWidth="80px"
            />
        </div>
    )
}

FeatureStyleFields.propTypes = {
    featureStyle: PropTypes.object.isRequired,
    idPrefix: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
}

export const ExternalLayers = () => {
    const { data, error } = useDataQuery(EXTERNAL_OVERLAYS_QUERY)
    const overlays = data?.externalMapLayers.externalMapLayers ?? []

    const [overlayId, setOverlayId] = useState()
    const [overlayStyle, setOverlayStyle] = useState(DEFAULT_FEATURE_STYLE)
    const [catchmentsStyle, setCatchmentsStyle] = useState(CATCHMENTS_STYLE)

    // Opens on a GeoJSON URL overlay, the one with style fields, if any
    const overlay =
        overlays.find(({ id }) => id === overlayId) ??
        overlays.find(({ mapService }) => mapService === 'GEOJSON_URL') ??
        overlays[0]
    const isGeoJson = overlay?.mapService === 'GEOJSON_URL'

    // A registered overlay on top of the district boundaries
    const overlayMapProps = useMemo(() => {
        if (!overlay) {
            return null
        }
        const config = getExternalLayerConfig(overlay)
        const overlayLayer = isGeoJson
            ? getGeoJsonUrlLayer({ config, featureStyle: overlayStyle })
            : getExternalLayer({ config })
        const map = getMapConfig({
            name: overlay.name,
            mapViews: [getDistricts(), overlayLayer],
        })
        return getDashboardItemProps(map, MAP_PROPS)
    }, [overlay, isGeoJson, overlayStyle])

    // Layers that exist only in this app: configs without an id
    const adHocMapProps = useMemo(() => {
        const map = getMapConfig({
            name: i18n.t('Ad hoc layers'),
            mapViews: [
                getExternalLayer({ id: 'topoTiles', config: TOPO_TILES, opacity: 0.6 }),
                getGeoJsonUrlLayer({
                    id: 'catchments',
                    config: {
                        type: 'geoJson',
                        url: CATCHMENTS_URL,
                        name: i18n.t('Demo catchments'),
                    },
                    featureStyle: catchmentsStyle,
                    opacity: 0.8,
                }),
            ],
        })
        return getDashboardItemProps(map, MAP_PROPS)
    }, [catchmentsStyle])

    return (
        <ExamplePage
            title={i18n.t('External layers')}
            description={[
                i18n.t(
                    'Your own layers on a map, such as catchment areas, villages or another tile service.'
                ),
                i18n.t(
                    'The app builds a layer from an overlay registered in DHIS2, or from its own URL without registering it.'
                ),
                i18n.t(
                    'The plugin fetches each tile or GeoJSON URL from the browser, so the server must allow CORS.'
                ),
            ]}
            file="plugin/12-ExternalLayers.jsx"
        >
            <section className={classes.section}>
                <h2 className={classes.sectionTitle}>
                    {i18n.t('Registered overlays')}
                </h2>
                <p className={classes.hint}>
                    {i18n.t(
                        'The overlays an administrator added in Maintenance as external map layers, drawn over the district boundaries. The README shows how to add the demo ones.'
                    )}
                </p>
                <LoadStatus
                    loading={!data}
                    error={error}
                    errorTitle={i18n.t('Could not load overlays')}
                />
                {data && overlays.length === 0 && (
                    <NoticeBox title={i18n.t('No overlays on this instance')}>
                        {i18n.t(
                            'Register an external map layer as an overlay to show it here.'
                        )}
                    </NoticeBox>
                )}
                {overlays.length > 0 && (
                    <div className={classes.controls}>
                        <SingleSelectField
                            label={i18n.t('Overlay')}
                            selected={overlay.id}
                            onChange={({ selected }) => setOverlayId(selected)}
                            className={classes.wideSelect}
                        >
                            {overlays.map(({ id, name, mapService }) => (
                                <SingleSelectOption
                                    key={id}
                                    value={id}
                                    label={`${name} (${mapService})`}
                                />
                            ))}
                        </SingleSelectField>
                    </div>
                )}
                {isGeoJson && (
                    <FeatureStyleFields
                        idPrefix="overlay"
                        featureStyle={overlayStyle}
                        onChange={setOverlayStyle}
                    />
                )}
                {overlayMapProps && (
                    // New iframe per overlay and style: the plugin doesn't
                    // compare layer configs
                    <MapsPlugin
                        key={`${overlay.id}-${JSON.stringify(overlayStyle)}`}
                        pluginProps={overlayMapProps}
                        width={800}
                        height={500}
                    />
                )}
            </section>

            <section className={classes.section}>
                <h2 className={classes.sectionTitle}>
                    {i18n.t('Ad hoc layers, not registered')}
                </h2>
                <p className={classes.hint}>
                    {i18n.t(
                        'OpenTopoMap tiles and demo catchment areas from a GeoJSON file on GitHub, passed as layer configs without an id, so nothing is stored in DHIS2. A GeoJSON file on the DHIS2 server itself has to go through a route (/api/routes).'
                    )}
                </p>
                <p className={classes.hint}>
                    {i18n.t(
                        'A click on a GeoJSON feature does nothing in the plugin, while the Maps app shows its properties. Large GeoJSON files load slowly, so serve simplified geometry.'
                    )}
                </p>
                <FeatureStyleFields
                    idPrefix="catchments"
                    featureStyle={catchmentsStyle}
                    onChange={setCatchmentsStyle}
                />
                {/* New iframe per style: the plugin doesn't compare layer
                    configs */}
                <MapsPlugin
                    key={JSON.stringify(catchmentsStyle)}
                    pluginProps={adHocMapProps}
                    width={800}
                    height={500}
                />
            </section>
        </ExamplePage>
    )
}
