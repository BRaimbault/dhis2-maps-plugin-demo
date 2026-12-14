const { defineConfig } = require('@playwright/test')

// Browser smoke test of the app installed on a DHIS2 instance (pnpm test:e2e).
// See e2e/examples.e2e.js for the environment variables it needs.
module.exports = defineConfig({
    testDir: './e2e',
    testMatch: '*.e2e.js',
    timeout: 120000,
    workers: 1,
    reporter: 'list',
    use: {
        viewport: { width: 1400, height: 1000 },
        launchOptions: {
            // Software WebGL, so maps draw on machines without a GPU
            args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
        },
    },
})
