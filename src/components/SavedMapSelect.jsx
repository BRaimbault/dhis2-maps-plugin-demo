import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React from 'react'
import { MAPS_QUERY } from '../queries.js'
import classes from './SavedMapSelect.module.css'

// A picker of the saved maps the current user can see
export const SavedMapSelect = ({ selected, onChange }) => {
    const { loading, error, data } = useDataQuery(MAPS_QUERY)
    const maps = data?.maps.maps ?? []
    // The default map may not exist on this instance
    const isKnown = maps.some(({ id }) => id === selected)

    return (
        <SingleSelectField
            label={i18n.t('Saved map')}
            placeholder={i18n.t('Choose a map')}
            filterable
            noMatchText={i18n.t('No maps found')}
            loading={loading}
            error={Boolean(error)}
            validationText={error?.message}
            selected={isKnown ? selected : ''}
            onChange={({ selected }) => onChange(selected)}
            className={classes.select}
        >
            {maps.map(({ id, name }) => (
                <SingleSelectOption key={id} value={id} label={name} />
            ))}
        </SingleSelectField>
    )
}

SavedMapSelect.propTypes = {
    onChange: PropTypes.func.isRequired,
    selected: PropTypes.string,
}
