import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft,
  MapPin,
  DollarSign,
  Briefcase,
  CheckCircle2,
  Upload,
  FileText,
  Send,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { jobService, applicationService } from '../services';
import { useAuth } from '../context/AuthContext';

const JobDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.profile?.location || '',
      experienceYears: user?.profile?.experienceYears || 3,
      linkedinUrl: user?.profile?.linkedinUrl || '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        fullName: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.profile?.location || '',
        experienceYears: user.profile?.experienceYears || 3,
        linkedinUrl: user.profile?.linkedinUrl || '',
      });
    }
  }, [user, reset]);

  useEffect(() => {
    const loadJob = async () => {
      setLoading(true);
      try {
        const res = await jobService.getJobById(id);
        setJob(res.job);
      } catch (err) {
        setError(err.friendlyMessage || 'Could not load job details.');
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id]);

  const onApply = async (values) => {
    setSubmitError('');
    const hasProfileResume = Boolean(user?.role === 'candidate' && user?.profile?.resumeUrl);
    if (!resumeFile && !hasProfileResume) {
      setSubmitError('Please attach your resume (PDF, DOC, or DOCX) to submit your application.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('jobId', job._id);
      formData.append('fullName', values.fullName);
      formData.append('email', values.email);
      formData.append('phone', values.phone);
      formData.append('location', values.location || '');
      formData.append('experienceYears', values.experienceYears || 0);
      formData.append('linkedinUrl', values.linkedinUrl || '');
      formData.append('coverLetter', values.coverLetter || '');
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await applicationService.apply(formData);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.friendlyMessage || 'Application submission failed.');
    }
  };

  if (loading) {
    return (
      <PageTransition title="Loading Job">
        <div className="max-w-5xl mx-auto px-4 py-20">
          <div className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
        </div>
      </PageTransition>
    );
  }

  if (error || !job) {
    return (
      <PageTransition title="Job Not Found">
        <div className="max-w-3xl mx-auto px-4 py-24 text-center">
          <h1 className="text-3xl font-bold text-brand-navy">Job Opportunity Unavailable</h1>
          <p className="mt-2 text-brand-slate">{error}</p>
          <Link
            to="/jobs"
            className="mt-6 inline-block px-6 py-3 rounded-xl bg-brand-gradient text-white font-semibold"
          >
            Back to Job Portal
          </Link>
        </div>
      </PageTransition>
    );
  }

  const hasSavedResume = Boolean(user?.role === 'candidate' && user?.profile?.resumeUrl);

  return (
    <PageTransition title={job.title}>
      <section className="bg-brand-navy text-white py-16 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-ice hover:text-brand-cyan mb-5 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Job Portal
          </Link>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-brand-cyan/20 border border-brand-cyan/40 text-brand-ice text-xs font-bold">
              {job.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold">
              {job.employmentType}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold">
              {job.workMode}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-display">
            {job.title}
          </h1>
          <p className="mt-2 text-lg font-semibold text-brand-cyan">{job.company}</p>
          <div className="mt-4 flex flex-wrap gap-6 text-sm text-brand-ice">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-brand-cyan" /> {job.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-brand-cyan" /> {job.salaryLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-brand-cyan" /> {job.experienceLevel} Level
            </span>
          </div>
        </div>
      </section>

      <section className="py-14 bg-brand-ice/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Job Details */}
          <div className="lg:col-span-7 space-y-8 bg-white p-8 rounded-3xl border border-brand-ice shadow-sm">
            <div>
              <h2 className="text-2xl font-bold text-brand-navy mb-3">Role Overview</h2>
              <p className="text-brand-slate leading-relaxed">{job.description}</p>
            </div>

            {job.responsibilities?.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-brand-navy mb-3">Key Responsibilities</h3>
                <ul className="space-y-2.5">
                  {job.responsibilities.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-brand-slate">
                      <CheckCircle2 className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements?.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-brand-navy mb-3">Required Qualifications</h3>
                <ul className="space-y-2.5">
                  {job.requirements.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-brand-slate">
                      <CheckCircle2 className="w-5 h-5 text-brand-ocean shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.skills?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-brand-navy mb-3">Target Technical Stack</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((sk) => (
                    <span
                      key={sk}
                      className="px-3.5 py-1.5 rounded-xl bg-brand-ice/40 text-brand-navy text-xs sm:text-sm font-semibold"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Apply Now Panel */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 bg-white p-7 sm:p-8 rounded-3xl border border-brand-ice shadow-card-enterprise">
              <h2 className="text-2xl font-bold text-brand-navy">Apply for This Role</h2>
              <p className="text-xs sm:text-sm text-brand-slate mt-1">
                Submit your profile and resume directly to IRONIX TECHNOLOGY recruiters.
              </p>

              {submitted ? (
                <div className="mt-6 p-6 rounded-2xl bg-brand-ice/35 border border-brand-cyan space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-brand-ocean" />
                  <h3 className="text-lg font-bold text-brand-navy">Application Submitted!</h3>
                  <p className="text-sm text-brand-slate">
                    Your application for <strong>{job.title}</strong> has been saved. You can track
                    real-time status updates inside the Candidate Portal.
                  </p>
                  <Link
                    to="/candidates"
                    className="inline-block text-sm font-bold text-brand-ocean underline"
                  >
                    Go to Candidate Portal
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onApply)} className="mt-6 space-y-4">
                  {submitError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm">
                      {submitError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Full Name *
                    </label>
                    <input
                      {...register('fullName', { required: 'Full name is required' })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="Jordan Taylor"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      {...register('email', { required: 'Email is required' })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="you@example.com"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Phone Number *
                      </label>
                      <input
                        {...register('phone', { required: 'Phone is required' })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Years of Experience
                      </label>
                      <input
                        type="number"
                        min="0"
                        {...register('experienceYears')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Current Location
                    </label>
                    <input
                      {...register('location')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="Austin, TX"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      LinkedIn / Portfolio URL
                    </label>
                    <input
                      {...register('linkedinUrl')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="https://linkedin.com/in/..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Resume Upload (PDF, DOC, DOCX — Max 5MB) {hasSavedResume ? '(Optional if using saved resume)' : '*'}
                    </label>
                    <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-brand-ice hover:border-brand-cyan bg-brand-ice/15 cursor-pointer text-xs sm:text-sm font-medium text-brand-navy transition">
                      <Upload className="w-4 h-4 text-brand-ocean" />
                      <span>
                        {resumeFile
                          ? resumeFile.name
                          : hasSavedResume
                          ? `Using profile resume (${user.profile.resumeOriginalName || 'Saved'}) or click to replace`
                          : 'Choose Resume File'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    {hasSavedResume && !resumeFile && (
                      <p className="mt-1.5 text-xs text-brand-ocean flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> Saved candidate profile resume ready.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Cover Note / Availability
                    </label>
                    <textarea
                      rows={3}
                      {...register('coverLetter')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="Highlight relevant project impact and notice period..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-cyan-sm hover:shadow-cyan-glow transition disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Submitting Application...' : 'Submit Application'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default JobDetailPage;
