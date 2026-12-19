import { useState } from 'react';
import IncidentList from './IncidentList.jsx';
import RecordForm from './RecordForm.jsx';

function App() {
  const [incidentRevision, setIncidentRevision] = useState(0);

  return (
    <main>
      <h1>ReleaseTrial</h1>
      <p>Find deployments that happened in the hour before an incident.</p>

      <section>
        <h2>Deployments</h2>
        <RecordForm kind="deployment" />
      </section>

      <section>
        <h2>Report an incident</h2>
        <RecordForm
          kind="incident"
          onSaved={() => setIncidentRevision((value) => value + 1)}
        />
      </section>

      <section>
        <h2>Incidents</h2>
        <IncidentList revision={incidentRevision} />
      </section>
    </main>
  );
}

export default App;