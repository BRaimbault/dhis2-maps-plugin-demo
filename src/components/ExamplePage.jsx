import i18n from '@dhis2/d2-i18n'
import PropTypes from 'prop-types'
import React from 'react'
import classes from './ExamplePage.module.css'

const CODE_URL =
    'https://github.com/BRaimbault/dhis2-maps-plugin-demo/blob/main/src/examples'

// The frame of an example: three lines on what it shows, what the app does
// and what the plugin does, a link to its code, its content
export const ExamplePage = ({ title, description, file, children }) => (
    <article className={classes.page}>
        <header className={classes.header}>
            <h1 className={classes.title}>{title}</h1>
            <a
                className={classes.codeLink}
                href={`${CODE_URL}/${file}`}
                target="_blank"
                rel="noreferrer"
            >
                {i18n.t('Code')}
            </a>
        </header>
        <div className={classes.description}>
            {description.map((line) => (
                <p key={line} className={classes.line}>
                    {line}
                </p>
            ))}
        </div>
        {children}
    </article>
)

ExamplePage.propTypes = {
    children: PropTypes.node.isRequired,
    description: PropTypes.arrayOf(PropTypes.string).isRequired,
    file: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
}
