/** @type {import('@dhis2/cli-app-scripts').D2Config} */
const config = {
    type: 'app',
    name: 'maps-plugin-demo',
    title: 'Maps plugin demo',
    description: 'Renders saved maps with the DHIS2 Maps app plugin',

    // The App Runtime Plugin component needs DHIS2 2.40.5 or later
    minDHIS2Version: '2.40',

    entryPoints: {
        app: './src/App.jsx',
    },

    direction: 'auto',
}

module.exports = config
