import {
    abbreviate,
    getRequestPath,
    rowsToObjects,
    summarizeResponse,
} from './apiRequests.js'

describe('getRequestPath', () => {
    it('joins array params with commas, as App Runtime sends them', () => {
        expect(
            getRequestPath({
                resource: 'analytics',
                params: {
                    dimension: ['dx:Uvn6LCg7dVU', 'ou:ImspTQPwCqd;LEVEL-2'],
                    filter: 'pe:LAST_YEAR',
                },
            })
        ).toBe(
            '/api/analytics?dimension=dx:Uvn6LCg7dVU,ou:ImspTQPwCqd;LEVEL-2&filter=pe:LAST_YEAR'
        )
    })

    it('repeats filter when it is an array', () => {
        expect(
            getRequestPath({
                resource: 'organisationUnits',
                params: { filter: ['level:eq:2', 'name:like:Bo'] },
            })
        ).toBe('/api/organisationUnits?filter=level:eq:2&filter=name:like:Bo')
    })

    it('adds the id and leaves out empty params', () => {
        expect(
            getRequestPath({
                resource: 'indicators',
                id: 'Uvn6LCg7dVU',
                params: { fields: 'name', paging: false, stage: undefined },
            })
        ).toBe('/api/indicators/Uvn6LCg7dVU?fields=name&paging=false')
    })

    it('has no query string without params', () => {
        expect(getRequestPath({ resource: 'me' })).toBe('/api/me')
    })
})

describe('summarizeResponse', () => {
    it('counts the first list of a response', () => {
        expect(
            summarizeResponse({
                type: 'FeatureCollection',
                features: [{ id: 'a' }, { id: 'b' }],
            })
        ).toEqual({ count: 2, first: { id: 'a' } })
    })

    it('counts the items of a list response', () => {
        expect(summarizeResponse([{ id: 'a' }])).toEqual({
            count: 1,
            first: { id: 'a' },
        })
    })

    it('counts the rows of an analytics response, not its headers', () => {
        expect(
            summarizeResponse({
                headers: [{ name: 'ou' }, { name: 'value' }],
                rows: [['bo', '1']],
            })
        ).toEqual({ count: 1, first: ['bo', '1'] })
    })

    it('takes the total from the pager of a paged response', () => {
        expect(
            summarizeResponse({
                metaData: { pager: { total: 1380 } },
                rows: [['event']],
            })
        ).toEqual({ count: 1380, first: ['event'] })
    })

    it('returns a response without a list as is', () => {
        expect(summarizeResponse({ name: 'ANC 1 Coverage' })).toEqual({
            count: undefined,
            first: { name: 'ANC 1 Coverage' },
        })
    })
})

describe('rowsToObjects', () => {
    it('keys each row by header name and keeps the rest', () => {
        expect(
            rowsToObjects({
                headers: [{ name: 'ou' }, { name: 'longitude' }],
                metaData: { pager: { total: 1 } },
                rows: [['bo', '-11.7']],
            })
        ).toEqual({
            headers: [{ name: 'ou' }, { name: 'longitude' }],
            metaData: { pager: { total: 1 } },
            rows: [{ ou: 'bo', longitude: '-11.7' }],
        })
    })
})

describe('abbreviate', () => {
    it('cuts long coordinate lists', () => {
        const ring = [
            [1, 1],
            [2, 2],
            [3, 3],
            [4, 4],
            [5, 5],
        ]
        expect(
            abbreviate({ geometry: { type: 'Polygon', coordinates: [ring] } })
        ).toEqual({
            geometry: {
                type: 'Polygon',
                coordinates: [[[1, 1], [2, 2], [3, 3], '… 2 more']],
            },
        })
    })

    it('cuts long texts', () => {
        const co = `[${'[-11.3516,8.0819],'.repeat(20)}]`
        expect(abbreviate({ co }).co).toBe(`${co.slice(0, 80)}…`)
    })

    it('keeps lists of values', () => {
        expect(abbreviate({ groups: ['a', 'b', 'c', 'd'] })).toEqual({
            groups: ['a', 'b', 'c', 'd'],
        })
    })
})
