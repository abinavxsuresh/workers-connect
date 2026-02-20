import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', padding: '2rem', marginTop: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Workers Connect</h1>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
          Connect with skilled workers in your area. Book services easily.
        </p>
        {!user ? (
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary">Login</Link>
            <Link to="/register" className="btn btn-secondary">Register</Link>
          </div>
        ) : (
          <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
        )}
      </div>
    </div>
  );
}

export default Home;
