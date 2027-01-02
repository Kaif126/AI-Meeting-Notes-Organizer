import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export default function MeetingDetails({ id }) {
  const [meeting, setMeeting] = useState(null);
  const [error, setError] = useState('');

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  };

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API}/meetings/${id}`, { headers });
        const data = await res.json();
        if (!res.ok) return setError(data.message);
        setMeeting(data);
      } catch {
        setError('Cannot reach the server');
      }
    }
    load();
  }, [id]);

  async function toggle(task) {
    setError('');
    const status = task.status === 'done' ? 'todo' : 'done';
    try {
      const res = await fetch(`${API}/tasks/${task.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status }),
      });
      if (!res.ok) return setError('Could not update the task');
      setMeeting((old) => ({
        ...old,
        tasks: old.tasks.map((t) => (t.id === task.id ? { ...t, status } : t)),
      }));
    } catch {
      setError('Cannot reach the server');
    }
  }

  if (!meeting) return <p>{error || 'Loading...'}</p>;

  return (
    <div>
      <h3>{meeting.title}</h3>
      <p>{meeting.summary}</p>
      {error && <p>{error}</p>}
      {meeting.tasks.map((task) => (
        <label key={task.id} style={{ display: 'block' }}>
          <input type="checkbox" checked={task.status === 'done'}
            onChange={() => toggle(task)} />
          {task.title} | {task.assignee_name || 'Unassigned'} | {task.due_date || 'No date'}
        </label>
      ))}
    </div>
  );
}