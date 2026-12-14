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

// One or more requests, what they return, and a button that runs them and
// shows the number of items and the first one. Pages memoize queries, so
// that a new request is a new object.
export const ApiRequestCard = ({
    title,
    description,
    queries,
    transform = getSingleResponse,
}) => {
    const engine = useDataEngine()
    const [state, setState] = useState({})
    const paths = Object.values(queries).map(getRequestPath)

    // A new request clears the previous result
    useEffect(() => setState({}), [queries])

    const onRun = useCallback(() => {
        setState({ loading: true })
        engine
            .query(queries)
            .then((data) => setState({ result: transform(data) }))
            .catch((error) => setState({ error }))
    }, [engine, queries, transform])

    const { count, first } = state.result
        ? summarizeResponse(state.result)
        : {}

    return (
        <section className={classes.card} data-test="api-request-card">
            <h3 className={classes.title}>{title}</h3>
            <p className={classes.description}>{description}</p>
            {paths.map((path) => (
                <code key={path} className={classes.request}>
                    GET {path}
                </code>
            ))}
            <div className={classes.actions}>
                <Button small onClick={onRun} loading={state.loading}>
                    {i18n.t('Run')}
                </Button>
                <LoadStatus
                    error={state.error}
                    errorTitle={i18n.t('The server refused the request')}
                />
            </div>
            {state.result && (
                <div className={classes.result} data-test="api-request-result">
                    <p className={classes.count}>
                        {count === undefined
                            ? i18n.t('Response')
                            : i18n.t('Total {{count}}. The first one', {
                                  count,
                              })}
                    </p>
                    <pre className={classes.json}>
                        {JSON.stringify(abbreviate(first), null, 2)}
                    </pre>
                </div>
            )}
        </section>
    )
}

ApiRequestCard.propTypes = {
    description: PropTypes.string.isRequired,
    queries: PropTypes.object.isRequired,
    title: PropTypes.string.isRequired,
    transform: PropTypes.func,
}
