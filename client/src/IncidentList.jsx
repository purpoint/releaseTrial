import { useEffect, useState } from 'react';

const utcFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'medium',
  timeZone: 'UTC',
});

function formatUtc(timestamp) {
  return `${utcFormatter.format(new Date(timestamp))} UTC`;
}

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
  const [listError, setListError] = useState('');
  const [detailError, setDetailError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    getJson('/api/incidents', controller.signal)
      .then((records) => {
        setIncidents(records);
        setListError('');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setListError(error.message);
        }
      });

    return () => controller.abort();
  }, [revision]);

  async function openIncident(id) {
    setLoading(true);
    setDetailError('');
    setInvestigation(null);

    try {
      const result = await getJson(`/api/incidents/${id}`);
      setInvestigation(result);
    } catch (error) {
      setDetailError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="investigation-grid">
      <div>
        <h3>Incidents</h3>
        {listError && <p role="alert">{listError}</p>}
        {incidents === null && !listError && <p>Loading incidents…</p>}
        {incidents?.length === 0 && <p>No incidents reported yet.</p>}

        <ul className="incident-list">
          {incidents?.map((incident) => (
            <li key={incident._id}>
              <button
                type="button"
                className="incident-button"
                disabled={loading}
                aria-pressed={investigation?.incident._id === incident._id}
                onClick={() => openIncident(incident._id)}
              >
                <strong>{incident.title}</strong>
                <span>{incident.service} · {incident.environment}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="investigation-detail" aria-live="polite">
        {detailError && <p role="alert">{detailError}</p>}
        {loading && <p>Loading candidate deployments…</p>}
        {!investigation && !loading && !detailError && (
          <p>Select an incident to see candidate deployments.</p>
        )}

        {investigation && (
          <>
            <h3>{investigation.incident.title}</h3>
            <p className="detail-meta">
              Started{' '}
              <time dateTime={investigation.incident.startedAt}>
                {formatUtc(investigation.incident.startedAt)}
              </time>
            </p>

            <h4>Candidate deployments</h4>
            {investigation.candidates.length === 0 ? (
              <p>No matching deployments in the hour before this incident.</p>
            ) : (
              <ol className="candidate-list">
                {investigation.candidates.map((deployment) => (
                  <li key={deployment._id}>
                    <div>
                      <strong>{deployment.version}</strong>
                      <time dateTime={deployment.deployedAt}>
                        {formatUtc(deployment.deployedAt)}
                      </time>
                    </div>
                    <span className="time-gap">
                      {deployment.minutesBefore < 1
                        ? '<1 min before'
                        : `${Number(deployment.minutesBefore.toFixed(2))} min before`}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </div>
  );
}