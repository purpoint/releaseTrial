import { useEffect, useState } from 'react';

async function getJson(path, signal) {
  const response = await fetch(path, { signal });

  if (!response.ok) {
    throw new Error(`Could not load data (HTTP ${response.status}).`);
  }

  return response.json();
}

export default function IncidentList({ revision }) {
  const [incidents, setIncidents] = useState(null);
  const [investigation, setInvestigation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    getJson('/api/incidents', controller.signal)
      .then(setIncidents)
      .catch((failure) => {
        if (failure.name !== 'AbortError') {
          setError(failure.message);
        }
      });

    return () => controller.abort();
  }, [revision]);

  async function openIncident(id) {
    setLoading(true);
    setError('');
    setInvestigation(null);

    try {
      const result = await getJson(`/api/incidents/${id}`);
      setInvestigation(result);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {incidents === null && !error && <p>Loading incidents…</p>}
      {incidents?.length === 0 && <p>No incidents reported yet.</p>}

      {incidents?.length > 0 && (
        <ul>
          {incidents.map((incident) => (
            <li key={incident._id}>
              <button disabled={loading} onClick={() => openIncident(incident._id)}>
                {incident.title}
              </button>
              {' — '}{incident.service} · {incident.environment}
            </li>
          ))}
        </ul>
      )}

      {loading && <p>Loading candidate deployments…</p>}

      {investigation && (
        <div>
          <h3>Candidate deployments for {investigation.incident.title}</h3>

          {investigation.candidates.length === 0 ? (
            <p>No matching deployments in the hour before this incident.</p>
          ) : (
            <ul>
              {investigation.candidates.map((deployment) => (
                <li key={deployment._id}>
                  <strong>{deployment.version}</strong>
                  {' — '}{Number(deployment.minutesBefore.toFixed(2))} min before
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}