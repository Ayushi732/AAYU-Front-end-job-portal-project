import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import JobCard from '../components/JobCard';
import Spinner from '../components/Spinner';
import api from '../api/axios';

const WORK_TYPES = ['remote', 'full-time', 'part-time', 'internship'];
const CATEGORIES = [
  { icon: 'bi-code-slash',       label: 'Technology',  q: 'developer' },
  { icon: 'bi-graph-up-arrow',   label: 'Marketing',   q: 'marketing' },
  { icon: 'bi-palette',          label: 'Design',      q: 'designer' },
  { icon: 'bi-cash-coin',        label: 'Finance',     q: 'finance' },
  { icon: 'bi-people',           label: 'HR',          q: 'human resources' },
  { icon: 'bi-headset',          label: 'Support',     q: 'support' },
];

export default function Home() {
  const [search,   setSearch]   = useState('');
  const [jobs,     setJobs]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [companies, setCompanies] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/jobs?limit=6'),
      api.get('/companies'),
    ]).then(([jobsRes, compRes]) => {
      setJobs(jobsRes.data.jobs);
      setCompanies(compRes.data.slice(0, 6));
    }).finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?search=${encodeURIComponent(search)}`);
  };

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="hero-section">
        <div className="container position-relative">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8">
              <h1 className="display-4 fw-bold mb-3">
                Find Your <span style={{ color: '#60a5fa' }}>Dream Job</span> Today
              </h1>
              <p className="lead mb-4 opacity-75">
                Thousands of jobs from top companies. Remote, full-time, part-time & internships.
              </p>
              <form onSubmit={handleSearch} className="d-flex gap-2 justify-content-center flex-wrap">
                <input
                  className="search-bar"
                  style={{ maxWidth: 420 }}
                  placeholder="Job title, skills, or company..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-warning search-btn fw-bold">
                  <i className="bi bi-search me-2" />Search Jobs
                </button>
              </form>
              <div className="d-flex gap-3 justify-content-center mt-3 flex-wrap">
                {WORK_TYPES.map(t => (
                  <button key={t} className="btn btn-outline-light btn-sm rounded-pill"
                    onClick={() => navigate(`/jobs?workType=${t}`)}>
                    {t.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-bottom py-4">
        <div className="container">
          <div className="row text-center g-3">
            {[
              { icon: 'bi-briefcase-fill', val: '10K+', label: 'Jobs Posted' },
              { icon: 'bi-building',       val: '500+', label: 'Companies' },
              { icon: 'bi-people-fill',    val: '50K+', label: 'Job Seekers' },
              { icon: 'bi-check-circle-fill', val: '8K+', label: 'Hired' },
            ].map((s, i) => (
              <div key={i} className="col-6 col-md-3">
                <i className={`bi ${s.icon} text-primary fs-3`} />
                <div className="fw-bold fs-4">{s.val}</div>
                <small className="text-muted">{s.label}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-5">
        <div className="container">
          <h2 className="fw-bold mb-1">Browse by Category</h2>
          <p className="text-muted mb-4">Explore jobs in popular fields</p>
          <div className="row g-3">
            {CATEGORIES.map((c, i) => (
              <div key={i} className="col-6 col-md-4 col-lg-2">
                <div className="card border-0 shadow-sm text-center p-3 h-100 job-card"
                  onClick={() => navigate(`/jobs?search=${c.q}`)}>
                  <i className={`bi ${c.icon} text-primary fs-2 mb-2`} />
                  <div className="fw-semibold small">{c.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Jobs */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold mb-1">Latest Jobs</h2>
              <p className="text-muted mb-0">Fresh opportunities just posted</p>
            </div>
            <button className="btn btn-outline-primary" onClick={() => navigate('/jobs')}>
              View All <i className="bi bi-arrow-right ms-1" />
            </button>
          </div>
          {loading ? <Spinner /> : (
            <div className="row g-3">
              {jobs.map(job => (
                <div key={job._id} className="col-md-6">
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Companies */}
      {companies.length > 0 && (
        <section className="py-5">
          <div className="container">
            <h2 className="fw-bold mb-1">Top Companies Hiring</h2>
            <p className="text-muted mb-4">Work with the best</p>
            <div className="row g-3">
              {companies.map(c => (
                <div key={c._id} className="col-6 col-md-4 col-lg-2">
                  <div className="card border-0 shadow-sm text-center p-3 h-100">
                    <div className="company-logo mx-auto mb-2">
                      {c.logo ? <img src={c.logo} alt={c.name} style={{ width: '100%', height: '100%', borderRadius: 10, objectFit: 'cover' }} /> : c.name[0]}
                    </div>
                    <div className="fw-semibold small">{c.name}</div>
                    <small className="text-muted">{c.industry}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-dark text-light py-4 mt-auto">
        <div className="container text-center">
          <div className="fw-bold fs-5 mb-1">Job<span style={{ color: '#60a5fa' }}>Portal</span></div>
          <small className="text-muted">© 2026 JobPortal. All rights reserved.</small>
        </div>
      </footer>
    </>
  );
}
