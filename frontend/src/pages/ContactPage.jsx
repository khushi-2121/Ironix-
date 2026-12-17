import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, Linkedin, Globe, Github } from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { AnimatedButton } from '../components/common/MotionPrimitives';
import { useSettings } from '../context/SettingsContext';
import { inquiryService } from '../services';

const ContactPage = () => {
  const { settings } = useSettings();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { inquiryType: 'General Inquiry' },
  });

  const onSubmit = async (values) => {
    setError('');
    try {
      await inquiryService.submitContact(values);
      setSubmitted(true);
      reset({ inquiryType: 'General Inquiry' });
    } catch (err) {
      setError(err.friendlyMessage || 'Could not send message. Please try again.');
    }
  };

  const mapQuery = encodeURIComponent(settings?.mapQuery || 'United States');

  return (
    <PageTransition title="Contact Us">
      {/* Hero */}
      <section className="bg-brand-navy text-white py-16 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-4">
            Connect With IRONIX TECHNOLOGY
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-display">
            Contact Our US Staffing &amp; Solutions Team
          </h1>
          <p className="mt-3 text-base sm:text-lg text-brand-ice/85 max-w-2xl">
            Reach out for enterprise IT staffing consultations, candidate support, or partnership
            inquiries. Office address and phone details below are dynamically configurable via the
            Admin Console.
          </p>
        </div>
      </section>

      <section className="py-16 bg-brand-ice/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Information & Configurable Placeholders */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-7 rounded-3xl bg-white border border-brand-ice shadow-sm space-y-5">
              <h2 className="text-2xl font-bold text-brand-navy">Corporate Information</h2>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-brand-ice/45 text-brand-ocean shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-slate">
                    Business Email
                  </p>
                  <p className="text-sm font-semibold text-brand-navy break-all mt-0.5">
                    {settings?.businessEmail}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-brand-ice/45 text-brand-ocean shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-slate">
                    Phone Number
                  </p>
                  <p className="text-sm font-semibold text-brand-navy mt-0.5">
                    {settings?.phoneNumber}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-brand-ice/45 text-brand-ocean shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-slate">
                    Office Address (Configurable)
                  </p>
                  <p className="text-sm font-semibold text-brand-navy mt-0.5">
                    {settings?.officeAddressLine1}
                  </p>
                  <p className="text-sm text-brand-slate">{settings?.officeAddressLine2}</p>
                  <p className="text-sm text-brand-slate">{settings?.cityStateZip}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-brand-ice/45 text-brand-ocean shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-slate">
                    Business Hours
                  </p>
                  <p className="text-sm font-semibold text-brand-navy mt-0.5">
                    {settings?.businessHours}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                <a
                  href={settings?.socialLinks?.linkedin || 'https://www.linkedin.com'}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-brand-ice/35 text-brand-ocean hover:bg-brand-cyan hover:text-white transition"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href={settings?.socialLinks?.twitter || 'https://x.com'}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-brand-ice/35 text-brand-ocean hover:bg-brand-cyan hover:text-white transition"
                  aria-label="X / Website"
                >
                  <Globe className="w-4 h-4" />
                </a>
                <a
                  href={settings?.socialLinks?.github || 'https://github.com'}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-brand-ice/35 text-brand-ocean hover:bg-brand-cyan hover:text-white transition"
                  aria-label="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Business Inquiry CTA */}
            <div className="p-7 rounded-3xl bg-brand-navy text-white border border-brand-cyan/30">
              <h3 className="text-xl font-bold text-white">Looking to Hire IT Talent?</h3>
              <p className="text-sm text-brand-ice/85 mt-2 mb-5">
                Use our dedicated Hire Talent intake workflow to specify role count, skills, and
                engagement model.
              </p>
              <AnimatedButton to="/hire-talent" variant="primary">
                Go to Hire Talent Form
              </AnimatedButton>
            </div>
          </div>

          {/* Contact Form & Google Maps Integration */}
          <div className="lg:col-span-7 space-y-8">
            <div className="p-8 rounded-3xl bg-white border border-brand-ice shadow-card-enterprise">
              <h2 className="text-2xl font-bold text-brand-navy">Send Us a Message</h2>
              <p className="text-sm text-brand-slate mt-1">
                All contact inquiries are securely stored in MongoDB for prompt follow-up.
              </p>

              {submitted ? (
                <div className="mt-6 p-6 rounded-2xl bg-brand-ice/35 border border-brand-cyan space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-brand-ocean" />
                  <h3 className="text-lg font-bold text-brand-navy">Message Sent</h3>
                  <p className="text-sm text-brand-slate">
                    Thank you for reaching out to IRONIX TECHNOLOGY. Our team will respond shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 text-sm font-semibold text-brand-ocean underline"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                      {error}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Full Name *
                      </label>
                      <input
                        {...register('name', { required: 'Name is required' })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="Your Name"
                      />
                      {errors.name && (
                        <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        {...register('email', { required: 'Email is required' })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="you@company.com"
                      />
                      {errors.email && (
                        <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Phone Number
                      </label>
                      <input
                        {...register('phone')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Company / Organization
                      </label>
                      <input
                        {...register('company')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="Company Name"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Inquiry Type
                      </label>
                      <select
                        {...register('inquiryType')}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="IT Staffing Solutions">IT Staffing Solutions</option>
                        <option value="Candidate Support">Candidate Support</option>
                        <option value="Partnership">Partnership</option>
                        <option value="Solution Consultation">Solution Consultation</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1">
                        Subject *
                      </label>
                      <input
                        {...register('subject', { required: 'Subject is required' })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                        placeholder="How can we assist?"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1">
                      Message *
                    </label>
                    <textarea
                      rows={4}
                      {...register('message', { required: 'Message is required' })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-cyan focus:outline-none text-sm"
                      placeholder="Share your inquiry details..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-cyan-sm hover:shadow-cyan-glow transition disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Google Maps Embed */}
            <div className="rounded-3xl overflow-hidden border border-brand-ice shadow-sm bg-white">
              <div className="px-6 py-3 bg-brand-ice/35 border-b border-brand-ice flex items-center justify-between text-xs font-semibold text-brand-navy">
                <span>US Corporate Map Integration (Configurable Location)</span>
                <span className="text-brand-ocean">{settings?.mapQuery || 'United States'}</span>
              </div>
              <iframe
                title="IRONIX TECHNOLOGY Office Map"
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=4&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-72 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default ContactPage;
