import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import {
    DEFAULT_AREA_ID,
    DEFAULT_FACILITY_GROUP_ID,
} from '../../demoDefaults.js'
import { geoFeaturesToGeoJson } from '../../lib/geoJson.js'
import { FACILITY_SELECTION_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const toGeoJson = ({ geoFeatures }) => geoFeaturesToGeoJson(geoFeatures)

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
                    'The server returns na (name), le (level), ty (1 point, 2 polygon) and co, the coordinates as text.'
                ),
            ]}
            file="api/02-GeoFeatures.jsx"
        >
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Area')}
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
            />
            <ApiRequestCard
                title={i18n.t('Converted to GeoJSON')}
                description={i18n.t(
                    'The same org units at a level, converted by the app: co parsed, ty named Point, Polygon or MultiPolygon (geoFeaturesToGeoJson).'
                )}
                queries={levelQuery}
                transform={toGeoJson}
            />
        </ExamplePage>
    )
}
