import { useState } from 'react';

export default function DeploymentForm() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const deployment = {
        service: fields.get('service'),
        environment: fields.get('environment'),
        version: fields.get('version'),
        deployedAt: new Date(fields.get('deployedAt')).toISOString(),
      };

      const response = await fetch('/api/deployments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deployment),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Could not save the deployment.');
      }

      setMessage(`Saved deployment ${result.version}.`);
      form.reset();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="deployment-form" onSubmit={handleSubmit}>
      <label htmlFor="deployment-service">Service</label>
      <select id="deployment-service" name="service" required defaultValue="">
        <option value="" disabled>Choose a service</option>
        <option value="checkout-api">checkout-api</option>
        <option value="payments-api">payments-api</option>
        <option value="catalog-api">catalog-api</option>
      </select>

      <label htmlFor="deployment-environment">Environment</label>
      <select id="deployment-environment" name="environment" required defaultValue="">
        <option value="" disabled>Choose an environment</option>
        <option value="production">production</option>
        <option value="staging">staging</option>
      </select>

      <label htmlFor="deployment-version">Version</label>
      <input id="deployment-version" name="version" placeholder="v1.4.3-rc" required />

      <label htmlFor="deployment-time">Deployment time (local)</label>
      <input id="deployment-time" name="deployedAt" type="datetime-local" required />

      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save deployment'}
      </button>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}