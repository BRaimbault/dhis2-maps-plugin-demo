import i18n from '@dhis2/d2-i18n'
import PropTypes from 'prop-types'
import React from 'react'
import classes from './PropsInspector.module.css'

// The fields that define a layer's data, and those the examples change
const SHOWN_FIELDS = [
    'id',
    'layer',
    'name',
    'columns',
    'rows',
    'filters',
    'config',
    'featureStyle',
    'areaRadius',
    'opacity',
    'hidden',
]

// Keeps each layer short on screen: saved maps carry many more fields
const summarizeMapView = (mapView) => {
    const shown = SHOWN_FIELDS.filter((key) => mapView[key] != null)
    const hiddenCount = Object.keys(mapView).length - shown.length
    return {
        ...Object.fromEntries(shown.map((key) => [key, mapView[key]])),
        ...(hiddenCount > 0 && {
            '…': i18n.t('{{number}} more fields', { number: hiddenCount }),
        }),
    }
}

const summarizeProps = ({ visualization, ...props }) => ({
    ...props,
    visualization: visualization?.mapViews
        ? {
              ...visualization,
              mapViews: visualization.mapViews.map(summarizeMapView),
          }
        : visualization,
})

const showFunctions = (key, value) =>
    typeof value === 'function' ? '[function]' : value

// The props sent to the Plugin component, as pretty JSON
export const PropsInspector = ({ props }) => (
    <details className={classes.details}>
        <summary className={classes.summary}>
            {i18n.t('Props sent to <Plugin>')}
        </summary>
        <pre className={classes.json}>
            {JSON.stringify(summarizeProps(props), showFunctions, 2)}
        </pre>
    </details>
)

PropsInspector.propTypes = {
    props: PropTypes.object.isRequired,
}
