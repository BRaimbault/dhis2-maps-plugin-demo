import i18n from '@dhis2/d2-i18n'
import { Menu, MenuItem, MenuSectionHeader } from '@dhis2/ui'
import React, { useEffect, useState } from 'react'
import classes from './App.module.css'
import { LevelsAndBoundaries } from './examples/api/01-LevelsAndBoundaries.jsx'
import { GeoFeatures } from './examples/api/02-GeoFeatures.jsx'
import { ValuesPerOrgUnit } from './examples/api/03-ValuesPerOrgUnit.jsx'
import { LegendColors } from './examples/api/04-LegendColors.jsx'
import { EventsAndTrackedEntities } from './examples/api/05-EventsAndTrackedEntities.jsx'
import { SavedMaps } from './examples/api/06-SavedMaps.jsx'
import { SavingLocations } from './examples/api/07-SavingLocations.jsx'
import { FromOutsideAnApp } from './examples/api/08-FromOutsideAnApp.jsx'
import { ChoosingALibrary } from './examples/libraries/01-ChoosingALibrary.jsx'
import { MapLibre } from './examples/libraries/02-MapLibre.jsx'
import { Turf } from './examples/libraries/03-Turf.jsx'
import {
    CONCEPTS_PATH,
    FOLDERS_PATH,
    OVERVIEW_PATH,
    Overview,
} from './examples/Overview.jsx'
import { MapById } from './examples/plugin/01-MapById.jsx'
import { DashboardItem } from './examples/plugin/02-DashboardItem.jsx'
import { DashboardFilters } from './examples/plugin/03-DashboardFilters.jsx'
import { SizeAndFullscreen } from './examples/plugin/04-SizeAndFullscreen.jsx'
import { Controls } from './examples/plugin/05-Controls.jsx'
import { BuildMapInCode } from './examples/plugin/06-BuildMapInCode.jsx'
import { ChartAsMap } from './examples/plugin/07-ChartAsMap.jsx'
import { SmallMultiples } from './examples/plugin/08-SmallMultiples.jsx'
import { LayerAndBasemapToggles } from './examples/plugin/09-LayerAndBasemapToggles.jsx'
import { EarthEnginePopulation } from './examples/plugin/10-EarthEnginePopulation.jsx'
import { BufferRings } from './examples/plugin/11-BufferRings.jsx'
import { ExternalLayers } from './examples/plugin/12-ExternalLayers.jsx'
// './locales' will be populated after running start or build scripts
import './locales'

// The menu sections and their pages, in menu order. A function, so that the
// labels are translated once the user's language is set.
export const getSections = () => [
    { title: i18n.t('Maps plugin'), pages: getPluginPages() },
    { title: i18n.t('DHIS2 API'), pages: getApiPages() },
    { title: i18n.t('Map libraries'), pages: getLibraryPages() },
]

const getLibraryPages = () => [
    {
        path: 'library-choosing',
        label: i18n.t('Choosing a library'),
        Page: ChoosingALibrary,
    },
    {
        path: 'library-maplibre',
        label: i18n.t('MapLibre GL JS'),
        Page: MapLibre,
    },
    { path: 'library-turf', label: i18n.t('Turf'), Page: Turf },
]

const getApiPages = () => [
    {
        path: 'api-boundaries',
        label: i18n.t('Levels and boundaries'),
        Page: LevelsAndBoundaries,
    },
    {
        path: 'api-geofeatures',
        label: i18n.t('Org units as Maps loads them'),
        Page: GeoFeatures,
    },
    {
        path: 'api-values',
        label: i18n.t('Values per org unit'),
        Page: ValuesPerOrgUnit,
    },
    {
        path: 'api-legends',
        label: i18n.t('Legend colors'),
        Page: LegendColors,
    },
    {
        path: 'api-events',
        label: i18n.t('Events and tracked entities'),
        Page: EventsAndTrackedEntities,
    },
    {
        path: 'api-maps',
        label: i18n.t('Saved maps'),
        Page: SavedMaps,
    },
    {
        path: 'api-saving',
        label: i18n.t('Saving locations'),
        Page: SavingLocations,
    },
    {
        path: 'api-outside-an-app',
        label: i18n.t('From outside an app'),
        Page: FromOutsideAnApp,
    },
]

const getPluginPages = () => [
    { path: 'map-by-id', label: i18n.t('Map by id'), Page: MapById },
    {
        path: 'dashboard-item',
        label: i18n.t('Dashboard item'),
        Page: DashboardItem,
    },
    {
        path: 'dashboard-filters',
        label: i18n.t('Dashboard filters'),
        Page: DashboardFilters,
    },
    {
        path: 'size-and-fullscreen',
        label: i18n.t('Size and fullscreen'),
        Page: SizeAndFullscreen,
    },
    { path: 'controls', label: i18n.t('Map controls'), Page: Controls },
    {
        path: 'build-map-in-code',
        label: i18n.t('Build a map in code'),
        Page: BuildMapInCode,
    },
    { path: 'chart-as-map', label: i18n.t('Chart as map'), Page: ChartAsMap },
    {
        path: 'small-multiples',
        label: i18n.t('Small multiples'),
        Page: SmallMultiples,
    },
    {
        path: 'layer-and-basemap-toggles',
        label: i18n.t('Layer and basemap toggles'),
        Page: LayerAndBasemapToggles,
    },
    {
        path: 'earth-engine-population',
        label: i18n.t('Earth Engine population'),
        Page: EarthEnginePopulation,
    },
    { path: 'buffer-rings', label: i18n.t('Buffer rings'), Page: BufferRings },
    {
        path: 'external-layers',
        label: i18n.t('External layers'),
        Page: ExternalLayers,
    },
]

// The page is kept in the URL hash (#/map-by-id), so it survives a reload
const getHashPath = () => window.location.hash.replace(/^#\/?/, '')

const OVERVIEW_VIEWS = new Set([OVERVIEW_PATH, CONCEPTS_PATH, FOLDERS_PATH])

const MyApp = () => {
    const [path, setPath] = useState(getHashPath)

    useEffect(() => {
        const onHashChange = () => setPath(getHashPath())
        window.addEventListener('hashchange', onHashChange)
        return () => window.removeEventListener('hashchange', onHashChange)
    }, [])

    const sections = getSections()
    const pages = sections.flatMap((section) => section.pages)
    // The overview opens when the URL names no page
    const page = pages.find((p) => p.path === path)

    return (
        <div className={classes.layout}>
            <nav className={classes.nav}>
                <h2 className={classes.navTitle}>
                    {i18n.t('Maps plugin demo')}
                </h2>
                <Menu>
                    <MenuItem
                        dense
                        href={`#/${OVERVIEW_PATH}`}
                        label={i18n.t('Overview')}
                        active={!page}
                    />
                    {sections.map(({ title, pages }) => (
                        <React.Fragment key={title}>
                            <MenuSectionHeader label={title} dense />
                            {pages.map(({ path, label }, index) => (
                                <MenuItem
                                    key={path}
                                    dense
                                    href={`#/${path}`}
                                    label={`${index + 1}. ${label}`}
                                    active={path === page?.path}
                                />
                            ))}
                        </React.Fragment>
                    ))}
                </Menu>
            </nav>
            <main className={classes.main}>
                {page ? (
                    <page.Page key={page.path} />
                ) : (
                    <Overview
                        sections={sections}
                        view={
                            OVERVIEW_VIEWS.has(path) ? path : OVERVIEW_PATH
                        }
                    />
                )}
            </main>
        </div>
    )
}

export default MyApp
