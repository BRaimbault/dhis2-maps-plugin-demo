import i18n from '@dhis2/d2-i18n'
import PropTypes from 'prop-types'
import React from 'react'
import classes from './MapSteps.module.css'

const getSteps = () => [
    { path: 'api-boundaries', label: i18n.t('Boundaries') },
    { path: 'api-values', label: i18n.t('Values') },
    { path: 'api-legends', label: i18n.t('Legend colors') },
    { path: 'library-maplibre', label: i18n.t('Draw with MapLibre GL JS') },
]

// The pages that together make a thematic map without the plugin, with the
// current one marked
export const MapSteps = ({ current }) => (
    <nav className={classes.steps}>
        <span className={classes.title}>
            {i18n.t('A thematic map in four steps')}
        </span>
        <ol className={classes.list}>
            {getSteps().map(({ path, label }) => (
                <li key={path} className={classes.step}>
                    {path === current ? (
                        <strong aria-current="page">{label}</strong>
                    ) : (
                        <a href={`#/${path}`}>{label}</a>
                    )}
                </li>
            ))}
        </ol>
    </nav>
)

MapSteps.propTypes = {
    current: PropTypes.string.isRequired,
}
