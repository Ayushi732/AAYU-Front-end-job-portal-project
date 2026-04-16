import React from 'react';
import { useNavigate } from 'react-router-dom';

const workTypeBadge = {
  'remote':     'badge-remote',
  'full-time':  'badge-full-time',
  'part-time':  'badge-part-time',
  'internship': 'badge-internship',
};

const workTypeIcon = {
  'remote':     'bi-wifi',
  'full-time':  'bi-briefcase-fill',
  'part-time':  'bi-clock',
  'internship': 'bi-mortarboard',
};

export default function JobCard({ job }) {
  const navigate = useNavigate();
  const company  = job.company || {};
  const initial  = company.name?.[0]?.toUpperCase() || '?';

  const formatSalary = () => {
    if (!job.salary?.min && !job.salary?.max) return null;
    const fmt = (n) => n >= 100000
      ? `${(n / 100000).toFixed(1)}L`
      : n >= 1000 ? `${(n / 1000).toFixed(0)}K` : n;
    return `₹${fmt(job.salary.min)} – ₹${fmt(job.salary.max)}`;
  };

  const daysAgo = () => {
    const diff = Date.now() - new Date(job.createdAt);
    const d = Math.floor(diff / 86400000);
    return d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`;
  };

  return (
    <div className="job-card p-3 mb-3" onClick={() => navigate(`/jobs/${job._id}`)}>
      <div className="d-flex align-items-start gap-3">
        {/* Company logo */}
        <div className="company-logo">
          {company.logo
            ? <img src={company.logo} alt={company.name} style={{ width: '100%', height: '100%', borderRadius: 10, objectFit: 'cover' }} />
            : initial}
        </div>

        <div className="flex-grow-1 min-w-0">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
            <div>
              <h6 className="mb-0 fw-bold">{job.title}</h6>
              <small className="text-muted">{company.name} · {company.location || job.location}</small>
            </div>
            <span className={`badge rounded-pill px-3 py-1 ${workTypeBadge[job.workType] || 'bg-secondary'}`}>
              <i className={`bi ${workTypeIcon[job.workType] || 'bi-briefcase'} me-1`} />
              {job.workType?.replace('-', ' ')}
            </span>
          </div>

          <div className="d-flex flex-wrap gap-2 mt-2 align-items-center">
            <small className="text-muted">
              <i className="bi bi-geo-alt me-1" />{job.location}
            </small>
            {formatSalary() && (
              <small className="text-success fw-semibold">
                <i className="bi bi-currency-rupee" />{formatSalary()}
              </small>
            )}
            {job.experience && (
              <small className="text-muted">
                <i className="bi bi-bar-chart me-1" />{job.experience}
              </small>
            )}
          </div>

          {job.skills?.length > 0 && (
            <div className="d-flex flex-wrap gap-1 mt-2">
              {job.skills.slice(0, 4).map((s, i) => (
                <span key={i} className="badge bg-light text-dark border" style={{ fontWeight: 500 }}>{s}</span>
              ))}
              {job.skills.length > 4 && (
                <span className="badge bg-light text-muted border">+{job.skills.length - 4}</span>
              )}
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mt-2">
            <small className="text-muted"><i className="bi bi-clock me-1" />{daysAgo()}</small>
            {job.openings > 0 && (
              <small className="text-primary fw-semibold">{job.openings} opening{job.openings > 1 ? 's' : ''}</small>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
