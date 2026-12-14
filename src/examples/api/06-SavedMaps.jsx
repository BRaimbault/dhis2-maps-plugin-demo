import i18n from '@dhis2/d2-i18n'
import React, { useMemo, useState } from 'react'
import { ApiRequestCard } from '../../components/ApiRequestCard.jsx'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { SavedMapSelect } from '../../components/SavedMapSelect.jsx'
import { DEFAULT_INDICATOR_ID, DEFAULT_MAP_ID } from '../../demoDefaults.js'
import { MAPS_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const DOCS_URL =
    'https://docs.dhis2.org/en/develop/using-the-api/dhis-core-version-master/metadata.html#webapi_metadata_import'

const ITEM_FIELDS =
    'dimension,items[dimensionItem~rename(id),displayName~rename(name)]'
const MAP_FIELDS = `id,name,basemap,longitude,latitude,zoom,mapViews[id,layer,opacity,columns[${ITEM_FIELDS}],rows[${ITEM_FIELDS}],filters[${ITEM_FIELDS}]]`

// A thematic map of an indicator by district, as the Maps app saves one
const NEW_MAP = {
    name: 'ANC 1 Coverage by district',
    basemap: 'osmLight',
    mapViews: [
        {
            layer: 'thematic',
            columns: [
                { dimension: 'dx', items: [{ id: DEFAULT_INDICATOR_ID }] },
            ],
            rows: [
                {
                    dimension: 'ou',
                    items: [{ id: 'USER_ORGUNIT' }, { id: 'LEVEL-2' }],
                },
            ],
            filters: [{ dimension: 'pe', items: [{ id: 'LAST_YEAR' }] }],
        },
    ],
}

// The same map, checked by the metadata import without saving it
const VALIDATE_MUTATION = {
    resource: 'metadata',
    type: 'create',
    params: { importMode: 'VALIDATE' },
    data: { maps: [NEW_MAP] },
}

const CREATE_MUTATION = { resource: 'maps', type: 'create', data: NEW_MAP }

const toImportReport = ({ status, response }) => ({
    status,
    stats: response.stats,
    errors: response.typeReports.flatMap(({ objectReports }) =>
        objectReports.flatMap(({ errorReports }) =>
            errorReports.map(({ message }) => message)
        )
    ),
})

export const SavedMaps = () => {
    const [mapId, setMapId] = useState(DEFAULT_MAP_ID)

    const mapQuery = useMemo(
        () => ({
            map: { resource: 'maps', id: mapId, params: { fields: MAP_FIELDS } },
        }),
        [mapId]
    )

    const updateMutation = useMemo(
        () => ({
            resource: 'maps',
            id: mapId,
            type: 'update',
            params: { skipTranslation: true, skipSharing: true },
            data: { ...NEW_MAP, name: 'The map read above, with its changes' },
        }),
        [mapId]
    )

    return (
        <ExamplePage
            title={i18n.t('Saved maps')}
            description={[
                i18n.t(
                    'The maps users saved in the Maps app, and how an app reads and saves one.'
                ),
                i18n.t(
                    'A map holds a basemap, a position and its layers (mapViews), each with the dimensions of an analytics request.'
                ),
                i18n.t(
                    'The metadata import checks a new map without saving it when asked only to validate.'
                ),
            ]}
            file="api/06-SavedMaps.jsx"
            docsUrl={DOCS_URL}
        >
            <ApiRequestCard
                title={i18n.t('Maps the user can see')}
                description={i18n.t(
                    'The id and name of every map shared with the user. The Maps plugin opens one by its id.'
                )}
                queries={MAPS_QUERY}
            />
            <div className={classes.controls}>
                <SavedMapSelect selected={mapId} onChange={setMapId} />
            </div>
            <ApiRequestCard
                title={i18n.t('One map with its layers')}
                description={i18n.t(
                    'The position and layers of the map. Each layer has a type (thematic, facility, event…) and its data item (dx), org units (ou) and period (pe) in columns, rows and filters, as in an analytics request. Maps saved by older versions add a number to the type (thematic1), which the Maps app drops when it opens them.'
                )}
                queries={mapQuery}
                single
            />
            <ApiRequestCard
                title={i18n.t('Check a new map without saving it')}
                description={i18n.t(
                    'The metadata import with importMode=VALIDATE runs every check and reports what it would create, here one map, without saving anything.'
                )}
                mutation={VALIDATE_MUTATION}
                transform={toImportReport}
            />
            <ApiRequestCard
                title={i18n.t('Save a new map')}
                description={i18n.t(
                    'The request the Maps app sends to save a map as new: the map itself, without an id. The server answers with the id it gave the map.'
                )}
                mutation={CREATE_MUTATION}
                runnable={false}
            />
            <ApiRequestCard
                title={i18n.t('Save changes to a map')}
                description={i18n.t(
                    'The request the Maps app sends to save changes: the whole map, which replaces the saved one. skipTranslation and skipSharing keep its translations and sharing as they are.'
                )}
                mutation={updateMutation}
                runnable={false}
            />
        </ExamplePage>
    )
}
