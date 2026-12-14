// The plugin turns an analytical object (a chart or pivot table) into one
// thematic layer when it has a data, an org unit and a period dimension, on
// any axis (getThematicLayerFromAnalyticalObject in the Maps app's
// src/util/analyticalObject.js). It maps the first data item.
const REQUIRED_DIMENSIONS = ['dx', 'ou', 'pe']

export const getMissingDimensions = ({ columns = [], rows = [], filters = [] }) => {
    const dimensions = new Set(
        [...columns, ...rows, ...filters].map((axis) => axis.dimension)
    )
    return REQUIRED_DIMENSIONS.filter((dimension) => !dimensions.has(dimension))
}

// The visualization without its id: with neither id nor mapViews, the plugin
// converts it instead of loading a saved map
// eslint-disable-next-line no-unused-vars
export const getViewAsMapConfig = ({ id, ...analyticalObject }) =>
    analyticalObject
