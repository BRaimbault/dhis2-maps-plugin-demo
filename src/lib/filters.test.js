// Cases ported from the Maps app's plugin host,
// src/pluginHost/__tests__/pluginHostHelpers.spec.js in github.com/dhis2/maps-app
import {
    applyDashboardFilters,
    getFilterPlaceholder,
    getFilters,
    getPeriodYear,
    hasFilterableLayer,
} from './filters.js'

const thematicView = {
    layer: 'thematic1',
    columns: [{ dimension: 'dx', items: [{ id: 'dataItem' }] }],
    rows: [{ dimension: 'ou', items: [{ id: 'country' }] }],
    filters: [{ dimension: 'pe', items: [{ id: 'THIS_YEAR' }] }],
}
const facilityView = {
    layer: 'facility',
    columns: [],
    rows: [{ dimension: 'ou', items: [{ id: 'country' }] }],
    filters: [],
}
const map = { id: 'mapId', mapViews: [thematicView, facilityView] }

describe('getFilters', () => {
    const periods = [{ id: 'LAST_YEAR', name: 'Last year' }]
    const orgUnits = [{ id: 'bo', name: 'Bo' }]

    it('returns no filters when nothing is selected', () => {
        expect(getFilters('', [], periods, orgUnits)).toEqual({})
    })

    it('names the selected period and org units from the picker options', () => {
        expect(getFilters('LAST_YEAR', ['bo'], periods, orgUnits)).toEqual({
            pe: [{ id: 'LAST_YEAR', name: 'Last year' }],
            ou: [{ id: 'bo', name: 'Bo' }],
        })
    })
})

describe('applyDashboardFilters', () => {
    it('replaces the items of a dimension used by a thematic layer', () => {
        const filtered = applyDashboardFilters(map, {
            pe: [{ id: 'LAST_YEAR' }],
        })

        expect(filtered.mapViews[0].filters).toEqual([
            { dimension: 'pe', items: [{ id: 'LAST_YEAR' }] },
        ])
    })

    it('adds a dimension the layer does not use as a filter', () => {
        const filtered = applyDashboardFilters(map, {
            ouGroup: [{ id: 'group' }],
        })

        expect(filtered.mapViews[0].filters).toContainEqual({
            dimension: 'ouGroup',
            items: [{ id: 'group' }],
        })
    })

    it('only filters thematic and event layers', () => {
        const filtered = applyDashboardFilters(map, {
            ou: [{ id: 'district' }],
        })

        expect(filtered.mapViews[0].rows[0].items).toEqual([{ id: 'district' }])
        expect(filtered.mapViews[1]).toBe(facilityView)
    })

    it('does not change the visualization it is given', () => {
        applyDashboardFilters(map, { pe: [{ id: 'LAST_YEAR' }] })

        expect(thematicView.filters[0].items).toEqual([{ id: 'THIS_YEAR' }])
    })
})

describe('getFilterPlaceholder', () => {
    it('lists the items the filter would replace in the thematic layer', () => {
        expect(getFilterPlaceholder(map, 'pe')).toBe('THIS_YEAR')
        expect(getFilterPlaceholder(map, 'ou')).toBe('country')
    })

    it('says when the layer does not use the dimension', () => {
        expect(getFilterPlaceholder(map, 'ouGroup')).toBe('None')
    })

    it('says when no layer is filtered by dashboard filters', () => {
        expect(getFilterPlaceholder({ mapViews: [facilityView] }, 'pe')).toBe(
            'No filterable layer'
        )
    })
})

describe('hasFilterableLayer', () => {
    it('is true only for maps with a thematic or event layer', () => {
        expect(hasFilterableLayer(map)).toBe(true)
        expect(hasFilterableLayer({ mapViews: [facilityView] })).toBe(false)
    })
})

describe('getPeriodYear', () => {
    const today = new Date('2026-12-11')
    const withPeriod = (id) => ({
        mapViews: [
            facilityView,
            {
                ...thematicView,
                filters: [{ dimension: 'pe', items: [{ id }] }],
            },
        ],
    })

    it('returns the yearly period of a filtered layer', () => {
        expect(getPeriodYear(withPeriod('2024'), today)).toBe(2024)
    })

    it('returns last year when the period is relative', () => {
        expect(getPeriodYear(withPeriod('THIS_YEAR'), today)).toBe(2025)
    })

    it('returns last year when no layer is filtered', () => {
        expect(getPeriodYear({ mapViews: [facilityView] }, today)).toBe(2025)
    })
})
