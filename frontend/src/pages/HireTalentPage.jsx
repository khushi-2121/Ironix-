import { Building2, ShieldCheck, Clock } from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import StaffingRequirementForm from '../components/forms/StaffingRequirementForm';

const HireTalentPage = () => {
  return (
    <PageTransition title="Hire IT Talent">
      <section className="bg-brand-navy text-white py-16 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-4">
            Enterprise Talent Request
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-display">
            Hire Vetted US Technology Professionals
          </h1>
          <p className="mt-3 text-base sm:text-lg text-brand-ice/85 max-w-2xl">
            Fill out the form below to open WhatsApp with your staffing requirement ready to send
            directly to our team.
          </p>
        </div>
      </section>

      <section className="py-16 bg-brand-ice/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-5">
            <div className="p-6 rounded-2xl bg-white border border-brand-ice shadow-sm">
              <Building2 className="w-7 h-7 text-brand-cyan mb-3" />
              <h2 className="text-lg font-bold text-brand-navy">Rapid Technical Calibration</h2>
              <p className="text-sm text-brand-slate mt-1.5 leading-relaxed">
                Our practice leads review your stack requirements and initiate targeted candidate
                sourcing across active and passive US engineering networks.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-brand-ice shadow-sm">
              <ShieldCheck className="w-7 h-7 text-brand-ocean mb-3" />
              <h2 className="text-lg font-bold text-brand-navy">Compliance &amp; W2 / C2C Ready</h2>
              <p className="text-sm text-brand-slate mt-1.5 leading-relaxed">
                Full US onboarding, employment verification, and flexible engagement models across
                all 50 states.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-brand-navy text-white border border-brand-cyan/30">
              <Clock className="w-7 h-7 text-brand-cyan mb-3" />
              <h2 className="text-lg font-bold text-white">Predictable Response SLA</h2>
              <p className="text-sm text-brand-ice/85 mt-1.5 leading-relaxed">
                Receive confirmation and intake scheduling within one business day from our US
                staffing desk.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white p-6 sm:p-10 rounded-3xl border border-brand-ice shadow-card-enterprise">
            <h2 className="text-2xl font-bold text-brand-navy">Submit Staffing Requirement</h2>
            <p className="text-sm text-brand-slate mt-1">
              Complete all required fields for US hiring managers to initiate candidate sourcing.
            </p>
            <StaffingRequirementForm />
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default HireTalentPage;
