import { useState } from 'react';

export default function RecordForm({ kind, onSaved }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const isIncident = kind === 'incident';
  const timeField = isIncident ? 'startedAt' : 'deployedAt';
  const nameField = isIncident ? 'title' : 'version';

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const record = {
        service: fields.get('service'),
        environment: fields.get('environment'),
        [nameField]: fields.get(nameField),
        [timeField]: new Date(fields.get(timeField)).toISOString(),
      };

      const response = await fetch(isIncident ? '/api/incidents' : '/api/deployments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || `Could not save the ${kind}.`);
      }

      setMessage(isIncident ? `Reported incident: ${result.title}.` : `Saved deployment ${result.version}.`);
      form.reset();
      onSaved?.();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="record-form" onSubmit={handleSubmit}>
      <label htmlFor={`${kind}-service`}>Service</label>
      <select id={`${kind}-service`} name="service" required defaultValue="">
        <option value="" disabled>Choose a service</option>
        <option value="checkout-api">checkout-api</option>
        <option value="payments-api">payments-api</option>
        <option value="catalog-api">catalog-api</option>
      </select>

      <label htmlFor={`${kind}-environment`}>Environment</label>
      <select id={`${kind}-environment`} name="environment" required defaultValue="">
        <option value="" disabled>Choose an environment</option>
        <option value="production">production</option>
        <option value="staging">staging</option>
      </select>

      <label htmlFor={`${kind}-name`}>{isIncident ? 'Incident title' : 'Version'}</label>
      <input id={`${kind}-name`} name={nameField} required />

      <label htmlFor={`${kind}-time`}>
        {isIncident ? 'Incident start (local)' : 'Deployment time (local)'}
      </label>
      <input id={`${kind}-time`} name={timeField} type="datetime-local" required />

      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : isIncident ? 'Report incident' : 'Save deployment'}
      </button>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}