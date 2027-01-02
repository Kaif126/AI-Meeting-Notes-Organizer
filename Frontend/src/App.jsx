import { useState } from 'react';
import NewMeeting from './NewMeeting';
import Dashboard from './Dashboard';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [refresh, setRefresh] = useState(0);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const isSignup = mode === 'signup';

  function switchMode() {
    setMode(isSignup ? 'login' : 'signup');
    setError('');
    setMessage('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message);

      if (isSignup) {
        setMode('login');
        setPassword('');
        setMessage('Account created, please log in');
      } else {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setPassword('');
      }
    } catch {
      setError('Cannot reach the server');
    }
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
  }

  if (token) {
    return (
      <div>
        <h2>You are logged in</h2>
        <NewMeeting onSaved={() => setRefresh((n) => n + 1)} />
        <Dashboard refresh={refresh} />
        <button onClick={logout}>Log out</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{isSignup ? 'Sign up' : 'Login'}</h2>
      {isSignup && (
        <input placeholder="Name" value={name}
          onChange={(e) => setName(e.target.value)} />
      )}
      <input type="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <button>{isSignup ? 'Sign up' : 'Login'}</button>
      <button type="button" onClick={switchMode}>
        {isSignup ? 'Back to login' : 'Create account'}
      </button>
      {error && <p>{error}</p>}
      {message && <p>{message}</p>}
    </form>
  );
}