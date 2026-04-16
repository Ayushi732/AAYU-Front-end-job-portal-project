import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import JobCard from '../components/JobCard';
import Spinner from '../components/Spinner';
import api from '../api/axios';

const WORK_TYPES = [
  { value: '',           label: 'All Types' },
  { value: 'remote',     label: '🌐 Remote' },
  { value: 'full-time',  label: '💼 Full Time' },
  { value: 'part-time',  label: '⏰ Part Time' },
  { value: 'internship', label: '🎓 Internship' },
];

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs,     setJobs]     = useState([]);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(1);
  const [loading,  setLoading]  = useState(true);
  const [companies, setCompanies] = useState([]);

  const search   = searchParams.get('search')   || '';
  const location = searchParams.get('location') || '';
  const workType = searchParams.get('workType') || '';
  const company  = searchParams.get('company')  || '';
  const page     = Number(searchParams.get('page') || 1);

  const [localSearch,   setLocalSearch]   = useState(search);
  const [localLocation, setLocalLocation] = useState(location);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search)   params.set('search',   search);
      if (location) params.set('location', location);
      if (workType) params.set('workType', workType);
      if (company)  params.set('company',  company);
      params.set('page', page);
      params.set('limit', 10);
      const { data } = await api.get(`/jobs?${params}`);
      setJobs(data.jobs);
      setTotal(data.total);
      setPages(data.pages);
    } finally { setLoading(false); }
  }, [search, location, workType, company, page]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);
  useEffect(() => {
    api.get('/companies').then(r => setCompanies(r.data));
  }, []);

  const updateFilter = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const p = new URLSearchParams(searchParams);
    if (localSearch)   p.set('search',   localSearch);   else p.delete('search');
    if (localLocation) p.set('location', localLocation); else p.delete('location');
    p.delete('page');
    setSearchParams(p);
  };

  const clearFilters = () => {
    setLocalSearch(''); setLocalLocation('');
    setSearchParams({});
  };

  const hasFilters = search || location || workType || company;

  return (
    <>
      <Navbar />

      {/* Search bar */}
      <div className="bg-dark py-4">
        <div className="container">
          <form onSubmit={handleSearch} className="row g-2">
            <div className="col-md-5">
              <input className="form-control form-control-lg" placeholder="Job title or keywords..."
                value={localSearch} onChange={e => setLocalSearch(e.target.value)} />
            </div>
            <div className="col-md-4">
              <input className="form-control form-control-lg" placeholder="Location (e.g. Mumbai, Remote)..."
                value={localLocation} onChange={e => setLocalLocation(e.target.value)} />
            </div>
            <div className="col-md-3 d-flex gap-2">
              <button type="submit" className="btn btn-warning btn-lg flex-grow-1 fw-bold">
                <i className="bi bi-search me-1" />Search
              </button>
              {hasFilters && (
                <button type="button" className="btn btn-outline-light btn-lg" onClick={clearFilters}>
                  <i className="bi bi-x-lg" />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="container py-4">
        <div className="row g-4">
          {/* Sidebar Filters */}
          <div className="col-lg-3">
            <div className="filter-card p-3 mb-3">
              <h6 className="fw-bold mb-3"><i className="bi bi-funnel me-2 text-primary" />Filters</h6>

              {/* Work Type */}
              <div className="mb-4">
                <label className="form-label fw-semibold small text-uppercase text-muted">Work Type</label>
                {WORK_TYPES.map(t => (
                  <div key={t.value} className="form-check">
                    <input className="form-check-input" type="radio" name="workType"
                      id={`wt-${t.value}`} checked={workType === t.value}
                      onChange={() => updateFilter('workType', t.value)} />
                    <label className="form-check-label small" htmlFor={`wt-${t.value}`}>{t.label}</label>
                  </div>
                ))}
              </div>

              {/* Company */}
              <div className="mb-3">
                <label className="form-label fw-semibold small text-uppercase text-muted">Company</label>
                <select className="form-select form-select-sm"
                  value={company} onChange={e => updateFilter('company', e.target.value)}>
                  <option value="">All Companies</option>
                  {companies.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {hasFilters && (
                <button className="btn btn-outline-danger btn-sm w-100" onClick={clearFilters}>
                  <i className="bi bi-x-circle me-1" />Clear All Filters
                </button>
              )}
            </div>

            {/* Active filters */}
            {hasFilters && (
              <div className="filter-card p-3">
                <h6 className="fw-bold mb-2 small">Active Filters</h6>
                <div className="d-flex flex-wrap gap-1">
                  {search   && <span className="badge bg-primary">{search} <button className="btn-close btn-close-white ms-1" style={{ fontSize: '0.5rem' }} onClick={() => updateFilter('search', '')} /></span>}
                  {location && <span className="badge bg-success">{location} <button className="btn-close btn-close-white ms-1" style={{ fontSize: '0.5rem' }} onClick={() => updateFilter('location', '')} /></span>}
                  {workType && <span className="badge bg-warning text-dark">{workType} <button className="btn-close ms-1" style={{ fontSize: '0.5rem' }} onClick={() => updateFilter('workType', '')} /></span>}
                </div>
              </div>
            )}
          </div>

          {/* Job List */}
          <div className="col-lg-9">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold mb-0">
                  {loading ? 'Searching...' : `${total} Job${total !== 1 ? 's' : ''} Found`}
                </h5>
                {hasFilters && <small className="text-muted">Filtered results</small>}
              </div>
            </div>

            {loading ? <Spinner /> : jobs.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-search text-muted" style={{ fontSize: '3rem' }} />
                <h5 className="mt-3 text-muted">No jobs found</h5>
                <p className="text-muted">Try different keywords or clear filters</p>
                <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
              </div>
            ) : (
              <>
                {jobs.map(job => <JobCard key={job._id} job={job} />)}

                {/* Pagination */}
                {pages > 1 && (
                  <nav className="mt-4">
                    <ul className="pagination justify-content-center">
                      <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => updateFilter('page', page - 1)}>
                          <i className="bi bi-chevron-left" />
                        </button>
                      </li>
                      {[...Array(pages)].map((_, i) => (
                        <li key={i} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                          <button className="page-link" onClick={() => updateFilter('page', i + 1)}>{i + 1}</button>
                        </li>
                      ))}
                      <li className={`page-item ${page >= pages ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => updateFilter('page', page + 1)}>
                          <i className="bi bi-chevron-right" />
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
