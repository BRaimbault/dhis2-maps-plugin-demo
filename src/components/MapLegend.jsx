import i18n from '@dhis2/d2-i18n'
import PropTypes from 'prop-types'
import React from 'react'
import classes from './MapLegend.module.css'

const formatNumber = (value) =>
    Number.isInteger(value) ? String(value) : value.toFixed(1)

// The classes of a legend set as legend items, from the lowest
export const getLegendItems = (legends) =>
    [...legends]
        .sort((a, b) => a.startValue - b.startValue)
        .map(({ startValue, endValue, color }) => ({
            color,
            label: i18n.t('{{start}} to {{end}}', {
                start: formatNumber(startValue),
                end: formatNumber(endValue),
            }),
        }))

// One color swatch and label per class, under a map
export const MapLegend = ({ items }) => (
    <ul className={classes.legend}>
        {items.map(({ color, label }) => (
            <li key={label} className={classes.item}>
                <span
                    className={classes.swatch}
                    style={{ background: color }}
                />
                {label}
            </li>
        ))}
    </ul>
)

MapLegend.propTypes = {
    items: PropTypes.arrayOf(
        PropTypes.shape({
            color: PropTypes.string.isRequired,
            label: PropTypes.string.isRequired,
        })
    ).isRequired,
}
