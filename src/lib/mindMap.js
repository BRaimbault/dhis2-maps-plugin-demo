// Positions of a tree drawn from left to right: one row per leaf, each parent
// centered on its children, and extra space between siblings, set by the depth
// of their parent (siblingGaps[0] between the children of the root)
export const layoutTree = (tree, { rowHeight, siblingGaps = [] }) => {
    const nodes = []
    const links = []
    let nextY = rowHeight / 2

    const place = (node, depth) => {
        const placed = {
            id: nodes.length,
            depth,
            label: node.label,
            note: node.note,
            href: node.href,
        }
        nodes.push(placed)
        if (!node.children?.length) {
            placed.y = nextY
            nextY += rowHeight
            return placed
        }
        const children = node.children.map((child, index) => {
            if (index > 0) {
                nextY += siblingGaps[depth] ?? 0
            }
            return place(child, depth + 1)
        })
        children.forEach((child) => links.push({ from: placed, to: child }))
        placed.y = (children[0].y + children.at(-1).y) / 2
        return placed
    }

    place(tree, 0)
    return { nodes, links, height: nextY - rowHeight / 2 }
}

// Positions of a mind map: the root in the middle, the first half of its
// branches on its left, where reading starts, and the others on its right,
// each side laid out as a tree and centered on the root. Nodes other than the
// root get their side.
export const layoutMindMap = (tree, options) => {
    const half = Math.ceil(tree.children.length / 2)
    const sides = [
        { side: 'left', children: tree.children.slice(0, half) },
        { side: 'right', children: tree.children.slice(half) },
    ].map(({ side, children }) => ({
        side,
        ...layoutTree({ label: tree.label, children }, options),
    }))
    const height = Math.max(...sides.map((side) => side.height))
    const root = {
        id: 0,
        depth: 0,
        label: tree.label,
        note: tree.note,
        href: tree.href,
        y: height / 2,
    }
    const nodes = [root]
    const links = []

    sides.forEach((layout) => {
        const offset = (height - layout.height) / 2
        const [sideRoot, ...sideNodes] = layout.nodes
        const placed = new Map([[sideRoot, root]])
        sideNodes.forEach((node) => {
            const moved = {
                ...node,
                id: nodes.length,
                side: layout.side,
                y: node.y + offset,
            }
            placed.set(node, moved)
            nodes.push(moved)
        })
        layout.links.forEach(({ from, to }) =>
            links.push({ from: placed.get(from), to: placed.get(to) })
        )
    })
    return { nodes, links, height }
}
