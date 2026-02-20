import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { workersAPI, bookingsAPI } from '../services/api';

function WorkerDashboard() {
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    skill: '',
    village: '',
    pricePerService: '',
    availabilitySlots: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [profileRes, bookingsRes] = await Promise.all([
        workersAPI.getMyProfile().catch(() => ({ data: null })),
        bookingsAPI.getMy()
      ]);
      setProfile(profileRes.data);
      setBookings(bookingsRes.data);
      if (profileRes.data) {
        setFormData({
          name: profileRes.data.name || '',
          skill: profileRes.data.skill || '',
          village: profileRes.data.village || '',
          pricePerService: profileRes.data.pricePerService ?? '',
          availabilitySlots: Array.isArray(profileRes.data.availabilitySlots) ? profileRes.data.availabilitySlots.join(', ') : ''
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setError('');
    const slots = formData.availabilitySlots ? formData.availabilitySlots.split(',').map(s => s.trim()).filter(Boolean) : [];
    try {
      if (profile) {
        await workersAPI.updateProfile({
          name: formData.name,
          skill: formData.skill,
          village: formData.village,
          pricePerService: Number(formData.pricePerService),
          availabilitySlots: slots
        });
      } else {
        await workersAPI.createProfile({
          name: formData.name,
          skill: formData.skill,
          village: formData.village,
          pricePerService: Number(formData.pricePerService),
          availabilitySlots: slots
        });
      }
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile.');
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await bookingsAPI.updateStatus(id, status);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update booking.');
    }
  };

  if (loading) return <div className="container">Loading...</div>;
  if (error && !profile) return <div className="container"><p style={{ color: '#dc2626' }}>{error}</p></div>;

  return (
    <div className="container">
      <h1 className="page-title">Worker Dashboard</h1>
      {error && <p style={{ color: '#dc2626', marginBottom: '1rem' }}>{error}</p>}

      {/* Profile section */}
      <div className="card">
        <h2 style={{ marginBottom: '0.5rem' }}>My Profile</h2>
        {!profile ? (
          <p className="empty-state">You haven't created a profile yet. Create one so customers can find you.</p>
        ) : (
          <div>
            <p><strong>Name:</strong> {profile.name}</p>
            <p><strong>Skill:</strong> {profile.skill}</p>
            <p><strong>Village:</strong> {profile.village}</p>
            <p><strong>Price per service:</strong> ₹{profile.pricePerService}</p>
            <p><strong>Availability:</strong> {profile.availabilitySlots?.join(', ') || 'None'}</p>
            <p><strong>Rating:</strong> {profile.rating}</p>
          </div>
        )}
        <button type="button" className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => setShowForm(!showForm)}>
          {profile ? 'Edit Profile' : 'Create Profile'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3>{profile ? 'Edit Profile' : 'Create Profile'}</h3>
          <form onSubmit={handleSubmitProfile}>
            <div className="form-group">
              <label>Name</label>
              <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Skill</label>
              <input value={formData.skill} onChange={(e) => setFormData({ ...formData, skill: e.target.value })} required placeholder="e.g. Plumber, Electrician" />
            </div>
            <div className="form-group">
              <label>Village</label>
              <input value={formData.village} onChange={(e) => setFormData({ ...formData, village: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Price per service (₹)</label>
              <input type="number" min="0" value={formData.pricePerService} onChange={(e) => setFormData({ ...formData, pricePerService: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Availability slots (comma-separated, e.g. 9AM-12PM, 2PM-5PM)</label>
              <input value={formData.availabilitySlots} onChange={(e) => setFormData({ ...formData, availabilitySlots: e.target.value })} placeholder="9AM-12PM, 2PM-5PM" />
            </div>
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-secondary" style={{ marginLeft: '0.5rem' }} onClick={() => setShowForm(false)}>Cancel</button>
          </form>
        </div>
      )}

      {/* Bookings */}
      <div className="card">
        <h2 style={{ marginBottom: '0.5rem' }}>My Bookings</h2>
        {bookings.length === 0 ? (
          <p className="empty-state">No bookings yet.</p>
        ) : (
          <ul style={{ listStyle: 'none' }}>
            {bookings.map((b) => (
              <li key={b._id} style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <strong>Customer:</strong> {b.customerId?.email} | <strong>Slot:</strong> {b.selectedTimeSlot} | <strong>Date:</strong> {new Date(b.date).toLocaleDateString()}
                  <span className={`badge badge-${b.status}`} style={{ marginLeft: '0.5rem' }}>{b.status}</span>
                </div>
                {b.status === 'pending' && (
                  <>
                    <button type="button" className="btn btn-success" onClick={() => updateBookingStatus(b._id, 'confirmed')}>Confirm</button>
                    <button type="button" className="btn btn-secondary" onClick={() => updateBookingStatus(b._id, 'cancelled')}>Cancel</button>
                  </>
                )}
                {b.status === 'confirmed' && (
                  <button type="button" className="btn btn-success" onClick={() => updateBookingStatus(b._id, 'completed')}>Mark Completed</button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default WorkerDashboard;
