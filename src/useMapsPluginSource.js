import { useConfig, useDataQuery } from '@dhis2/app-runtime'
import { APPS_QUERY } from './queries.js'

// Where the Maps app serves its plugin, resolved the way the Dashboard app
// does it (getPluginLaunchUrl in github.com/dhis2/dashboard-app):
// 1. a Maps app installed from the App Hub lists its pluginLaunchUrl in
//    /api/apps, and that version wins over the bundled one;
// 2. otherwise use the Maps app bundled with DHIS2 core.
export const useMapsPluginSource = () => {
    const { baseUrl } = useConfig()
    const { loading, error, data } = useDataQuery(APPS_QUERY)

    if (loading) {
        return { loading: true }
    }

    const installedMapsApp = (data?.apps ?? []).find(
        (app) => app.short_name === 'maps' && app.pluginLaunchUrl
    )

    if (installedMapsApp) {
        const { version, bundled, pluginLaunchUrl } = installedMapsApp
        return {
            pluginSource: pluginLaunchUrl,
            origin: `Maps app ${version}, ${
                bundled ? 'bundled with DHIS2' : 'installed from the App Hub'
            }`,
        }
    }

    return {
        pluginSource: `${baseUrl}/dhis-web-maps/plugin.html`,
        origin: error
            ? 'bundled Maps app (could not read /api/apps)'
            : 'bundled Maps app',
    }
}
