// The props the Dashboard app sends to a map item (IframePlugin.jsx in
// github.com/dhis2/dashboard-app), with optional overrides
export const getDashboardItemProps = (visualization, overrides = {}) => ({
    isVisualizationLoaded: true,
    forDashboard: true,
    displayProperty: 'name',
    visualization,
    // The plugin's offline cache key: one per dashboard item on a dashboard
    cacheId: `maps-plugin-demo-${visualization.id ?? 'item'}`,
    isParentCached: false,
    ...overrides,
})
