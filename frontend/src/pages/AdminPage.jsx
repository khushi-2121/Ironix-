import { useEffect, useState, useCallback } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Building2,
  FileText,
  Mail,
  ClipboardList,
  Settings,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Search,
  ExternalLink,
  LogOut,
  CheckCircle2,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { StatusBadge } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import {
  adminService,
  jobService,
  applicationService,
  requirementService,
} from '../services';
import { getServerAssetUrl } from '../services/api';

const CHART_COLORS = ['#0BA5CF', '#086495', '#050C1E', '#35424E', '#BDDBE4'];

const EMPTY_JOB = {
  title: '',
  company: 'IRONIX TECHNOLOGY Client Partner',
  location: 'Remote (United States)',
  workMode: 'Remote',
  employmentType: 'Full-Time',
  experienceLevel: 'Senior',
  category: 'Software Engineering',
  salaryMin: 120000,
  salaryMax: 160000,
  salaryLabel: '$120,000 - $160,000 / yr',
  description: '',
  skills: 'React, Node.js, AWS',
  responsibilities: '',
  requirements: '',
  isFeatured: false,
  status: 'Active',
};

const AdminPage = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const { settings, refreshSettings } = useSettings();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState({ jobsByCategory: [], applicationsByStatus: [] });
  const [recentActivities, setRecentActivities] = useState([]);

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [employers, setEmployers] = useState([]);
  const [hiringRequests, setHiringRequests] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [settingsForm, setSettingsForm] = useState(settings);

  const [searchTerm, setSearchTerm] = useState('');
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState(EMPTY_JOB);
  const [bannerMsg, setBannerMsg] = useState('');
  const [bannerErr, setBannerErr] = useState('');
  const [integrationDiag, setIntegrationDiag] = useState(null);
  const [diagLoading, setDiagLoading] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const loadAdminData = useCallback(async () => {
    if (!isAuthenticated || user?.role !== 'admin') return;
    try {
      const [
        statsRes,
        jobsRes,
        appsRes,
        candRes,
        empRes,
        hireRes,
        reqRes,
        inqRes,
        usersRes,
      ] = await Promise.all([
        adminService.getStats(),
        jobService.getJobs({ status: 'all', limit: 50 }),
        applicationService.getAllApplications(),
        adminService.getCandidates(),
        adminService.getEmployers(),
        adminService.getHiringRequests(),
        requirementService.getAll(),
        adminService.getInquiries(),
        adminService.getUsers(),
      ]);

      setStats(statsRes.stats);
      setCharts(statsRes.charts || { jobsByCategory: [], applicationsByStatus: [] });
      setRecentActivities(statsRes.recentActivities || []);
      setJobs(jobsRes.jobs || []);
      setApplications(appsRes.applications || []);
      setCandidates(candRes.candidates || []);
      setEmployers(empRes.employers || []);
      setHiringRequests(hireRes.hiringRequests || []);
      setRequirements(reqRes.requirements || []);
      setInquiries(inqRes.inquiries || []);
      setUsers(usersRes.users || []);
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Failed to load admin dashboard data.');
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await login(loginForm);
      if (res.user?.role !== 'admin') {
        setLoginError('This account does not have Administrator privileges.');
      }
    } catch (err) {
      setLoginError(err.friendlyMessage || 'Invalid administrator credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const openCreateJob = () => {
    setEditingJobId(null);
    setJobForm(EMPTY_JOB);
    setShowJobModal(true);
  };

  const openEditJob = (job) => {
    setEditingJobId(job._id);
    setJobForm({
      ...job,
      skills: Array.isArray(job.skills) ? job.skills.join(', ') : '',
      responsibilities: Array.isArray(job.responsibilities)
        ? job.responsibilities.join('\n')
        : '',
      requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : '',
    });
    setShowJobModal(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setBannerMsg('');
    setBannerErr('');
    try {
      const payload = {
        ...jobForm,
        salaryMin: Number(jobForm.salaryMin) || 0,
        salaryMax: Number(jobForm.salaryMax) || 0,
        responsibilities:
          typeof jobForm.responsibilities === 'string'
            ? jobForm.responsibilities
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
            : jobForm.responsibilities,
        requirements:
          typeof jobForm.requirements === 'string'
            ? jobForm.requirements
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
            : jobForm.requirements,
      };
      if (editingJobId) {
        await jobService.updateJob(editingJobId, payload);
        setBannerMsg('Job updated successfully.');
      } else {
        await jobService.createJob(payload);
        setBannerMsg('New job posted successfully.');
      }
      setShowJobModal(false);
      await loadAdminData();
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Failed to save job.');
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await jobService.deleteJob(id);
      setBannerMsg('Job deleted.');
      await loadAdminData();
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Delete failed.');
    }
  };

  const handleApplicationStatus = async (id, status) => {
    try {
      await applicationService.updateStatus(id, { status });
      setBannerMsg('Application status updated.');
      await loadAdminData();
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Update failed.');
    }
  };

  const handleHiringStatus = async (id, status) => {
    try {
      await adminService.updateHiringRequest(id, { status });
      setBannerMsg('Hiring request status updated.');
      await loadAdminData();
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Update failed.');
    }
  };

  const handleRequirementStatus = async (id, status) => {
    try {
      await requirementService.updateStatus(id, { status });
      setBannerMsg('Staffing requirement status updated.');
      await loadAdminData();
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Update failed.');
    }
  };

  const handleRetryRequirementNotifications = async (id) => {
    setBannerMsg('');
    setBannerErr('');
    try {
      const res = await requirementService.retryNotifications(id);
      setBannerMsg(res.message || 'Notification retry executed.');
      await loadAdminData();
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Notification retry failed.');
    }
  };

  const handleVerifyIntegrations = async () => {
    setDiagLoading(true);
    setBannerErr('');
    try {
      const res = await adminService.verifyNotifications();
      setIntegrationDiag(res.integrations);
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Could not verify notification integrations.');
    } finally {
      setDiagLoading(false);
    }
  };

  const handleTestAlerts = async () => {
    setDiagLoading(true);
    setBannerMsg('');
    setBannerErr('');
    try {
      const res = await adminService.testNotifications('all');
      const emailStatus = res.results?.email?.sent
        ? 'Sent'
        : res.results?.email?.error || 'Failed';
      const whatsappStatus = res.results?.whatsapp?.sent
        ? 'Sent (Accepted by Meta API)'
        : res.results?.whatsapp?.error || 'Failed';
      if (res.success) {
        setBannerMsg('Live test email and WhatsApp notification accepted successfully.');
      } else {
        setBannerErr(`Test results — Email: ${emailStatus} | WhatsApp: ${whatsappStatus}`);
      }
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Could not execute live notification test.');
    } finally {
      setDiagLoading(false);
    }
  };

  const handleInquiryStatus = async (id, status) => {
    try {
      await adminService.updateInquiry(id, { status });
      setBannerMsg('Contact inquiry status updated.');
      await loadAdminData();
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Update failed.');
    }
  };

  const handleToggleUser = async (u) => {
    try {
      await adminService.updateUser(u._id, { isActive: !u.isActive });
      setBannerMsg(`User ${u.email} ${!u.isActive ? 'activated' : 'deactivated'}.`);
      await loadAdminData();
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Could not update user status.');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await adminService.updateSettings(settingsForm);
      await refreshSettings();
      setBannerMsg('Company contact settings updated across the platform.');
    } catch (err) {
      setBannerErr(err.friendlyMessage || 'Failed to save company settings.');
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <PageTransition title="Admin Console Sign In">
        <section className="bg-brand-navy text-white py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-cyan" /> Protected Admin Portal
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display">
              IRONIX TECHNOLOGY Operations &amp; Analytics Console
            </h1>
          </div>
        </section>

        <section className="py-16 bg-brand-ice/20 min-h-[60vh]">
          <div className="max-w-md mx-auto px-4">
            {isAuthenticated && user?.role !== 'admin' && (
              <div className="mb-4 p-4 rounded-2xl bg-white border border-brand-cyan text-sm text-brand-navy">
                Signed in as {user.email} ({user.role}). Administrator privileges are required.{' '}
                <button onClick={logout} className="font-bold text-brand-ocean underline">
                  Sign out
                </button>
              </div>
            )}

            <div className="bg-white rounded-3xl p-8 border border-brand-ice shadow-card-enterprise">
              <h2 className="text-xl font-bold text-brand-navy mb-2">Administrator Sign In</h2>
              <p className="text-xs text-brand-slate mb-5">
                Protected by JWT role-based authorization.
              </p>

              {loginError && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                    placeholder="admin@ironixtechnology.example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                    placeholder="••••••••"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-cyan-sm hover:shadow-cyan-glow transition"
                >
                  {loginLoading ? 'Verifying...' : 'Access Admin Dashboard'}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() =>
                    setLoginForm({
                      email: 'admin@ironixtechnology.example.com',
                      password: 'IronixAdmin!2026',
                    })
                  }
                  className="text-xs font-semibold text-brand-ocean hover:text-brand-cyan underline"
                >
                  Auto-fill Seeded Demo Admin Credentials
                </button>
              </div>
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  const q = searchTerm.toLowerCase();

  return (
    <PageTransition title="Admin Dashboard">
      {/* Header */}
      <section className="bg-brand-navy text-white py-8 border-b border-brand-cyan/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
              Enterprise Operations Center
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              IRONIX TECHNOLOGY Admin Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openCreateJob}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-cyan-sm"
            >
              <Plus className="w-4 h-4" /> Post New Job
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </section>

      <section className="py-8 bg-brand-ice/20 min-h-[75vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
              { id: 'jobs', label: `Jobs (${jobs.length})`, icon: Briefcase },
              { id: 'applications', label: `Applications (${applications.length})`, icon: FileText },
              { id: 'candidates', label: `Candidates (${candidates.length})`, icon: Users },
              { id: 'employers', label: `Employers (${employers.length})`, icon: Building2 },
              { id: 'hiring', label: `Hiring Requests (${hiringRequests.length})`, icon: ClipboardList },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: Mail },
              { id: 'users', label: `Users (${users.length})`, icon: ShieldCheck },
              { id: 'settings', label: 'Company Settings', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchTerm('');
                  setBannerMsg('');
                  setBannerErr('');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-brand-navy text-white shadow'
                    : 'bg-white text-brand-slate border border-brand-ice hover:border-brand-cyan'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {bannerMsg && (
            <div className="p-3.5 rounded-xl bg-brand-ice/50 border border-brand-cyan text-brand-navy text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-ocean" /> {bannerMsg}
            </div>
          )}
          {bannerErr && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {bannerErr}
            </div>
          )}

          {/* OVERVIEW & RECHARTS ANALYTICS */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Total Candidates', value: stats.totalCandidates },
                  { label: 'Total Employers', value: stats.totalEmployers },
                  { label: 'Total Jobs', value: stats.totalJobs },
                  { label: 'Active Jobs', value: stats.activeJobs },
                  { label: 'Total Applications', value: stats.totalApplications },
                  { label: 'Pending Reviews', value: stats.pendingApplications },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="p-5 rounded-2xl bg-white border border-brand-ice shadow-sm"
                  >
                    <p className="text-xs font-semibold text-brand-slate">{kpi.label}</p>
                    <p className="text-2xl font-extrabold text-brand-navy mt-1">{kpi.value}</p>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 rounded-3xl bg-white border border-brand-ice shadow-sm">
                  <h2 className="text-lg font-bold text-brand-navy mb-4">Jobs by Category</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={charts.jobsByCategory}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#35424E' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#35424E' }} />
                        <Tooltip />
                        <Bar dataKey="jobs" fill="#0BA5CF" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white border border-brand-ice shadow-sm">
                  <h2 className="text-lg font-bold text-brand-navy mb-4">
                    Applications Pipeline Breakdown
                  </h2>
                  <div className="h-64">
                    {charts.applicationsByStatus.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={charts.applicationsByStatus}
                            dataKey="count"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={85}
                            label
                          >
                            {charts.applicationsByStatus.map((entry, idx) => (
                              <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-sm text-brand-slate">
                        No applications submitted yet—analytics populate automatically as candidates apply.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Activities */}
              <div className="p-6 rounded-3xl bg-white border border-brand-ice shadow-sm">
                <h2 className="text-lg font-bold text-brand-navy mb-4">Recent Platform Activities</h2>
                <div className="divide-y divide-slate-100">
                  {recentActivities.map((act) => (
                    <div
                      key={act.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-xs font-bold uppercase text-brand-ocean mr-2">
                          [{act.type}]
                        </span>
                        <span className="text-sm font-medium text-brand-navy">{act.title}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={act.status} />
                        <span className="text-xs text-brand-slate">
                          {new Date(act.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SEARCH BAR FOR LIST TABS */}
          {['jobs', 'applications', 'candidates', 'employers'].includes(activeTab) && (
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-brand-cyan absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Filter ${activeTab}...`}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-brand-ice text-sm focus:border-brand-cyan focus:outline-none"
              />
            </div>
          )}

          {/* MANAGE JOBS */}
          {activeTab === 'jobs' && (
            <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-brand-slate">
                    <th className="py-3 pr-4">Job Title</th>
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Location</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Apps</th>
                    <th className="py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs
                    .filter(
                      (j) =>
                        !q ||
                        j.title.toLowerCase().includes(q) ||
                        j.category.toLowerCase().includes(q) ||
                        j.location.toLowerCase().includes(q)
                    )
                    .map((job) => (
                      <tr key={job._id}>
                        <td className="py-3.5 pr-4 font-semibold text-brand-navy">{job.title}</td>
                        <td className="py-3.5 pr-4 text-brand-slate">{job.category}</td>
                        <td className="py-3.5 pr-4 text-brand-slate">{job.location}</td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge status={job.status} />
                        </td>
                        <td className="py-3.5 pr-4 font-semibold">{job.applicationsCount || 0}</td>
                        <td className="py-3.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditJob(job)}
                            className="p-2 rounded-lg border border-slate-200 text-brand-ocean hover:border-brand-cyan"
                            title="Edit Job"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job._id)}
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                            title="Delete Job"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MANAGE APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-brand-slate">
                    <th className="py-3 pr-4">Applicant</th>
                    <th className="py-3 pr-4">Position</th>
                    <th className="py-3 pr-4">Resume</th>
                    <th className="py-3 pr-4">Current Status</th>
                    <th className="py-3">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications
                    .filter(
                      (a) =>
                        !q ||
                        a.fullName.toLowerCase().includes(q) ||
                        a.email.toLowerCase().includes(q) ||
                        a.job?.title?.toLowerCase().includes(q)
                    )
                    .map((app) => (
                      <tr key={app._id}>
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-brand-navy">{app.fullName}</p>
                          <p className="text-xs text-brand-slate">{app.email}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-brand-navy">
                          {app.job?.title || 'Job Removed'}
                        </td>
                        <td className="py-3.5 pr-4">
                          <a
                            href={getServerAssetUrl(app.resumeUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-brand-ocean font-semibold hover:underline"
                          >
                            <span>View Resume</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="py-3.5">
                          <select
                            value={app.status}
                            onChange={(e) => handleApplicationStatus(app._id, e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:border-brand-cyan"
                          >
                            {['Pending', 'Reviewing', 'Shortlisted', 'Interview', 'Offered', 'Rejected'].map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MANAGE CANDIDATES */}
          {activeTab === 'candidates' && (
            <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-brand-slate">
                    <th className="py-3 pr-4">Candidate</th>
                    <th className="py-3 pr-4">Headline</th>
                    <th className="py-3 pr-4">Skills</th>
                    <th className="py-3">Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidates
                    .filter(
                      (c) =>
                        !q ||
                        c.user?.name?.toLowerCase().includes(q) ||
                        c.user?.email?.toLowerCase().includes(q) ||
                        c.skills?.some((s) => s.toLowerCase().includes(q))
                    )
                    .map((c) => (
                      <tr key={c._id}>
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-brand-navy">{c.user?.name}</p>
                          <p className="text-xs text-brand-slate">{c.user?.email}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-brand-slate">{c.headline}</td>
                        <td className="py-3.5 pr-4">
                          <div className="flex flex-wrap gap-1">
                            {(c.skills || []).slice(0, 5).map((sk) => (
                              <span
                                key={sk}
                                className="px-2 py-0.5 rounded bg-brand-ice/40 text-brand-navy text-xs"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5">
                          {c.resumeUrl ? (
                            <a
                              href={getServerAssetUrl(c.resumeUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-brand-ocean font-semibold hover:underline"
                            >
                              View Resume <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <span className="text-xs text-brand-slate">Not uploaded</span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MANAGE EMPLOYERS */}
          {activeTab === 'employers' && (
            <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-brand-slate">
                    <th className="py-3 pr-4">Company</th>
                    <th className="py-3 pr-4">Industry</th>
                    <th className="py-3 pr-4">Contact</th>
                    <th className="py-3">Headquarters</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employers
                    .filter(
                      (e) =>
                        !q ||
                        e.companyName?.toLowerCase().includes(q) ||
                        e.industry?.toLowerCase().includes(q)
                    )
                    .map((emp) => (
                      <tr key={emp._id}>
                        <td className="py-3.5 pr-4 font-semibold text-brand-navy">
                          {emp.companyName}
                        </td>
                        <td className="py-3.5 pr-4 text-brand-slate">{emp.industry}</td>
                        <td className="py-3.5 pr-4 text-brand-slate">
                          {emp.user?.name} ({emp.user?.email})
                        </td>
                        <td className="py-3.5 text-brand-slate">{emp.headquarters}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MANAGE HIRING REQUESTS & STAFFING REQUIREMENTS */}
          {activeTab === 'hiring' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-brand-navy">
                      Notification Channel Diagnostics
                    </h2>
                    <p className="text-xs text-brand-slate">
                      Verify live MongoDB, SMTP (info.ironixtechnology@gmail.com), and Meta WhatsApp Cloud API (+916351871271) readiness.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleVerifyIntegrations}
                      disabled={diagLoading}
                      className="px-4 py-2 rounded-xl border border-brand-cyan text-brand-ocean text-xs font-semibold hover:bg-brand-ice/30 transition disabled:opacity-60"
                    >
                      {diagLoading ? 'Checking...' : 'Verify Connections'}
                    </button>
                    <button
                      type="button"
                      onClick={handleTestAlerts}
                      disabled={diagLoading}
                      className="px-4 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold shadow-cyan-sm transition disabled:opacity-60"
                    >
                      Send Test Alerts
                    </button>
                  </div>
                </div>

                {integrationDiag && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
                    <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                      <p className="font-bold text-brand-navy">MongoDB</p>
                      <p className={integrationDiag.database?.connected ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                        {integrationDiag.database?.status || (integrationDiag.database?.connected ? 'Connected' : 'Failed')}
                      </p>
                      {integrationDiag.database?.error && (
                        <p className="text-[11px] text-brand-slate mt-0.5">{integrationDiag.database.error}</p>
                      )}
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                      <p className="font-bold text-brand-navy">SMTP Email</p>
                      <p className={integrationDiag.smtp?.connected ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                        {integrationDiag.smtp?.status || 'Not Configured'}
                        {integrationDiag.smtp?.connected ? ` (${integrationDiag.smtp.recipient})` : ''}
                      </p>
                      {integrationDiag.smtp?.error && (
                        <p className="text-[11px] text-brand-slate mt-0.5">{integrationDiag.smtp.error}</p>
                      )}
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                      <p className="font-bold text-brand-navy">Meta WhatsApp Cloud API</p>
                      <p className={integrationDiag.whatsapp?.authenticated ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                        {integrationDiag.whatsapp?.status || 'Not Configured'}
                        {integrationDiag.whatsapp?.authenticated ? ` (${integrationDiag.whatsapp.recipient})` : ''}
                      </p>
                      {integrationDiag.whatsapp?.templateName && (
                        <p className="text-[11px] text-brand-slate mt-0.5">
                          Template: {integrationDiag.whatsapp.templateName} ({integrationDiag.whatsapp.templateStatus})
                        </p>
                      )}
                      {integrationDiag.whatsapp?.error && (
                        <p className="text-[11px] text-brand-slate mt-0.5">{integrationDiag.whatsapp.error}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-brand-navy">
                  Staffing Requirements (/api/requirements)
                </h2>
                {requirements.length === 0 ? (
                  <p className="text-sm text-brand-slate">No staffing requirements submitted yet.</p>
                ) : (
                  requirements.map((r) => (
                    <div
                      key={r._id}
                      className="p-5 rounded-2xl border border-brand-ice flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-brand-ice/45 text-brand-ocean text-xs font-bold">
                            {r.referenceCode}
                          </span>
                          <h3 className="font-bold text-brand-navy">
                            {r.company} — {r.jobTitle} ({r.numberOfOpenings}x)
                          </h3>
                          <StatusBadge status={r.status} />
                        </div>
                        <p className="text-xs sm:text-sm text-brand-slate">
                          {r.name} ({r.workEmail} &bull; {r.phone}) &bull; {r.employmentType} &bull;{' '}
                          {r.workLocation} &bull; Start: {r.targetStartDate}
                          {r.budgetOrRate ? ` • Rate: ${r.budgetOrRate}` : ''}
                        </p>
                        <p className="text-xs text-brand-navy font-medium">
                          Skills: {r.requiredSkills}
                        </p>
                        <p className="text-xs text-brand-slate">{r.jobDescription}</p>
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                          <span
                            className={`px-2 py-0.5 rounded-full border ${
                              r.notifications?.email?.status === 'sent'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            Email: {r.notifications?.email?.status || 'pending'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border ${
                              r.notifications?.mobile?.status === 'sent' &&
                              r.notifications?.mobile?.deliveryState !== 'failed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            WhatsApp: {r.notifications?.mobile?.deliveryState || r.notifications?.mobile?.status || 'pending'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {(r.notifications?.email?.status !== 'sent' ||
                          r.notifications?.mobile?.status !== 'sent') && (
                          <button
                            type="button"
                            onClick={() => handleRetryRequirementNotifications(r._id)}
                            className="px-3 py-2 rounded-xl border border-brand-cyan text-brand-ocean text-xs font-semibold hover:bg-brand-ice/30 transition"
                          >
                            Retry Alerts
                          </button>
                        )}
                        <select
                          value={r.status}
                          onChange={(e) => handleRequirementStatus(r._id, e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                        >
                          {['New', 'Reviewing', 'Matched', 'Closed'].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {hiringRequests.length > 0 && (
                <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm space-y-4">
                  <h2 className="text-lg font-bold text-brand-navy">Legacy Employer Requests</h2>
                  {hiringRequests.map((h) => (
                    <div
                      key={h._id}
                      className="p-5 rounded-2xl border border-brand-ice flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-bold text-brand-navy">
                            {h.companyName} — {h.jobPosition} ({h.numberOfResources}x)
                          </h3>
                          <StatusBadge status={h.status} />
                        </div>
                        <p className="text-xs sm:text-sm text-brand-slate">
                          {h.contactPerson} ({h.businessEmail}) &bull; {h.employmentType} &bull; Skills:{' '}
                          {h.requiredSkills}
                        </p>
                        <p className="text-xs text-brand-slate mt-1">{h.projectDescription}</p>
                      </div>
                      <select
                        value={h.status}
                        onChange={(e) => handleHiringStatus(h._id, e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold shrink-0"
                      >
                        {['New', 'Reviewing', 'Matched', 'Closed'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MANAGE INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm space-y-4">
              {inquiries.map((inq) => (
                <div
                  key={inq._id}
                  className="p-5 rounded-2xl border border-brand-ice flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-bold text-brand-navy">{inq.subject}</h3>
                      <StatusBadge status={inq.status} />
                    </div>
                    <p className="text-xs sm:text-sm text-brand-slate">
                      {inq.name} ({inq.email}) &bull; {inq.inquiryType}
                    </p>
                    <p className="text-xs text-brand-slate mt-1">{inq.message}</p>
                  </div>
                  <select
                    value={inq.status}
                    onChange={(e) => handleInquiryStatus(inq._id, e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold shrink-0"
                  >
                    {['New', 'In Progress', 'Resolved'].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* MANAGE USERS */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-3xl p-6 border border-brand-ice shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-brand-slate">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Account Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="py-3.5 pr-4 font-semibold text-brand-navy">{u.name}</td>
                      <td className="py-3.5 pr-4 text-brand-slate">{u.email}</td>
                      <td className="py-3.5 pr-4 uppercase text-xs font-bold text-brand-ocean">
                        {u.role}
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={u.isActive ? 'Active' : 'Paused'} />
                      </td>
                      <td className="py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleUser(u)}
                          className="px-3 py-1.5 rounded-lg border border-brand-ice text-xs font-semibold text-brand-navy hover:border-brand-cyan"
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CONFIGURABLE COMPANY CONTACT SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm space-y-4 max-w-3xl"
            >
              <h2 className="text-xl font-bold text-brand-navy">
                Configurable Company Contact &amp; Office Settings
              </h2>
              <p className="text-xs sm:text-sm text-brand-slate">
                Update the corporate email, phone number, office address, and Google Maps query
                displayed across the Contact page and Footer.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Business Email
                  </label>
                  <input
                    value={settingsForm.businessEmail || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, businessEmail: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Phone Number
                  </label>
                  <input
                    value={settingsForm.phoneNumber || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, phoneNumber: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Office Address Line 1
                  </label>
                  <input
                    value={settingsForm.officeAddressLine1 || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, officeAddressLine1: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Office Address Line 2
                  </label>
                  <input
                    value={settingsForm.officeAddressLine2 || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, officeAddressLine2: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    City, State, ZIP
                  </label>
                  <input
                    value={settingsForm.cityStateZip || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, cityStateZip: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Google Maps Query
                  </label>
                  <input
                    value={settingsForm.mapQuery || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, mapQuery: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-cyan-sm"
              >
                Save Company Settings
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ADD / EDIT JOB MODAL */}
      {showJobModal && (
        <div className="fixed inset-0 z-50 bg-brand-navy/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-brand-ice shadow-2xl">
            <h2 className="text-2xl font-bold text-brand-navy mb-4">
              {editingJobId ? 'Edit Job Posting' : 'Create New Job Posting'}
            </h2>
            <form onSubmit={handleSaveJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Job Title *
                  </label>
                  <input
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Client / Company *
                  </label>
                  <input
                    required
                    value={jobForm.company}
                    onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Location *
                  </label>
                  <input
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Category *
                  </label>
                  <input
                    required
                    value={jobForm.category}
                    onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Employment Type
                  </label>
                  <select
                    value={jobForm.employmentType}
                    onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Contract-to-Hire">Contract-to-Hire</option>
                    <option value="Part-Time">Part-Time</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Experience Level
                  </label>
                  <select
                    value={jobForm.experienceLevel}
                    onChange={(e) => setJobForm({ ...jobForm, experienceLevel: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Entry">Entry</option>
                    <option value="Mid">Mid</option>
                    <option value="Senior">Senior</option>
                    <option value="Lead">Lead</option>
                    <option value="Executive">Executive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Salary Display Label
                  </label>
                  <input
                    value={jobForm.salaryLabel}
                    onChange={(e) => setJobForm({ ...jobForm, salaryLabel: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">Status</label>
                  <select
                    value={jobForm.status}
                    onChange={(e) => setJobForm({ ...jobForm, status: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">
                  Skills (comma-separated)
                </label>
                <input
                  value={jobForm.skills}
                  onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">
                  Job Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy">
                <input
                  type="checkbox"
                  checked={jobForm.isFeatured}
                  onChange={(e) => setJobForm({ ...jobForm, isFeatured: e.target.checked })}
                />
                Feature on Homepage
              </label>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowJobModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
                >
                  {editingJobId ? 'Save Changes' : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageTransition>
  );
};

export default AdminPage;
