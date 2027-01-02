import { useState } from 'react';
import Dashboard from './Dashboard';
import NewMeeting from './NewMeeting';


const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message);
      localStorage.setItem('token', data.token);
      setToken(data.token);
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
    <form onSubmit={handleLogin}>
      <h2>Login</h2>
      <input type="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <button>Login</button>
      {error && <p>{error}</p>}
    </form>
  );
}