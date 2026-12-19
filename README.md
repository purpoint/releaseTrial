# ReleaseTrial

ReleaseTrial shows which deployments happened in the hour before an incident.

## Code0 usage

### 1. Traced the health endpoint

I asked Code0 to trace `GET /api/health`. It pointed me to
`server/index.js` and explained how Express matches the request and
returns JSON. I read the handler myself and ran `curl -i` to verify
that the endpoint returned HTTP 200, a JSON content type, and
`{"ok":true}`.

### 2. Traced and verified a deployment save

I asked Code0 to trace the Save deployment button. It pointed me to
`client/src/DeploymentForm.jsx`, `client/vite.config.js`, and
`server/index.js`. It explained how the form converts local time to UTC,
how Vite forwards the request to Express, and where `insertOne` saves
the deployment.

I submitted `v1.4.3-rc` for `checkout-api` in staging through the browser.
The form showed a success message, and I used `mongosh` to verify that
MongoDB stored the version, service, environment, and deployment time
as `ISODate('2026-12-19T09:43:00.000Z')`.