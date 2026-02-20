import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { workersAPI, bookingsAPI } from '../services/api';

function BookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    workersAPI.getById(id)
      .then((res) => setWorker(res.data))
      .catch(() => setWorker(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await bookingsAPI.create({
        workerId: id,
        selectedTimeSlot,
        date
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container">Loading...</div>;
  if (!worker) return <div className="container"><p style={{ color: '#dc2626' }}>Worker not found.</p></div>;

  const slots = worker.availabilitySlots && worker.availabilitySlots.length ? worker.availabilitySlots : ['9AM-12PM', '2PM-5PM'];

  return (
    <div className="container">
      <h1 className="page-title">Book Worker</h1>
      <div className="card" style={{ maxWidth: '500px' }}>
        <h3>{worker.name}</h3>
        <p className="meta">{worker.skill} • {worker.village}</p>
        <p className="price">₹{worker.pricePerService} per service</p>
        <p className="rating">Rating: {worker.rating}</p>

        <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
          {error && <p style={{ color: '#dc2626', marginBottom: '0.5rem', fontSize: '0.9rem' }}>{error}</p>}
          <div className="form-group">
            <label>Select time slot</label>
            <select value={selectedTimeSlot} onChange={(e) => setSelectedTimeSlot(e.target.value)} required>
              <option value="">Choose...</option>
              {slots.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required min={new Date().toISOString().split('T')[0]} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
          <button type="button" className="btn btn-secondary" style={{ marginLeft: '0.5rem' }} onClick={() => navigate(-1)}>Back</button>
        </form>
      </div>
    </div>
  );
}

export default BookingPage;
