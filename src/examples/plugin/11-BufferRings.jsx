import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import {
    Checkbox,
    Field,
    SingleSelectField,
    SingleSelectOption,
} from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import { MapsPlugin } from '../../components/MapsPlugin.jsx'
import { DEFAULT_AREA_ID, DEFAULT_FACILITY_GROUP_ID } from '../../demoDefaults.js'
import { getDashboardItemProps } from '../../lib/dashboardProps.js'
import { getBufferRingLayers, getMapConfig } from '../../lib/mapConfigs.js'
import { FACILITY_SELECTION_QUERY } from '../../queries.js'
import classes from '../examples.module.css'

const RADII = [2000, 5000, 10000, 15000]
const DEFAULT_RADII = [5000, 10000]
const DEFAULT_FACILITIES = `OU_GROUP-${DEFAULT_FACILITY_GROUP_ID}`

// All org units at the lowest level, or the org units in one group
const getFacilityOptions = (groups, levels) => {
    const lowestLevel = levels.at(-1)
    const levelOptions = lowestLevel
        ? [
              {
                  value: `LEVEL-${lowestLevel.level}`,
                  label: i18n.t('All at level {{level}}', {
                      level: lowestLevel.name,
                  }),
              },
          ]
        : []
    const groupOptions = groups.map(({ id, name }) => ({
        value: `OU_GROUP-${id}`,
        label: name,
    }))
    return [...levelOptions, ...groupOptions]
}

export const BufferRings = () => {
    const { data } = useDataQuery(FACILITY_SELECTION_QUERY)
    const areas = data?.orgUnits.organisationUnits ?? []
    const facilityOptions = getFacilityOptions(
        data?.groups.organisationUnitGroups ?? [],
        data?.levels.organisationUnitLevels ?? []
    )

    const [areaId, setAreaId] = useState(DEFAULT_AREA_ID)
    const [facilities, setFacilities] = useState(DEFAULT_FACILITIES)
    const [radii, setRadii] = useState(DEFAULT_RADII)

    // The defaults may not exist on this instance
    const area = areas.find(({ id }) => id === areaId)
    const facilityOption = facilityOptions.find(
        ({ value }) => value === facilities
    )

    const toggleRadius = (radius, checked) =>
        setRadii(
            checked ? [...radii, radius] : radii.filter((r) => r !== radius)
        )

    const pluginProps = useMemo(() => {
        if (!area || !facilityOption) {
            return null
        }
        const orgUnits = [
            { id: area.id, name: area.name },
            { id: facilityOption.value, name: facilityOption.label },
        ]
        const map = getMapConfig({
            name: `${facilityOption.label}, ${area.name}`,
            mapViews: getBufferRingLayers({
                name: facilityOption.label,
                orgUnits,
                radii,
            }),
        })
        return getDashboardItemProps(map, {
            cacheId: 'maps-plugin-demo-buffer-rings',
        })
    }, [area, facilityOption, radii])

    return (
        <ExamplePage
            title={i18n.t('Buffer rings')}
            description={[
                i18n.t(
                    'The facilities of a group in an area, with rings at the distances you tick.'
                ),
                i18n.t(
                    'The app stacks one facility layer per distance, the largest and lightest first, the facilities on top.'
                ),
                i18n.t(
                    'The plugin draws one straight-line buffer per facility layer, not by road distance or travel time.'
                ),
            ]}
            file="plugin/11-BufferRings.jsx"
        >
            <div className={classes.controls}>
                <SingleSelectField
                    label={i18n.t('Area')}
                    filterable
                    noMatchText={i18n.t('No org units found')}
                    loading={!data}
                    selected={area ? areaId : ''}
                    onChange={({ selected }) => setAreaId(selected)}
                    className={classes.select}
                >
                    {areas.map(({ id, name }) => (
                        <SingleSelectOption key={id} value={id} label={name} />
                    ))}
                </SingleSelectField>
                <SingleSelectField
                    label={i18n.t('Facilities')}
                    filterable
                    noMatchText={i18n.t('No org unit groups found')}
                    loading={!data}
                    selected={facilityOption ? facilities : ''}
                    onChange={({ selected }) => setFacilities(selected)}
                    className={classes.select}
                >
                    {facilityOptions.map(({ value, label }) => (
                        <SingleSelectOption
                            key={value}
                            value={value}
                            label={label}
                        />
                    ))}
                </SingleSelectField>
                <Field label={i18n.t('Rings')}>
                    <div className={classes.checkboxes}>
                        {RADII.map((radius) => (
                            <Checkbox
                                key={radius}
                                label={`${radius / 1000} km`}
                                checked={radii.includes(radius)}
                                onChange={({ checked }) =>
                                    toggleRadius(radius, checked)
                                }
                            />
                        ))}
                    </div>
                </Field>
            </div>
            <p className={classes.hint}>
                {i18n.t(
                    'The legend names every facility layer Facilities. Its rings differ by their buffer line, such as 5000 m buffer.'
                )}
            </p>

            {pluginProps && (
                // New iframe per area, facilities and distances: the plugin
                // doesn't compare radii, and may fail on an added layer
                <MapsPlugin
                    key={`${areaId}-${facilities}-${radii.join()}`}
                    pluginProps={pluginProps}
                    width={800}
                    height={500}
                />
            )}
        </ExamplePage>
    )
}
