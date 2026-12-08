import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../api/client.js';
import ParcelCard from '../components/ParcelCard.jsx';

const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/parcels/my', { token });
        if (!ignore) setParcels(res.data);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!ignore) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  // Cancel -> PATCH, then replace only that parcel in state (no full re-fetch)
  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;
    setActionMsg('');
    try {
      const res = await apiRequest(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((p) => (p._id === res.data._id ? res.data : p)));
      setActionMsg(`Parcel ${trackingId} cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionMsg(err.message);
    }
  };

  // Client-side filtering, derived at render time from the full array
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">My Parcels</h1>
        <div className="page-actions">
          <label className="inline-label">
            Status
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              {FILTERS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <Link to="/book" className="btn btn-primary">
            + Book Parcel
          </Link>
        </div>
      </div>

      {actionMsg && <p className="alert alert-info">{actionMsg}</p>}

      {loading && (
        <div className="loader">
          <span className="spinner" /> Loading your parcels…
        </div>
      )}

      {!loading && error && <p className="alert alert-error">{error}</p>}

      {!loading && !error && visible.length === 0 && (
        <div className="empty">
          {parcels.length === 0 ? (
            <>
              No parcels yet. <Link to="/book">Book your first parcel →</Link>
            </>
          ) : (
            `No parcels with status "${filter}".`
          )}
        </div>
      )}

      {!loading && !error && (
        <div className="parcel-grid">
          {visible.map((p) => (
            <ParcelCard
              key={p._id}
              trackingId={p.trackingId}
              destinationCity={p.destinationCity}
              weightKg={p.weightKg}
              serviceType={p.serviceType}
              status={p.status}
              charge={p.charge}
              originHub={p.originHubId ? `${p.originHubId.name}, ${p.originHubId.city}` : undefined}
              createdAt={p.createdAt}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
