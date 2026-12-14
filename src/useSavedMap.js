import { useDataQuery } from '@dhis2/app-runtime'
import { useEffect } from 'react'
import { MAP_QUERY } from './queries.js'

// Loads one saved map with the fields the Dashboard app loads for a map item
export const useSavedMap = (id) => {
    const { loading, error, data, refetch } = useDataQuery(MAP_QUERY, {
        lazy: true,
    })

    useEffect(() => {
        if (id) {
            refetch({ id })
        }
    }, [id, refetch])

    // Don't return the previous map while the next one loads
    const map = data?.map.id === id ? data.map : undefined

    return { loading: Boolean(id) && !map && !error, error, map }
}
