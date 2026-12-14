import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { NoticeBox, SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { LoadStatus } from '../../components/LoadStatus.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { DEFAULT_VISUALIZATION_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import { getMissingDimensions, getViewAsMapConfig } from '../../lib/viewAsMap.js'
import { VISUALIZATION_QUERY, VISUALIZATIONS_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

export const ChartAsMap = () => {
    const list = useDataQuery(VISUALIZATIONS_QUERY)
    const visualizations = list.data?.visualizations.visualizations ?? []
    const [visualizationId, setVisualizationId] = useState(
        DEFAULT_VISUALIZATION_ID
    )
    const isKnown = visualizations.some(({ id }) => id === visualizationId)

    const { data, error, refetch } = useDataQuery(VISUALIZATION_QUERY, {
        lazy: true,
    })
    useEffect(() => {
        if (isKnown) {
            refetch({ id: visualizationId })
        }
    }, [isKnown, visualizationId, refetch])
    const visualization =
        data?.visualization.id === visualizationId
            ? data.visualization
            : undefined

    const [pluginError, setPluginError] = useState()
    const onError = useCallback(() => setPluginError(true), [])
    useEffect(() => setPluginError(false), [visualizationId])

    const missingDimensions = visualization
        ? getMissingDimensions(visualization)
        : []

    // The chart's columns, rows and filters, with no id and no mapViews:
    // the plugin converts them to a thematic layer
    const pluginProps = useMemo(
        () =>
            visualization &&
            getDashboardItemProps(getViewAsMapConfig(visualization), {
                cacheId: `maps-plugin-demo-view-as-map-${visualization.id}`,
            }),
        [visualization]
    )

    return (
        <ExamplePage
            title={i18n.t('Chart as map')}
            description={[
                i18n.t(
                    'A saved chart or pivot table shown as a map, as with "Open as map" in Data Visualizer.'
                ),
                i18n.t(
                    'The app checks that the chart has a data, an org unit and a period dimension, and sends it without its id.'
                ),
                i18n.t(
                    'The plugin turns the first data item of the chart into a thematic layer.'
                ),
            ]}
            file="plugin/07-ChartAsMap.jsx"
        >
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Visualization')}
                    placeholder={i18n.t('Choose a chart or pivot table')}
                    filterable
                    noMatchText={i18n.t('No visualizations found')}
                    loading={list.loading}
                    selected={isKnown ? visualizationId : ''}
                    onChange={({ selected }) => setVisualizationId(selected)}
                    className={classes.wideSelect}
                >
                    {visualizations.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
            </div>
            <LoadStatus
                loading={isKnown && !visualization}
                error={error}
                errorTitle={i18n.t('Could not load the visualization')}
            />
            {missingDimensions.length > 0 && (
                <NoticeBox warning className={classes.note}>
                    {i18n.t(
                        'This visualization cannot be viewed as a map. It needs a data, an org unit and a period dimension, and it has no {{dimensions}} dimension.',
                        { dimensions: missingDimensions.join(', ') }
                    )}
                </NoticeBox>
            )}
            {pluginError && (
                <NoticeBox error className={classes.note}>
                    {i18n.t('The plugin could not show this visualization as a map.')}
                </NoticeBox>
            )}
            {pluginProps && missingDimensions.length === 0 && (
                // New iframe per visualization, like a new dashboard item
                <MapsPlugin
                    key={visualization.id}
                    pluginProps={pluginProps}
                    width={800}
                    height={500}
                    onError={onError}
                />
            )}
        </ExamplePage>
    )
}
