import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const workTypeBadge = {
  'remote':     'badge-remote',
  'full-time':  'badge-full-time',
  'part-time':  'badge-part-time',
  'internship': 'badge-internship',
};

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job,         setJob]         = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [applying,    setApplying]    = useState(false);
  const [applied,     setApplied]     = useState(false);
  const [showModal,   setShowModal]   = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState('');

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then(r => setJob(r.data))
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false));

    // Check if already applied
    if (user && user.role === 'user') {
      api.get('/applications/my').then(r => {
        setApplied(r.data.some(a => a.job?._id === id));
      }).catch(() => {});
    }
  }, [id, user, navigate]);

  const handleApply = async () => {
    if (!user) { navigate('/login'); return; }
    setApplying(true); setError('');
    try {
      await api.post('/applications', { job: id, coverLetter });
      setApplied(true);
      setSuccess('Application submitted successfully! 🎉');
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to apply');
    } finally { setApplying(false); }
  };

  if (loading) return <><Navbar /><Spinner /></>;
  if (!job)    return null;

  const company = job.company || {};
  const initial = company.name?.[0]?.toUpperCase() || '?';

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <button className="btn btn-outline-secondary btn-sm mb-3" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left me-1" />Back
        </button>

        {success && <div className="alert alert-success">{success}</div>}
        {error   && <div className="alert alert-danger">{error}</div>}

        <div className="row g-4">
          {/* Main content */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-3 p-4 mb-4">
              <div className="d-flex align-items-start gap-3 mb-4">
                <div className="company-logo" style={{ width: 70, height: 70, fontSize: '1.8rem' }}>
                  {company.logo
                    ? <img src={company.logo} alt={company.name} style={{ width: '100%', height: '100%', borderRadius: 10, objectFit: 'cover' }} />
                    : initial}
                </div>
                <div>
                  <h3 className="fw-bold mb-1">{job.title}</h3>
                  <p className="text-muted mb-2">{company.name} · {job.location}</p>
                  <div className="d-flex flex-wrap gap-2">
                    <span className={`badge rounded-pill px-3 py-1 ${workTypeBadge[job.workType]}`}>
                      {job.workType?.replace('-', ' ')}
                    </span>
                    {job.salary?.min > 0 && (
                      <span className="badge bg-light text-success border fw-semibold">
                        ₹{job.salary.min.toLocaleString()} – ₹{job.salary.max.toLocaleString()}
                      </span>
                    )}
                    {job.experience && (
                      <span className="badge bg-light text-dark border">{job.experience}</span>
                    )}
                  </div>
                </div>
              </div>

              <h5 className="fw-bold mb-3">Job Description</h5>
              <div className="text-muted" style={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}>
                {job.description}
              </div>

              {job.skills?.length > 0 && (
                <div className="mt-4">
                  <h5 className="fw-bold mb-3">Required Skills</h5>
                  <div className="d-flex flex-wrap gap-2">
                    {job.skills.map((s, i) => (
                      <span key={i} className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-2">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            {/* Apply card */}
            <div className="card border-0 shadow-sm rounded-3 p-4 mb-3">
              {applied ? (
                <div className="text-center">
                  <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '2.5rem' }} />
                  <h6 className="mt-2 fw-bold">Already Applied</h6>
                  <p className="text-muted small">You've applied for this job</p>
                  <button className="btn btn-outline-primary btn-sm" onClick={() => navigate('/applications')}>
                    View My Applications
                  </button>
                </div>
              ) : (
                <>
                  <h6 className="fw-bold mb-3">Ready to Apply?</h6>
                  <p className="text-muted small mb-3">{job.openings} opening{job.openings > 1 ? 's' : ''} available</p>
                  {user ? (
                    <button className="btn btn-primary w-100 fw-bold" onClick={() => setShowModal(true)}>
                      <i className="bi bi-send me-2" />Apply Now
                    </button>
                  ) : (
                    <button className="btn btn-primary w-100 fw-bold" onClick={() => navigate('/login')}>
                      Login to Apply
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Job details */}
            <div className="card border-0 shadow-sm rounded-3 p-4 mb-3">
              <h6 className="fw-bold mb-3">Job Details</h6>
              {[
                { icon: 'bi-geo-alt',      label: 'Location',   val: job.location },
                { icon: 'bi-briefcase',    label: 'Work Type',  val: job.workType?.replace('-', ' ') },
                { icon: 'bi-bar-chart',    label: 'Experience', val: job.experience },
                { icon: 'bi-people',       label: 'Openings',   val: job.openings },
                { icon: 'bi-calendar',     label: 'Deadline',   val: job.deadline ? new Date(job.deadline).toLocaleDateString() : 'Open' },
                { icon: 'bi-clock-history',label: 'Posted',     val: new Date(job.createdAt).toLocaleDateString() },
              ].map((d, i) => (
                <div key={i} className="d-flex align-items-center gap-2 mb-2">
                  <i className={`bi ${d.icon} text-primary`} />
                  <span className="text-muted small">{d.label}:</span>
                  <span className="small fw-semibold text-capitalize">{d.val}</span>
                </div>
              ))}
            </div>

            {/* Company card */}
            <div className="card border-0 shadow-sm rounded-3 p-4">
              <h6 className="fw-bold mb-3">About Company</h6>
              <div className="d-flex align-items-center gap-2 mb-2">
                <div className="company-logo" style={{ width: 40, height: 40, fontSize: '1rem' }}>
                  {company.logo ? <img src={company.logo} alt={company.name} style={{ width: '100%', height: '100%', borderRadius: 8, objectFit: 'cover' }} /> : initial}
                </div>
                <div>
                  <div className="fw-semibold">{company.name}</div>
                  <small className="text-muted">{company.industry}</small>
                </div>
              </div>
              {company.description && <p className="text-muted small mt-2">{company.description}</p>}
              {company.website && (
                <a href={company.website} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm mt-2">
                  <i className="bi bi-globe me-1" />Visit Website
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-3">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">Apply for {job.title}</h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                {error && <div className="alert alert-danger">{error}</div>}
                <p className="text-muted small mb-3">at <strong>{company.name}</strong></p>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Cover Letter <span className="text-muted fw-normal">(optional)</span></label>
                  <textarea className="form-control" rows={5}
                    placeholder="Tell the employer why you're a great fit for this role..."
                    value={coverLetter} onChange={e => setCoverLetter(e.target.value)} />
                </div>
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary fw-bold" onClick={handleApply} disabled={applying}>
                  {applying ? <><span className="spinner-border spinner-border-sm me-2" />Submitting...</> : <><i className="bi bi-send me-2" />Submit Application</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
