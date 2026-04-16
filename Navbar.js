import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => pathname === path ? 'active' : '';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
      <div className="container">
        <Link className="navbar-brand" to="/">
          Job<span>Portal</span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/')}`} to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/jobs')}`} to="/jobs">Browse Jobs</Link>
            </li>
          </ul>

          <ul className="navbar-nav ms-auto align-items-center gap-2">
            {user ? (
              <>
                {user.role === 'admin' ? (
                  <li className="nav-item">
                    <Link className="nav-link" to="/admin">
                      <i className="bi bi-speedometer2 me-1" />Admin Panel
                    </Link>
                  </li>
                ) : (
                  <>
                    <li className="nav-item">
                      <Link className={`nav-link ${isActive('/applications')}`} to="/applications">
                        <i className="bi bi-file-earmark-text me-1" />My Applications
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className={`nav-link ${isActive('/profile')}`} to="/profile">
                        <i className="bi bi-person-circle me-1" />Profile
                      </Link>
                    </li>
                  </>
                )}
                <li className="nav-item">
                  <span className="navbar-text text-light me-2">
                    Hi, <strong>{user.name.split(' ')[0]}</strong>
                  </span>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-1" />Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="btn btn-outline-light btn-sm" to="/login">Login</Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary btn-sm" to="/register">Sign Up</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
