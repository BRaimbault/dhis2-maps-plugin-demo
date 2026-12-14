import { getDashboardItemProps } from './dashboardProps.js'

describe('getDashboardItemProps', () => {
    it('returns the props the Dashboard app sends to a map item', () => {
        const map = { id: 'mapId', mapViews: [] }

        expect(getDashboardItemProps(map)).toEqual({
            isVisualizationLoaded: true,
            forDashboard: true,
            displayProperty: 'name',
            visualization: map,
            cacheId: 'maps-plugin-demo-mapId',
            isParentCached: false,
        })
    })

    it('uses a generic cache id for a visualization without id', () => {
        expect(getDashboardItemProps({}).cacheId).toBe('maps-plugin-demo-item')
    })

    it('applies overrides, such as a cache id per plugin on one page', () => {
        expect(
            getDashboardItemProps({ id: 'mapId' }, { cacheId: 'mine' }).cacheId
        ).toBe('mine')
    })
})
