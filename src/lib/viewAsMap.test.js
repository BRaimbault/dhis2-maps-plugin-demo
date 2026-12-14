import { getMissingDimensions, getViewAsMapConfig } from './viewAsMap.js'

describe('getMissingDimensions', () => {
    it('finds data, org unit and period dimensions on any axis', () => {
        const chart = {
            columns: [{ dimension: 'dx' }],
            rows: [{ dimension: 'ou' }],
            filters: [{ dimension: 'pe' }],
        }

        expect(getMissingDimensions(chart)).toEqual([])
    })

    it('lists what a gauge lacks: it has no org unit dimension', () => {
        const gauge = {
            columns: [{ dimension: 'dx' }],
            filters: [{ dimension: 'pe' }],
        }

        expect(getMissingDimensions(gauge)).toEqual(['ou'])
    })
})

describe('getViewAsMapConfig', () => {
    it('drops the id, so the plugin converts the chart instead of loading a map', () => {
        const chart = { id: 'chartId', name: 'Chart', columns: [] }

        expect(getViewAsMapConfig(chart)).toEqual({
            name: 'Chart',
            columns: [],
        })
    })
})
