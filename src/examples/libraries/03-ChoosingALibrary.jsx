import i18n from '@dhis2/d2-i18n'
import { NoticeBox } from '@dhis2/ui'
import React from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import classes from '../examples.module.css'

// npm downloads in the week from 7 to 13 December 2026
const getSections = () => [
    {
        title: i18n.t('Draw the map'),
        libraries: [
            {
                name: 'MapLibre GL JS',
                url: 'https://maplibre.org/maplibre-gl-js/docs/',
                downloads: 12311558,
                npmPackage: 'maplibre-gl',
                terms: i18n.t('Open source (BSD)'),
                useFor: i18n.t(
                    'Vector tiles, smooth zoom and many features, drawn with WebGL.'
                ),
                inDhis2: i18n.t(
                    'Used on the MapLibre GL JS and Turf pages. The Maps app draws with it too, through @dhis2/maps-gl.'
                ),
            },
            {
                name: 'Leaflet',
                url: 'https://leafletjs.com/',
                downloads: 12951001,
                npmPackage: 'leaflet',
                terms: i18n.t('Open source (BSD)'),
                useFor: i18n.t(
                    'A simple map with raster tiles, markers and popups, and many plugins.'
                ),
                inDhis2: i18n.t(
                    'Easy to start with. It draws in SVG or Canvas, so thousands of detailed polygons slow zooming down.'
                ),
            },
            {
                name: 'Mapbox GL JS',
                url: 'https://docs.mapbox.com/mapbox-gl-js/',
                downloads: 6516218,
                npmPackage: 'mapbox-gl',
                terms: i18n.t('Mapbox account and access token, billed by use'),
                useFor: i18n.t(
                    'The same kind of map as MapLibre GL JS, with Mapbox styles, 3D and services.'
                ),
                inDhis2: i18n.t(
                    'MapLibre GL JS started as its open source fork, and covers what a DHIS2 app needs without an account.'
                ),
            },
            {
                name: 'OpenLayers',
                url: 'https://openlayers.org/',
                downloads: 1184114,
                npmPackage: 'ol',
                terms: i18n.t('Open source (BSD)'),
                useFor: i18n.t(
                    'Full GIS features, such as other projections, WMS and WFS services, and editing.'
                ),
                inDhis2: i18n.t(
                    'More than a DHIS2 app usually needs, unless its data comes from a GIS server.'
                ),
            },
            {
                name: 'Google Maps JavaScript API',
                url: 'https://developers.google.com/maps/documentation/javascript',
                downloads: 8870943,
                npmPackage: '@googlemaps/js-api-loader',
                terms: i18n.t('Google Maps Platform API key, billed by use'),
                useFor: i18n.t(
                    'Google’s basemaps, Street View, places and directions.'
                ),
                inDhis2: i18n.t(
                    'When users expect Google’s map, and the organisation has a Google Cloud billing account.'
                ),
            },
            {
                name: 'ArcGIS Maps SDK for JavaScript',
                url: 'https://developers.arcgis.com/javascript/latest/',
                downloads: 359055,
                npmPackage: '@arcgis/core',
                terms: i18n.t(
                    'Esri licence. Basemaps and services need an ArcGIS account'
                ),
                useFor: i18n.t(
                    '2D and 3D maps with Esri basemaps and ArcGIS services.'
                ),
                inDhis2: i18n.t('For organisations that already use ArcGIS.'),
            },
            {
                name: 'CesiumJS',
                url: 'https://cesium.com/platform/cesiumjs/',
                downloads: 639737,
                npmPackage: 'cesium',
                terms: i18n.t('Open source (Apache)'),
                useFor: i18n.t('A 3D globe with terrain and buildings.'),
                inDhis2: i18n.t(
                    'A 3D globe adds little to maps of org units and facilities.'
                ),
            },
            {
                name: 'deck.gl',
                url: 'https://deck.gl/',
                downloads: 1753124,
                npmPackage: '@deck.gl/core',
                terms: i18n.t('Open source (MIT)'),
                useFor: i18n.t(
                    'Hundreds of thousands of points, grids, heatmaps and arcs, over MapLibre GL JS or Google Maps.'
                ),
                inDhis2: i18n.t(
                    'Large event or tracker data. Org units and facilities don’t need it.'
                ),
            },
        ],
    },
    {
        title: i18n.t('Use them in React'),
        libraries: [
            {
                name: 'React Leaflet',
                url: 'https://react-leaflet.js.org/',
                downloads: 8910894,
                npmPackage: 'react-leaflet',
                terms: i18n.t(
                    'Hippocratic License, which adds ethical use terms. Not an OSI open source licence'
                ),
                useFor: i18n.t('Leaflet maps as React components.'),
                inDhis2: i18n.t(
                    'DHIS2 apps are React apps. Check the licence with your organisation.'
                ),
            },
            {
                name: 'react-map-gl',
                url: 'https://visgl.github.io/react-map-gl/',
                downloads: 3795385,
                npmPackage: 'react-map-gl',
                terms: i18n.t('Open source (MIT)'),
                useFor: i18n.t(
                    'MapLibre GL JS or Mapbox GL JS maps as React components.'
                ),
                inDhis2: i18n.t(
                    'This app wraps MapLibre GL JS in its own small component instead, MapLibreMap.jsx.'
                ),
            },
            {
                name: 'React Google Maps',
                url: 'https://visgl.github.io/react-google-maps/',
                downloads: 3224976,
                npmPackage: '@vis.gl/react-google-maps',
                terms: i18n.t('Open source (MIT)'),
                useFor: i18n.t('Google Maps as React components.'),
                inDhis2: i18n.t('Needs the same Google key and billing.'),
            },
        ],
    },
    {
        title: i18n.t('Analyse and transform'),
        libraries: [
            {
                name: 'Turf',
                url: 'https://turfjs.org/',
                downloads: 2239960,
                npmPackage: '@turf/turf',
                terms: i18n.t('Open source (MIT)'),
                useFor: i18n.t(
                    'Distances, buffers, areas, points in polygons and contours, in the browser. One small package per function.'
                ),
                inDhis2: i18n.t(
                    'Used on the Turf page. @dhis2/maps-gl uses it for buffers, areas and measuring. Its count leaves out apps that install single functions, as this one does.'
                ),
            },
            {
                name: 'proj4js',
                url: 'https://proj4js.org/',
                downloads: 2670053,
                npmPackage: 'proj4',
                terms: i18n.t('Open source (MIT)'),
                useFor: i18n.t(
                    'Converting coordinates between projections, such as UTM to longitude and latitude.'
                ),
                inDhis2: i18n.t(
                    'DHIS2 stores longitude and latitude (WGS 84). Data from survey or GIS systems may need converting.'
                ),
            },
            {
                name: 'H3',
                url: 'https://h3geo.org/',
                downloads: 2506642,
                npmPackage: 'h3-js',
                terms: i18n.t('Open source (Apache)'),
                useFor: i18n.t(
                    'A grid of hexagons of equal size, to count points per hexagon.'
                ),
                inDhis2: i18n.t(
                    'Showing events or households at a finer scale than org units.'
                ),
            },
            {
                name: 'Supercluster',
                url: 'https://github.com/mapbox/supercluster',
                downloads: 11058731,
                npmPackage: 'supercluster',
                terms: i18n.t('Open source (ISC)'),
                useFor: i18n.t(
                    'Grouping many points into clusters that split as you zoom in.'
                ),
                inDhis2: i18n.t(
                    'MapLibre GL JS clusters GeoJSON sources itself. Use Supercluster with other libraries.'
                ),
            },
            {
                name: 'd3-geo',
                url: 'https://d3js.org/d3-geo',
                downloads: 63356715,
                npmPackage: 'd3-geo',
                terms: i18n.t('Open source (ISC)'),
                useFor: i18n.t(
                    'Projections and SVG paths, for static maps without tiles.'
                ),
                inDhis2: i18n.t(
                    'Small maps in charts or reports. Most of its downloads come with d3, which includes it.'
                ),
            },
        ],
    },
    {
        title: i18n.t('Color and classify'),
        libraries: [
            {
                name: 'ColorBrewer',
                url: 'https://colorbrewer2.org/',
                downloads: 326473,
                npmPackage: 'colorbrewer',
                terms: i18n.t('Open source (Apache)'),
                useFor: i18n.t(
                    'Color schemes made for maps, sequential, diverging or qualitative, with colorblind safe choices.'
                ),
                inDhis2: i18n.t(
                    'The Maps app’s color scales come from it, as do the colors of the MapLibre GL JS and Turf pages.'
                ),
            },
            {
                name: 'd3-scale-chromatic',
                url: 'https://d3js.org/d3-scale-chromatic',
                downloads: 42482496,
                npmPackage: 'd3-scale-chromatic',
                terms: i18n.t('Open source (ISC)'),
                useFor: i18n.t(
                    'The ColorBrewer schemes and others, such as viridis, as arrays and as functions of a value.'
                ),
                inDhis2: i18n.t(
                    'A continuous color scale. Most of its downloads come with d3, which includes it.'
                ),
            },
            {
                name: 'chroma.js',
                url: 'https://gka.github.io/chroma.js/',
                downloads: 4679004,
                npmPackage: 'chroma-js',
                terms: i18n.t('Open source (BSD and Apache)'),
                useFor: i18n.t(
                    'Converting and mixing colors, and scales between any colors, with the ColorBrewer schemes built in.'
                ),
                inDhis2: i18n.t(
                    'A scale from a color an administrator chose, such as a lighter and darker version of it.'
                ),
            },
            {
                name: 'simple-statistics',
                url: 'https://simple-statistics.github.io/',
                downloads: 1579654,
                npmPackage: 'simple-statistics',
                terms: i18n.t('Open source (ISC)'),
                useFor: i18n.t(
                    'Class breaks such as natural breaks (ckmeans), quantiles and standard deviation.'
                ),
                inDhis2: i18n.t(
                    'The Maps app uses it to classify values by natural breaks and standard deviation.'
                ),
            },
        ],
    },
    {
        title: i18n.t('Draw and edit shapes'),
        libraries: [
            {
                name: 'Terra Draw',
                url: 'https://terradraw.io/',
                downloads: 854526,
                npmPackage: 'terra-draw',
                terms: i18n.t('Open source (MIT)'),
                useFor: i18n.t(
                    'Drawing and editing points, lines and polygons, with one API for MapLibre GL JS, Leaflet, OpenLayers, Google Maps, Mapbox and ArcGIS.'
                ),
                inDhis2: i18n.t(
                    'Drawing catchment areas or planning zones, which the Maps plugin can’t do.'
                ),
            },
            {
                name: 'Leaflet-Geoman',
                url: 'https://geoman.io/',
                downloads: 361360,
                npmPackage: '@geoman-io/leaflet-geoman-free',
                terms: i18n.t(
                    'Open source (MIT). A paid Pro version adds tools'
                ),
                useFor: i18n.t(
                    'Drawing, editing, cutting and snapping shapes on Leaflet.'
                ),
                inDhis2: i18n.t('Drawing catchment areas on a Leaflet map.'),
            },
            {
                name: 'Mapbox GL Draw',
                url: 'https://github.com/mapbox/mapbox-gl-draw',
                downloads: 929591,
                npmPackage: '@mapbox/mapbox-gl-draw',
                terms: i18n.t('Open source (ISC)'),
                useFor: i18n.t(
                    'Drawing and editing shapes on Mapbox GL JS, and on MapLibre GL JS with small changes.'
                ),
                inDhis2: i18n.t(
                    'The MapLibre GL JS documentation has an example that uses it.'
                ),
            },
        ],
    },
    {
        title: i18n.t('Read files and tiles'),
        libraries: [
            {
                name: 'shapefile.js',
                url: 'https://github.com/calvinmetcalf/shapefile-js',
                downloads: 403680,
                npmPackage: 'shpjs',
                terms: i18n.t('Open source (MIT)'),
                useFor: i18n.t('Zipped shapefiles to GeoJSON, in the browser.'),
                inDhis2: i18n.t(
                    'Boundaries or catchment areas that partners send as shapefiles.'
                ),
            },
            {
                name: 'togeojson',
                url: 'https://github.com/placemark/togeojson',
                downloads: 743772,
                npmPackage: '@tmcw/togeojson',
                terms: i18n.t('Open source (BSD)'),
                useFor: i18n.t('KML and GPX files to GeoJSON.'),
                inDhis2: i18n.t('Google Earth files and GPS tracks.'),
            },
            {
                name: 'geotiff.js',
                url: 'https://geotiffjs.github.io/',
                downloads: 2251595,
                npmPackage: 'geotiff',
                terms: i18n.t('Open source (MIT)'),
                useFor: i18n.t(
                    'Reading GeoTIFF rasters in the browser, and Cloud Optimized GeoTIFFs a part at a time.'
                ),
                inDhis2: i18n.t(
                    'Small rasters only. Population for a whole country belongs on Earth Engine.'
                ),
            },
            {
                name: 'PMTiles',
                url: 'https://docs.protomaps.com/pmtiles/',
                downloads: 3098821,
                npmPackage: 'pmtiles',
                terms: i18n.t('Open source (BSD)'),
                useFor: i18n.t(
                    'Vector or raster tiles in one file on any web server, without a tile server.'
                ),
                inDhis2: i18n.t(
                    'Serving your own detailed layers, such as roads or buildings.'
                ),
            },
            {
                name: 'TopoJSON',
                url: 'https://github.com/topojson/topojson-client',
                downloads: 13354028,
                npmPackage: 'topojson-client',
                terms: i18n.t('Open source (ISC)'),
                useFor: i18n.t(
                    'Boundaries that store each shared border once, converted to GeoJSON.'
                ),
                inDhis2: i18n.t(
                    'Smaller downloads of detailed boundaries, prepared ahead of time.'
                ),
            },
        ],
    },
    {
        title: i18n.t('DHIS2 and Earth Engine'),
        libraries: [
            {
                name: '@dhis2/maps-gl',
                url: 'https://github.com/dhis2/maps-gl',
                downloads: 584,
                npmPackage: '@dhis2/maps-gl',
                terms: i18n.t('Open source (BSD)'),
                useFor: i18n.t(
                    'The Maps app’s own library, built on MapLibre GL JS and Turf.'
                ),
                inDhis2: i18n.t(
                    'On npm but not documented for other apps, and it changes with the Maps app. Use the plugin to get DHIS2 map layers.'
                ),
            },
            {
                name: 'Earth Engine JavaScript API',
                url: 'https://developers.google.com/earth-engine/guides/npm_install',
                downloads: 20659,
                npmPackage: '@google/earthengine',
                terms: i18n.t(
                    'Open source (Apache). Earth Engine needs a Google Cloud project'
                ),
                useFor: i18n.t(
                    'Analysing rasters such as population or climate data on Google’s servers.'
                ),
                inDhis2: i18n.t(
                    'With the token from /api/tokens/google. The Earth Engine population page gets the same results through the plugin.'
                ),
            },
        ],
    },
]

const formatDownloads = (downloads) =>
    new Intl.NumberFormat(i18n.language, {
        notation: 'compact',
        maximumFractionDigits: 1,
    }).format(downloads)

export const ChoosingALibrary = () => (
    <ExamplePage
        title={i18n.t('Choosing a library')}
        description={[
            i18n.t(
                'The libraries most web maps use, by task, and how each one fits a DHIS2 app.'
            ),
            i18n.t(
                'Downloads are npm downloads in the week to 13 December 2026, including installs by packages that use them.'
            ),
            i18n.t(
                'This app draws with MapLibre GL JS and measures with Turf, the two libraries the Maps app builds on.'
            ),
        ]}
        file="libraries/03-ChoosingALibrary.jsx"
    >
        <NoticeBox title={i18n.t('In short')} className={classes.note}>
            <ul className={classes.noticeList}>
                <li>
                    {i18n.t(
                        'First check whether the Maps plugin is enough. The Overview page shows both ways.'
                    )}
                </li>
                <li>
                    {i18n.t(
                        'To draw your own map, start with MapLibre GL JS to draw and Turf to measure. They are what the Maps app builds on, are open source and need no account.'
                    )}
                </li>
                <li>
                    {i18n.t(
                        'Leaflet is simpler and fine for markers and simple boundaries. An app that already uses it can keep it, and move when its layers get large.'
                    )}
                </li>
                <li>
                    {i18n.t(
                        'Choose Mapbox GL JS, Google Maps or ArcGIS when the organisation already has an account. Each one needs it, and Mapbox and Google bill by use.'
                    )}
                </li>
                <li>
                    {i18n.t(
                        'To draw and edit shapes, Terra Draw works with all of them.'
                    )}
                </li>
            </ul>
        </NoticeBox>
        <section className={classes.section}>
            <h2 className={classes.sectionTitle}>
                {i18n.t('WebGL, and a field that moves fast')}
            </h2>
            <p className={classes.hint}>
                {i18n.t(
                    'Leaflet draws each shape in SVG or on a 2D canvas. MapLibre GL JS, Mapbox GL JS, the WebGL layers of OpenLayers and deck.gl hand the shapes to the graphics card through WebGL, so zooming and panning stay smooth with many detailed boundaries or many thousands of points. WebGPU, the successor of WebGL, is arriving in browsers and libraries.'
                )}
            </p>
            <p className={classes.hint}>
                {i18n.t(
                    'Web and cloud GIS change quickly. Cloud optimised formats, such as PMTiles for tiles and Cloud Optimized GeoTIFF for rasters, let a browser read only the part of a large file it shows, straight from web storage and without a GIS server. Heavy analysis moves to services such as Earth Engine. The libraries, terms and figures below are those of December 2026. Check them again before you choose.'
                )}
            </p>
        </section>
        {getSections().map(({ title, libraries }) => (
            <section key={title} className={classes.section}>
                <h2 className={classes.sectionTitle}>{title}</h2>
                <table className={classes.table}>
                    <thead>
                        <tr>
                            <th>{i18n.t('Library')}</th>
                            <th>{i18n.t('Use it for')}</th>
                            <th>{i18n.t('In a DHIS2 app')}</th>
                            <th>{i18n.t('Terms')}</th>
                            <th className={classes.number}>
                                {i18n.t('Downloads a week')}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {libraries.map(
                            ({
                                name,
                                url,
                                downloads,
                                npmPackage,
                                terms,
                                useFor,
                                inDhis2,
                            }) => (
                                <tr key={name}>
                                    <td>
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {name}
                                        </a>
                                        <code className={classes.npmPackage}>
                                            {npmPackage}
                                        </code>
                                    </td>
                                    <td>{useFor}</td>
                                    <td>{inDhis2}</td>
                                    <td>{terms}</td>
                                    <td className={classes.number}>
                                        {formatDownloads(downloads)}
                                    </td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </section>
        ))}
    </ExamplePage>
)
