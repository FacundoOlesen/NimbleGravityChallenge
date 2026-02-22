import { useState, useEffect } from 'react';
import JobCard from './JobCard';
import './App.css';

const BASE_URL = 'https://botfilter-h5ddh6dye8exb7ha.centralus-01.azurewebsites.net';
const USER_EMAIL = 'facundoolesen@gmail.com';

function App() {
  const [candidate, setCandidate] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [candidateRes, jobsRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_BASE_URL}/api/candidate/get-by-email?email=${USER_EMAIL}`),
          fetch(`${import.meta.env.VITE_BASE_URL}/api/jobs/get-list`)
        ]);

        if (!candidateRes.ok)
          throw new Error(`Error al obtener datos (Status: ${candidateRes.status})`);
        if (!jobsRes.ok)
          throw new Error(`Error al obtener trabajos (Status: ${jobsRes.status})`);

        const candidateData = await candidateRes.json();
        const jobsData = await jobsRes.json();

        setCandidate(candidateData);
        setJobs(jobsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="loading-state">Cargando datos....</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        <strong>Ocurrió un error:</strong> {error}
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Lista de posiciones abiertas</h1>
        {candidate && (
          <div className="candidate-info">
            Hola, <strong>{candidate.firstName} {candidate.lastName}</strong>
            <br />
            <p>UUID: {candidate.uuid}</p>
            <p>E-Mail: {candidate.email}</p>
          </div>
        )}
      </header>

      <main>
        <h2>Posiciones Abiertas</h2>
        <div className="jobs-container">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              candidate={candidate}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;