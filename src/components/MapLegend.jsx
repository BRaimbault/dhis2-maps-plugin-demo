import PropTypes from 'prop-types'
import React from 'react'
import classes from './MapLegend.module.css'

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
