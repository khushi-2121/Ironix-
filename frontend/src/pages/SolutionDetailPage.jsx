import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CheckCircle2, ArrowLeft, Send, Sparkles } from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { AnimatedButton } from '../components/common/MotionPrimitives';
import { solutionsData } from '../data/solutionsData';
import { inquiryService } from '../services';

const SolutionDetailPage = () => {
  const { slug } = useParams();
  const solution = solutionsData.find((s) => s.slug === slug) || solutionsData[0];

  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      employmentType:
        solution.slug === 'rpo'
          ? 'RPO'
          : solution.title,
      numberOfResources: 1,
    },
  });

  const onSubmit = async (values) => {
    setSubmitError('');
    try {
      await inquiryService.submitHiringRequest({
        ...values,
        employmentType:
          solution.slug === 'rpo'
            ? 'RPO'
            : [
                'Contract Staffing',
                'Permanent Staffing',
                'Contract-to-Hire',
                'IT Consulting',
                'Executive Search',
                'Offshore Staffing',
                'RPO',
              ].includes(solution.title)
            ? solution.title
            : 'Contract Staffing',
      });
      setSubmitted(true);
      reset();
    } catch (err) {
      setSubmitError(err.friendlyMessage || 'Could not submit inquiry. Please try again.');
    }
  };

  return (
    <PageTransition title={solution.title}>
      {/* Hero */}
      <section className="bg-brand-navy text-white py-20 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/solutions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-ice hover:text-brand-cyan mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" /> All Staffing Solutions
          </Link>
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-4">
              <Sparkles className="w-3.5 h-3.5 text-brand-cyan" /> {solution.heroHighlight}
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white font-display">
              {solution.title}
            </h1>
            <p className="mt-4 text-lg text-brand-ice/85 leading-relaxed">{solution.tagline}</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <AnimatedButton to="/hire-talent" variant="primary">
                Launch Hiring Request
              </AnimatedButton>
              <AnimatedButton to="/jobs" variant="outlineDark">
                Browse Open Roles
              </AnimatedButton>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction & Key Benefits */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-3xl font-bold text-brand-navy">Service Introduction</h2>
            <p className="text-brand-slate text-base sm:text-lg leading-relaxed">
              {solution.intro}
            </p>
            <h3 className="text-xl font-bold text-brand-navy pt-3">Business Value</h3>
            <ul className="space-y-3">
              {solution.businessValue.map((val) => (
                <li key={val} className="flex items-start gap-2.5 text-sm sm:text-base text-brand-slate">
                  <CheckCircle2 className="w-5 h-5 text-brand-ocean shrink-0 mt-0.5" />
                  <span>{val}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 p-8 rounded-3xl bg-brand-ice/25 border border-brand-ice">
            <h3 className="text-2xl font-bold text-brand-navy mb-5">Key Benefits</h3>
            <ul className="space-y-4">
              {solution.benefits.map((b) => (
                <li
                  key={b}
                  className="p-4 rounded-xl bg-white border border-brand-ice flex items-start gap-3 text-sm sm:text-base text-brand-navy font-medium"
                >
                  <CheckCircle2 className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-16 bg-brand-navy text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-10 text-center">
            {solution.title} Delivery Process
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {solution.process.map((step) => (
              <div
                key={step.step}
                className="p-6 rounded-2xl bg-white/5 border border-brand-cyan/25"
              >
                <span className="text-2xl font-extrabold text-brand-cyan font-display">
                  {step.step}
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-sm text-brand-ice/80 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solution Inquiry Form connected to MongoDB */}
      <section className="py-20 bg-brand-ice/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-brand-ice shadow-card-enterprise">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-navy">
              Inquire About {solution.title}
            </h2>
            <p className="mt-2 text-sm text-brand-slate">
              Submit your staffing parameters directly to our delivery team. All inquiries are
              securely stored in our enterprise database.
            </p>

            {submitted ? (
              <div className="mt-6 p-6 rounded-2xl bg-brand-ice/35 border border-brand-cyan text-brand-navy">
                <p className="font-bold text-lg">Inquiry Received</p>
                <p className="text-sm text-brand-slate mt-1">
                  Thank you for contacting IRONIX TECHNOLOGY regarding {solution.title}. A staffing
                  specialist will follow up shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-sm font-semibold text-brand-ocean underline"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                {submitError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {submitError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Company Name *
                    </label>
                    <input
                      {...register('companyName', { required: 'Company name is required' })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="Your Enterprise Name"
                    />
                    {errors.companyName && (
                      <p className="text-xs text-red-600 mt-1">{errors.companyName.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Contact Person *
                    </label>
                    <input
                      {...register('contactPerson', { required: 'Contact name is required' })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="Full Name"
                    />
                    {errors.contactPerson && (
                      <p className="text-xs text-red-600 mt-1">{errors.contactPerson.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Business Email *
                    </label>
                    <input
                      type="email"
                      {...register('businessEmail', { required: 'Business email is required' })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="name@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Phone Number *
                    </label>
                    <input
                      {...register('phoneNumber', { required: 'Phone number is required' })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Target Position / Role *
                    </label>
                    <input
                      {...register('jobPosition', { required: 'Position is required' })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="e.g., Senior Cloud Engineer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Number of Resources *
                    </label>
                    <input
                      type="number"
                      min="1"
                      {...register('numberOfResources', { required: true, min: 1 })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Required Skills *
                  </label>
                  <input
                    {...register('requiredSkills', { required: 'Required skills are needed' })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                    placeholder="AWS, Kubernetes, React, Python..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1">
                    Project Scope &amp; Timeline *
                  </label>
                  <textarea
                    rows={3}
                    {...register('projectDescription', { required: 'Description is required' })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                    placeholder="Share project objectives, location/remote preferences, and target start date..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-cyan-sm hover:shadow-cyan-glow transition disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting...' : `Submit ${solution.title} Inquiry`}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default SolutionDetailPage;
