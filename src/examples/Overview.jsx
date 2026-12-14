import i18n from '@dhis2/d2-i18n'
import { NoticeBox, SegmentedControl } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React from 'react'
import { ExamplePage } from '../components/ExamplePage.jsx'
import { MindMap } from '../components/MindMap.jsx'
import classes from './examples.module.css'

export const OVERVIEW_PATH = 'overview'
export const CONCEPTS_PATH = 'overview-concepts'
export const FOLDERS_PATH = 'overview-folders'

const README_URL = 'https://github.com/BRaimbault/dhis2-maps-plugin-demo'
const OPEN_GEO_SERVICE_URL = 'https://open-geo-service.dhis2.org/'

// The two ways to map DHIS2 data in an app, each with its pages grouped by
// what the reader wants to do. Pages are named by their path.
const getGroups = () => [
    {
        label: i18n.t('Embed the Maps plugin'),
        note: i18n.t('The Maps app’s layers, legends and popups'),
        children: [
            {
                label: i18n.t('Show a saved map'),
                paths: ['map-by-id', 'dashboard-item'],
            },
            {
                label: i18n.t('Control it from your app'),
                paths: [
                    'dashboard-filters',
                    'size-and-fullscreen',
                    'controls',
                    'layer-and-basemap-toggles',
                ],
            },
            {
                label: i18n.t('Maps that were never saved'),
                paths: ['build-map-in-code', 'chart-as-map', 'small-multiples'],
            },
            {
                label: i18n.t('More layers'),
                paths: [
                    'earth-engine-population',
                    'buffer-rings',
                    'external-layers',
                ],
            },
        ],
    },
    {
        label: i18n.t('Draw your own map'),
        note: i18n.t('Your own clicks, drawing and analysis'),
        children: [
            {
                label: i18n.t('Get the data from the DHIS2 API'),
                paths: [
                    'api-boundaries',
                    'api-geofeatures',
                    'api-values',
                    'api-legends',
                    'api-events',
                    'api-outside-an-app',
                ],
            },
            {
                label: i18n.t('Save maps and locations'),
                paths: ['api-maps', 'api-saving'],
            },
            {
                label: i18n.t('Draw and analyse with map libraries'),
                paths: ['library-choosing', 'library-maplibre', 'library-turf'],
            },
        ],
    },
]

// The mind map, with each page numbered and linked as in the menu
export const getOverviewTree = (sections) => {
    const leaves = new Map(
        sections.flatMap(({ pages }) =>
            pages.map(({ path, label }, index) => [
                path,
                { label: `${index + 1}. ${label}`, href: `#/${path}` },
            ])
        )
    )
    return {
        label: i18n.t('Maps in a DHIS2 app'),
        children: getGroups().map(({ label, note, children }) => ({
            label,
            note,
            children: children.map((group) => ({
                label: group.label,
                children: group.paths.map((path) => leaves.get(path)),
            })),
        })),
    }
}

// The ideas of the guide around the same two ways, the plugin first, each
// said in full. A concept links only where a page (path), a README section
// (readme) or another site (url) tells more.
const getConcepts = () => [
    {
        label: i18n.t('Embed the Maps plugin'),
        note: i18n.t('When the Maps app’s maps are enough'),
        children: [
            {
                label: i18n.t('Show a saved map'),
                note: i18n.t('Send its id, the plugin loads the rest'),
                path: 'map-by-id',
            },
            {
                label: i18n.t('Filter it like a dashboard'),
                note: i18n.t('Period and org unit, in the same iframe'),
                path: 'dashboard-filters',
            },
            {
                label: i18n.t('Maps that were never saved'),
                note: i18n.t('Layers built in code, in the saved shape'),
                path: 'build-map-in-code',
            },
            {
                label: i18n.t('Your own layers'),
                note: i18n.t(
                    'GeoJSON, tile and WMS layers, from servers that allow CORS'
                ),
                path: 'external-layers',
            },
            {
                label: i18n.t('No clicks, drawing or export'),
                note: i18n.t(
                    'The plugin tells the app nothing about clicks, and has no export'
                ),
                readme: 'export-clicks-and-drawing',
            },
            {
                label: i18n.t('An experimental API'),
                note: i18n.t(
                    'Its props can change, check them against each Maps app version'
                ),
            },
        ],
    },
    {
        label: i18n.t('Rasters and cloud GIS'),
        note: i18n.t('A field that moves fast'),
        children: [
            {
                label: i18n.t('Earth Engine in the plugin'),
                note: i18n.t('Google sums population per org unit'),
                path: 'earth-engine-population',
            },
            {
                label: i18n.t('Earth Engine from your app'),
                note: i18n.t(
                    'With the instance’s Google token, as the Climate app does'
                ),
                readme: 'earth-engine-without-the-plugin',
            },
            {
                label: i18n.t('Open Geo Service, in progress'),
                note: i18n.t(
                    'An open-source platform that produces tailored climate services'
                ),
                url: OPEN_GEO_SERVICE_URL,
            },
            {
                label: i18n.t('Cloud optimised files'),
                note: i18n.t(
                    'PMTiles and Cloud Optimized GeoTIFF, read in parts from web storage'
                ),
            },
        ],
    },
    {
        label: i18n.t('Draw your own map'),
        note: i18n.t('Your own clicks, drawing and analysis'),
        children: [
            {
                label: i18n.t('Data from the DHIS2 API'),
                note: i18n.t('Boundaries, values, legends and events'),
                path: 'api-boundaries',
            },
            {
                label: i18n.t('Save to the DHIS2 API'),
                note: i18n.t('Maps, boundaries and event locations'),
                path: 'api-saving',
            },
            {
                label: i18n.t('MapLibre GL JS to draw'),
                note: i18n.t(
                    'What the Maps app uses, open source, no account needed'
                ),
                path: 'library-maplibre',
            },
            {
                label: i18n.t('Turf to measure'),
                note: i18n.t('Distances, buffers and areas'),
                path: 'library-turf',
            },
            {
                label: i18n.t('Terra Draw to draw shapes'),
                note: i18n.t('Works with the main map libraries'),
            },
            {
                label: i18n.t('Other map libraries'),
                note: i18n.t(
                    'Leaflet is simpler, Mapbox and Google need an account and bill by use'
                ),
                path: 'library-choosing',
            },
        ],
    },
    {
        label: i18n.t('Performance'),
        note: i18n.t('Large maps that stay smooth'),
        children: [
            {
                label: i18n.t('Draw with WebGL'),
                note: i18n.t(
                    'The graphics card draws, so thousands of shapes stay smooth'
                ),
                path: 'library-choosing',
            },
            {
                label: i18n.t('Compute off the main thread'),
                note: i18n.t(
                    'Run heavy analysis in a Web Worker, or cache its results'
                ),
                path: 'library-turf',
            },
        ],
    },
]

const getConceptHref = ({ path, readme, url }) => {
    if (path) {
        return `#/${path}`
    }
    return readme ? `${README_URL}#${readme}` : url
}

// API and library page paths start with api- and library-, plugin pages have
// no prefix
const getPageCounts = (sections) => {
    const paths = sections.flatMap(({ pages }) =>
        pages.map(({ path }) => path)
    )
    const countStartingWith = (prefix) =>
        paths.filter((path) => path.startsWith(prefix)).length
    const api = countStartingWith('api-')
    const libraries = countStartingWith('library-')
    return { plugin: paths.length - api - libraries, api, libraries }
}

const getFolders = (sections) => {
    const counts = getPageCounts(sections)
    return [
        {
            label: i18n.t('The pages'),
            note: 'src/examples',
            children: [
                {
                    label: 'plugin/',
                    note: i18n.t('Embed the Maps plugin, {{count}} pages', {
                        count: counts.plugin,
                    }),
                    path: 'src/examples/plugin',
                },
                {
                    label: 'api/',
                    note: i18n.t('The DHIS2 API, {{count}} pages', {
                        count: counts.api,
                    }),
                    path: 'src/examples/api',
                },
                {
                    label: 'libraries/',
                    note: i18n.t('Map libraries, {{count}} pages', {
                        count: counts.libraries,
                    }),
                    path: 'src/examples/libraries',
                },
                {
                    label: 'Overview.jsx',
                    note: i18n.t('These mind maps'),
                    path: 'src/examples/Overview.jsx',
                },
            ],
        },
        {
            label: i18n.t('Shared code'),
            note: 'src',
            children: [
                {
                    label: 'components/',
                    note: i18n.t('The plugin, request cards, a MapLibre map'),
                    path: 'src/components',
                },
                {
                    label: 'lib/',
                    note: i18n.t('Logic without UI, with its Jest tests'),
                    path: 'src/lib',
                },
                {
                    label: 'lib/fixtures/',
                    note: i18n.t('Saved map configs the tests check'),
                    path: 'src/lib/fixtures',
                },
                {
                    label: 'queries.js',
                    note: i18n.t('The requests pages share'),
                    path: 'src/queries.js',
                },
                {
                    label: 'demoDefaults.js',
                    note: i18n.t('Ids from the Sierra Leone demo database'),
                    path: 'src/demoDefaults.js',
                },
                {
                    label: 'App.jsx',
                    note: i18n.t('The menu and its pages'),
                    path: 'src/App.jsx',
                },
            ],
        },
        {
            label: i18n.t('Tests and setup'),
            note: i18n.t('Outside src'),
            children: [
                {
                    label: 'e2e/',
                    note: i18n.t('Playwright opens every page on an instance'),
                    path: 'e2e',
                },
                {
                    label: 'docs/screenshots/',
                    note: i18n.t('Saved by that browser test'),
                    path: 'docs/screenshots',
                },
                {
                    label: 'public/',
                    note: i18n.t('Files the app serves, such as catchments'),
                    path: 'public',
                },
                {
                    label: 'd2.config.js',
                    note: i18n.t('App Platform settings'),
                    path: 'd2.config.js',
                },
            ],
        },
    ]
}

// GitHub shows a folder under tree/ and a file under blob/
const getFolderHref = (path) =>
    `${README_URL}/${path.includes('.') ? 'blob' : 'tree'}/main/${path}`

// The repository mind map
export const getFolderTree = (sections) => ({
    label: 'dhis2-maps-plugin-demo',
    children: getFolders(sections).map(({ label, note, children }) => ({
        label,
        note,
        children: children.map((folder) => ({
            label: folder.label,
            note: folder.note,
            href: getFolderHref(folder.path),
        })),
    })),
})

// The concept mind map
export const getConceptTree = () => ({
    label: i18n.t('DHIS2 data on a map'),
    children: getConcepts().map(({ label, note, children }) => ({
        label,
        note,
        children: children.map((concept) => ({
            label: concept.label,
            note: concept.note,
            href: getConceptHref(concept),
        })),
    })),
})

export const Overview = ({ sections, view }) => (
    <ExamplePage
        title={i18n.t('Overview')}
        description={[
            i18n.t(
                'Two ways to show DHIS2 data on a map in your own app, and the pages that show each one.'
            ),
            i18n.t(
                'Embed the Maps plugin when the Maps app’s layers, legends and popups are enough. Start here.'
            ),
            i18n.t(
                'Draw your own map when the app needs its own clicks, drawing or analysis, from the DHIS2 API with a map library.'
            ),
        ]}
        file="Overview.jsx"
    >
        <NoticeBox
            title={i18n.t('Training material, coded with AI')}
            className={classes.note}
        >
            {i18n.t(
                'This app was coded with AI and is built only as training material. It is not a supported DHIS2 product: check the code before reusing it.'
            )}
        </NoticeBox>
        <div className={classes.controls}>
            <SegmentedControl
                ariaLabel={i18n.t('Overview')}
                options={[
                    { label: i18n.t('By page'), value: OVERVIEW_PATH },
                    { label: i18n.t('By concept'), value: CONCEPTS_PATH },
                    { label: i18n.t('By folder'), value: FOLDERS_PATH },
                ]}
                selected={view}
                onChange={({ value }) => {
                    window.location.hash = `#/${value}`
                }}
            />
        </div>
        {view === OVERVIEW_PATH && (
            <MindMap tree={getOverviewTree(sections)} />
        )}
        {view === CONCEPTS_PATH && (
            <MindMap tree={getConceptTree()} twoSided />
        )}
        {view === FOLDERS_PATH && (
            <MindMap tree={getFolderTree(sections)} twoSided />
        )}
    </ExamplePage>
)

Overview.propTypes = {
    sections: PropTypes.arrayOf(
        PropTypes.shape({
            pages: PropTypes.arrayOf(
                PropTypes.shape({
                    label: PropTypes.string.isRequired,
                    path: PropTypes.string.isRequired,
                })
            ).isRequired,
        })
    ).isRequired,
    view: PropTypes.oneOf([OVERVIEW_PATH, CONCEPTS_PATH, FOLDERS_PATH])
        .isRequired,
}
