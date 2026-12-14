import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import PropTypes from 'prop-types'
import React, { useEffect, useRef, useState } from 'react'
import classes from './MapLibreMap.module.css'

// The Maps app's default basemap: free, no key, and it allows CORS
const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/positron'

// A MapLibre GL JS map on the Maps app's basemap. Pages pass GeoJSON sources
// ({ id: data }) and the layers that draw them, in drawing order. With
// onClick, the cursor marks the whole map as clickable, or only the features
// of clickableLayers.
export const MapLibreMap = ({
    sources,
    layers,
    bounds,
    clickableLayers,
    onClick,
    width,
    height,
}) => {
    const containerRef = useRef()
    const mapRef = useRef()
    const layerIdsRef = useRef([])
    const onClickRef = useRef(onClick)
    const [isLoaded, setIsLoaded] = useState(false)

    onClickRef.current = onClick

    useEffect(() => {
        const map = new maplibregl.Map({
            container: containerRef.current,
            style: BASEMAP_STYLE,
            center: [0, 0],
            zoom: 1,
        })
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }))
        map.on('load', () => setIsLoaded(true))
        map.on('click', (event) => onClickRef.current?.(event, map))
        mapRef.current = map
        return () => map.remove()
    }, [])

    // New data replaces the data of a source; layers are added again on top
    // of the basemap, in the order given
    useEffect(() => {
        const map = mapRef.current
        if (!isLoaded) {
            return
        }
        Object.entries(sources).forEach(([id, data]) => {
            const source = map.getSource(id)
            if (source) {
                source.setData(data)
            } else {
                map.addSource(id, { type: 'geojson', data })
            }
        })
        layerIdsRef.current
            .filter((id) => map.getLayer(id))
            .forEach((id) => map.removeLayer(id))
        layers.forEach((layer) => map.addLayer(layer))
        layerIdsRef.current = layers.map(({ id }) => id)
    }, [isLoaded, sources, layers])

    useEffect(() => {
        if (isLoaded && bounds) {
            mapRef.current.fitBounds(bounds, { padding: 20, duration: 0 })
        }
    }, [isLoaded, bounds])

    useEffect(() => {
        const map = mapRef.current
        const { classList } = containerRef.current
        if (!clickableLayers) {
            return undefined
        }
        const onEnter = () => classList.add(classes.overClickableFeature)
        const onLeave = () => classList.remove(classes.overClickableFeature)
        clickableLayers.forEach((id) => {
            map.on('mouseenter', id, onEnter)
            map.on('mouseleave', id, onLeave)
        })
        return () =>
            clickableLayers.forEach((id) => {
                map.off('mouseenter', id, onEnter)
                map.off('mouseleave', id, onLeave)
            })
    }, [clickableLayers])

    const isMapClickable = Boolean(onClick) && !clickableLayers
    return (
        <div
            ref={containerRef}
            className={
                isMapClickable
                    ? `${classes.map} ${classes.clickMap}`
                    : classes.map
            }
            style={{ width, height }}
        />
    )
}

MapLibreMap.propTypes = {
    height: PropTypes.number.isRequired,
    layers: PropTypes.arrayOf(PropTypes.object).isRequired,
    sources: PropTypes.object.isRequired,
    width: PropTypes.number.isRequired,
    bounds: PropTypes.array,
    clickableLayers: PropTypes.arrayOf(PropTypes.string),
    onClick: PropTypes.func,
}
