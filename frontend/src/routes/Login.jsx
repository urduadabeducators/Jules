import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext';
import { Compass, ShieldCheck } from 'lucide-react';

export default function Login() {
  const { login, register, user } = useApp();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (isRegister) {
      if (!username) {
        setError('Username is required for registration.');
        return;
      }
      const res = await register(username, email, password);
      if (res.success) {
        setSuccess('Registration successful! Redirecting...');
        setTimeout(() => navigate(from, { replace: true }), 1500);
      } else {
        setError(res.error || 'Registration failed. Check password requirements.');
      }
    } else {
      const res = await login(email, password);
      if (res.success) {
        setSuccess('Login successful! Redirecting...');
        setTimeout(() => navigate(from, { replace: true }), 1500);
      } else {
        setError(res.error || 'Invalid credentials. Password must be 6+ chars.');
      }
    }
  };

  return (
    <div style={{
      backgroundColor: '#0B0D17',
      minHeight: '80vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '3rem 2rem',
      color: '#F5F5F7'
    }}>
      <div style={{
        backgroundColor: '#0E111E',
        border: '1px solid rgba(212, 175, 55, 0.15)',
        borderRadius: '4px',
        padding: '3rem 2.5rem',
        width: '100%',
        maxWidth: '450px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <Compass size={50} style={{ color: '#D4AF37', marginBottom: '1rem' }} />
          <h1 style={{ fontFamily: "'Times New Roman', serif", fontSize: '2rem', color: '#D4AF37', margin: '0 0 0.5rem 0' }}>
            {isRegister ? 'Join Veldet' : 'Welcome to Veldet'}
          </h1>
          <p style={{ color: '#A0A5B5', fontSize: '0.9rem', margin: 0 }}>
            {isRegister ? 'Create an account to track your fragrance journey' : 'Sign in to access your luxury orders and sillage history'}
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'rgba(255, 107, 107, 0.1)',
            border: '1px solid rgba(255, 107, 107, 0.3)',
            color: '#FF6B6B',
            padding: '0.8rem',
            borderRadius: '2px',
            marginBottom: '1.5rem',
            fontSize: '0.85rem'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: 'rgba(81, 207, 102, 0.1)',
            border: '1px solid rgba(81, 207, 102, 0.3)',
            color: '#51CF66',
            padding: '0.8rem',
            borderRadius: '2px',
            marginBottom: '1.5rem',
            fontSize: '0.85rem'
          }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          {isRegister && (
            <div>
              <label htmlFor="username" style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.4rem', letterSpacing: '0.05em' }}>Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.8rem',
                  backgroundColor: '#16192B',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#F5F5F7',
                  borderRadius: '2px',
                  boxSizing: 'border-box'
                }}
                placeholder="Enter username"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.4rem', letterSpacing: '0.05em' }}>Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.8rem',
                backgroundColor: '#16192B',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#F5F5F7',
                borderRadius: '2px',
                boxSizing: 'border-box'
              }}
              placeholder="e.g. customer@domain.pk"
            />
          </div>

          <div>
            <label htmlFor="password" style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.4rem', letterSpacing: '0.05em' }}>Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.8rem',
                backgroundColor: '#16192B',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#F5F5F7',
                borderRadius: '2px',
                boxSizing: 'border-box'
              }}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            style={{
              backgroundColor: '#D4AF37',
              color: '#0B0D17',
              border: 'none',
              padding: '1rem',
              fontSize: '0.95rem',
              fontWeight: 'bold',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              borderRadius: '2px',
              marginTop: '1rem'
            }}
          >
            {isRegister ? 'Register Account' : 'Authenticate'}
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: '#A0A5B5' }}>
          {isRegister ? (
            <p>
              Already a member?{' '}
              <button
                onClick={() => setIsRegister(false)}
                style={{ background: 'none', border: 'none', color: '#D4AF37', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline', padding: 0 }}
              >
                Sign In
              </button>
            </p>
          ) : (
            <p>
              New to Veldet?{' '}
              <button
                onClick={() => setIsRegister(true)}
                style={{ background: 'none', border: 'none', color: '#D4AF37', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline', padding: 0 }}
              >
                Create Account
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
