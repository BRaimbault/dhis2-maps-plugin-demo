import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { GeoJsonPreview } from '../../components/GeoJsonPreview.jsx'
import { MapSteps } from '../../components/MapSteps.jsx'
import {
    DEFAULT_AREA_ID,
    DEFAULT_FACILITY_GROUP_ID,
} from '../../demoDefaults.js'
import { geoFeaturesToGeoJson } from '../../lib/geoJson.js'
import { FACILITY_SELECTION_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const DOCS_URL =
    'https://docs.dhis2.org/en/develop/using-the-api/dhis-core-version-master/analytics.html#webapi_geospatial_features'

// What each key of a geoFeatures item holds, from GeoFeature in dhis2-core
const getKeys = () => [
    { key: 'id', meaning: i18n.t('Org unit id'), example: 'YuQRtpLP10I' },
    { key: 'code', meaning: i18n.t('Org unit code'), example: 'OU_539' },
    { key: 'na', meaning: i18n.t('Name'), example: 'Badjia' },
    { key: 'le', meaning: i18n.t('Level'), example: '3' },
    {
        key: 'ty',
        meaning: i18n.t('Geometry type: 1 point, 2 polygon or multipolygon'),
        example: '2',
    },
    {
        key: 'co',
        meaning: i18n.t('Coordinates as text, to parse with JSON.parse'),
        example: '"[[[-11.3516,8.0819],…]]]"',
    },
    {
        key: 'hcd',
        meaning: i18n.t(
            'Has coordinates down: its children have coordinates, so the Maps app offers to drill down'
        ),
        example: 'true',
    },
    {
        key: 'hcu',
        meaning: i18n.t(
            'Has coordinates up: the level of its parent has coordinates, so the Maps app offers to drill up'
        ),
        example: 'true',
    },
    {
        key: 'pg',
        meaning: i18n.t('Parent graph: the ids of its ancestors'),
        example: 'ImspTQPwCqd/O6uvpzGd5pu',
    },
    { key: 'pi', meaning: i18n.t('Parent id'), example: 'O6uvpzGd5pu' },
    { key: 'pn', meaning: i18n.t('Parent name'), example: 'Bo' },
    {
        key: 'dimensions',
        meaning: i18n.t(
            'With includeGroupSets: its group in each group set, keyed by group set id'
        ),
        example: '{ "J5jldMd8OHv": "CXw2yu5fodb" }',
    },
]

const toGeoJson = ({ geoFeatures }) => geoFeaturesToGeoJson(geoFeatures)

const previewGeoFeatures = (geoFeatures) => (
    <GeoJsonPreview data={geoFeaturesToGeoJson(geoFeatures)} />
)

const previewGeoJson = (featureCollection) => (
    <GeoJsonPreview data={featureCollection} />
)

export const GeoFeatures = () => {
    const { data } = useDataQuery(FACILITY_SELECTION_QUERY)
    const areas = data?.orgUnits.organisationUnits ?? []
    const groups = data?.groups.organisationUnitGroups ?? []
    const levels = data?.levels.organisationUnitLevels ?? []

    const [areaId, setAreaId] = useState(DEFAULT_AREA_ID)
    const [level, setLevel] = useState('3')
    const [groupId, setGroupId] = useState(DEFAULT_FACILITY_GROUP_ID)

    // The ou dimension of analytics: an area, then a level or a group in it
    const levelQuery = useMemo(
        () => ({
            geoFeatures: {
                resource: 'geoFeatures',
                params: { ou: `ou:${areaId};LEVEL-${level}` },
            },
        }),
        [areaId, level]
    )

    const groupQuery = useMemo(
        () => ({
            geoFeatures: {
                resource: 'geoFeatures',
                params: {
                    ou: `ou:${areaId};OU_GROUP-${groupId}`,
                    includeGroupSets: true,
                },
            },
        }),
        [areaId, groupId]
    )

    return (
        <ExamplePage
            title={i18n.t('Org units as Maps loads them')}
            description={[
                i18n.t(
                    'The org units of an area at a level, or in a group, with the short fields the Maps app draws.'
                ),
                i18n.t(
                    'The app selects them with the org unit syntax of analytics, such as an area and LEVEL-3.'
                ),
                i18n.t(
                    'The server returns short keys, explained below, with the coordinates as text.'
                ),
            ]}
            file="api/02-GeoFeatures.jsx"
            docsUrl={DOCS_URL}
        >
            <MapSteps current="api-boundaries" />
            <p className={classes.hint}>
                {i18n.t(
                    'Use it for boundaries that go with analytics values: with the same org unit syntax, both requests select the same org units. Levels and boundaries compares the three requests for boundaries.'
                )}
            </p>
            <section className={classes.section}>
                <h2 className={classes.sectionTitle}>
                    {i18n.t('What each key holds')}
                </h2>
                <table className={classes.requestTable}>
                    <thead>
                        <tr>
                            <th>{i18n.t('Key')}</th>
                            <th>{i18n.t('Meaning')}</th>
                            <th>{i18n.t('Example')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {getKeys().map(({ key, meaning, example }) => (
                            <tr key={key}>
                                <td>
                                    <code>{key}</code>
                                </td>
                                <td>{meaning}</td>
                                <td>
                                    <code>{example}</code>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Area')}
                    helpText={i18n.t('Every request looks inside it')}
                    selected={data ? areaId : ''}
                    onChange={({ selected }) => setAreaId(selected)}
                    className={classes.select}
                >
                    {areas.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
                <SingleSelectField
                    label={i18n.t('Org unit level')}
                    helpText={i18n.t('For the first and the last request')}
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
                <SingleSelectField
                    label={i18n.t('Org unit group')}
                    helpText={i18n.t('For the second request')}
                    selected={data ? groupId : ''}
                    onChange={({ selected }) => setGroupId(selected)}
                    className={classes.select}
                >
                    {groups.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
            </div>
            <ApiRequestCard
                title={i18n.t('Org units at a level')}
                description={i18n.t(
                    'The org units of the area at the chosen level, as the Maps app loads them for boundary and thematic layers.'
                )}
                queries={levelQuery}
            />
            <ApiRequestCard
                title={i18n.t('Facilities in a group')}
                description={i18n.t(
                    'The org units of the area in the chosen group, as for a facility layer. With includeGroupSets, each one also lists its group in every group set, for styling.'
                )}
                queries={groupQuery}
                preview={previewGeoFeatures}
            />
            <ApiRequestCard
                title={i18n.t('Converted to GeoJSON')}
                description={i18n.t(
                    'The same org units at a level, converted by the app: co parsed, ty named Point, Polygon or MultiPolygon (geoFeaturesToGeoJson). A map library draws the result as it is.'
                )}
                queries={levelQuery}
                transform={toGeoJson}
                preview={previewGeoJson}
            />
        </ExamplePage>
    )
}
