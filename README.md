# ReleaseTrial

ReleaseTrial shows which deployments happened in the hour before an incident.

## Code0 usage

### 1. Traced the health endpoint

I asked Code0 to trace `GET /api/health`. It pointed me to
`server/index.js` and explained how Express matches the request and
returns JSON. I read the handler myself and ran `curl -i` to verify
that the endpoint returned HTTP 200, a JSON content type, and
`{"ok":true}`.