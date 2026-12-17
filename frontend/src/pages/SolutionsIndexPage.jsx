import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, UserCheck, GitCompare, Cpu, Award, Globe, Layers } from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { SectionHeader, AnimatedButton } from '../components/common/MotionPrimitives';
import { solutionsData } from '../data/solutionsData';
import { staggerContainer, cardItem } from '../animations/motionVariants';

const ICONS = { Clock, UserCheck, GitCompare, Cpu, Award, Globe, Layers };

const SolutionsIndexPage = () => {
  return (
    <PageTransition title="IT Staffing Solutions">
      <section className="bg-brand-navy text-white py-20 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-4">
            Staffing &amp; Consulting Models
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white max-w-3xl font-display">
            Enterprise IT Staffing Solutions Engineered for Velocity
          </h1>
          <p className="mt-4 text-lg text-brand-ice/85 max-w-2xl">
            Select a dedicated solution below to explore engagement workflows, business value, and
            submit a direct consultation request.
          </p>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="All 7 Solutions"
            title="Choose Your Engagement Architecture"
            subtitle="Every staffing model comes with practitioner-led screening and dedicated US delivery support."
          />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            {solutionsData.map((sol) => {
              const Icon = ICONS[sol.iconName] || Cpu;
              return (
                <motion.div
                  key={sol.slug}
                  variants={cardItem}
                  whileHover={{ y: -6 }}
                  className="p-7 rounded-2xl border border-brand-ice hover:border-brand-cyan bg-white shadow-sm hover:shadow-cyan-sm transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-brand-ice/50 text-brand-ocean flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-brand-navy mb-2">{sol.title}</h2>
                    <p className="text-sm text-brand-slate leading-relaxed mb-4">{sol.intro}</p>
                  </div>
                  <Link
                    to={`/solutions/${sol.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-ocean hover:text-brand-cyan transition"
                  >
                    <span>Explore {sol.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>

          <div className="mt-14 text-center">
            <AnimatedButton to="/hire-talent" variant="primary">
              Request Custom Staffing Plan
            </AnimatedButton>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default SolutionsIndexPage;
