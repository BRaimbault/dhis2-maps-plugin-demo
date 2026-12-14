import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { NoticeBox, SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { GeoJsonPreview } from '../../components/GeoJsonPreview.jsx'
import { MapSteps } from '../../components/MapSteps.jsx'
import { ORG_UNIT_LEVELS_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const DOCS_URL =
    'https://docs.dhis2.org/en/develop/using-the-api/dhis-core-version-master/metadata.html#webapi_organisation_units'

const previewBoundaries = (boundaries) => <GeoJsonPreview data={boundaries} />

const getBoundaryRequests = () => [
    {
        request: 'organisationUnits.geojson?level=2',
        orgUnits: i18n.t(
            'Every org unit at the level, from the root, or under the org units named with parent. The user’s org units don’t limit it.'
        ),
        returns: i18n.t(
            'GeoJSON, with name, code, level, parent and groups. Ready for a map library.'
        ),
        use: i18n.t('Fixed boundaries, such as the whole country.'),
    },
    {
        request: 'organisationUnits?filter=level:eq:2&fields=id,name,geometry',
        orgUnits: i18n.t(
            'Any metadata filter, such as level, parent, path or group.'
        ),
        returns: i18n.t(
            'The fields asked for, with the geometry as GeoJSON in each org unit.'
        ),
        use: i18n.t('The app also needs other org unit fields.'),
    },
    {
        request: 'geoFeatures?ou=ou:USER_ORGUNIT;LEVEL-2',
        orgUnits: i18n.t(
            'The org unit syntax of analytics: the user’s org units, levels, groups.'
        ),
        returns: i18n.t(
            'Short keys and coordinates as text, to convert to GeoJSON.'
        ),
        use: i18n.t(
            'Boundaries for analytics values, as the Maps app loads them: both requests select the same org units.'
        ),
    },
]

const LEVELS_QUERY = {
    levels: {
        resource: 'organisationUnitLevels',
        params: { fields: 'level,name', order: 'level:asc', paging: false },
    },
}

export const LevelsAndBoundaries = () => {
    const { data } = useDataQuery(ORG_UNIT_LEVELS_QUERY)
    const levels = data?.levels.organisationUnitLevels ?? []
    const [level, setLevel] = useState('2')

    const geoJsonQuery = useMemo(
        () => ({
            boundaries: {
                resource: 'organisationUnits.geojson',
                params: { level },
            },
        }),
        [level]
    )

    const metadataQuery = useMemo(
        () => ({
            orgUnits: {
                resource: 'organisationUnits',
                params: {
                    filter: `level:eq:${level}`,
                    fields: 'id,name,geometry',
                    paging: false,
                },
            },
        }),
        [level]
    )

    return (
        <ExamplePage
            title={i18n.t('Levels and boundaries')}
            description={[
                i18n.t(
                    'The levels of the org unit tree, and the boundaries of the org units at one level.'
                ),
                i18n.t(
                    'The app asks for GeoJSON, which any map library reads as is, or for metadata with its geometry.'
                ),
                i18n.t(
                    'The server returns each geometry as GeoJSON, such as a Point for a facility and a Polygon for an area.'
                ),
            ]}
            file="api/01-LevelsAndBoundaries.jsx"
            docsUrl={DOCS_URL}
        >
            <NoticeBox
                title={i18n.t('When to use the API directly')}
                className={classes.note}
            >
                {i18n.t(
                    'Start with the Maps plugin: it draws DHIS2 maps with their legends, popups and basemaps. When it doesn’t give your app enough flexibility, draw your own map from these requests, with the libraries of the Map libraries section.'
                )}
            </NoticeBox>
            <MapSteps current="api-boundaries" />
            <section className={classes.section}>
                <h2 className={classes.sectionTitle}>
                    {i18n.t('Three requests for boundaries')}
                </h2>
                <table className={classes.requestTable}>
                    <thead>
                        <tr>
                            <th>{i18n.t('Request')}</th>
                            <th>{i18n.t('Which org units')}</th>
                            <th>{i18n.t('Returns')}</th>
                            <th>{i18n.t('Use it for')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {getBoundaryRequests().map(
                            ({ request, orgUnits, returns, use }) => (
                                <tr key={request}>
                                    <td>
                                        <code>{request}</code>
                                    </td>
                                    <td>{orgUnits}</td>
                                    <td>{returns}</td>
                                    <td>{use}</td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
                <p className={classes.hint}>
                    {i18n.t(
                        'This page runs the first two. Org units as Maps loads them runs the third, which Values per org unit and the MapLibre GL JS page use.'
                    )}
                </p>
            </section>
            <ApiRequestCard
                title={i18n.t('Org unit levels')}
                description={i18n.t(
                    'The level numbers and their names, such as 2 District. Requests for boundaries take a level number.'
                )}
                queries={LEVELS_QUERY}
            />
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Org unit level')}
                    helpText={i18n.t(
                        'The two requests below return every org unit at this level, such as all districts.'
                    )}
                    selected={data ? level : ''}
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
            <ApiRequestCard
                title={i18n.t('Boundaries as GeoJSON')}
                description={i18n.t(
                    'A GeoJSON FeatureCollection of the org units at the level, with their name, code, level, parent and groups. Hand it to a map library as it is, as the map below does.'
                )}
                queries={geoJsonQuery}
                preview={previewBoundaries}
            />
            <ApiRequestCard
                title={i18n.t('Boundaries as metadata')}
                description={i18n.t(
                    'The same org units as metadata, with the fields you ask for and their geometry. Use it when the app also needs other org unit fields.'
                )}
                queries={metadataQuery}
            />
        </ExamplePage>
    )
}
