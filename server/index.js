const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());
const services = ['checkout-api', 'payments-api', 'catalog-api'];
const environments = ['production', 'staging'];

app.get('/api/health', (_request, response) => {
  response.json({ ok: true });
});

const client = new MongoClient('mongodb://127.0.0.1:27017', {
  serverSelectionTimeoutMS: 5000,
});
const db = client.db('releasetrail');

app.post('/api/deployments', async (request, response) => {
  const { service, environment, version, deployedAt } = request.body ?? {};
  const deploymentTime = new Date(deployedAt);

  if (!services.includes(service) || !environments.includes(environment)) {
    return response.status(400).json({ error: 'Choose a valid service and environment.' });
  }

  if (typeof version !== 'string' || !version.trim()) {
    return response.status(400).json({ error: 'Version is required.' });
  }

  if (
    typeof deployedAt !== 'string' ||
    Number.isNaN(deploymentTime.getTime()) ||
    deploymentTime.toISOString() !== deployedAt
  ) {
    return response.status(400).json({ error: 'Use a UTC timestamp such as 2026-12-19T14:02:00.000Z.' });
  }

  const deployment = {
    service,
    environment,
    version: version.trim(),
    deployedAt: deploymentTime,
  };

  const result = await db.collection('deployments').insertOne(deployment);
  response.status(201).json({ ...deployment, _id: result.insertedId });
});

app.post('/api/incidents', async (request, response) => {
  const { title, service, environment, startedAt } = request.body ?? {};
  const startTime = new Date(startedAt);

  if (typeof title !== 'string' || !title.trim()) {
    return response.status(400).json({ error: 'Incident title is required.' });
  }

  if (!services.includes(service) || !environments.includes(environment)) {
    return response.status(400).json({ error: 'Choose a valid service and environment.' });
  }

  if (
    typeof startedAt !== 'string' ||
    Number.isNaN(startTime.getTime()) ||
    startTime.toISOString() !== startedAt
  ) {
    return response.status(400).json({ error: 'Use a UTC timestamp such as 2026-12-19T14:10:00.000Z.' });
  }

  const incident = {
    title: title.trim(),
    service,
    environment,
    startedAt: startTime,
  };

  const result = await db.collection('incidents').insertOne(incident);
  response.status(201).json({ ...incident, _id: result.insertedId });
});

app.get('/api/incidents', async (_request, response) => {
  const incidents = await db.collection('incidents')
    .find({})
    .sort({ startedAt: -1, _id: -1 })
    .toArray();

  response.json(incidents);
});

app.get('/api/incidents/:id', async (request, response) => {
  const { id } = request.params;

  if (!ObjectId.isValid(id)) {
    return response.status(400).json({ error: 'Invalid incident ID.' });
  }

  const incident = await db.collection('incidents').findOne({
    _id: new ObjectId(id),
  });

  if (!incident) {
    return response.status(404).json({ error: 'Incident not found.' });
  }

  const incidentTime = incident.startedAt.getTime();
  const windowStart = new Date(incidentTime - 60 * 60 * 1000);

  const deployments = await db.collection('deployments')
    .find({
      service: incident.service,
      environment: incident.environment,
      deployedAt: {
        $gte: windowStart,
        $lt: incident.startedAt,
      },
    })
    .sort({ deployedAt: -1, _id: -1 })
    .toArray();

  const candidates = deployments.map((deployment) => ({
    ...deployment,
    minutesBefore: (incidentTime - deployment.deployedAt.getTime()) / 60_000,
  }));

  response.json({ incident, candidates });
});

async function start() {
  try {
    await client.connect();
    await db.command({ ping: 1 });
    console.log('Connected to MongoDB');

    app.listen(3001, '127.0.0.1', () => {
      console.log('ReleaseTrial API is running on port 3001');
    });
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    await client.close();
    process.exitCode = 1;
  }
}

start();