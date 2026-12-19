const { MongoClient } = require('mongodb');

const client = new MongoClient('mongodb://127.0.0.1:27017', {
  serverSelectionTimeoutMS: 5000,
});

async function seed() {
  try {
    await client.connect();
    const db = client.db('releasetrail');

    const incident = {
      title: 'Checkout requests failing',
      service: 'checkout-api',
      environment: 'production',
      startedAt: new Date('2026-12-19T14:10:00.000Z'),
    };

    const demoDeployments = [
      ['v1.4.2', 'production', '14:02:00.000'],
      ['v1.4.1-boundary', 'production', '13:10:00.000'],
      ['v1.4.0-too-early', 'production', '13:09:59.999'],
      ['v1.4.3-at-start', 'production', '14:10:00.000'],
      ['v1.4.4-staging', 'staging', '14:05:00.000'],
    ];

    await db.collection('incidents').updateOne(
      incident,
      { $setOnInsert: incident },
      { upsert: true },
    );

    for (const [version, environment, time] of demoDeployments) {
      const deployment = {
        service: 'checkout-api',
        environment,
        version,
        deployedAt: new Date(`2026-12-19T${time}Z`),
      };

      await db.collection('deployments').updateOne(
        deployment,
        { $setOnInsert: deployment },
        { upsert: true },
      );
    }

    console.log('Demo data ready. Open "Checkout requests failing" in ReleaseTrial.');
  } catch (error) {
    console.error('Could not seed demo data:', error.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

seed();