import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../api/client.js';

const homeFor = (role) => (role === 'agent' ? '/agent' : '/my-parcels');

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to={homeFor(role)} replace />;

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const body =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password, phone: form.phone || undefined };
      const res = await apiRequest(`/auth/${mode}`, { method: 'POST', body });
      login(res.data.customer, res.data.token);
      navigate(homeFor(res.data.customer.role));
    } catch (err) {
      setError(err.errors ? err.errors.join(', ') : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <section className="hero">
        <h1>Ship smarter with SwiftParcel</h1>
        <p>Book parcels in seconds, track every step from hub to doorstep, and never lose an update again.</p>
        <ul className="hero-points">
          <li>⚡ Express delivery across Gujarat</li>
          <li>📍 Live status from booked to delivered</li>
          <li>💸 Transparent pricing: ₹50 + ₹20/kg</li>
        </ul>
      </section>

      <form className="card auth-card" onSubmit={handleSubmit}>
        <div className="tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>
            Login
          </button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>
            Register
          </button>
        </div>

        {mode === 'register' && (
          <label>
            Full name
            <input name="name" value={form.name} onChange={update} required placeholder="Riya Patel" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={update} required placeholder="you@example.com" />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={update} required minLength={6} placeholder="••••••" />
        </label>
        {mode === 'register' && (
          <label>
            Phone (optional)
            <input name="phone" value={form.phone} onChange={update} pattern="[0-9]{10}" placeholder="10-digit mobile" />
          </label>
        )}

        {error && <p className="alert alert-error">{error}</p>}

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}
        </button>
      </form>
    </div>
  );
}
