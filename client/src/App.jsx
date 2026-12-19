import { useState } from 'react';
import IncidentList from './IncidentList.jsx';
import RecordForm from './RecordForm.jsx';

function App() {
  const [incidentRevision, setIncidentRevision] = useState(0);

  return (
    <main className="workspace">
      <header className="page-header">
        <h1>ReleaseTrial</h1>
        <p>Find deployments that happened in the hour before an incident.</p>
      </header>

      <section className="card investigation-card">
        <h2>Investigations</h2>
        <IncidentList revision={incidentRevision} />
      </section>

      <div className="forms-grid">
        <section className="card">
          <h2>Record a deployment</h2>
          <RecordForm kind="deployment" />
        </section>

        <section className="card">
          <h2>Report an incident</h2>
          <RecordForm
            kind="incident"
            onSaved={() => setIncidentRevision((value) => value + 1)}
          />
        </section>
      </div>
    </main>
  );
}

export default App;