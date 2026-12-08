import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../api/client.js';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// Lazy-loaded (React.lazy in App.jsx) -> separate bundle chunk
export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const handleError = (err) => {
    if (err.status === 401) {
      logout();
      navigate('/');
      return;
    }
    setMsg(err.message);
  };

  useEffect(() => {
    Promise.all([apiRequest('/parcels', { token }), apiRequest('/hubs')])
      .then(([p, h]) => {
        setParcels(p.data);
        setHubs(h.data);
      })
      .catch(handleError)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const advance = async (parcel) => {
    try {
      const res = await apiRequest(`/parcels/${parcel._id}/status`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((p) => (p._id === res.data._id ? res.data : p)));
      setMsg(`${parcel.trackingId} → ${res.data.status}`);
    } catch (err) {
      handleError(err);
    }
  };

  const toggleHub = async (hub) => {
    try {
      const res = await apiRequest(`/hubs/${hub._id}`, { method: 'PATCH', token });
      setHubs((prev) => prev.map((h) => (h._id === res.data._id ? res.data : h)));
      setMsg(res.message);
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <div>
      <h1 className="page-title">Agent Panel</h1>
      <p className="muted">Update parcel status (forward only) and manage hub availability.</p>
      {msg && <p className="alert alert-info">{msg}</p>}
      {loading && <div className="loader"><span className="spinner" /> Loading…</div>}

      {!loading && (
        <div className="agent-grid">
          <section className="card">
            <h2>Parcel status updates</h2>
            {parcels.length === 0 ? (
              <p className="muted">No parcels yet.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>To</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {parcels.map((p) => {
                    const idx = FLOW.indexOf(p.status);
                    const next = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
                    return (
                      <tr key={p._id}>
                        <td className="mono">{p.trackingId}</td>
                        <td>{p.destinationCity}</td>
                        <td>
                          <span className={`status-text s-${p.status}`}>{p.status}</span>
                        </td>
                        <td className="right">
                          {next ? (
                            <button className="btn btn-sm btn-primary" onClick={() => advance(p)}>
                              → {next}
                            </button>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          <section className="card">
            <h2>Hubs</h2>
            <ul className="hub-list">
              {hubs.map((h) => (
                <li key={h._id}>
                  <div>
                    <strong>{h.name}</strong>
                    <small className="muted"> {h.city} · {h.pincode}</small>
                  </div>
                  <button
                    className={`btn btn-sm ${h.isOperational ? 'btn-success' : 'btn-ghost'}`}
                    onClick={() => toggleHub(h)}
                  >
                    {h.isOperational ? 'Operational' : 'Closed'}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
