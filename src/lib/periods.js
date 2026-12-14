import i18n from '@dhis2/d2-i18n'

// Relative periods offered by the period pickers. A function, so that the
// names are translated once the user's language is set.
export const getRelativePeriods = () => [
    { id: 'THIS_MONTH', name: i18n.t('This month') },
    { id: 'LAST_MONTH', name: i18n.t('Last month') },
    { id: 'LAST_3_MONTHS', name: i18n.t('Last 3 months') },
    { id: 'LAST_12_MONTHS', name: i18n.t('Last 12 months') },
    { id: 'THIS_QUARTER', name: i18n.t('This quarter') },
    { id: 'LAST_QUARTER', name: i18n.t('Last quarter') },
    { id: 'THIS_YEAR', name: i18n.t('This year') },
    { id: 'LAST_YEAR', name: i18n.t('Last year') },
]

// The four quarters of a year, as fixed periods (2025Q1)
export const getQuarters = (year) =>
    [1, 2, 3, 4].map((quarter) => ({
        id: `${year}Q${quarter}`,
        name: i18n.t('Quarter {{quarter}} {{year}}', { quarter, year }),
    }))
