import { useState } from 'react';
import './JobCard.css'; 

const BASE_URL = 'https://botfilter-h5ddh6dye8exb7ha.centralus-01.azurewebsites.net';

export default function JobCard({ job, candidate }) {
  const [repoUrl, setRepoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null); 
  const [message, setMessage] = useState('');

  const handleSubmit = async () => {
    if (!repoUrl.trim()) return;

    setIsSubmitting(true);
    setStatus(null);
    setMessage('');

    try {
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/api/candidate/apply-to-job`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uuid: candidate.uuid,
          jobId: job.id,
          candidateId: candidate.candidateId,
          applicationId: candidate.applicationId,
          repoUrl: repoUrl.trim()
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null); 
        throw new Error(errorData?.message || `Error en la solicitud (Status: ${response.status})`);
      }

      const data = await response.json();
      
      if (data.ok) {
        setStatus('success');
        setMessage('¡Postulación enviada con éxito!');
      } else {
        throw new Error('La respuesta no fue exitosa.');
      }

    } catch (error) {
      setStatus('error');
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const btnClass = status === 'success' ? 'submit-btn success' : 'submit-btn primary';

  return (
    <div className="job-card">
      <h3 className="job-title">{job.title}</h3>
      <p className="job-id">ID de posición: {job.id}</p>
      
      <div className="form-group">
        <label htmlFor={`repo-${job.id}`} className="form-label">
          URL de tu repositorio de GitHub:
        </label>
        
        <input 
          id={`repo-${job.id}`}
          type="url" 
          placeholder="https://github.com/tu-usuario/tu-repo"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          disabled={isSubmitting || status === 'success'}
          className="repo-input"
        />
        
        <button 
          onClick={handleSubmit} 
          disabled={!repoUrl || isSubmitting || status === 'success'}
          className={btnClass}
        >
          {isSubmitting ? 'Enviando postulación...' : (status === 'success' ? 'Aplicado ✔️' : 'Submit')}
        </button>
      </div>

      {status === 'success' && (
        <div className="feedback-msg success">
          {message}
        </div>
      )}
      
      {status === 'error' && (
        <div className="feedback-msg error">
          <strong>Error al enviar:</strong> {message}
        </div>
      )}
    </div>
  );
}