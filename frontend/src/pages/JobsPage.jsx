import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  MapPin,
  Briefcase,
  DollarSign,
  Filter,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { jobService } from '../services';

const INITIAL_FILTERS = {
  keyword: '',
  location: '',
  employmentType: '',
  experienceLevel: '',
  category: '',
  salaryMin: '',
  salaryMax: '',
  page: 1,
};

const JobsPage = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async (params) => {
    setLoading(true);
    setError('');
    try {
      const cleanParams = Object.fromEntries(
        Object.entries({ ...params, limit: 6 }).filter(([, v]) => v !== '' && v !== null)
      );
      const res = await jobService.getJobs(cleanParams);
      setJobs(res.jobs || []);
      setCategories(res.categories || []);
      setPagination(res.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to load job opportunities.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs(filters);
  }, [filters, fetchJobs]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  return (
    <PageTransition title="Job Portal">
      {/* Header Banner */}
      <section className="bg-brand-navy text-white py-16 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-4">
            IRONIX TECHNOLOGY Career Portal
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-display">
            Explore US Enterprise IT Opportunities
          </h1>
          <p className="mt-3 text-base sm:text-lg text-brand-ice/85 max-w-2xl">
            Search live contract, contract-to-hire, and permanent technology positions across cloud,
            AI, software engineering, cybersecurity, and ERP.
          </p>

          {/* Search Bar */}
          <div className="mt-8 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-brand-cyan/30 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-brand-cyan absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => updateFilter('keyword', e.target.value)}
                placeholder="Search title, skill (React, AWS, SAP)..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-brand-navy text-sm focus:outline-none focus:ring-2 focus:ring-brand-cyan"
              />
            </div>
            <div className="md:col-span-4 relative">
              <MapPin className="w-4 h-4 text-brand-cyan absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filters.location}
                onChange={(e) => updateFilter('location', e.target.value)}
                placeholder="City, State, or Remote..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-brand-navy text-sm focus:outline-none focus:ring-2 focus:ring-brand-cyan"
              />
            </div>
            <div className="md:col-span-3 flex gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brand-cyan hover:bg-brand-ocean text-white font-semibold text-sm transition"
              >
                <RotateCcw className="w-4 h-4" /> Reset Filters
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Listings */}
      <section className="py-12 bg-brand-ice/20 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-3 space-y-5">
            <div className="p-6 rounded-2xl bg-white border border-brand-ice shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-brand-navy flex items-center gap-2">
                  <Filter className="w-4 h-4 text-brand-cyan" /> Refine Search
                </h2>
                <span className="text-xs font-semibold text-brand-ocean">
                  {pagination.total} Jobs
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-slate mb-1.5">
                  Employment Type
                </label>
                <select
                  value={filters.employmentType}
                  onChange={(e) => updateFilter('employmentType', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-brand-navy focus:border-brand-cyan focus:outline-none"
                >
                  <option value="">All Types</option>
                  <option value="Full-Time">Full-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Contract-to-Hire">Contract-to-Hire</option>
                  <option value="Part-Time">Part-Time</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-slate mb-1.5">
                  Experience Level
                </label>
                <select
                  value={filters.experienceLevel}
                  onChange={(e) => updateFilter('experienceLevel', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-brand-navy focus:border-brand-cyan focus:outline-none"
                >
                  <option value="">All Experience</option>
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                  <option value="Lead">Lead / Principal</option>
                  <option value="Executive">Executive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-slate mb-1.5">
                  Job Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => updateFilter('category', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-brand-navy focus:border-brand-cyan focus:outline-none"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-brand-slate mb-1">
                    Min Salary ($)
                  </label>
                  <input
                    type="number"
                    placeholder="80000"
                    value={filters.salaryMin}
                    onChange={(e) => updateFilter('salaryMin', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-slate mb-1">
                    Max Salary ($)
                  </label>
                  <input
                    type="number"
                    placeholder="220000"
                    value={filters.salaryMax}
                    onChange={(e) => updateFilter('salaryMax', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Job Results */}
          <div className="lg:col-span-9 space-y-5">
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-44 rounded-2xl bg-white border border-brand-ice animate-pulse" />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="p-12 rounded-2xl bg-white border border-brand-ice text-center">
                <Briefcase className="w-10 h-10 text-brand-cyan mx-auto mb-3" />
                <h3 className="text-xl font-bold text-brand-navy">No Matching Positions Found</h3>
                <p className="text-sm text-brand-slate mt-1">
                  Try clearing some filters or searching a broader skill keyword.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
                >
                  Show All Active Roles
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {jobs.map((job) => (
                    <motion.div
                      key={job._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -3 }}
                      className="p-6 rounded-2xl bg-white border border-brand-ice hover:border-brand-cyan shadow-sm hover:shadow-cyan-sm transition-all"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-0.5 rounded-full bg-brand-ice/50 text-brand-ocean text-xs font-bold">
                              {job.category}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-brand-slate text-xs font-semibold">
                              {job.employmentType}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-brand-slate text-xs font-semibold">
                              {job.experienceLevel}
                            </span>
                          </div>
                          <Link
                            to={`/jobs/${job._id}`}
                            className="block text-xl font-bold text-brand-navy hover:text-brand-ocean transition"
                          >
                            {job.title}
                          </Link>
                          <p className="text-sm font-semibold text-brand-ocean">{job.company}</p>
                          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-brand-slate pt-1">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-4 h-4 text-brand-cyan" />
                              {job.location}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <DollarSign className="w-4 h-4 text-brand-cyan" />
                              {job.salaryLabel}
                            </span>
                          </div>
                        </div>

                        <Link
                          to={`/jobs/${job._id}`}
                          className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-cyan-sm hover:shadow-cyan-glow transition"
                        >
                          <span>Apply Now</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>

                      <p className="mt-4 text-sm text-brand-slate line-clamp-2">{job.description}</p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(job.skills || []).map((sk) => (
                          <span
                            key={sk}
                            className="px-2.5 py-0.5 rounded-md bg-brand-ice/35 text-brand-navy text-xs font-medium"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex items-center justify-center gap-3 pt-6">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => updateFilter('page', pagination.page - 1)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-brand-ice text-sm font-semibold text-brand-navy disabled:opacity-45 hover:border-brand-cyan transition"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <span className="text-sm font-semibold text-brand-slate">
                      Page {pagination.page} of {pagination.pages}
                    </span>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.pages}
                      onClick={() => updateFilter('page', pagination.page + 1)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-brand-ice text-sm font-semibold text-brand-navy disabled:opacity-45 hover:border-brand-cyan transition"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default JobsPage;
