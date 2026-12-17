import { motion } from 'framer-motion';
import {
  Target,
  Compass,
  ShieldCheck,
  Users,
  CheckCircle2,
  PlayCircle,
  Layers,
  Award,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { SectionHeader, AnimatedButton } from '../components/common/MotionPrimitives';
import { fadeUp, staggerContainer, cardItem } from '../animations/motionVariants';
import { aboutLeadershipDemo, companyTimelineDemo } from '../data/siteContent';
import { useIntro } from '../context/IntroContext';
import teamImage from '../assets/enterprise-team-collab.jpg';

const CORE_VALUES = [
  {
    icon: ShieldCheck,
    title: 'Technical Integrity',
    description:
      'We evaluate real engineering depth and give honest, transparent guidance to both hiring teams and candidates.',
  },
  {
    icon: Target,
    title: 'Precision Delivery',
    description:
      'Curated shortlists tailored to production architecture, team velocity, and regulatory context.',
  },
  {
    icon: Users,
    title: 'Human Partnership',
    description:
      'Long-term relationships built on responsive communication, accountability, and mutual respect.',
  },
  {
    icon: Award,
    title: 'Enterprise Excellence',
    description:
      'Consistent US compliance, W2/C2C rigor, and SLA-driven execution from intake to retention.',
  },
];

const AboutPage = () => {
  const { replayIntro } = useIntro();

  return (
    <PageTransition title="About Us">
      {/* Hero */}
      <section className="relative bg-brand-navy text-white py-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="max-w-3xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-bold uppercase tracking-widest text-brand-ice mb-4">
              About IRONIX TECHNOLOGY
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight font-display">
              Engineering-Led IT Staffing &amp; Strategic Talent Acquisition
            </h1>
            <p className="mt-5 text-lg text-brand-ice/85 leading-relaxed">
              IRONIX TECHNOLOGY helps businesses connect with skilled technology professionals
              through flexible staffing, recruitment, and technology consulting solutions across the
              United States.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <AnimatedButton to="/hire-talent" variant="primary">
                Partner With Us
              </AnimatedButton>
              <button
                type="button"
                onClick={replayIntro}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-brand-cyan/20 border border-brand-cyan/40 text-sm font-semibold text-white transition"
              >
                <PlayCircle className="w-4 h-4 text-brand-cyan" />
                <span>Replay Brand Intro</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Company Overview & Introduction */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-3xl font-bold text-brand-navy">
              Built to Solve Complex Enterprise Technology Hiring
            </h2>
            <p className="text-brand-slate leading-relaxed">
              Modern enterprise initiatives—from multi-cloud migrations and cybersecurity hardening
              to AI platform engineering—depend on specialized talent that generic staffing
              agencies struggle to evaluate.
            </p>
            <p className="text-brand-slate leading-relaxed">
              IRONIX TECHNOLOGY bridges that gap by pairing dedicated US technical recruiters with
              domain-aligned vetting playbooks, delivering vetted IT professionals across contract,
              contract-to-hire, direct hire, executive search, offshore pods, and RPO.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-brand-ice shadow-card-enterprise">
              <img
                src={teamImage}
                alt="IRONIX TECHNOLOGY Enterprise Engineering Leadership"
                className="w-full h-[340px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-brand-ice/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-3xl bg-white border border-brand-ice shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-brand-ice/50 text-brand-ocean flex items-center justify-center mb-4">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-brand-navy mb-3">Our Mission</h3>
            <p className="text-brand-slate leading-relaxed">
              To empower US enterprises with high-caliber technology professionals and give IT
              specialists transparent, career-advancing opportunities through practitioner-led
              recruiting and accountable delivery.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-brand-navy text-white border border-brand-cyan/30 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-brand-cyan/20 text-brand-cyan flex items-center justify-center mb-4">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Our Vision</h3>
            <p className="text-brand-ice/85 leading-relaxed">
              To be the most trusted technology talent partner for ambitious engineering leaders—known
              for precision technical vetting, speed of execution, and long-term workforce impact.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Core Values"
            title="Principles Guiding Every Placement"
            subtitle="Consistency, transparency, and technical rigor across every client and candidate interaction."
          />
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {CORE_VALUES.map((val) => (
              <motion.div
                key={val.title}
                variants={cardItem}
                className="p-6 rounded-2xl border border-brand-ice bg-white hover:border-brand-cyan hover:shadow-cyan-sm transition"
              >
                <div className="w-11 h-11 rounded-xl bg-brand-ice/45 text-brand-ocean flex items-center justify-center mb-4">
                  <val.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-brand-navy mb-2">{val.title}</h3>
                <p className="text-sm text-brand-slate leading-relaxed">{val.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Company Journey Timeline */}
      <section className="py-20 bg-brand-navy text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Strategic Evolution"
            title="Our Company Journey"
            subtitle="Illustrative milestone overview demonstrating how our practices and digital platform fit together."
            dark
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {companyTimelineDemo.map((item, idx) => (
              <div
                key={item.phase}
                className="p-6 rounded-2xl bg-white/5 border border-brand-cyan/25 hover:border-brand-cyan transition"
              >
                <span className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
                  0{idx + 1} &bull; {item.phase}
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-brand-ice/80 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team (Configurable Placeholders) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Leadership Structure (Demo)"
            title="Executive & Practice Leadership"
            subtitle="Configurable leadership role profiles representing our US delivery, recruiting, and consulting structure."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aboutLeadershipDemo.map((leader) => (
              <div
                key={leader.title}
                className="p-7 rounded-2xl border border-brand-ice bg-brand-ice/15 hover:border-brand-cyan transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-brand-gradient text-white flex items-center justify-center mb-4 font-bold">
                  <Layers className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-brand-navy">{leader.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-ocean mt-1">
                  {leader.title}
                </p>
                <p className="mt-3 text-sm text-brand-slate leading-relaxed">{leader.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Approach & Why Businesses Trust Us */}
      <section className="py-16 bg-brand-ice/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="p-8 rounded-3xl bg-white border border-brand-ice">
            <h3 className="text-2xl font-bold text-brand-navy mb-4">Our Approach</h3>
            <p className="text-brand-slate text-sm sm:text-base leading-relaxed mb-4">
              Every engagement starts with technical calibration. We map your architecture
              priorities, security standards, and team dynamics before activating targeted sourcing
              across active and passive engineering communities.
            </p>
            <ul className="space-y-2.5 text-sm text-brand-navy font-medium">
              {[
                'Dedicated practice recruiters per tech domain',
                'Structured pre-submission technical screening notes',
                'End-to-end compliance & W2/C2C onboarding support',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-cyan shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-8 rounded-3xl bg-brand-navy text-white border border-brand-cyan/30">
            <h3 className="text-2xl font-bold text-white mb-4">Why Businesses Trust Us</h3>
            <p className="text-brand-ice/85 text-sm sm:text-base leading-relaxed mb-6">
              We operate as an extension of your engineering leadership—prioritizing quality,
              predictability, and transparent communication over high-volume resume blasts.
            </p>
            <div className="flex flex-wrap gap-3">
              <AnimatedButton to="/hire-talent" variant="primary">
                Request Talent
              </AnimatedButton>
              <AnimatedButton to="/jobs" variant="outlineDark">
                Explore Open Roles
              </AnimatedButton>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default AboutPage;
