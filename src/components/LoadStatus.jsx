import { CircularLoader, NoticeBox } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React from 'react'

// A loader while the host loads a saved object, or the error the server sent
export const LoadStatus = ({ loading, error, errorTitle }) => {
    if (error) {
        return (
            <NoticeBox error title={errorTitle}>
                {error.message}
            </NoticeBox>
        )
    }
    return loading ? <CircularLoader small /> : null
}

LoadStatus.propTypes = {
    errorTitle: PropTypes.string.isRequired,
    error: PropTypes.object,
    loading: PropTypes.bool,
}
