import { useDataEngine } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { Button } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useCallback, useEffect, useState } from 'react'
import {
    abbreviate,
    getRequestPath,
    summarizeResponse,
} from '../lib/apiRequests.js'
import classes from './ApiRequestCard.module.css'
import { LoadStatus } from './LoadStatus.jsx'

const getSingleResponse = (data) => Object.values(data)[0]
const getWholeResponse = (data) => data

// The HTTP method App Runtime sends for each mutation type
const METHODS = {
    create: 'POST',
    update: 'PUT',
    replace: 'PUT',
    'json-patch': 'PATCH',
    delete: 'DELETE',
}

const getRequestLines = (queries, mutation) =>
    mutation
        ? [`${METHODS[mutation.type]} ${getRequestPath(mutation)}`]
        : Object.values(queries).map((query) => `GET ${getRequestPath(query)}`)

const getCountText = (count) => {
    if (count === undefined) {
        return i18n.t('Response')
    }
    return count === 0
        ? i18n.t('Total 0')
        : i18n.t('Total {{count}}. The first one', { count })
}

// One or more read requests (queries), or one write request (mutation) with
// its body, what they return, and a button that runs them and shows the
// number of items and the first one, after an optional preview of the whole
// result. A single object and a write's report are shown whole. A write that
// would change the server is shown without the button.
// Pages memoize requests, so that a new request is a new object.
export const ApiRequestCard = ({
    title,
    description,
    queries,
    mutation,
    runnable = true,
    single = false,
    transform = mutation ? getWholeResponse : getSingleResponse,
    preview,
}) => {
    const engine = useDataEngine()
    const [state, setState] = useState({})
    const lines = getRequestLines(queries, mutation)

    // A new request clears the previous result
    useEffect(() => setState({}), [queries, mutation])

    const onRun = useCallback(() => {
        setState({ loading: true })
        const request = mutation
            ? engine.mutate(mutation)
            : engine.query(queries)
        request
            .then((data) => setState({ result: transform(data) }))
            .catch((error) => setState({ error }))
    }, [engine, queries, mutation, transform])

    const showsWhole = single || Boolean(mutation)
    const { count, first } =
        state.result && !showsWhole
            ? summarizeResponse(state.result)
            : { first: state.result }

    return (
        <section className={classes.card} data-test="api-request-card">
            <h3 className={classes.title}>{title}</h3>
            <p className={classes.description}>{description}</p>
            {lines.map((line) => (
                <code key={line} className={classes.request}>
                    {line}
                </code>
            ))}
            {mutation?.data && (
                <pre className={classes.json}>
                    {JSON.stringify(abbreviate(mutation.data), null, 2)}
                </pre>
            )}
            <div className={classes.actions}>
                {runnable ? (
                    <Button small onClick={onRun} loading={state.loading}>
                        {i18n.t('Run')}
                    </Button>
                ) : (
                    <p className={classes.notRun}>
                        {i18n.t(
                            'Not run here: it would change the data of a shared server.'
                        )}
                    </p>
                )}
                <LoadStatus
                    error={state.error}
                    errorTitle={i18n.t('The server refused the request')}
                />
            </div>
            {state.result && (
                <div className={classes.result} data-test="api-request-result">
                    {preview && (
                        <div className={classes.preview}>
                            {preview(state.result)}
                        </div>
                    )}
                    <p className={classes.count}>
                        {getCountText(count)}
                    </p>
                    {count !== 0 && (
                        <pre className={classes.json}>
                            {JSON.stringify(abbreviate(first), null, 2)}
                        </pre>
                    )}
                </div>
            )}
        </section>
    )
}

ApiRequestCard.propTypes = {
    description: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    mutation: PropTypes.shape({
        resource: PropTypes.string.isRequired,
        type: PropTypes.oneOf(Object.keys(METHODS)).isRequired,
        data: PropTypes.object,
    }),
    preview: PropTypes.func,
    queries: PropTypes.object,
    runnable: PropTypes.bool,
    single: PropTypes.bool,
    transform: PropTypes.func,
}
