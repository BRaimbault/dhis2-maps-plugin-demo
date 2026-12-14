import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import {
    CircularLoader,
    NoticeBox,
    SingleSelectField,
    SingleSelectOption,
} from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import {
    WORLDPOP_POPULATION,
    getEarthEngineLayer,
    getMapConfig,
} from '../../lib/mapConfigs.js'
import { GOOGLE_TOKEN_QUERY, ORG_UNIT_LEVELS_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const SERVICE_ACCOUNT_DOCS_URL =
    'https://docs.dhis2.org/en/manage/reference/google-service-account-configuration.html'

const { firstYear, lastYear } = WORLDPOP_POPULATION
const YEARS = Array.from({ length: lastYear - firstYear + 1 }, (_, index) =>
    String(firstYear + index)
)
const DEFAULT_YEAR = String(Math.min(new Date().getFullYear(), lastYear))

export const EarthEnginePopulation = () => {
    const token = useDataQuery(GOOGLE_TOKEN_QUERY)
    const { data: levelsData } = useDataQuery(ORG_UNIT_LEVELS_QUERY)
    const levels = levelsData?.levels.organisationUnitLevels ?? []

    const [year, setYear] = useState(DEFAULT_YEAR)
    const [level, setLevel] = useState('2')

    // Without a Google service account the server answers with an error,
    // or with status ERROR
    const hasNoEarthEngine =
        Boolean(token.error) || token.data?.token.status === 'ERROR'

    const pluginProps = useMemo(() => {
        const map = getMapConfig({
            name: `${WORLDPOP_POPULATION.name} ${year}`,
            mapViews: [getEarthEngineLayer({ year: Number(year), level })],
        })
        return getDashboardItemProps(map, {
            cacheId: 'maps-plugin-demo-earth-engine',
        })
    }, [year, level])

    return (
        <ExamplePage
            title={i18n.t('Earth Engine population')}
            description={[
                i18n.t(
                    'WorldPop population for a year, summed per org unit at a level. Click an org unit to see its total.'
                ),
                i18n.t(
                    'The app builds the Earth Engine layer in code, in the shape the Maps app saves it.'
                ),
                i18n.t(
                    "The plugin gets the tiles and totals from Google Earth Engine, with the instance's service account."
                ),
            ]}
            file="plugin/10-EarthEnginePopulation.jsx"
        >
            {token.loading && <CircularLoader small />}
            {hasNoEarthEngine && (
                <NoticeBox
                    warning
                    title={i18n.t('This instance has no Earth Engine access')}
                    className={classes.note}
                >
                    {i18n.t(
                        'Earth Engine layers need a Google service account on the DHIS2 server.'
                    )}{' '}
                    <a
                        href={SERVICE_ACCOUNT_DOCS_URL}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {i18n.t('Google service account configuration')}
                    </a>
                </NoticeBox>
            )}
            {token.data && !hasNoEarthEngine && (
                <>
                    <div className={classes.controls}>
                        <SingleSelectField
                            label={i18n.t('Year')}
                            selected={year}
                            onChange={({ selected }) => setYear(selected)}
                            className={classes.select}
                        >
                            {YEARS.map((year) => (
                                <SingleSelectOption
                                    key={year}
                                    value={year}
                                    label={year}
                                />
                            ))}
                        </SingleSelectField>
                        <SingleSelectField
                            label={i18n.t('Org unit level')}
                            loading={!levelsData}
                            selected={levelsData ? level : ''}
                            onChange={({ selected }) => setLevel(selected)}
                            className={classes.select}
                        >
                            {levels.map(({ level, name }) => (
                                <SingleSelectOption
                                    key={level}
                                    value={String(level)}
                                    label={name}
                                />
                            ))}
                        </SingleSelectField>
                    </div>
                    {/* New iframe per year and level: the year is in the
                        layer config, which the plugin doesn't compare */}
                    <MapsPlugin
                        key={`${year}-${level}`}
                        pluginProps={pluginProps}
                        width={800}
                        height={500}
                    />
                </>
            )}
        </ExamplePage>
    )
}
