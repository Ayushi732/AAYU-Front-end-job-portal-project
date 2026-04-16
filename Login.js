import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [show,     setShow]     = useState(false);
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch {}
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ background: 'linear-gradient(135deg,#1e3a8a,#2563eb,#7c3aed)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="text-center mb-4">
              <h2 className="fw-bold text-white">Job<span style={{ color: '#60a5fa' }}>Portal</span></h2>
              <p className="text-white-50">Sign in to your account</p>
            </div>
            <div className="card border-0 shadow-lg rounded-4 p-4">
              {error && <div className="alert alert-danger">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email Address</label>
                  <input type="email" className="form-control form-control-lg"
                    placeholder="you@example.com" value={email}
                    onChange={e => setEmail(e.target.value)} required />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold">Password</label>
                  <div className="input-group">
                    <input type={show ? 'text' : 'password'} className="form-control form-control-lg"
                      placeholder="••••••••" value={password}
                      onChange={e => setPassword(e.target.value)} required />
                    <button type="button" className="btn btn-outline-secondary"
                      onClick={() => setShow(!show)}>
                      <i className={`bi bi-eye${show ? '-slash' : ''}`} />
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold" disabled={loading}>
                  {loading ? <><span className="spinner-border spinner-border-sm me-2" />Signing in...</> : 'Sign In'}
                </button>
              </form>
              <hr />
              <p className="text-center text-muted mb-0">
                Don't have an account? <Link to="/register" className="fw-bold text-primary">Sign Up Free</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
