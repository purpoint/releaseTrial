# ReleaseTrial

ReleaseTrial helps on-call engineers see which deployments happened shortly before an incident. Record deployments, report an incident, and open it to see candidate deployments for the same service and environment.

## Demo

![ReleaseTrial investigation showing two candidate deployments](docs/demo.png)

After loading the demo data, open **Checkout requests failing**. The incident started at **14:10 UTC** for `checkout-api` in `production`.

| Deployment | Time (UTC) | Expected result |
| --- | --- | --- |
| `v1.4.2` | 14:02:00.000 | Included, 8 minutes before |
| `v1.4.1-boundary` | 13:10:00.000 | Included, exactly 60 minutes before |
| `v1.4.0-too-early` | 13:09:59.999 | Excluded, one millisecond outside the window |
| `v1.4.3-at-start` | 14:10:00.000 | Excluded, at the incident start |
| `v1.4.4-staging` | 14:05:00.000 | Excluded, different environment |

The investigation shows the two matches in newest-first order. These deployments are leads for investigation. Establishing the cause takes additional evidence.

## Setup

### Requirements

- Node.js 22.12 or newer and npm
- Docker with the Docker engine running

Clone the repository and install the frontend and backend dependencies:

```bash
git clone https://github.com/purpoint/releaseTrial.git
cd releaseTrial
npm ci --prefix server
npm ci --prefix client
```

Start a local MongoDB 7.0 container. The named volume keeps the database across container restarts.

```bash
docker run -d --name releasetrial-mongo7 \
  -p 127.0.0.1:27017:27017 \
  -v releasetrial-mongo7-data:/data/db \
  mongo:7.0
```

If you already created this container and it is stopped, use `docker start releasetrial-mongo7`. If it’s running, go straight to the readiness check:

```bash
docker exec releasetrial-mongo7 mongosh --quiet --eval 'db.runCommand({ ping: 1 })'
```

MongoDB is ready when this returns `{ ok: 1 }`.

### Load the demo and run the app

From the repository root, run these in the first terminal:

```bash
cd server
npm run seed
npm start
```

The seed command adds missing demo records. You can run it again without adding duplicate demo records. Keep the API running on port `3001`.

In a second terminal, from the repository root:

```bash
cd client
npm run dev
```

Open the **Local** URL printed by Vite, usually [http://localhost:5173](http://localhost:5173/). Select **Checkout requests failing** under **Investigations** to see the demo.

## Architecture

- **React** renders the deployment form, incident form, incident list, and investigation panel. Both forms use the same `RecordForm` component.
- **Vite** serves the frontend during development and forwards `/api` requests to Express on port `3001`.
- **Express on Node.js** validates requests, saves records, and queries MongoDB when an incident is opened.
- **MongoDB** stores `deployments` and `incidents` in the `releasetrail` database. A deployment has a service, environment, version, and deployment time. An incident has a title, service, environment, and start time.

The forms accept local date and time, then send a UTC timestamp to Express. MongoDB stores the timestamps as dates. The investigation displays them in UTC.

The candidate query matches the incident’s **service** and **environment**. It includes deployments starting exactly 60 minutes before the incident and excludes deployments at or after the incident start. It sorts candidates newest first and calculates how many minutes before the incident each deployment occurred.

### API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that Express responds |
| POST | `/api/deployments` | Save a deployment |
| POST | `/api/incidents` | Report an incident |
| GET | `/api/incidents` | List saved incidents, newest first |
| GET | `/api/incidents/:id` | Return an incident and its candidate deployments |

Write requests use JSON. Timestamp fields use the UTC format returned by `Date.toISOString()`, such as `2026-12-19T14:10:00.000Z`.

## Verification

I verified that the React production build succeeds:

```bash
npm run build --prefix client
```

To check the running app:

1. Open [the health endpoint](http://127.0.0.1:3001/api/health) and verify it returns `{"ok":true}`.
2. Record a deployment through the browser. In `mongosh`, check the `releasetrail.deployments` collection for the version you submitted.
3. Report an incident in the browser and verify it appears in the incident list without a page refresh.
4. Open the seeded checkout incident and compare the candidates and their order against the demo table.
5. Open an incident for a service and environment with no deployments in its preceding hour. Verify that the app displays the empty result message.

I also sent a deployment request without a version and confirmed that the API returned `400 Bad Request` with `Version is required.`

## Code0 usage

### 1. Traced the health endpoint

I asked Code0 to trace `GET /api/health`. It pointed me to `server/index.js` and explained how Express matches the request and returns JSON. I read the handler myself and used `curl -i` to verify the HTTP 200 response, JSON content type, and `{"ok":true}` body.

### 2. Traced and verified a deployment save

I asked Code0 to trace the Save deployment button. It identified `client/src/DeploymentForm.jsx`, `client/vite.config.js`, and `server/index.js`. It explained how the form converted local time to UTC, how Vite forwarded the request, and where Express called `insertOne`. The deployment form was later refactored into the shared `RecordForm.jsx` component.

I submitted `v1.4.3-rc` for `checkout-api` in staging through the browser. After seeing the success message, I queried MongoDB directly with `mongosh`. I confirmed the version, service, and environment, and saw the timestamp stored as `ISODate('2026-12-19T09:43:00.000Z')`.

### 3. Reviewed and tested the matching window

I asked Code0 to explain the time and environment filters in `GET /api/incidents/:id`. It explained why the lower time boundary is inclusive and the incident start is exclusive. It suggested testing a deployment one millisecond before the lower boundary.

I saved a production deployment at `13:09:59.999Z` and requested the investigation again with `curl`. The API still returned only `v1.4.2` at 8 minutes before and `v1.4.1-boundary` at 60 minutes before. I also verified that a deployment at the incident start and a staging deployment inside the window were excluded.

## Known limitations

ReleaseTrial is a local, single-workspace demo. It uses manual entry, a fixed service and environment list, and a fixed 60-minute investigation window. The incident list is designed for a small demo dataset.