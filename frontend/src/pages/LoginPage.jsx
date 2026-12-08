import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Redirect already-logged-in users away from the login screen
  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setError('');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? { name, email, password, phone } : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Authentication failed');
        return;
      }

      if (isRegister) {
        setIsRegister(false);
        setMessage('Registration successful. Please sign in.');
        return;
      }

      login({ token: data.token, role: data.role, customer: data.customer });
      navigate(data.role === 'agent' ? '/agent' : '/my-parcels');
    } catch {
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-shell">
        {/* Left branding panel */}
        <div className="auth-hero">
          <span className="auth-pill">Courier Platform</span>
          <h1>SwiftParcel</h1>
          <p className="auth-subtitle">
            Book shipments in seconds and follow every delivery milestone from pickup to doorstep.
          </p>
          <ul className="auth-highlights">
            <li>Live fare preview before booking</li>
            <li>Real-time operational hub selection</li>
            <li>4-step parcel progress tracking</li>
          </ul>
        </div>

        {/* Right login / register card */}
        <div className="auth-form-panel">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${!isRegister ? 'active' : ''}`}
              onClick={() => switchMode(false)}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${isRegister ? 'active' : ''}`}
              onClick={() => switchMode(true)}
            >
              Register
            </button>
          </div>

          <h2>{isRegister ? 'Create Customer Account' : 'Welcome Back'}</h2>
          <p className="auth-hint">
            {isRegister
              ? 'Register as a customer to book and track parcels.'
              : 'Enter your email and password to continue.'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {message && <div className="alert alert-success">{message}</div>}

          <form onSubmit={handleSubmit} className="form">
            {isRegister && (
              <div className="auth-row">
                <label className="field">
                  Full Name
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Hetvi Patel"
                    required
                  />
                </label>
                <label className="field">
                  Phone
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                  />
                </label>
              </div>
            )}

            <label className="field">
              Email Address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label className="field">
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>

            <button type="submit" className="btn-primary auth-submit">
              {isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
