import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Cpu } from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { AnimatedButton } from '../components/common/MotionPrimitives';
import { industriesData } from '../data/industriesData';

const IndustryDetailPage = () => {
  const { slug } = useParams();
  const industry = industriesData.find((i) => i.slug === slug) || industriesData[0];

  return (
    <PageTransition title={`${industry.title} IT Staffing`}>
      <section className="bg-brand-navy text-white py-20 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/industries"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-ice hover:text-brand-cyan mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" /> All Industries
          </Link>
          <div className="max-w-3xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-4">
              Industry Practice
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white font-display">
              {industry.title}
            </h1>
            <p className="mt-4 text-lg text-brand-ice/85 leading-relaxed">{industry.summary}</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <AnimatedButton to="/hire-talent" variant="primary">
                Hire {industry.title} Talent
              </AnimatedButton>
              <AnimatedButton to="/jobs" variant="outlineDark">
                Find Related Jobs
              </AnimatedButton>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-3xl font-bold text-brand-navy">Industry Overview</h2>
            <p className="text-brand-slate text-base sm:text-lg leading-relaxed">
              {industry.overview}
            </p>

            <h3 className="text-2xl font-bold text-brand-navy pt-2">Business Solutions</h3>
            <p className="text-brand-slate leading-relaxed">{industry.solutions}</p>

            <h3 className="text-2xl font-bold text-brand-navy pt-2">Specialized Services</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {industry.services.map((srv) => (
                <div
                  key={srv}
                  className="p-4 rounded-xl border border-brand-ice bg-brand-ice/15 flex items-start gap-2.5 text-sm font-semibold text-brand-navy"
                >
                  <CheckCircle2 className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
                  <span>{srv}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-8 rounded-3xl bg-brand-navy text-white border border-brand-cyan/30">
              <div className="flex items-center gap-2 text-brand-cyan text-xs font-bold uppercase tracking-widest mb-4">
                <Cpu className="w-4 h-4" /> Technology Expertise
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                Core {industry.title} Stack Coverage
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {industry.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3.5 py-1.5 rounded-xl bg-brand-ocean/35 border border-brand-cyan/35 text-brand-ice text-sm font-medium"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-8 pt-6 border-t border-white/10">
                <p className="text-sm text-brand-ice/80 mb-4">
                  Need vetted engineers or leadership for your {industry.title} roadmap?
                </p>
                <AnimatedButton to="/hire-talent" variant="primary" className="w-full justify-center">
                  Request Talent Consultation
                </AnimatedButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default IndustryDetailPage;
