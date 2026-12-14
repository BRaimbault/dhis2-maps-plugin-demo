import i18n from '@dhis2/d2-i18n'
import PropTypes from 'prop-types'
import React, { useMemo } from 'react'
import { getBounds } from '../lib/geoJson.js'
import classes from './GeoJsonPreview.module.css'
import { MapLibreMap } from './MapLibreMap.jsx'

const isPoint = ['==', ['geometry-type'], 'Point']

// Areas filled with properties.color when they have one, then outlined, and
// points on top
const LAYERS = [
    {
        id: 'preview-fill',
        type: 'fill',
        source: 'preview',
        filter: ['!', isPoint],
        paint: {
            'fill-color': ['coalesce', ['get', 'color'], 'rgba(0, 0, 0, 0)'],
            'fill-opacity': 0.8,
        },
    },
    {
        id: 'preview-outline',
        type: 'line',
        source: 'preview',
        filter: ['!', isPoint],
        paint: { 'line-color': '#333333', 'line-width': 0.5 },
    },
    {
        id: 'preview-points',
        type: 'circle',
        source: 'preview',
        filter: isPoint,
        paint: {
            'circle-radius': 3,
            'circle-color': '#333333',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1,
        },
    },
]

// A GeoJSON FeatureCollection on a small map, zoomed to its features, or a
// line saying there is nothing to draw
export const GeoJsonPreview = ({ data }) => {
    const sources = useMemo(() => ({ preview: data }), [data])
    const bounds = useMemo(() => getBounds(data), [data])
    if (!data.features.length) {
        return (
            <p className={classes.empty}>
                {i18n.t('Nothing to draw: none of these has a location.')}
            </p>
        )
    }
    return (
        <MapLibreMap
            sources={sources}
            layers={LAYERS}
            bounds={bounds}
            width={600}
            height={320}
        />
    )
}

GeoJsonPreview.propTypes = {
    data: PropTypes.shape({ features: PropTypes.array.isRequired }).isRequired,
}
