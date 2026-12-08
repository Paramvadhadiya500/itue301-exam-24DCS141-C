// Presentational component: receives data + onCancel callback, never calls the API itself.
const STATUS_COLORS = {
  booked: '#2563eb', // blue
  'in-transit': '#ea580c', // orange
  'out-for-delivery': '#7c3aed', // purple
  delivered: '#16a34a', // green
  cancelled: '#6b7280', // grey
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
  createdAt,
}) {
  const color = STATUS_COLORS[status] || '#6b7280';

  return (
    <article className="parcel-card" style={{ borderTopColor: color }}>
      <div className="parcel-card-head">
        <code className="tracking-id">{trackingId}</code>
        <div className="tags">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={{ backgroundColor: color }}>
            {status}
          </span>
        </div>
      </div>

      <dl className="parcel-details">
        {originHub && (
          <div>
            <dt>From</dt>
            <dd>{originHub}</dd>
          </div>
        )}
        <div>
          <dt>To</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd className="capitalize">{serviceType}</dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd className="charge">₹{charge}</dd>
        </div>
      </dl>

      <div className="parcel-card-foot">
        {createdAt && <small className="muted">Booked {new Date(createdAt).toLocaleString()}</small>}
        {status === 'booked' && (
          <button className="btn btn-danger btn-sm" onClick={() => onCancel(trackingId)}>
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
