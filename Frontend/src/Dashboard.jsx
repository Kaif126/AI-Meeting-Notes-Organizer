import { useState, useEffect } from 'react';
import MeetingDetails from './MeetingDetails';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export default function Dashboard({ refresh }) {
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(null);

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
          <li key={m.id}>
            <button onClick={() => setSelectedId(m.id)}>{m.title}</button>
          </li>
        ))}
      </ul>
      {selectedId && <MeetingDetails key={selectedId} id={selectedId} />}
    </div>
  );
}