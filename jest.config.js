const path = require('path')

const resolveFrom = (request, parent) =>
    require.resolve(request, { paths: [path.dirname(parent)] })

// Jest 27 ignores package.json "exports" and would load the ES module builds
// of polyclip-ts and splaytree-ts, used by @turf/intersect and @turf/union.
// Remove once the App Platform runs Jest 28 or later.
const polyclip = resolveFrom('polyclip-ts', require.resolve('@turf/intersect'))
const splaytree = resolveFrom('splaytree-ts', polyclip)

module.exports = {
    moduleNameMapper: {
        '^polyclip-ts$': polyclip,
        '^splaytree-ts$': splaytree,
    },
}
