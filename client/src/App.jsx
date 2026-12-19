import DeploymentForm from './DeploymentForm.jsx';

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
        <p>No incidents reported yet.</p>
      </section>
    </main>
  );
}

export default App;