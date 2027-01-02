import { useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export default function NewMeeting({ onSaved }) {
  const [meetingDate, setMeetingDate] = useState('');
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleExtract() {
    setMessage('');
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`${API}/extract`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ notes, meetingDate }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message);
      setResult(data);
    } catch {
      setError('Cannot reach the server');
    } finally {
      setLoading(false);
    }
  }

    function updateTask(index, field, value) {
    const tasks = result.tasks.map((task, i) =>
      i === index ? { ...task, [field]: value } : task
    );
    setResult({ ...result, tasks });
  }

    async function handleSave() {
    if (!title.trim()) return setError('Please give the meeting a title');
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`${API}/meetings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ title, notes, ...result }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message);

      setMessage('Meeting saved');
      onSaved();
      setTitle('');
      setNotes('');
      setMeetingDate('');
      setResult(null);
    } catch {
      setError('Cannot reach the server');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h2>New meeting</h2>
      <input type="date" value={meetingDate}
        onChange={(e) => setMeetingDate(e.target.value)} />
      <textarea rows={8} placeholder="Paste your notes" value={notes}
        onChange={(e) => setNotes(e.target.value)} />
      <button onClick={handleExtract} disabled={loading}>
        {loading ? 'Please wait...' : 'Extract tasks'}
      </button>

      {error && <p>{error}</p>}
      {message && <p>{message}</p>}   

      {result && (
        <div>
          <p>{result.summary}</p>
          <ul>
            {result.tasks.map((task, i) => (
                            <li key={i}>
                <input value={task.title}
                  onChange={(e) => updateTask(i, 'title', e.target.value)} />
                <input placeholder="Unassigned" value={task.who || ''}
                  onChange={(e) => updateTask(i, 'who', e.target.value)} />
                <input type="date" value={task.due_date || ''}
                  onChange={(e) => updateTask(i, 'due_date', e.target.value || null)} />
              </li>
            ))}
          </ul>
            <input placeholder="Meeting title" value={title}
            onChange={(e) => setTitle(e.target.value)} />
          <button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      )}
    </div>
  );
}