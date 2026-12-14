import { layoutMindMap, layoutTree } from './mindMap.js'

const TREE = {
    label: 'Root',
    children: [
        {
            label: 'A',
            children: [{ label: 'A1' }, { label: 'A2', href: '#/a2' }],
        },
        { label: 'B', children: [{ label: 'B1' }] },
    ],
}

const getNode = (layout, label) =>
    layout.nodes.find((node) => node.label === label)

describe('layoutTree', () => {
    it('puts each leaf on its own row, with the gap between siblings', () => {
        const layout = layoutTree(TREE, { rowHeight: 30, siblingGaps: [20] })
        expect(getNode(layout, 'A1').y).toBe(15)
        expect(getNode(layout, 'A2').y).toBe(45)
        expect(getNode(layout, 'B1').y).toBe(95)
        expect(layout.height).toBe(110)
    })

    it('centers each parent on its children', () => {
        const layout = layoutTree(TREE, { rowHeight: 30, siblingGaps: [20] })
        expect(getNode(layout, 'A').y).toBe(30)
        expect(getNode(layout, 'B').y).toBe(95)
        expect(getNode(layout, 'Root').y).toBe(62.5)
    })

    it('gives each node its depth, and links it to its parent', () => {
        const layout = layoutTree(TREE, { rowHeight: 30 })
        expect(layout.nodes.map(({ label, depth }) => [label, depth])).toEqual(
            [
                ['Root', 0],
                ['A', 1],
                ['A1', 2],
                ['A2', 2],
                ['B', 1],
                ['B1', 2],
            ]
        )
        expect(
            layout.links.map(({ from, to }) => [from.label, to.label])
        ).toEqual([
            ['A', 'A1'],
            ['A', 'A2'],
            ['B', 'B1'],
            ['Root', 'A'],
            ['Root', 'B'],
        ])
        expect(getNode(layout, 'A2').href).toBe('#/a2')
    })
})

describe('layoutMindMap', () => {
    const MIND_MAP = {
        label: 'Root',
        children: [
            ...TREE.children,
            { label: 'C', children: [{ label: 'C1' }] },
        ],
    }

    it('puts the first half of the branches on the left', () => {
        const layout = layoutMindMap(MIND_MAP, {
            rowHeight: 30,
            siblingGaps: [20],
        })
        expect(
            layout.nodes.map(({ label, side }) => [label, side])
        ).toEqual([
            ['Root', undefined],
            ['A', 'left'],
            ['A1', 'left'],
            ['A2', 'left'],
            ['B', 'left'],
            ['B1', 'left'],
            ['C', 'right'],
            ['C1', 'right'],
        ])
        expect(layout.nodes.map(({ id }) => id)).toEqual([
            0, 1, 2, 3, 4, 5, 6, 7,
        ])
    })

    it('centers the root and the shorter side on the taller side', () => {
        const layout = layoutMindMap(MIND_MAP, {
            rowHeight: 30,
            siblingGaps: [20],
        })
        expect(layout.height).toBe(110)
        expect(getNode(layout, 'Root').y).toBe(55)
        expect(getNode(layout, 'A1').y).toBe(15)
        expect(getNode(layout, 'C').y).toBe(55)
        expect(getNode(layout, 'C1').y).toBe(55)
    })

    it('links the root to every branch', () => {
        const layout = layoutMindMap(MIND_MAP, { rowHeight: 30 })
        expect(
            layout.links.map(({ from, to }) => [from.label, to.label])
        ).toEqual([
            ['A', 'A1'],
            ['A', 'A2'],
            ['B', 'B1'],
            ['Root', 'A'],
            ['Root', 'B'],
            ['C', 'C1'],
            ['Root', 'C'],
        ])
        expect(layout.links[3].from).toBe(getNode(layout, 'Root'))
    })
})
