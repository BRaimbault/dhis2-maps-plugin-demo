// eslint-disable-next-line import/no-unresolved -- package exports subpath
import { Plugin } from '@dhis2/app-runtime/experimental'
import i18n from '@dhis2/d2-i18n'
import { CircularLoader, NoticeBox } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useCallback, useEffect, useState } from 'react'
import { useMapsPluginSource } from '../useMapsPluginSource.js'
import classes from './MapsPlugin.module.css'
import { PropsInspector } from './PropsInspector.jsx'

// The only place that renders the Maps app plugin. Plugin is experimental in
// the App Runtime, so its API may change.
export const MapsPlugin = ({
    pluginProps,
    width,
    height,
    onError,
    frameRef,
    frameClassName,
    showProps = true,
}) => {
    const { loading, pluginSource, origin } = useMapsPluginSource()
    const [error, setError] = useState()

    // New props get a new chance to render
    useEffect(() => setError(), [pluginProps])

    // Keep callback identities stable: Plugin sends all props to the iframe
    // again whenever one of them changes. A page that handles onError shows
    // its own message.
    const onPluginError = useCallback(
        (error) => (onError ? onError(error) : setError(error ?? {})),
        [onError]
    )
    const onInstallationStatusChange = useCallback(() => {}, [])

    if (loading) {
        return <CircularLoader small />
    }

    const props = {
        pluginSource,
        width,
        height,
        onError: onPluginError,
        onInstallationStatusChange,
        ...pluginProps,
    }

    return (
        <div className={classes.container}>
            {error && (
                <NoticeBox
                    error
                    title={i18n.t('The Maps plugin reported an error')}
                    className={classes.error}
                >
                    {error.message ||
                        i18n.t(
                            'Check that the Maps app is installed and that you can open this map in it.'
                        )}
                </NoticeBox>
            )}

            <div
                ref={frameRef}
                className={frameClassName ?? classes.frame}
                style={{ width, height }}
            >
                <Plugin {...props} />
            </div>

            {showProps && <PluginDetails origin={origin} props={props} />}
        </div>
    )
}

// The plugin URL and the props sent to <Plugin>
const PluginDetails = ({ origin, props }) => (
    <>
        <p className={classes.source}>
            {i18n.t('Plugin source')} <code>{props.pluginSource}</code> (
            {origin})
        </p>
        <PropsInspector props={props} />
    </>
)

PluginDetails.propTypes = {
    origin: PropTypes.string.isRequired,
    props: PropTypes.object.isRequired,
}

const noop = () => {}

// The details of a MapsPlugin rendered with showProps={false}, for pages
// with several plugins
export const MapsPluginDetails = ({ pluginProps, width, height }) => {
    const { loading, pluginSource, origin } = useMapsPluginSource()

    if (loading) {
        return null
    }

    const props = {
        pluginSource,
        width,
        height,
        onError: noop,
        onInstallationStatusChange: noop,
        ...pluginProps,
    }
    return (
        <div className={classes.container}>
            <PluginDetails origin={origin} props={props} />
        </div>
    )
}

MapsPluginDetails.propTypes = {
    height: PropTypes.number.isRequired,
    pluginProps: PropTypes.object.isRequired,
    width: PropTypes.number.isRequired,
}

MapsPlugin.propTypes = {
    height: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
    pluginProps: PropTypes.shape({
        visualization: PropTypes.object.isRequired,
    }).isRequired,
    width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    frameClassName: PropTypes.string,
    frameRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
    showProps: PropTypes.bool,
    onError: PropTypes.func,
}
