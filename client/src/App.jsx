import DeploymentForm from './DeploymentForm.jsx';
import IncidentList from './IncidentList.jsx';

function App() {
  return (
    <main>
      <h1>ReleaseTrial</h1>
      <p>Find deployments that happened in the hour before an incident.</p>

      <section>
        <h2>Deployments</h2>
        <DeploymentForm />
      </section>

      <section>
        <h2>Incidents</h2>
        <IncidentList />
      </section>
    </main>
  );
}

export default App;