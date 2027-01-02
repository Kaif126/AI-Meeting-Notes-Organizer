import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export default function Dashboard({ refresh }) {
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadMeetings() {
      try {
        const res = await fetch(`${API}/meetings`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const data = await res.json();
        if (!res.ok) return setError(data.message);
        setMeetings(data);
      } catch {
        setError('Cannot reach the server');
      }
    }
    loadMeetings();
  }, [refresh]);

  return (
    <div>
      <h2>My meetings</h2>
      {error && <p>{error}</p>}
      <ul>
        {meetings.map((m) => (
          <li key={m.id}>{m.title}</li>
        ))}
      </ul>
    </div>
  );
}