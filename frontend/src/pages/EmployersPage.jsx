import { useEffect, useState, useCallback } from 'react';
import {
  Building2,
  ClipboardList,
  PlusCircle,
  Settings,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { StatusBadge } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { authService, employerService } from '../services';

const EmployersPage = () => {
  const { user, isAuthenticated, login, register, logout, refreshUser } = useAuth();
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    companyName: '',
    industry: 'Information Technology',
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('requests');
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const [reqForm, setReqForm] = useState({
    companyName: '',
    contactPerson: '',
    businessEmail: '',
    phoneNumber: '',
    jobPosition: '',
    requiredSkills: '',
    numberOfResources: 1,
    employmentType: 'Contract Staffing',
    projectDescription: '',
    additionalRequirements: '',
  });

  const [accountForm, setAccountForm] = useState({
    name: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
  });

  const loadEmployerDashboard = useCallback(async () => {
    if (!isAuthenticated || (user?.role !== 'employer' && user?.role !== 'admin')) return;
    try {
      const [profRes, reqRes] = await Promise.all([
        employerService.getProfile(),
        employerService.getMyHiringRequests(),
      ]);
      const p = profRes.profile;
      setProfile(p);
      setRequests(reqRes.requests || []);
      setReqForm((prev) => ({
        ...prev,
        companyName: p?.companyName || '',
        contactPerson: p?.contactPerson || user?.name || '',
        businessEmail: user?.email || '',
        phoneNumber: p?.phone || user?.phone || '',
      }));
      setAccountForm({
        name: p?.user?.name || user?.name || '',
        phone: p?.user?.phone || user?.phone || '',
        currentPassword: '',
        newPassword: '',
      });
    } catch (_err) {
      // Ignored gracefully
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadEmployerDashboard();
  }, [loadEmployerDashboard]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await login({ email: authForm.email, password: authForm.password });
      } else {
        await register({ ...authForm, role: 'employer' });
      }
    } catch (err) {
      setAuthError(err.friendlyMessage || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await employerService.updateProfile({
        ...profile,
        name: accountForm.name,
      });
      setProfile(res.profile);
      await refreshUser();
      setStatusMsg('Company profile updated successfully.');
    } catch (err) {
      setErrorMsg(err.friendlyMessage || 'Could not update company profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await employerService.createHiringRequest(reqForm);
      setStatusMsg('Staffing requirement submitted and routed to IRONIX delivery leads.');
      setReqForm((prev) => ({
        ...prev,
        jobPosition: '',
        requiredSkills: '',
        numberOfResources: 1,
        projectDescription: '',
        additionalRequirements: '',
      }));
      await loadEmployerDashboard();
      setActiveTab('requests');
    } catch (err) {
      setErrorMsg(err.friendlyMessage || 'Failed to submit staffing requirement.');
    } finally {
      setSaving(false);
    }
  };

  const handleAccountUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await authService.updateAccount(accountForm);
      await refreshUser();
      setAccountForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      setStatusMsg('Account settings updated.');
    } catch (err) {
      setErrorMsg(err.friendlyMessage || 'Could not update account settings.');
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated || (user?.role !== 'employer' && user?.role !== 'admin')) {
    return (
      <PageTransition title="Employer Portal">
        <section className="bg-brand-navy text-white py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-3">
              IRONIX Employer Portal
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display">
              Manage Your Company Profile &amp; IT Staffing Requirements
            </h1>
          </div>
        </section>

        <section className="py-14 bg-brand-ice/20 min-h-[65vh]">
          <div className="max-w-lg mx-auto px-4">
            {isAuthenticated && user?.role === 'candidate' && (
              <div className="mb-4 p-4 rounded-2xl bg-white border border-brand-cyan text-sm text-brand-navy">
                You are currently signed in as a Candidate ({user.email}).{' '}
                <button onClick={logout} className="font-bold text-brand-ocean underline">
                  Sign out
                </button>{' '}
                to sign in as an Employer.
              </div>
            )}

            <div className="bg-white rounded-3xl p-8 border border-brand-ice shadow-card-enterprise">
              <div className="flex rounded-xl bg-brand-ice/35 p-1 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition ${
                    authMode === 'login' ? 'bg-brand-navy text-white shadow' : 'text-brand-slate'
                  }`}
                >
                  Employer Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                  }}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition ${
                    authMode === 'register' ? 'bg-brand-navy text-white shadow' : 'text-brand-slate'
                  }`}
                >
                  Employer Registration
                </button>
              </div>

              {authError && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Company Name *
                      </label>
                      <input
                        required
                        value={authForm.companyName}
                        onChange={(e) => setAuthForm({ ...authForm, companyName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="Enterprise Corp"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Contact Person Name *
                      </label>
                      <input
                        required
                        value={authForm.name}
                        onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="Alex Morgan"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                    placeholder="hiring@enterprise.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Password * (min 8 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-cyan-sm hover:shadow-cyan-glow transition disabled:opacity-60"
                >
                  {authLoading
                    ? 'Please wait...'
                    : authMode === 'login'
                    ? 'Sign In to Employer Portal'
                    : 'Register Employer Account'}
                </button>
              </form>

              {authMode === 'login' && (
                <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setAuthForm({
                        ...authForm,
                        email: 'employer.demo@ironixtechnology.example.com',
                        password: 'EmployerDemo!2026',
                      })
                    }
                    className="text-xs font-semibold text-brand-ocean hover:text-brand-cyan underline"
                  >
                    Auto-fill Demo Employer Credentials
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition title="Employer Dashboard">
      <section className="bg-brand-navy text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
              Employer Portal
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {profile?.companyName || user.name}
            </h1>
            <p className="text-sm text-brand-ice/80">
              {profile?.industry || 'Enterprise Client'} &bull; {user.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('new-request')}
              className="px-4 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-cyan-sm"
            >
              + New Staffing Requirement
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </section>

      <section className="py-10 bg-brand-ice/20 min-h-[70vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-brand-ice">
              <p className="text-xs font-semibold text-brand-slate">Hiring Requests</p>
              <p className="text-2xl font-extrabold text-brand-navy mt-1">{requests.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-brand-ice">
              <p className="text-xs font-semibold text-brand-slate">Active / Reviewing</p>
              <p className="text-2xl font-extrabold text-brand-ocean mt-1">
                {requests.filter((r) => ['New', 'Reviewing', 'Matched'].includes(r.status)).length}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-brand-ice">
              <p className="text-xs font-semibold text-brand-slate">Company Size</p>
              <p className="text-lg font-bold text-brand-navy mt-1">
                {profile?.companySize || '51-200'} Employees
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'requests', label: 'Manage Hiring Requests', icon: ClipboardList },
              { id: 'new-request', label: 'Submit Staffing Requirement', icon: PlusCircle },
              { id: 'company', label: 'Company Profile', icon: Building2 },
              { id: 'settings', label: 'Account Settings', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setStatusMsg('');
                  setErrorMsg('');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-brand-navy text-white shadow-sm'
                    : 'bg-white text-brand-slate border border-brand-ice hover:border-brand-cyan'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {statusMsg && (
            <div className="p-3.5 rounded-xl bg-brand-ice/45 border border-brand-cyan text-brand-navy text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-ocean" /> {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {errorMsg}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm">
              <h2 className="text-xl font-bold text-brand-navy mb-5">
                Submitted Staffing Requests &amp; Inquiries
              </h2>
              {requests.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-brand-slate mb-4">No staffing requests submitted yet.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('new-request')}
                    className="px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
                  >
                    Submit Your First Requirement
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {requests.map((r) => (
                    <div
                      key={r._id}
                      className="p-5 rounded-2xl border border-brand-ice flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="text-base font-bold text-brand-navy">{r.jobPosition}</h3>
                          <StatusBadge status={r.status} />
                        </div>
                        <p className="text-xs sm:text-sm text-brand-slate">
                          {r.employmentType} &bull; {r.numberOfResources} Resource(s) &bull; Skills:{' '}
                          {r.requiredSkills}
                        </p>
                        <p className="text-xs text-brand-slate mt-1">
                          Submitted {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'new-request' && (
            <form
              onSubmit={handleSubmitRequest}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm space-y-4"
            >
              <h2 className="text-xl font-bold text-brand-navy">Submit Staffing Requirement</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Company Name *
                  </label>
                  <input
                    required
                    value={reqForm.companyName}
                    onChange={(e) => setReqForm({ ...reqForm, companyName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Contact Person *
                  </label>
                  <input
                    required
                    value={reqForm.contactPerson}
                    onChange={(e) => setReqForm({ ...reqForm, contactPerson: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={reqForm.businessEmail}
                    onChange={(e) => setReqForm({ ...reqForm, businessEmail: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={reqForm.phoneNumber}
                    onChange={(e) => setReqForm({ ...reqForm, phoneNumber: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Job Position *
                  </label>
                  <input
                    required
                    value={reqForm.jobPosition}
                    onChange={(e) => setReqForm({ ...reqForm, jobPosition: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                    placeholder="e.g., Principal DevSecOps Engineer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Engagement Type
                  </label>
                  <select
                    value={reqForm.employmentType}
                    onChange={(e) => setReqForm({ ...reqForm, employmentType: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  >
                    <option value="Contract Staffing">Contract Staffing</option>
                    <option value="Permanent Staffing">Permanent Staffing</option>
                    <option value="Contract-to-Hire">Contract-to-Hire</option>
                    <option value="IT Consulting">IT Consulting</option>
                    <option value="Executive Search">Executive Search</option>
                    <option value="Offshore Staffing">Offshore Staffing</option>
                    <option value="RPO">RPO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Number of Resources *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={reqForm.numberOfResources}
                    onChange={(e) => setReqForm({ ...reqForm, numberOfResources: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Required Skills *
                  </label>
                  <input
                    required
                    value={reqForm.requiredSkills}
                    onChange={(e) => setReqForm({ ...reqForm, requiredSkills: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                    placeholder="Kubernetes, Terraform, AWS..."
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">
                  Project Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={reqForm.projectDescription}
                  onChange={(e) => setReqForm({ ...reqForm, projectDescription: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">
                  Additional Requirements
                </label>
                <textarea
                  rows={2}
                  value={reqForm.additionalRequirements}
                  onChange={(e) =>
                    setReqForm({ ...reqForm, additionalRequirements: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-cyan-sm"
              >
                {saving ? 'Submitting...' : 'Submit Staffing Requirement'}
              </button>
            </form>
          )}

          {activeTab === 'company' && profile && (
            <form
              onSubmit={handleProfileSave}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm space-y-4"
            >
              <h2 className="text-xl font-bold text-brand-navy">Company Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Company Name
                  </label>
                  <input
                    value={profile.companyName || ''}
                    onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Industry
                  </label>
                  <input
                    value={profile.industry || ''}
                    onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Company Size
                  </label>
                  <select
                    value={profile.companySize || '51-200'}
                    onChange={(e) => setProfile({ ...profile, companySize: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  >
                    <option value="1-50">1-50</option>
                    <option value="51-200">51-200</option>
                    <option value="201-500">201-500</option>
                    <option value="501-1000">501-1000</option>
                    <option value="1000+">1000+</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Headquarters
                  </label>
                  <input
                    value={profile.headquarters || ''}
                    onChange={(e) => setProfile({ ...profile, headquarters: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Website
                  </label>
                  <input
                    value={profile.website || ''}
                    onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                    placeholder="https://company.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Primary Contact Phone
                  </label>
                  <input
                    value={profile.phone || ''}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">
                  Company Overview
                </label>
                <textarea
                  rows={4}
                  value={profile.description || ''}
                  onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
              >
                {saving ? 'Saving...' : 'Save Company Profile'}
              </button>
            </form>
          )}

          {activeTab === 'settings' && (
            <form
              onSubmit={handleAccountUpdate}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm space-y-4 max-w-2xl"
            >
              <h2 className="text-xl font-bold text-brand-navy">Account Settings</h2>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">Name</label>
                <input
                  value={accountForm.name}
                  onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">Phone</label>
                <input
                  value={accountForm.phone}
                  onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <input
                  type="password"
                  placeholder="Current Password"
                  value={accountForm.currentPassword}
                  onChange={(e) =>
                    setAccountForm({ ...accountForm, currentPassword: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="password"
                  placeholder="New Password (min 8 chars)"
                  value={accountForm.newPassword}
                  onChange={(e) => setAccountForm({ ...accountForm, newPassword: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
              >
                Update Account Settings
              </button>
            </form>
          )}
        </div>
      </section>
    </PageTransition>
  );
};

export default EmployersPage;
