import { useDataEngine } from '@dhis2/app-runtime'
import { useEffect, useState } from 'react'

// Runs a query whenever its variables change, and returns only the data of
// the latest variables, so a page never mixes two selections
export const useQueryData = (query, variables) => {
    const engine = useDataEngine()
    const key = JSON.stringify(variables)
    const [state, setState] = useState({})

    useEffect(() => {
        let isLatest = true
        engine
            .query(query, { variables: JSON.parse(key) })
            .then((data) => {
                if (isLatest) {
                    setState({ key, data })
                }
            })
            .catch((error) => {
                if (isLatest) {
                    setState({ key, error })
                }
            })
        return () => {
            isLatest = false
        }
    }, [engine, query, key])

    const isCurrent = state.key === key
    return {
        loading: !isCurrent,
        error: isCurrent ? state.error : undefined,
        data: isCurrent ? state.data : undefined,
    }
}
