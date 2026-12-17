import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Server,
  HeartPulse,
  Landmark,
  CreditCard,
  Radio,
  Factory,
  ShoppingBag,
  BrainCircuit,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { SectionHeader } from '../components/common/MotionPrimitives';
import { industriesData } from '../data/industriesData';
import { staggerContainer, cardItem } from '../animations/motionVariants';

const ICONS = {
  Server,
  HeartPulse,
  Landmark,
  CreditCard,
  Radio,
  Factory,
  ShoppingBag,
  BrainCircuit,
};

const IndustriesIndexPage = () => {
  return (
    <PageTransition title="Industries We Serve">
      <section className="bg-brand-navy text-white py-20 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-4">
            Industry Specialization
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white max-w-3xl font-display">
            Specialized IT Talent Across 8 Core Industries
          </h1>
          <p className="mt-4 text-lg text-brand-ice/85 max-w-2xl">
            From HIPAA-compliant healthcare platforms to high-throughput FinTech and enterprise AI,
            explore how our domain practices deliver impact.
          </p>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Sector Practices"
            title="Select an Industry Practice"
            subtitle="Each sector has a dedicated practice page detailing services, technology stacks, and business solutions."
          />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {industriesData.map((ind) => {
              const Icon = ICONS[ind.iconName] || Server;
              return (
                <motion.div key={ind.slug} variants={cardItem} whileHover={{ y: -5 }}>
                  <Link
                    to={`/industries/${ind.slug}`}
                    className="block h-full p-6 rounded-2xl border border-brand-ice hover:border-brand-cyan bg-white shadow-sm hover:shadow-cyan-sm transition-all"
                  >
                    <div className="w-11 h-11 rounded-xl bg-brand-navy text-brand-cyan flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-lg font-bold text-brand-navy mb-2">{ind.title}</h2>
                    <p className="text-sm text-brand-slate leading-relaxed mb-4">{ind.summary}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-ocean">
                      Explore Practice <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>
    </PageTransition>
  );
};

export default IndustriesIndexPage;
