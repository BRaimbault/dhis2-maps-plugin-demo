import fs from 'fs'
import path from 'path'
import { CustomDataProvider } from '@dhis2/app-runtime'
import React from 'react'
import { createRoot } from 'react-dom/client'
import App, { getSections } from './App.jsx'
import {
    getConceptTree,
    getFolderTree,
    getOverviewTree,
} from './examples/Overview.jsx'

// jsdom has neither WebGL nor the TextDecoder MapLibre needs on import
jest.mock('maplibre-gl', () => ({ __esModule: true, default: {} }))

it('renders without crashing', () => {
    const div = document.createElement('div')
    const root = createRoot(div)

    root.render(
        <CustomDataProvider>
            <App />
        </CustomDataProvider>
    )
    root.unmount()
})

const getLinks = ({ href, children = [] }) => [
    ...(href ? [href] : []),
    ...children.flatMap(getLinks),
]
const getMenuLinks = (sections) =>
    sections.flatMap(({ pages }) => pages.map(({ path }) => `#/${path}`))

it('links every page of the menu once in the overview mind map', () => {
    const sections = getSections()
    expect(getLinks(getOverviewTree(sections)).sort()).toEqual(
        getMenuLinks(sections).sort()
    )
})

it('links concepts only to existing pages and README sections', () => {
    const menuLinks = new Set(getMenuLinks(getSections()))
    // GitHub's anchors: headings in lower case, without punctuation, with
    // hyphens for spaces
    const readme = fs.readFileSync(path.join(__dirname, '../README.md'), 'utf8')
    const readmeSections = new Set(
        [...readme.matchAll(/^#+ (.+)$/gm)].map(([, heading]) =>
            heading
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/\s/g, '-')
        )
    )
    const links = getLinks(getConceptTree())
    const missingPages = links.filter(
        (href) => href.startsWith('#/') && !menuLinks.has(href)
    )
    const missingSections = links
        .map((href) => href.split('dhis2-maps-plugin-demo#')[1])
        .filter((section) => section && !readmeSections.has(section))
    expect(missingPages).toEqual([])
    expect(missingSections).toEqual([])
})

it('links folders only to files and folders of this repository', () => {
    const missing = getLinks(getFolderTree(getSections()))
        .map((href) => href.split(/\/(?:tree|blob)\/main\//)[1])
        .filter((file) => !fs.existsSync(path.join(__dirname, '..', file)))
    expect(missing).toEqual([])
})
