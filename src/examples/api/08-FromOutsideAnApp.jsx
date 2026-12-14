import i18n from '@dhis2/d2-i18n'
import React from 'react'
import { ExamplePage } from '../../components/ExamplePage.jsx'
import classes from '../examples.module.css'

const INSIDE_CODE = `import { useDataQuery } from '@dhis2/app-runtime'

const BOUNDARIES_QUERY = {
    boundaries: {
        resource: 'organisationUnits.geojson',
        params: { level: 2 },
    },
}

const { data } = useDataQuery(BOUNDARIES_QUERY)
// data.boundaries is a GeoJSON FeatureCollection`

const OUTSIDE_CODE = `const response = await fetch(
    'https://dhis2.example.org/api/organisationUnits.geojson?level=2',
    { headers: { Authorization: \`ApiToken \${token}\` } }
)
if (!response.ok) {
    throw new Error(\`DHIS2 answered \${response.status}\`)
}
const boundaries = await response.json()`

const TOKENS_DOCS_URL =
    'https://docs.dhis2.org/en/use/user-guides/dhis-core-version-master/working-with-your-account/personal-access-tokens.html'
const SETTINGS_DOCS_URL =
    'https://docs.dhis2.org/en/use/user-guides/dhis-core-version-master/configuring-the-system/system-settings.html'

export const FromOutsideAnApp = () => (
    <ExamplePage
        title={i18n.t('From outside an app')}
        description={[
            i18n.t(
                'The same requests from a web page or a server that is not a DHIS2 app.'
            ),
            i18n.t(
                'Inside an App Platform app, useDataQuery signs in and knows the server address. Outside, the code does both.'
            ),
            i18n.t(
                'The server accepts a personal access token, and pages on another domain only if it allows that domain.'
            ),
        ]}
        file="api/08-FromOutsideAnApp.jsx"
    >
        <section className={classes.section}>
            <h2 className={classes.sectionTitle}>
                {i18n.t('Inside a DHIS2 app')}
            </h2>
            <p className={classes.hint}>
                {i18n.t(
                    'Every page of this app sends its requests this way. The server address, the API version and the sign-in come from the App Platform.'
                )}
            </p>
            <pre className={classes.code}>{INSIDE_CODE}</pre>
        </section>
        <section className={classes.section}>
            <h2 className={classes.sectionTitle}>
                {i18n.t('Outside a DHIS2 app')}
            </h2>
            <ul className={classes.list}>
                <li>
                    {i18n.t(
                        'A user creates a personal access token in their profile, with an expiry date, the HTTP methods it allows, and optionally the IP addresses or websites it may be used from.'
                    )}{' '}
                    <a href={TOKENS_DOCS_URL} target="_blank" rel="noreferrer">
                        {i18n.t('Personal access tokens')}
                    </a>
                </li>
                <li>
                    {i18n.t(
                        'Requests send it in the Authorization header. The token acts as its user, with the same org units and authorities.'
                    )}
                </li>
                <li>
                    {i18n.t(
                        'A page in a browser on another domain also needs that domain in the CORS allowlist, in System settings, Access.'
                    )}{' '}
                    <a
                        href={SETTINGS_DOCS_URL}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {i18n.t('System settings')}
                    </a>
                </li>
                <li>
                    {i18n.t(
                        'Keep the token on a server when you can: in a page, anyone who opens it can read the token.'
                    )}
                </li>
            </ul>
            <pre className={classes.code}>{OUTSIDE_CODE}</pre>
        </section>
    </ExamplePage>
)
