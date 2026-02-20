import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Navigation bar - shows different links based on login state and role
 */
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="brand">Workers Connect</Link>
        <div className="links">
          {!user ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/dashboard">Dashboard</Link>
                  <Link to="/workers">Find Workers</Link>
                </>
              )}
              {user.role === 'worker' && (
                <>
                  <Link to="/dashboard">My Dashboard</Link>
                </>
              )}
              <button type="button" className="btn btn-secondary" onClick={handleLogout} style={{ marginLeft: '0.5rem' }}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
