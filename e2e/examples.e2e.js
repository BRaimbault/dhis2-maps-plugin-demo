// Opens each example page of the app installed on a DHIS2 instance (2.41 or
// later), checks that every plugin iframe draws a map, and saves a
// screenshot per page in docs/screenshots/.
//
// DHIS2_BASE_URL=https://play.im.dhis2.org/stable-2-43-3 \
// DHIS2_USERNAME=admin DHIS2_PASSWORD=district pnpm test:e2e
//
// STUB_BASEMAPS=true replaces the basemap style with a plain background, for
// networks that block third-party tile servers.
//
// Each run opens the Earth Engine page once, which counts against the
// instance's Earth Engine quota: don't run this in a loop.
const fs = require('node:fs')
const path = require('node:path')
const { test, expect } = require('@playwright/test')

const { DHIS2_BASE_URL, DHIS2_USERNAME, DHIS2_PASSWORD, STUB_BASEMAPS } =
    process.env

// The external layers page loads the demo catchments from GitHub; serve this
// checkout's copy, so the test covers the file as it is here
const CATCHMENTS_URL =
    'https://raw.githubusercontent.com/BRaimbault/dhis2-maps-plugin-demo/main/public/demo-catchments.geojson'
const CATCHMENTS_FILE = path.join(__dirname, '../public/demo-catchments.geojson')

// The pages and how many plugin iframes each one shows
const EXAMPLES = [
    { path: 'map-by-id', plugins: 1 },
    { path: 'dashboard-item', plugins: 1 },
    { path: 'dashboard-filters', plugins: 1 },
    { path: 'size-and-fullscreen', plugins: 1 },
    { path: 'controls', plugins: 1 },
    { path: 'build-map-in-code', plugins: 1 },
    { path: 'chart-as-map', plugins: 1 },
    { path: 'small-multiples', plugins: 4 },
    { path: 'layer-and-basemap-toggles', plugins: 1 },
    { path: 'earth-engine-population', plugins: 1 },
    { path: 'buffer-rings', plugins: 1 },
    { path: 'external-layers', plugins: 2 },
]

// The DHIS2 API pages, how many request cards each one shows, and how many
// of their results are drawn on a map
const API_PAGES = [
    { path: 'api-boundaries', cards: 3, maps: 1 },
    { path: 'api-geofeatures', cards: 3, maps: 2 },
    { path: 'api-values', cards: 2, maps: 1 },
    { path: 'api-legends', cards: 2, maps: 0 },
    // The first page of tracker events and the default program's enrollments
    // have no location to draw
    { path: 'api-events', cards: 8, maps: 3 },
    { path: 'api-maps', cards: 5, maps: 0 },
    { path: 'api-saving', cards: 6, maps: 1 },
    { path: 'api-outside-an-app', cards: 0, maps: 0 },
]

// The Map libraries pages and how many MapLibre maps each one shows
const LIBRARY_PAGES = [
    { path: 'library-choosing', maps: 0 },
    { path: 'library-maplibre', maps: 1 },
    { path: 'library-turf', maps: 1 },
]

const EMPTY_STYLE = {
    version: 8,
    sources: {},
    layers: [
        { id: 'background', type: 'background', paint: { 'background-color': '#eef0f2' } },
    ],
}

test.beforeAll(() => {
    if (!DHIS2_BASE_URL || !DHIS2_USERNAME || !DHIS2_PASSWORD) {
        throw new Error('Set DHIS2_BASE_URL, DHIS2_USERNAME and DHIS2_PASSWORD')
    }
})

test.beforeEach(async ({ context }) => {
    const response = await context.request.post(
        `${DHIS2_BASE_URL}/api/auth/login`,
        { data: { username: DHIS2_USERNAME, password: DHIS2_PASSWORD } }
    )
    expect(response.ok(), 'sign in').toBe(true)

    await context.route(CATCHMENTS_URL, (route) =>
        route.fulfill({
            contentType: 'application/json',
            headers: { 'access-control-allow-origin': '*' },
            body: fs.readFileSync(CATCHMENTS_FILE, 'utf8'),
        })
    )

    if (STUB_BASEMAPS === 'true') {
        await context.route('https://tiles.openfreemap.org/styles/**', (route) =>
            route.fulfill({ json: EMPTY_STYLE })
        )
    }
})

// From 2.43 the global shell shows apps in an iframe; before, the app is the
// page itself. Either way, its document is served from /api/apps.
const getAppFrame = async (page) => {
    await expect
        .poll(() => page.frames().some((f) => f.url().includes('/api/apps/')))
        .toBe(true)
    return page.frames().find((f) => f.url().includes('/api/apps/'))
}

// main scrolls inside the app: grow or shrink the window to fit its content
const fitWindowToMain = async (page, app) => {
    const extra = await app.locator('main').evaluate((main) => {
        const { paddingTop, paddingBottom } = getComputedStyle(main)
        const content =
            main.firstElementChild.offsetHeight +
            parseFloat(paddingTop) +
            parseFloat(paddingBottom)
        return content - main.clientHeight
    })
    const { width, height } = page.viewportSize()
    await page.setViewportSize({ width, height: height + extra })
}

// The screenshots are published: they show a placeholder for the address of
// the instance the test runs on
const saveScreenshot = async (app, name) => {
    await app.locator('main').evaluate((main, baseUrl) => {
        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
        while (walker.nextNode()) {
            const node = walker.currentNode
            node.textContent = node.textContent.replaceAll(
                baseUrl,
                'https://dhis2.example.org'
            )
        }
    }, DHIS2_BASE_URL.replace(/\/$/, ''))
    await app.locator('main').screenshot({
        path: `docs/screenshots/${name}.png`,
    })
}

test('overview opens first and links every page', async ({ page }) => {
    await page.goto(`${DHIS2_BASE_URL}/api/apps/maps-plugin-demo/index.html`)
    const app = await getAppFrame(page)
    await expect(app.locator('main h1')).toHaveText('Overview', {
        timeout: 30000,
    })
    const pageCount = EXAMPLES.length + API_PAGES.length + LIBRARY_PAGES.length
    await expect(app.locator('main a[href^="#/"]')).toHaveCount(pageCount)
    await fitWindowToMain(page, app)
    await saveScreenshot(app, 'overview')

    await app.getByRole('radio', { name: 'By concept' }).click()
    await expect(
        app.getByText('DHIS2 data on a map', { exact: true })
    ).toBeVisible()
    await fitWindowToMain(page, app)
    await saveScreenshot(app, 'overview-concepts')

    await app.getByRole('radio', { name: 'By folder' }).click()
    await expect(app.getByRole('link', { name: /^components\// })).toBeVisible()
    await fitWindowToMain(page, app)
    await saveScreenshot(app, 'overview-folders')
})

for (const { path: examplePath, plugins } of EXAMPLES) {
    test(`${examplePath} draws ${plugins} map(s)`, async ({ page }) => {
        await page.goto(
            `${DHIS2_BASE_URL}/api/apps/maps-plugin-demo/index.html#/${examplePath}`
        )
        const app = await getAppFrame(page)

        const getPluginFrames = () =>
            page.frames().filter((f) => f.url().includes('plugin.html'))
        await expect
            .poll(() => getPluginFrames().length, { timeout: 60000 })
            .toBe(plugins)

        for (const frame of getPluginFrames()) {
            await expect(frame.locator('canvas')).toBeVisible({ timeout: 60000 })
            // The plugin shows a loader until every layer has loaded
            await expect(frame.getByRole('progressbar')).toHaveCount(0, {
                timeout: 60000,
            })
        }

        // Let basemap tiles and layer fades finish before the screenshot
        await page.waitForTimeout(3000)
        await saveScreenshot(app, examplePath)
    })
}

for (const { path: examplePath, cards, maps } of API_PAGES) {
    test(`${examplePath} shows ${cards} request(s)`, async ({ page }) => {
        await page.goto(
            `${DHIS2_BASE_URL}/api/apps/maps-plugin-demo/index.html#/${examplePath}`
        )
        const app = await getAppFrame(page)
        await expect(app.locator('main h1')).toBeVisible({ timeout: 30000 })
        const cardLocator = app.locator('[data-test="api-request-card"]')
        await expect(cardLocator).toHaveCount(cards, { timeout: 30000 })

        // Writes that would change the server have no Run button
        const runnableCards = cardLocator.filter({
            has: app.getByRole('button', { name: 'Run' }),
        })
        for (const card of await runnableCards.all()) {
            await card.getByRole('button', { name: 'Run' }).click()
            await expect(
                card.locator('[data-test="api-request-result"]')
            ).toBeVisible({ timeout: 60000 })
        }
        await expect(app.locator('main canvas.maplibregl-canvas')).toHaveCount(
            maps
        )
        if (maps) {
            await page.waitForTimeout(3000)
        }

        // Running a request scrolls the page down to its result
        await app.locator('main').evaluate((main) => main.scrollTo(0, 0))
        await fitWindowToMain(page, app)
        await saveScreenshot(app, examplePath)
    })
}

for (const { path: examplePath, maps } of LIBRARY_PAGES) {
    test(`${examplePath} draws ${maps} map(s) without the plugin`, async ({
        page,
    }) => {
        await page.goto(
            `${DHIS2_BASE_URL}/api/apps/maps-plugin-demo/index.html#/${examplePath}`
        )
        const app = await getAppFrame(page)
        await expect(app.locator('main h1')).toBeVisible({ timeout: 30000 })
        const canvas = app.locator('main canvas.maplibregl-canvas')
        await expect(canvas).toHaveCount(maps, { timeout: 30000 })
        expect(page.frames().some((f) => f.url().includes('plugin.html'))).toBe(
            false
        )

        if (maps) {
            // The map has loaded its layers once the loader is gone
            await expect(app.getByRole('progressbar')).toHaveCount(0, {
                timeout: 60000,
            })
            await page.waitForTimeout(3000)
        }

        if (examplePath === 'library-turf') {
            await canvas.click()
            await expect(app.getByText(/is the nearest facility/)).toBeVisible()
        }

        await saveScreenshot(app, examplePath)
    })
}
