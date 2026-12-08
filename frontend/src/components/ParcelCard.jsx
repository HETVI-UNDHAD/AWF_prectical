// Colour map for the status pill badge
const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

// Ordered steps shown on the 4-step progress tracker
const TRACKER_STEPS = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const isCancelled = status === 'cancelled';
  const currentStepIndex = TRACKER_STEPS.indexOf(status);

  return (
    <div className={`parcel-card ${isCancelled ? 'is-cancelled' : ''}`}>
      {/* Top row: tracking ID, optional EXPRESS tag, and coloured status pill */}
      <div className="parcel-top">
        <span className="tracking-mono">{trackingId}</span>
        <div className="parcel-badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: STATUS_COLORS[status] || 'grey' }}
          >
            {status}
          </span>
        </div>
      </div>

      {/* Big destination city */}
      <h3 className="parcel-city">{destinationCity}</h3>

      {/* Weight, service type, and charge in one row */}
      <div className="parcel-meta-row">
        <span>Weight: {weightKg} kg</span>
        <span>Service: {serviceType}</span>
        <span>Charge: ₹{charge}</span>
      </div>

      {/* 4-step progress tracker bar */}
      <div className="tracker">
        {TRACKER_STEPS.map((step, index) => {
          let stepClass = 'tracker-step';
          if (isCancelled) {
            stepClass += ' greyed';
          } else if (index === currentStepIndex) {
            stepClass += ' current';
          } else if (index < currentStepIndex) {
            stepClass += ' done';
          }

          return (
            <div key={step} className={stepClass}>
              <div className="tracker-bar" />
              <span>{step}</span>
            </div>
          );
        })}
      </div>

      {/* Cancel button only when status is booked */}
      {status === 'booked' && (
        <button type="button" className="btn-cancel" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </div>
  );
}
