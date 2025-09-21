import React, { useEffect, useState } from 'react'
import { api } from '../data';
import { useLocation, useNavigate } from 'react-router';
import type { RootState, AppDispatch } from '../store';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../reducer';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [message, setMessage] = useState('');
  const dispatch = useDispatch<AppDispatch>();

  const { user, loading, error } = useSelector((state: RootState) => state.auth);

  const navigate = useNavigate()
  const location = useLocation();

  let from = '/home';

  const state = location.state as { from?: Location } | undefined;

  if (state?.from && state.from.pathname !== '/' && state.from.pathname !== null) {
    from = state.from.pathname;
  }
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "register") {
      fetch(`${api}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
        .then(async res => {
          const data = await res.json();
          if (res.ok) {
            dispatch(login({ username, password }));
          } else {
            setMessage(data.message || 'An error occurred.');
          }
        })
        .catch(() => setMessage('Network error.'));
    } else if (mode === "login") {
      dispatch(login({ username, password }));
    }
  };

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--background)',
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: 'var(--card)',
          color: 'var(--card-foreground)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          padding: '2rem',
          minWidth: 320,
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}
      >
        <h2 style={{ textAlign: 'center', color: 'var(--primary)' }}>
          {mode === 'login' ? 'Login' : 'Register'}
        </h2>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
          style={{
            padding: '0.75rem',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border)',
            background: 'var(--input)',
            color: 'var(--foreground)',
            fontSize: '1rem',
          }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{
            padding: '0.75rem',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border)',
            background: 'var(--input)',
            color: 'var(--foreground)',
            fontSize: '1rem',
          }}
        />
        <button
          type="submit"
          style={{
            padding: '0.75rem',
            borderRadius: 'var(--radius)',
            background: 'var(--primary)',
            color: 'var(--primary-foreground)',
            border: 'none',
            fontWeight: 600,
            fontSize: '1rem',
            cursor: 'pointer',
            marginBottom: 4,
          }}
        >
          {mode === 'login' ? 'Login' : 'Register'}
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          style={{
            background: 'none',
            color: 'var(--accent)',
            border: 'none',
            cursor: 'pointer',
            textDecoration: 'underline',
            fontSize: '0.95rem',
          }}
        >
          {mode === 'login' ? 'No account? Register' : 'Already have an account? Login'}
        </button>
        {message && (
          <div style={{ color: 'var(--primary)', textAlign: 'center' }}>{message}</div>
        )}
      </form>
    </div>
  );
}
