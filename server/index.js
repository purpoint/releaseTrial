const express = require('express');

const app = express();

app.get('/api/health', (_request, response) => {
  response.json({ ok: true });
});

app.listen(3001, '127.0.0.1', () => {
  console.log('ReleaseTrial API is running on port 3001');
});