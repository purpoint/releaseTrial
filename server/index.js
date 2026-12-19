const express = require('express');
const { MongoClient } = require('mongodb');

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