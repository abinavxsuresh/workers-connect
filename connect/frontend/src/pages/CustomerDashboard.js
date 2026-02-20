import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsAPI } from '../services/api';

function CustomerDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingsAPI.getMy()
      .then((res) => setBookings(res.data))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h1 className="page-title">Customer Dashboard</h1>
      <p style={{ marginBottom: '1rem' }}>View and manage your bookings.</p>
      <Link to="/workers" className="btn btn-primary" style={{ marginBottom: '1rem' }}>Find Workers</Link>

      <div className="card">
        <h2 style={{ marginBottom: '0.5rem' }}>My Bookings</h2>
        {bookings.length === 0 ? (
          <p className="empty-state">No bookings yet. <Link to="/workers">Find workers</Link> to book a service.</p>
        ) : (
          <ul style={{ listStyle: 'none' }}>
            {bookings.map((b) => (
              <li key={b._id} style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                <strong>Worker:</strong> {b.workerId?.email} | <strong>Slot:</strong> {b.selectedTimeSlot} | <strong>Date:</strong> {new Date(b.date).toLocaleDateString()}
                <span className={`badge badge-${b.status}`} style={{ marginLeft: '0.5rem' }}>{b.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default CustomerDashboard;
