import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return alert('Passwords do not match');
    if (form.password.length < 6) return alert('Password must be at least 6 characters');
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch {}
  };

  return (
    <div className="min-vh-100 d-flex align-items-center py-4" style={{ background: 'linear-gradient(135deg,#1e3a8a,#2563eb,#7c3aed)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="text-center mb-4">
              <h2 className="fw-bold text-white">Job<span style={{ color: '#60a5fa' }}>Portal</span></h2>
              <p className="text-white-50">Create your free account</p>
            </div>
            <div className="card border-0 shadow-lg rounded-4 p-4">
              {error && <div className="alert alert-danger">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input type="text" className="form-control form-control-lg"
                    placeholder="John Doe" value={form.name} onChange={set('name')} required />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email Address</label>
                  <input type="email" className="form-control form-control-lg"
                    placeholder="you@example.com" value={form.email} onChange={set('email')} required />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Password</label>
                  <div className="input-group">
                    <input type={show ? 'text' : 'password'} className="form-control form-control-lg"
                      placeholder="Min 6 characters" value={form.password} onChange={set('password')} required />
                    <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(!show)}>
                      <i className={`bi bi-eye${show ? '-slash' : ''}`} />
                    </button>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold">Confirm Password</label>
                  <input type="password" className="form-control form-control-lg"
                    placeholder="Repeat password" value={form.confirm} onChange={set('confirm')} required />
                  {form.confirm && form.password !== form.confirm && (
                    <small className="text-danger">Passwords do not match</small>
                  )}
                </div>
                <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold" disabled={loading}>
                  {loading ? <><span className="spinner-border spinner-border-sm me-2" />Creating account...</> : 'Create Account'}
                </button>
              </form>
              <hr />
              <p className="text-center text-muted mb-0">
                Already have an account? <Link to="/login" className="fw-bold text-primary">Sign In</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
