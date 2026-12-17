import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  UserCheck,
  FileText,
  Upload,
  Briefcase,
  Settings,
  Plus,
  X,
  CheckCircle2,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { StatusBadge } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { authService, candidateService, applicationService } from '../services';
import { getServerAssetUrl } from '../services/api';

const CandidatesPage = () => {
  const { user, isAuthenticated, login, register, logout, refreshUser } = useAuth();
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    headline: '',
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('applications');
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const [accountForm, setAccountForm] = useState({
    name: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
  });

  const loadDashboard = useCallback(async () => {
    if (!isAuthenticated || (user?.role !== 'candidate' && user?.role !== 'admin')) return;
    try {
      const [profRes, appRes] = await Promise.all([
        candidateService.getProfile(),
        applicationService.getMyApplications(),
      ]);
      setProfile(profRes.profile);
      setApplications(appRes.applications || []);
      setAccountForm({
        name: profRes.profile?.user?.name || user?.name || '',
        phone: profRes.profile?.user?.phone || user?.phone || '',
        currentPassword: '',
        newPassword: '',
      });
    } catch (_err) {
      // Handled gracefully
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await login({ email: authForm.email, password: authForm.password });
      } else {
        await register({ ...authForm, role: 'candidate' });
      }
    } catch (err) {
      setAuthError(err.friendlyMessage || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await candidateService.updateProfile({
        name: accountForm.name,
        phone: accountForm.phone,
        headline: profile.headline,
        location: profile.location,
        experienceYears: profile.experienceYears,
        currentTitle: profile.currentTitle,
        targetRole: profile.targetRole,
        skills: profile.skills,
        bio: profile.bio,
        portfolioUrl: profile.portfolioUrl,
        linkedinUrl: profile.linkedinUrl,
        availability: profile.availability,
        workAuthorization: profile.workAuthorization,
        expectedSalary: profile.expectedSalary,
      });
      setProfile(res.profile);
      await refreshUser();
      setStatusMsg('Profile & skills updated successfully.');
    } catch (err) {
      setErrorMsg(err.friendlyMessage || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean || !profile) return;
    if (!profile.skills?.includes(clean)) {
      setProfile({ ...profile, skills: [...(profile.skills || []), clean] });
    }
    setSkillInput('');
  };

  const removeSkill = (sk) => {
    setProfile({
      ...profile,
      skills: (profile.skills || []).filter((item) => item !== sk),
    });
  };

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('resume', resumeFile);
      const res = await candidateService.uploadResume(fd);
      setProfile(res.profile);
      setResumeFile(null);
      await refreshUser();
      setStatusMsg('Resume uploaded and saved to your profile.');
    } catch (err) {
      setErrorMsg(err.friendlyMessage || 'Resume upload failed.');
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
      setStatusMsg('Account settings saved.');
    } catch (err) {
      setErrorMsg(err.friendlyMessage || 'Could not update account settings.');
    } finally {
      setSaving(false);
    }
  };

  // Unauthenticated or wrong role view
  if (!isAuthenticated || (user?.role !== 'candidate' && user?.role !== 'admin')) {
    return (
      <PageTransition title="Candidate Portal">
        <section className="bg-brand-navy text-white py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-3">
              IRONIX Candidate Portal
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display">
              Manage Your Career Profile, Resume &amp; Applications
            </h1>
          </div>
        </section>

        <section className="py-14 bg-brand-ice/20 min-h-[65vh]">
          <div className="max-w-lg mx-auto px-4">
            {isAuthenticated && user?.role === 'employer' && (
              <div className="mb-4 p-4 rounded-2xl bg-white border border-brand-cyan text-sm text-brand-navy">
                You are currently signed in as an Employer ({user.email}).{' '}
                <button onClick={logout} className="font-bold text-brand-ocean underline">
                  Sign out
                </button>{' '}
                to access Candidate sign-in.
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
                  Candidate Sign In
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
                  Create Account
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
                        Full Name *
                      </label>
                      <input
                        required
                        value={authForm.name}
                        onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="Jordan Taylor"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Professional Headline
                      </label>
                      <input
                        value={authForm.headline}
                        onChange={(e) => setAuthForm({ ...authForm, headline: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="Senior Cloud / Full-Stack Engineer"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                    placeholder="you@example.com"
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

                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Phone Number
                    </label>
                    <input
                      value={authForm.phone}
                      onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-cyan-sm hover:shadow-cyan-glow transition disabled:opacity-60"
                >
                  {authLoading
                    ? 'Please wait...'
                    : authMode === 'login'
                    ? 'Sign In to Candidate Portal'
                    : 'Register Candidate Account'}
                </button>
              </form>

              {authMode === 'login' && (
                <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setAuthForm({
                        ...authForm,
                        email: 'candidate.demo@ironixtechnology.example.com',
                        password: 'CandidateDemo!2026',
                      })
                    }
                    className="text-xs font-semibold text-brand-ocean hover:text-brand-cyan underline"
                  >
                    Auto-fill Demo Candidate Credentials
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
    <PageTransition title="Candidate Dashboard">
      <section className="bg-brand-navy text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
              Candidate Dashboard
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-brand-ice/80">{profile?.headline || user.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/jobs"
              className="px-4 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-cyan-sm"
            >
              Browse Open Jobs
            </Link>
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
          {/* Quick KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-brand-ice">
              <p className="text-xs font-semibold text-brand-slate">Applications Submitted</p>
              <p className="text-2xl font-extrabold text-brand-navy mt-1">{applications.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-brand-ice">
              <p className="text-xs font-semibold text-brand-slate">Skills Listed</p>
              <p className="text-2xl font-extrabold text-brand-ocean mt-1">
                {profile?.skills?.length || 0}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-brand-ice">
              <p className="text-xs font-semibold text-brand-slate">Resume Status</p>
              <p className="text-sm font-bold text-brand-navy mt-2">
                {profile?.resumeUrl ? 'Uploaded & Ready' : 'Not Uploaded Yet'}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-brand-ice">
              <p className="text-xs font-semibold text-brand-slate">Availability</p>
              <p className="text-sm font-bold text-brand-cyan mt-2">
                {profile?.availability || 'Immediate'}
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'applications', label: 'My Applications', icon: Briefcase },
              { id: 'profile', label: 'Profile & Skills', icon: UserCheck },
              { id: 'resume', label: 'Resume Management', icon: FileText },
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

          {/* TAB 1: APPLICATIONS TRACKING */}
          {activeTab === 'applications' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm">
              <h2 className="text-xl font-bold text-brand-navy mb-5">
                Job Applications &amp; Status Tracking
              </h2>
              {applications.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-brand-slate mb-4">
                    You have not applied to any positions yet.
                  </p>
                  <Link
                    to="/jobs"
                    className="inline-block px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
                  >
                    Explore Open Positions
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-brand-slate">
                        <th className="py-3 pr-4">Position</th>
                        <th className="py-3 pr-4">Company</th>
                        <th className="py-3 pr-4">Applied Date</th>
                        <th className="py-3 pr-4">Resume</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {applications.map((app) => (
                        <tr key={app._id} className="hover:bg-brand-ice/10">
                          <td className="py-3.5 pr-4 font-semibold text-brand-navy">
                            {app.job ? (
                              <Link to={`/jobs/${app.job._id}`} className="hover:text-brand-ocean">
                                {app.job.title}
                              </Link>
                            ) : (
                              'Position Archived'
                            )}
                          </td>
                          <td className="py-3.5 pr-4 text-brand-slate">
                            {app.job?.company || 'IRONIX Client'}
                          </td>
                          <td className="py-3.5 pr-4 text-brand-slate">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 pr-4">
                            <a
                              href={getServerAssetUrl(app.resumeUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-brand-ocean font-medium hover:underline"
                            >
                              <span>{app.resumeOriginalName || 'View Resume'}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </td>
                          <td className="py-3.5">
                            <StatusBadge status={app.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PROFILE & SKILLS MANAGEMENT */}
          {activeTab === 'profile' && profile && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm space-y-6"
            >
              <h2 className="text-xl font-bold text-brand-navy">
                Candidate Profile &amp; Skills Management
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Full Name
                  </label>
                  <input
                    value={accountForm.name}
                    onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Phone Number
                  </label>
                  <input
                    value={accountForm.phone}
                    onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Professional Headline
                  </label>
                  <input
                    value={profile.headline || ''}
                    onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Location
                  </label>
                  <input
                    value={profile.location || ''}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Current Title
                  </label>
                  <input
                    value={profile.currentTitle || ''}
                    onChange={(e) => setProfile({ ...profile, currentTitle: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Target Role
                  </label>
                  <input
                    value={profile.targetRole || ''}
                    onChange={(e) => setProfile({ ...profile, targetRole: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={profile.experienceYears || 0}
                    onChange={(e) => setProfile({ ...profile, experienceYears: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Expected Compensation
                  </label>
                  <input
                    value={profile.expectedSalary || ''}
                    onChange={(e) => setProfile({ ...profile, expectedSalary: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                    placeholder="$145,000 / yr or $80/hr"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Availability
                  </label>
                  <select
                    value={profile.availability || 'Immediate'}
                    onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  >
                    <option value="Immediate">Immediate</option>
                    <option value="2 Weeks">2 Weeks</option>
                    <option value="1 Month">1 Month</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    US Work Authorization
                  </label>
                  <select
                    value={profile.workAuthorization || 'US Citizen'}
                    onChange={(e) => setProfile({ ...profile, workAuthorization: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  >
                    <option value="US Citizen">US Citizen</option>
                    <option value="Green Card">Green Card</option>
                    <option value="H-1B">H-1B</option>
                    <option value="OPT/CPT">OPT/CPT</option>
                    <option value="TN Visa">TN Visa</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Skills Tag Builder */}
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-2">
                  Technical Skills
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add a skill (e.g., AWS, React, Kubernetes)..."
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-brand-navy text-white text-sm font-semibold"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(profile.skills || []).map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-ice/50 text-brand-navy text-xs font-semibold"
                    >
                      <span>{sk}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(sk)}
                        className="text-brand-slate hover:text-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">
                  Executive Summary / Bio
                </label>
                <textarea
                  rows={4}
                  value={profile.bio || ''}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-cyan-sm hover:shadow-cyan-glow transition disabled:opacity-60"
              >
                {saving ? 'Saving Profile...' : 'Save Profile & Skills'}
              </button>
            </form>
          )}

          {/* TAB 3: RESUME MANAGEMENT */}
          {activeTab === 'resume' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-brand-navy">Resume Upload &amp; Storage</h2>

              {profile?.resumeUrl && (
                <div className="p-4 rounded-2xl bg-brand-ice/30 border border-brand-cyan/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-brand-ocean" />
                    <div>
                      <p className="text-sm font-bold text-brand-navy">
                        {profile.resumeOriginalName || 'Current Resume'}
                      </p>
                      <p className="text-xs text-brand-slate">
                        Active on your Candidate Profile for quick job applications
                      </p>
                    </div>
                  </div>
                  <a
                    href={getServerAssetUrl(profile.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-brand-ice text-xs font-bold text-brand-ocean hover:border-brand-cyan"
                  >
                    <span>View Resume</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <form onSubmit={handleResumeUpload} className="space-y-4">
                <label className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-brand-ice hover:border-brand-cyan bg-brand-ice/10 cursor-pointer transition">
                  <Upload className="w-8 h-8 text-brand-cyan mb-2" />
                  <span className="text-sm font-semibold text-brand-navy">
                    {resumeFile ? resumeFile.name : 'Click to select PDF, DOC, or DOCX (Max 5MB)'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                </label>
                <button
                  type="submit"
                  disabled={!resumeFile || saving}
                  className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold disabled:opacity-50"
                >
                  {saving ? 'Uploading...' : 'Upload & Save Resume'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: ACCOUNT SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={handleAccountUpdate}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-ice shadow-sm space-y-4 max-w-2xl"
            >
              <h2 className="text-xl font-bold text-brand-navy">Account &amp; Password Settings</h2>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">
                  Account Name
                </label>
                <input
                  value={accountForm.name}
                  onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1">
                  Phone Number
                </label>
                <input
                  value={accountForm.phone}
                  onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                />
              </div>
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-slate mb-3">
                  Change Password (Optional)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="password"
                    placeholder="Current Password"
                    value={accountForm.currentPassword}
                    onChange={(e) =>
                      setAccountForm({ ...accountForm, currentPassword: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                  <input
                    type="password"
                    placeholder="New Password (min 8 chars)"
                    value={accountForm.newPassword}
                    onChange={(e) =>
                      setAccountForm({ ...accountForm, newPassword: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold"
              >
                {saving ? 'Updating...' : 'Update Account Settings'}
              </button>
            </form>
          )}
        </div>
      </section>
    </PageTransition>
  );
};

export default CandidatesPage;
