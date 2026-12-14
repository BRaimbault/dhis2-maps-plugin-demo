import PropTypes from 'prop-types'
import React from 'react'
import { layoutMindMap, layoutTree } from '../lib/mindMap.js'
import classes from './MindMap.module.css'

// Nodes at each depth: left edge from the root's left, and width. On two
// sides, the left edge is measured from the center and the left side mirrors
// the right one.
const TREE_LAYOUT = {
    columns: [
        { left: 0, width: 180 },
        { left: 220, width: 200 },
        { left: 460, width: 220 },
        { left: 720, width: 250 },
    ],
    rowHeight: 34,
    // Space between the main branches, and between the groups of a branch
    siblingGaps: [28, 12],
}
const TWO_SIDED_LAYOUT = {
    columns: [
        { left: -90, width: 180 },
        { left: 115, width: 175 },
        { left: 315, width: 235 },
    ],
    // Leaves have a note of up to two lines
    rowHeight: 68,
    siblingGaps: [24],
}

const getRoleClass = (node) =>
    [classes.root, classes.branch][node.depth] ??
    (node.href ? classes.leaf : classes.group)

const getBox = (node, columns, center) => {
    const { left, width } = columns[node.depth]
    return node.side === 'left'
        ? { left: center - left - width, width }
        : { left: center + left, width }
}

const getLinkPath = (from, to) => {
    // From the parent's edge that faces the child, to the child's other edge
    const x1 = to.side === 'left' ? from.left : from.left + from.width
    const x2 = to.side === 'left' ? to.left + to.width : to.left
    const middle = (x1 + x2) / 2
    return `M ${x1} ${from.y} C ${middle} ${from.y}, ${middle} ${to.y}, ${x2} ${to.y}`
}

const MindMapNode = ({ node, box }) => {
    const style = { left: box.left, top: node.y, width: box.width }
    const className = `${classes.node} ${getRoleClass(node)}`
    const content = (
        <>
            {node.label}
            {node.note && <span className={classes.note}>{node.note}</span>}
        </>
    )
    if (!node.href) {
        return (
            <div className={className} style={style}>
                {content}
            </div>
        )
    }
    const newTab = node.href.startsWith('http')
        ? { target: '_blank', rel: 'noreferrer' }
        : {}
    return (
        <a href={node.href} className={className} style={style} {...newTab}>
            {content}
        </a>
    )
}

MindMapNode.propTypes = {
    box: PropTypes.shape({
        left: PropTypes.number.isRequired,
        width: PropTypes.number.isRequired,
    }).isRequired,
    node: PropTypes.shape({
        depth: PropTypes.number.isRequired,
        label: PropTypes.string.isRequired,
        y: PropTypes.number.isRequired,
        href: PropTypes.string,
        note: PropTypes.string,
    }).isRequired,
}

// A tree of { label, note, href, children } drawn from left to right, or
// with its root in the middle and branches on both sides, with curved links
// from each node to its children
export const MindMap = ({ tree, twoSided = false }) => {
    const { columns, ...options } = twoSided ? TWO_SIDED_LAYOUT : TREE_LAYOUT
    const layout = twoSided ? layoutMindMap : layoutTree
    const { nodes, links, height } = layout(tree, options)
    const last = columns.at(-1)
    const center = twoSided ? last.left + last.width : 0
    const width = center + last.left + last.width
    const boxes = new Map(
        nodes.map((node) => [
            node,
            { ...getBox(node, columns, center), y: node.y, side: node.side },
        ])
    )

    return (
        <div className={classes.mindMap} style={{ width, height }}>
            <svg
                className={classes.links}
                width={width}
                height={height}
                aria-hidden="true"
            >
                {links.map(({ from, to }) => (
                    <path
                        key={to.id}
                        d={getLinkPath(boxes.get(from), boxes.get(to))}
                    />
                ))}
            </svg>
            {nodes.map((node) => (
                <MindMapNode key={node.id} node={node} box={boxes.get(node)} />
            ))}
        </div>
    )
}

const treeShape = {
    label: PropTypes.string.isRequired,
    href: PropTypes.string,
    note: PropTypes.string,
}
treeShape.children = PropTypes.arrayOf(PropTypes.shape(treeShape))

MindMap.propTypes = {
    tree: PropTypes.shape(treeShape).isRequired,
    twoSided: PropTypes.bool,
}
