import i18n from '@dhis2/d2-i18n'

// Dashboard filters for a map item. Ported from the Maps app's plugin host,
// src/pluginHost/pluginHostHelpers.js in github.com/dhis2/maps-app, which
// mirrors getFilteredVisualization in github.com/dhis2/dashboard-app.

// The Dashboard app only filters thematic and event layers
const isFilteredLayer = (mapView) => /thematic|event/.test(mapView.layer)

export const hasFilterableLayer = (map) => map.mapViews.some(isFilteredLayer)

// The year of the first yearly period in the filtered layers, else last
// year, which a database usually has complete data for
export const getPeriodYear = (map, today = new Date()) => {
    const yearId = map.mapViews
        .filter(isFilteredLayer)
        .flatMap((mapView) => [
            ...mapView.columns,
            ...mapView.rows,
            ...mapView.filters,
        ])
        .filter((obj) => obj.dimension === 'pe')
        .flatMap((obj) => obj.items.map((item) => item.id))
        .find((id) => /^\d{4}$/.test(id))
    return yearId ? Number(yearId) : today.getFullYear() - 1
}

// The dashboard's item filters ({ pe: [{ id, name }], ou: [...] }) from the
// selected period id and org unit ids, named from the picker options
export const getFilters = (periodId, orgUnitIds, periods, orgUnits) => {
    const filters = {}
    const getName = (list, id) => list.find((item) => item.id === id)?.name

    if (periodId) {
        filters.pe = [{ id: periodId, name: getName(periods, periodId) }]
    }
    if (orgUnitIds.length) {
        filters.ou = orgUnitIds.map((id) => ({
            id,
            name: getName(orgUnits, id),
        }))
    }
    return filters
}

// What a dashboard filter on this dimension (pe, ou) would replace: its item
// ids in the first layer that dashboard filters apply to
export const getFilterPlaceholder = (map, dimension) => {
    const mapView = map.mapViews.find(isFilteredLayer)
    if (!mapView) {
        return i18n.t('No filterable layer')
    }
    const ids = [...mapView.rows, ...mapView.columns, ...mapView.filters]
        .filter((obj) => obj.dimension === dimension)
        .flatMap((obj) => obj.items.map((item) => item.id))
    return ids.join(', ') || i18n.t('None')
}

// Replaces the items of each filtered dimension in the thematic and event
// layers, or adds the dimension as a layer filter when the layer lacks it
export const applyDashboardFilters = (visualization, filters) => ({
    ...visualization,
    mapViews: visualization.mapViews.map((mapView) => {
        if (!isFilteredLayer(mapView)) {
            return mapView
        }

        const rows = mapView.rows.map((obj) => ({ ...obj }))
        const columns = mapView.columns.map((obj) => ({ ...obj }))
        const mapViewFilters = mapView.filters.map((obj) => ({ ...obj }))

        Object.entries(filters).forEach(([dimension, items]) => {
            const matches = [...rows, ...columns, ...mapViewFilters].filter(
                (obj) => obj.dimension === dimension
            )

            if (matches.length) {
                matches.forEach((obj) => (obj.items = items))
            } else {
                mapViewFilters.push({ dimension, items })
            }
        })

        return { ...mapView, rows, columns, filters: mapViewFilters }
    }),
})
