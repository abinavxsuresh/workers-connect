import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { workersAPI } from '../services/api';

function WorkersListing() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [skill, setSkill] = useState('');
  const [village, setVillage] = useState('');

  const loadWorkers = () => {
    setLoading(true);
    const params = {};
    if (skill) params.skill = skill;
    if (village) params.village = village;
    workersAPI.getAll(params)
      .then((res) => setWorkers(res.data))
      .catch(() => setWorkers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWorkers();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadWorkers();
  };

  return (
    <div className="container">
      <h1 className="page-title">Find Workers</h1>

      {/* Search / Filter */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: '1', minWidth: '140px' }}>
            <label>Skill</label>
            <input
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="e.g. Plumber"
            />
          </div>
          <div className="form-group" style={{ flex: '1', minWidth: '140px' }}>
            <label>Village</label>
            <input
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="Filter by village"
            />
          </div>
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </div>

      {loading ? (
        <p>Loading workers...</p>
      ) : workers.length === 0 ? (
        <div className="card">
          <p className="empty-state">No workers found. Try different search or filters.</p>
        </div>
      ) : (
        <div className="workers-grid">
          {workers.map((w) => (
            <div key={w._id} className="worker-card">
              <h3>{w.name}</h3>
              <p className="meta">{w.skill} • {w.village}</p>
              <p className="price">₹{w.pricePerService} per service</p>
              <p className="rating">Rating: {w.rating}</p>
              <p className="meta">Available: {w.availabilitySlots?.length ? w.availabilitySlots.join(', ') : 'Not set'}</p>
              <Link to={`/book/${w._id}`} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Book</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default WorkersListing;
