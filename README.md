# Maps plugin demo

A DHIS2 app that shows what another app can do with the **DHIS2 Maps app plugin**: render saved maps, filter them like a dashboard, resize them, choose their controls, build a map that was never saved, show a chart as a map, change layers from the host page, show Earth Engine population per org unit, draw buffer rings around facilities, and add your own tile and GeoJSON layers.

The plugin is the main focus. When it doesn't give an app enough flexibility, two more sections show how to draw your own map: the **DHIS2 API** requests that load boundaries, values, legends, events and tracked entities, and save maps and locations, and two **map libraries**, MapLibre GL JS and Turf.

> [!NOTE]
> This app was coded with AI and is built only as training material. It is not a supported DHIS2 product: check the code before reusing it.

![A thematic map built in code and rendered by the Maps plugin](docs/screenshots/build-map-in-code.png)

Each example is one page and one file, in [`src/examples/plugin/`](src/examples/plugin/) for the Maps plugin, [`src/examples/api/`](src/examples/api/) for the DHIS2 API and [`src/examples/libraries/`](src/examples/libraries/) for the map libraries. Every page says what it demonstrates and links to its code. Plugin pages show the rendered plugin and the exact props sent to `<Plugin>`; API pages show each request and its response.

- [Overview](#overview)
- [How it works](#how-it-works)
- [Run it](#run-it)
- [Plugin reference](#plugin-reference)
- [Build it yourself, step by step](#build-it-yourself-step-by-step)
- [Tests](#tests)
- [Constraints and gotchas](#constraints-and-gotchas)
- [Contributing](#contributing)
- [Ideas not covered](#ideas-not-covered)

## Overview

There are two ways to show DHIS2 data on a map in your own app:

- **Embed the Maps plugin** when the Maps app's layers, legends and popups are enough. It is the main focus of this guide: start here.
- **Draw your own map** when the app needs its own clicks, drawing or analysis: load the data from the DHIS2 API and draw it with a map library. The plugin tells the app nothing about clicks, has no drawing tool and can't export a map with its legend ([Export, clicks and drawing](#export-clicks-and-drawing)).

The app opens on an Overview of its pages, by page, by concept or by folder.

![Overview: the pages grouped by the two ways to map DHIS2 data](docs/screenshots/overview.png)

## How it works

```
Your app (App Platform)                     Maps app (installed on the instance)
┌──────────────────────────────┐            ┌──────────────────────────────────┐
│ 1. GET /api/maps/<id>        │            │ dhis-web-maps/plugin.html        │
│ 2. GET /api/apps  ──► plugin │  iframe +  │   renders the map with           │
│    URL of the Maps app       │  props ──► │   @dhis2/maps-gl, fetches its    │
│ 3. <Plugin pluginSource=…    │            │   own analytics, geoFeatures, …  │
│      visualization={map} />  │            │                                  │
└──────────────────────────────┘            └──────────────────────────────────┘
```

- The `Plugin` component from `@dhis2/app-runtime/experimental` creates the iframe and sends it props through `postMessage`.
- The Maps app does all the map work: layers, legends, popups, basemaps and data requests. Your app sends only the map definition.

Requirements:

- DHIS2 **2.40.5 or later**, the first versions that support the plugin framework.
- A Maps app with a plugin entry point, such as the Maps app 101.18.0 bundled with DHIS2 2.43.3, or an App Hub release. See [Stability](#stability).

## Run it

```sh
git clone https://github.com/BRaimbault/dhis2-maps-plugin-demo.git
cd dhis2-maps-plugin-demo
pnpm install
```

### Option A: install it on a DHIS2 instance (recommended for demos)

```sh
pnpm build                # creates build/bundle/maps-plugin-demo-1.0.0.zip
pnpm run deploy           # prompts for the server URL, username and password
```

Alternatively, upload the zip in **App Management → Manual install**. Then open *Maps plugin demo* from the app menu: it opens on the Overview page.

The pages open with saved maps and charts of the Sierra Leone demo database that Play instances run ([`src/demoDefaults.js`](src/demoDefaults.js)). On another database, pick your own in each page.

### Option B: local development against a local instance

```sh
pnpm start                # http://localhost:3000, sign in to e.g. http://localhost:8080
```

This works when DHIS2 itself runs on `localhost`, for example in Docker.

> **Why not `pnpm start --proxy https://play.im.dhis2.org/...`?**
> The app itself works through the proxy, but the plugin iframe asks you to sign in. The server writes its own address into `plugin.html` (`<meta name="dhis2-base-url" content="https://play.im.dhis2.org/...">`). The plugin therefore calls the remote server directly, without the session cookie the proxy set on `localhost`. With a local instance, or once the app is installed (Option A), everything is on one origin and works.

## Plugin reference

What the Maps plugin accepts and how stable it is, how to set up the demo layers, and what the plugin can't do.

### Props reference

| Prop | Value in this demo | Purpose |
| --- | --- | --- |
| `pluginSource` | `.../dhis-web-maps/plugin.html` | URL of the Maps plugin (or use `pluginShortName="maps"`) |
| `width`, `height` | numbers in px, or `'100%'` in fullscreen | Size of the iframe; the map fills it |
| `visualization` | a saved map, `{ id }`, a map built in code, or a chart | What to render; see [What the plugin accepts](#what-the-plugin-accepts) |
| `isVisualizationLoaded` | `true` | Tells the plugin the definition is complete |
| `forDashboard` | `true` | Dashboard-style rendering (compact controls) |
| `displayProperty` | `"name"` | Use names or short names in labels |
| `cacheId` | unique string per plugin on a page | Key for the plugin's cached data |
| `isParentCached` | `false` | Whether the host is served from the offline cache |
| `onError` | callback | Called when the plugin fails to render |
| `onInstallationStatusChange` | callback | PWA installation status of the plugin |

### What the plugin accepts

Checked in the [Maps app](https://github.com/dhis2/maps-app) source (December 2026) and on a 2.43 instance. The plugin entry is `src/PluginWrapper.jsx` → `components/plugin/Plugin.jsx` → `MapContainer.jsx` → `Map.jsx`.

| Prop / field | Effect | Source |
| --- | --- | --- |
| `visualization = { id }` (no `mapViews`) | The plugin fetches the saved map itself | `MapContainer.jsx` (`fetchMap`) |
| `visualization = { basemap, basemaps, mapViews, … }` | Renders that config; it **does not need to be saved**. The last layer in `mapViews` is drawn on top | `MapContainer.jsx` (`getMigratedMapConfig`) |
| `visualization` = a chart or pivot table (no `id`, no `mapViews`) with `columns`, `rows`, `filters` | Converted to one thematic layer from the first data item ("view as map"). Needs a `dx`, an `ou` **and** a `pe` dimension; without them the plugin fails | `util/getConfigFromNonMapConfig.js`, `util/analyticalObject.js` |
| `visualization.controls = [{ type }]` | Replaces the plugin's map controls (default: zoom only). Applied only when the map is created | `Map.jsx`, `util/mapControls.js`, `components/map/Map.jsx` |
| `visualization.basemap = { id, isVisible, opacity }` | Basemap choice and visibility, updated in place. `basemaps[0]`, which saved maps have from 2.43, takes precedence | `MapContainer.jsx` (`getBasemapConfig`), `util/getMigratedMapConfig.js` |
| `mapViews[].hidden`, `opacity`, … | Per-layer settings, as stored in saved maps. Visibility is `hidden`: the plugin overwrites `isVisible` from it | `util/getMigratedMapConfig.js`, layer loaders |
| `mapViews[].config` of an `earthEngine` layer | A JSON string `{ id, style, band, aggregationType, period }`, as saved. The dataset is found only when `config` is a string | `loaders/earthEngineLoader.js` |
| `mapViews[].areaRadius` of a `facility` layer | Buffer around each facility, in meters | `loaders/facilityLoader.js`, `components/edit/shared/BufferRadius.jsx` |
| `mapViews[].config` of an `external` or `geoJsonUrl` layer | A JSON string `{ id, type, url, attribution, name, layers, tms, format }`, plus `featureStyle` for GeoJSON. With an `id`, the plugin also fetches the registered layer; without one, it uses the config as is | `util/external.js`, `loaders/externalLoader.js`, `loaders/geoJsonUrlLoader.js` |
| Updated `mapViews` on the same iframe | The plugin reloads layers only when their `rows` or `filters` items change; other changes (data item, `hidden`, `opacity`, `areaRadius`, `config`) need a new iframe | `util/pluginHelper.js` (`didViewsChange`) |
| `displayProperty` | `name` or `shortName` labels | `Plugin.jsx` |
| `cacheId`, `isParentCached`, `onInstallationStatusChange` | PWA offline caching | `@dhis2/analytics` `DashboardPluginWrapper` |
| `onError` | Called when the plugin fails to render | App Platform plugin shell (`PluginLoader.jsx`) |
| Fullscreen | The plugin listens to the **parent** document's `fullscreenchange` | `Map.jsx` (`getFullscreenDoc`) |
| Window resize | The plugin re-fits on iframe resize | `PluginWrapper.jsx`, `Map.jsx` |

Built-in interactions need no host code: legend, layer visibility toggles in the legend, feature popups, and **drill up/down** (right-click a thematic or boundary feature). None of them is reported to the host.

Layer types (`constants/layers.js`): `thematic`, `event`, `trackedEntity`, `facility`, `orgUnit`, `earthEngine`, `external`, `geoJsonUrl`. The examples build `thematic`, `orgUnit`, `earthEngine`, `facility`, `external` and `geoJsonUrl` layers in code ([`src/lib/mapConfigs.js`](src/lib/mapConfigs.js)); unit tests compare each builder with a saved map in [`src/lib/fixtures/`](src/lib/fixtures/).

Control types (`constants/mapControls.js`, `controlTypes` in `@dhis2/maps-gl`): `zoom`, `fullscreen`, `fitBounds`, `scale`, `search`, `measure`, `attribution`.

### Stability

- `Plugin` comes from `@dhis2/app-runtime/experimental`, and its API may change. All `Plugin` usage in this app is in [`src/components/MapsPlugin.jsx`](src/components/MapsPlugin.jsx), so a change touches one file.
- The props are what the Dashboard app sends to a map item. They are not a documented contract of the Maps app: check them against the Maps app version you target. This guide was checked with the Maps app 101.18.0 bundled with DHIS2 2.43.3.
- When the plugin fails, it calls `onError`. `MapsPlugin` then shows a notice, "The Maps plugin reported an error", unless the page handles `onError` itself, as the Chart as map page does.

### Register the demo external layers

The External layers page lists the overlays registered on the instance. To add the two demo layers, sign in as a user who can manage external map layers (on Play, `admin`), then in **Maintenance → Other → External map layer**, add:

| Name | Map service | URL | Image format | Map layer position |
| --- | --- | --- | --- | --- |
| OpenTopoMap | XYZ | `https://tile.opentopomap.org/{z}/{x}/{y}.png` | PNG | Overlay |
| Demo catchments | GeoJSON URL | `https://raw.githubusercontent.com/BRaimbault/dhis2-maps-plugin-demo/main/public/demo-catchments.geojson` | PNG | Overlay |

Give OpenTopoMap the attribution `Map data: © OpenStreetMap contributors, SRTM | Map style: © OpenTopoMap (CC-BY-SA)`. Both services allow CORS. Play resets every night, so the layers have to be added again the next day.

The same in one request (add `importMode=VALIDATE` to check it without saving):

```sh
curl -u admin:district -H 'Content-Type: application/json' \
  -X POST "$DHIS2_BASE_URL/api/metadata" -d '{ "externalMapLayers": [
  { "name": "OpenTopoMap", "mapService": "XYZ",
    "url": "https://tile.opentopomap.org/{z}/{x}/{y}.png",
    "attribution": "Map data: © OpenStreetMap contributors, SRTM | Map style: © OpenTopoMap (CC-BY-SA)",
    "imageFormat": "PNG", "mapLayerPosition": "OVERLAY" },
  { "name": "Demo catchments", "mapService": "GEOJSON_URL",
    "url": "https://raw.githubusercontent.com/BRaimbault/dhis2-maps-plugin-demo/main/public/demo-catchments.geojson",
    "imageFormat": "PNG", "mapLayerPosition": "OVERLAY" } ] }'
```

### Earth Engine without the plugin

An app can also call Google Earth Engine itself, with the instance's service account:

- The Maps app gets a short-lived token from `GET /api/tokens/google` (`access_token`, `client_id`, `expires_in`), in `getAuthTokenFn` in maps-app `src/util/earthEngine.js`.
- It passes the token to the Earth Engine JavaScript client in `@dhis2/maps-gl` `src/earthengine/ee_worker.js` (`ee.data.setAuthToken`, `ee.data.setAuthTokenRefresher`).
- The [Climate app](https://github.com/dhis2/climate-app) does the same (`src/hooks/useEarthEngineToken.js`, `src/hooks/useEarthEngine.js`). Its "Open as Map" button opens the Maps app with an Earth Engine layer, through the `currentAnalyticalObject` key in the user's data store.
- Every user who can call the endpoint uses the instance's Earth Engine quota.

For most needs, an Earth Engine layer through the plugin, as on the Earth Engine population page, is simpler.

### Export, clicks and drawing

Two things the plugin doesn't do today:

- **Export.** The plugin has no download control. When the app and the plugin are on the same origin (an installed app), the app can read the plugin's map canvas and save it as PNG (`iframe.contentDocument.querySelector('canvas').toDataURL()`). The image has no legend, title or tile attribution, which are HTML in the plugin.
- **Clicks and drawing.** The plugin tells the host nothing about clicks, selections or drawn shapes: it calls back only `onError` and `onInstallationStatusChange`. It has no drawing tool.

## Build it yourself, step by step

These steps rebuild the first example from scratch.

### 1. Scaffold the app

```sh
npx @dhis2/cli-app-scripts init maps-plugin-demo --pnpm
# same as: d2 app scripts init maps-plugin-demo --pnpm
cd maps-plugin-demo
```

This creates a React app on the DHIS2 App Platform, with `d2.config.js`, `src/App.jsx` and the `start`, `build`, `test` and `deploy` scripts.

### 2. Add dependencies

```sh
pnpm add @dhis2/ui prop-types
pnpm add -D @dhis2/cli-app-scripts@latest
```

`@dhis2/app-runtime` (3.10 or later) is already installed, and its `experimental` entry exports `Plugin`.

### 3. Set the app's metadata

In [`d2.config.js`](d2.config.js), give the app a `name`, a `title` and `minDHIS2Version: '2.40'`. The plugin needs 2.40.5 or later ([How it works](#how-it-works)).

### 4. Query the saved maps

In [`src/queries.js`](src/queries.js):

- `MAPS_QUERY` lists the saved maps (`/api/maps?fields=id,displayName`) for the picker.
- `MAP_QUERY` loads one map with its layers (`mapViews`) and **the same `fields` the Dashboard app uses**. The plugin expects that shape, including `rows`, `columns` and `filters` with their `items`. The field list is copied from the Maps app's own test harness (`src/pluginHost/pluginHostQueries.js` in [dhis2/maps-app](https://github.com/dhis2/maps-app)).
- `APPS_QUERY` reads `/api/apps`, which the next step uses.

### 5. Find the plugin URL

[`src/useMapsPluginSource.js`](src/useMapsPluginSource.js) resolves where the Maps app serves its plugin, the same way the Dashboard app does (`getPluginLaunchUrl` in [dhis2/dashboard-app](https://github.com/dhis2/dashboard-app)):

1. The entry with `short_name: "maps"` in `/api/apps` gives `pluginLaunchUrl`. An App Hub version of the Maps app takes precedence over the bundled one.
2. If there is no such entry, the hook falls back to the bundled path `${baseUrl}/dhis-web-maps/plugin.html`.

> Shortcut: `<Plugin pluginShortName="maps" … />` makes the runtime do step 1 itself. The demo resolves the URL by hand so that it can display it and fall back like the Dashboard does.

### 6. Render the plugin

[`src/components/MapsPlugin.jsx`](src/components/MapsPlugin.jsx) is the core of the demo, and the only file that renders `Plugin`:

```jsx
import { Plugin } from '@dhis2/app-runtime/experimental'

<Plugin
    pluginSource={pluginSource}
    width={width}
    height={height}
    onError={onError}                       // keep callbacks stable (useCallback)
    onInstallationStatusChange={onInstallationStatusChange}
    // the props the Dashboard app sends to a map item
    visualization={map}
    isVisualizationLoaded={true}
    forDashboard={true}
    displayProperty="name"
    cacheId={`maps-plugin-demo-${map.id}`}
    isParentCached={false}
/>
```

Give the plugin a fixed `width` and `height`; the map fills that box. Any prop change is sent to the iframe again, so keep callbacks stable with `useCallback`.

### 7. Wire up the UI

[`src/App.jsx`](src/App.jsx) is a left menu of example pages, in three sections (Maps plugin, DHIS2 API, Map libraries), under an Overview page that opens first ([`src/examples/Overview.jsx`](src/examples/Overview.jsx)); the URL hash (`#/map-by-id`) keeps the selected page across reloads. The second page, [`src/examples/plugin/02-DashboardItem.jsx`](src/examples/plugin/02-DashboardItem.jsx), has a picker of saved maps. It loads the selected map with `MAP_QUERY` ([`src/useSavedMap.js`](src/useSavedMap.js)), builds the Dashboard's props with `getDashboardItemProps(map)` ([`src/lib/dashboardProps.js`](src/lib/dashboardProps.js)) and renders `<MapsPlugin key={map.id} … />`. Keying by map id gives each map a fresh iframe, as a new dashboard item would get.

### 8. Build, test, deploy

```sh
pnpm build
pnpm test
pnpm run deploy
```

## Tests

```sh
pnpm test        # unit tests of src/lib: filters, layer builders, dashboard props, …
```

The browser smoke test opens each example on an instance where the app is installed, with analytics tables. It checks that the Overview links every page, that every plugin iframe draws a map, that every request of the DHIS2 API pages gets a response, and that the map library pages draw their maps without the plugin. It saves a screenshot per page in [`docs/screenshots/`](docs/screenshots/). It signs in with `/api/auth/login`, so it needs DHIS2 2.41 or later.

```sh
pnpm exec playwright install chromium     # once
DHIS2_BASE_URL=https://play.im.dhis2.org/stable-2-43-3 \
DHIS2_USERNAME=admin DHIS2_PASSWORD=district pnpm test:e2e
```

Set `STUB_BASEMAPS=true` on networks that block third-party tile servers: basemaps then show a plain background. The test serves this checkout's `public/demo-catchments.geojson` at its GitHub URL, so it covers the file as it is locally.

## Constraints and gotchas

- **Local dev against a remote server fails for the plugin**: the plugin asks you to sign in. Install the app, or run DHIS2 on `localhost` ([Run it](#run-it)).
- **Analytics data.** Thematic and event layers need analytics tables. A map with no data, or a 500 error from `/api/analytics`, means the server has no analytics for that data, not that the plugin failed. Play dev (2.44-SNAPSHOT) returns 500 on `/api/analytics` for some thematic maps: use a stable Play instance.
- **Relative periods** such as "this year" show no data on a database copy without current data. The default saved map uses a fixed year, which Play moves to the current year.
- **Basemaps** load from third-party tile servers (e.g. `tiles.openfreemap.org`), so the network must allow them.
- **`Plugin` is experimental**, and its props are not a documented contract ([Stability](#stability)).
- **Earth Engine** layers need a Google service account on the instance: check `GET /api/tokens/google`. Each Earth Engine layer counts against the instance's Earth Engine quota, so the browser smoke test opens the Earth Engine page once per run.
- **External layers** load from their own servers, which must allow CORS. Registering them needs the right to manage external map layers.

## Contributing

- Avoid `:` in `i18n.t()` strings: i18next treats it as a namespace separator.
- The dev server watcher crashes on editor temp files written into `src/`. Write files atomically outside `src/`, or restart the server.
- Jest 27, which the App Platform runs, ignores the `exports` of a package's `package.json`. It would load the ES module builds of `polyclip-ts` and `splaytree-ts`, used by `@turf/intersect` and `@turf/union`: [`jest.config.js`](jest.config.js) maps them to their CommonJS builds.

## Ideas not covered

- Offline caching demos with `isParentCached`.
- Event and tracked entity layers built in code.
- Routing and travel time by road: not in Maps today; it would need a routing engine such as OSRM or Valhalla.
- Plugins inside the Maps app (like form field plugins in the Capture app): not possible today.

## References

- [General Plugin Guide](https://developers.dhis2.org/docs/plugins/general-plugin-guide), DHIS2 Developer Portal
- [Implementing a Dashboard plugin](https://developers.dhis2.org/docs/dashboard-plugins/developer/implement-a-dashboard-plugin)
- [dhis2/maps-app](https://github.com/dhis2/maps-app): `src/PluginWrapper.jsx`, `src/components/plugin/`, `src/pluginHost/`
- [dhis2/dashboard-app](https://github.com/dhis2/dashboard-app): `IframePlugin.jsx`, `plugin.js`
- [App Platform scripts](https://developers.dhis2.org/docs/app-platform/scripts/init)
