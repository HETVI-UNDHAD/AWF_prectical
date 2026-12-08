import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');

  // Load origin hubs from the cached GET /hubs endpoint
  useEffect(() => {
    fetch(`${API_URL}/hubs`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setHubs(data);
          const firstOperational = data.find((h) => h.isOperational);
          if (firstOperational) setOriginHubId(firstOperational._id);
        }
      })
      .catch(() => setError('Failed to load hubs'));
  }, []);

  // Derive estimated charge directly during render (not stored in state)
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    weightKg !== '' && !Number.isNaN(numericWeight) && numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : '__';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Booking failed');
        return;
      }

      setTrackingId(data.trackingId);
      setDestinationCity('');
      setWeightKg('');
    } catch {
      setError('Network error while booking parcel');
    }
  };

  return (
    <div className="container">
      <h2>Book Parcel</h2>
      {error && <p className="error-msg">{error}</p>}

      <div className="book-grid">
        {/* Left column: Booking form with hub radio cards */}
        <form onSubmit={handleSubmit} className="card form">
          <div className="field">
            <span>Origin Hub</span>
            <div className="hub-list">
              {hubs.map((hub) => {
                const disabled = !hub.isOperational;
                const isSelected = originHubId === hub._id;
                return (
                  <label
                    key={hub._id}
                    className={`hub-card ${isSelected ? 'selected' : ''} ${
                      disabled ? 'disabled' : ''
                    }`}
                  >
                    <div className="hub-card-left">
                      <input
                        type="radio"
                        name="originHub"
                        value={hub._id}
                        checked={isSelected}
                        disabled={disabled}
                        onChange={(e) => setOriginHubId(e.target.value)}
                        required
                      />
                      <div>
                        <strong>{hub.name}</strong>
                        <span className="hub-sub">
                          {hub.city} - {hub.pincode}
                        </span>
                      </div>
                    </div>
                    {disabled && <span className="badge-down">Not operational</span>}
                  </label>
                );
              })}
            </div>
          </div>

          <label className="field">
            Destination City
            <input
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Pune"
              required
            />
          </label>

          <label className="field">
            Weight (kg)
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="0.1 - 30"
              required
            />
          </label>

          <label className="field">
            Service Type
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>

          <button type="submit" className="btn-primary">
            Book Parcel
          </button>
        </form>

        {/* Right column: Dark navy charge summary and booking confirmation */}
        <div>
          <div className="estimate-panel">
            <p className="estimate-label">Live Fare Preview</p>
            <p className="estimate-amount">Estimated charge: ₹{estimatedCharge}</p>
            <div className="formula-list">
              <span>Base + weight: 50 + 20 × weight</span>
              <span>Express multiplier: × 1.5</span>
              <span>Rounding: Math.round</span>
            </div>
          </div>

          {trackingId && (
            <div className="booking-success-box">
              <div>Parcel booked successfully!</div>
              <div>
                Tracking ID: <span className="tracking-mono">{trackingId}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
