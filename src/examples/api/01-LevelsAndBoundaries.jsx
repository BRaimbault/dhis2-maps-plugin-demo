import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { NoticeBox, SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { ORG_UNIT_LEVELS_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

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
        >
            <NoticeBox
                title={i18n.t('When to use the API directly')}
                className={classes.note}
            >
                {i18n.t(
                    'Start with the Maps plugin: it draws DHIS2 maps with their legends, popups and basemaps. When it doesn’t give your app enough flexibility, draw your own map from these requests, with the libraries of the Map libraries section.'
                )}
            </NoticeBox>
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
                    'A GeoJSON FeatureCollection of the org units at the level, with their name, code, level, parent and groups. Hand it to a map library as it is.'
                )}
                queries={geoJsonQuery}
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
