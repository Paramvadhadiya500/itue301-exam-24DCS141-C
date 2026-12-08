import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../api/client.js';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Controlled inputs
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);

  // Derived during render (NOT stored in state): charge = (50 + 20 × kg) × 1.5 if express
  const weight = parseFloat(weightKg);
  const estimate =
    weight > 0 ? Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1)) : 0;

  useEffect(() => {
    apiRequest('/hubs')
      .then((res) => setHubs(res.data))
      .catch(() => setError('Could not load hubs.'))
      .finally(() => setHubsLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBooked(null);
    setSubmitting(true);
    try {
      const res = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: weight, serviceType },
      });
      setBooked(res.data);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.errors ? err.errors.join(', ') : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-narrow">
      <h1 className="page-title">Book a Parcel</h1>

      {booked && (
        <div className="alert alert-success">
          ✅ Parcel booked! Tracking ID: <strong className="mono">{booked.trackingId}</strong> · Charge ₹
          {booked.charge}. <Link to="/my-parcels">View my parcels →</Link>
        </div>
      )}

      <form className="card form-grid" onSubmit={handleSubmit}>
        <label>
          Origin hub
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required disabled={hubsLoading}>
            <option value="">{hubsLoading ? 'Loading hubs…' : 'Select a hub'}</option>
            {hubs.map((h) => (
              <option key={h._id} value={h._id} disabled={!h.isOperational}>
                {h.name} ({h.city}){!h.isOperational ? ' · closed' : ''}
              </option>
            ))}
          </select>
        </label>

        <label>
          Destination city
          <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required placeholder="e.g. Rajkot" />
        </label>

        <label>
          Weight (kg)
          <input
            type="number"
            min="0.1"
            max="30"
            step="0.1"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
            placeholder="0.1 – 30"
          />
        </label>

        <fieldset className="service-options">
          <legend>Service type</legend>
          {['standard', 'express'].map((t) => (
            <label key={t} className={`radio-card ${serviceType === t ? 'selected' : ''}`}>
              <input type="radio" name="serviceType" value={t} checked={serviceType === t} onChange={(e) => setServiceType(e.target.value)} />
              <span className="capitalize">{t}</span>
              <small>{t === 'express' ? '1.5× price, faster' : 'Regular delivery'}</small>
            </label>
          ))}
        </fieldset>

        <div className="estimate">
          Estimated charge: <strong>₹{estimate}</strong>
        </div>

        {error && <p className="alert alert-error">{error}</p>}

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Booking…' : 'Book Parcel'}
        </button>
      </form>
    </div>
  );
}
