// The request App Runtime sends for a query, decoded for reading and without
// the API version: arrays are joined with commas, except filter, which is
// repeated (queryToResourcePath in @dhis2/data-engine)
export const getRequestPath = ({ resource, id, params = {} }) => {
    const path = ['/api', resource, id].filter(Boolean).join('/')
    const pairs = Object.entries(params).flatMap(([key, value]) => {
        if (value === null || value === undefined) {
            return []
        }
        if (key === 'filter' && Array.isArray(value)) {
            return value.map((item) => `filter=${item}`)
        }
        return [`${key}=${[value].flat().join(',')}`]
    })
    return pairs.length ? `${path}?${pairs.join('&')}` : path
}

// Analytics responses list their headers before their rows
const findList = (data) => {
    if (Array.isArray(data)) {
        return data
    }
    return (
        data?.rows ??
        data?.features ??
        Object.values(data ?? {}).find(Array.isArray)
    )
}

// How many items a response holds, and its first item: its rows, features or
// first list (organisationUnits…), the total from its pager when there is one
export const summarizeResponse = (data) => {
    const list = findList(data)
    if (!list) {
        return { count: undefined, first: data }
    }
    const total = data?.metaData?.pager?.total ?? data?.pager?.total
    return { count: total ?? list.length, first: list[0] }
}

// Analytics rows as objects keyed by header name, for responses with many
// columns
export const rowsToObjects = (analytics) => {
    const names = analytics.headers.map((header) => header.name)
    return {
        ...analytics,
        rows: analytics.rows.map((row) =>
            Object.fromEntries(names.map((name, index) => [name, row[index]]))
        ),
    }
}

const MAX_ITEMS = 3
const MAX_LENGTH = 80

// Long coordinate lists cut to their first items, and long texts (such as
// coordinates sent as text) to their start, so a response stays short on
// screen
export const abbreviate = (value) => {
    if (typeof value === 'string' && value.length > MAX_LENGTH) {
        return `${value.slice(0, MAX_LENGTH)}…`
    }
    if (!Array.isArray(value)) {
        if (value && typeof value === 'object') {
            return Object.fromEntries(
                Object.entries(value).map(([key, item]) => [
                    key,
                    abbreviate(item),
                ])
            )
        }
        return value
    }
    const isCoordinateList = value.length > 0 && value.every(Array.isArray)
    if (!isCoordinateList || value.length <= MAX_ITEMS) {
        return value.map(abbreviate)
    }
    return [
        ...value.slice(0, MAX_ITEMS).map(abbreviate),
        `… ${value.length - MAX_ITEMS} more`,
    ]
}
