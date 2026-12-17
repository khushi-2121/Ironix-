import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BrainCircuit,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  CreditCard,
  Factory,
  GitCompare,
  Globe,
  HeartPulse,
  Landmark,
  Layers,
  MapPin,
  Radio,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Briefcase,
  DollarSign,
  Mail,
  Phone,
} from 'lucide-react';
import PageTransition from '../animations/PageTransition';
import { animateScrollReveals } from '../animations/gsapAnimations';
import {
  fadeUp,
  slideLeft,
  slideRight,
  staggerContainer,
  cardItem,
  easeEnterprise,
} from '../animations/motionVariants';
import { SectionHeader, AnimatedButton } from '../components/common/MotionPrimitives';
import AnimatedCounter from '../components/home/AnimatedCounter';
import StaffingRequirementForm from '../components/forms/StaffingRequirementForm';
import { useSettings } from '../context/SettingsContext';
import { solutionsData } from '../data/solutionsData';
import { industriesData } from '../data/industriesData';
import {
  heroStats,
  technologyExpertise,
  whyChooseItems,
  recruitmentProcess,
  candidateBenefits,
  employerBenefits,
  demoTestimonials,
  techEcosystemPartners,
} from '../data/siteContent';
import { jobService } from '../services';
import heroImage from '../assets/hero-tech-network.jpg';
import teamImage from '../assets/enterprise-team-collab.jpg';

const ICON_MAP = {
  Clock,
  UserCheck,
  GitCompare,
  Cpu,
  Award,
  Globe,
  Layers,
  Server,
  HeartPulse,
  Landmark,
  CreditCard,
  Radio,
  Factory,
  ShoppingBag,
  BrainCircuit,
};

const HERO_WORDS = [
  'Connecting',
  'Exceptional',
  'IT',
  'Talent',
  'With',
  "Tomorrow's",
  'Technology.',
];

const HomePage = () => {
  const pageRef = useRef(null);
  const { settings } = useSettings();
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);

  useEffect(() => {
    const cleanup = animateScrollReveals(pageRef);
    return cleanup;
  }, []);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await jobService.getJobs({ featured: 'true', limit: 4 });
        setFeaturedJobs(res.jobs || []);
      } catch (_err) {
        setFeaturedJobs([]);
      } finally {
        setJobsLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <PageTransition title="Enterprise IT Staffing & Recruitment">
      <div ref={pageRef} className="overflow-hidden">
        {/* SECTION 2: PREMIUM HERO SECTION */}
        <section className="relative bg-brand-navy text-white overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />
          <div className="pointer-events-none absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-brand-cyan/20 blur-3xl animate-pulse-glow" />
          <div className="pointer-events-none absolute bottom-0 right-0 w-[520px] h-[520px] rounded-full bg-brand-ocean/25 blur-3xl" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-7">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 text-xs font-semibold tracking-widest uppercase text-brand-ice"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand-cyan" />
                  <span>US-Based Enterprise IT Staffing &amp; Technology Consulting</span>
                </motion.div>

                {/* Word-by-word Headline Reveal */}
                <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.08] text-white font-display">
                  {HERO_WORDS.map((word, idx) => (
                    <motion.span
                      key={word + idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.08 + idx * 0.06,
                        ease: easeEnterprise,
                      }}
                      className={`inline-block mr-3 ${word === 'IT' || word === 'Talent' || word === 'Technology.'
                          ? 'text-brand-cyan'
                          : 'text-white'
                        }`}
                    >
                      {word}
                    </motion.span>
                  ))}
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.45 }}
                  className="text-base sm:text-lg lg:text-xl text-brand-ice/85 leading-relaxed max-w-2xl"
                >
                  Empowering businesses across the United States with exceptional technology
                  talent, strategic staffing solutions, and recruitment expertise.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.58 }}
                  className="flex flex-wrap items-center gap-4 pt-2"
                >
                  <AnimatedButton to="/hire-talent" variant="primary">
                    Hire Talent
                  </AnimatedButton>
                  <AnimatedButton to="/jobs" variant="outlineDark">
                    Find Jobs
                  </AnimatedButton>
                  <Link
                    to="/solutions"
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm sm:text-base font-semibold text-brand-ice hover:text-brand-cyan transition"
                  >
                    <span>Explore Our Solutions</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              </div>

              {/* Hero Right Visual Card with Floating Elements */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, x: 24 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.25, ease: easeEnterprise }}
                className="lg:col-span-5 relative"
              >
                <div className="relative rounded-3xl overflow-hidden border border-brand-cyan/35 shadow-[0_24px_60px_rgba(11,165,207,0.22)]">
                  <img
                    src={heroImage}
                    alt="IRONIX TECHNOLOGY Enterprise Cloud Engineering Command Center"
                    className="w-full h-[320px] sm:h-[400px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/25 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-brand-navy/80 backdrop-blur-md border border-brand-cyan/30">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-cyan">
                          Nationwide IT Delivery
                        </p>
                        <p className="text-sm font-semibold text-white mt-0.5">
                          Cloud, AI, Security &amp; Enterprise Engineering
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-brand-cyan/20 text-brand-ice text-xs font-semibold border border-brand-cyan/40">
                        50 States
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Tech Badge */}
                <div className="hidden sm:flex items-center gap-3 absolute -top-5 -left-5 px-4 py-3 rounded-2xl bg-white text-brand-navy shadow-card-enterprise border border-brand-ice animate-float-slow">
                  <div className="p-2 rounded-xl bg-brand-ice/50 text-brand-ocean">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-brand-navy">Technical Vetting</p>
                    <p className="text-[11px] text-brand-slate">Practitioner Screened</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* SECTION 3: COMPANY INTRODUCTION */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <motion.div
                variants={slideRight}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                className="lg:col-span-6 relative"
              >
                <div className="rounded-3xl overflow-hidden border border-brand-ice shadow-card-enterprise group">
                  <img
                    src={teamImage}
                    alt="IRONIX TECHNOLOGY Collaboration"
                    className="w-full h-[360px] object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:right-6 p-5 rounded-2xl bg-brand-navy text-white shadow-card-enterprise border border-brand-cyan/30 max-w-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-cyan">
                    Strategic Alignment
                  </p>
                  <p className="text-sm text-brand-ice mt-1">
                    Connecting high-impact engineering professionals with forward-thinking US
                    enterprises.
                  </p>
                </div>
              </motion.div>

              <motion.div
                variants={slideLeft}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                className="lg:col-span-6 space-y-6"
              >
                <span className="inline-block px-3.5 py-1 rounded-full bg-brand-ice/50 text-brand-ocean text-xs font-bold uppercase tracking-widest">
                  About IRONIX TECHNOLOGY
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-brand-navy leading-tight">
                  Precision IT Staffing Built for Modern Engineering Organizations
                </h2>
                <p className="text-brand-slate text-base sm:text-lg leading-relaxed">
                  IRONIX TECHNOLOGY helps businesses connect with skilled technology professionals
                  through flexible staffing, recruitment, and technology consulting solutions.
                </p>
                <p className="text-brand-slate text-base leading-relaxed">
                  Rather than flooding hiring managers with unvetted resumes, our domain-focused
                  talent advisors evaluate real architecture judgment, production stack proficiency,
                  and team fit across cloud, AI, cybersecurity, software engineering, and enterprise
                  ERP.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {[
                    'W2, C2C & Direct-Hire Coverage',
                    'Practitioner-Led Screening',
                    'Dedicated US Account Delivery',
                    'Full Compliance & Onboarding',
                  ].map((point) => (
                    <div key={point} className="flex items-center gap-2.5 text-sm font-semibold text-brand-navy">
                      <CheckCircle2 className="w-5 h-5 text-brand-cyan shrink-0" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2">
                  <AnimatedButton to="/about" variant="secondary">
                    Discover Our Company
                  </AnimatedButton>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* SECTION 4: ANIMATED STATISTICS */}
        <section className="py-16 bg-brand-navy text-white relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-30" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {heroStats.map((stat) => (
                <AnimatedCounter
                  key={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
                  label={stat.label}
                />
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: IT STAFFING SOLUTIONS */}
        <section className="py-20 bg-brand-ice/25 bg-grid-ice">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Staffing Solutions"
              title="Tailored Workforce Models for Every Stage of Delivery"
              subtitle="Explore dedicated practice pages engineered for agile project sprints, direct hires, executive mandates, and scalable RPO."
            />

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {solutionsData.map((sol) => {
                const Icon = ICON_MAP[sol.iconName] || Cpu;
                return (
                  <motion.div
                    key={sol.slug}
                    variants={cardItem}
                    whileHover={{ y: -6 }}
                    className="group bg-white rounded-2xl p-7 border border-brand-ice hover:border-brand-cyan shadow-sm hover:shadow-cyan-sm transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-brand-ice/45 text-brand-ocean flex items-center justify-center mb-5 group-hover:bg-brand-gradient group-hover:text-white transition-all duration-300">
                        <Icon className="w-6 h-6 transition-transform duration-300 group-hover:rotate-6" />
                      </div>
                      <h3 className="text-xl font-bold text-brand-navy mb-2.5">{sol.title}</h3>
                      <p className="text-sm text-brand-slate leading-relaxed">{sol.tagline}</p>
                    </div>
                    <Link
                      to={`/solutions/${sol.slug}`}
                      className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ocean group-hover:text-brand-cyan transition"
                    >
                      <span>Explore {sol.title}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* SECTION 6: INDUSTRIES WE SERVE */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Industry Practices"
              title="Domain Fluency Across 8 Critical US Sectors"
              subtitle="Our specialized recruiters understand the regulatory, architectural, and operational demands unique to your industry."
            />

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {industriesData.map((ind) => {
                const Icon = ICON_MAP[ind.iconName] || Server;
                return (
                  <motion.div key={ind.slug} variants={cardItem} whileHover={{ y: -5 }}>
                    <Link
                      to={`/industries/${ind.slug}`}
                      className="block h-full p-6 rounded-2xl border border-slate-200 hover:border-brand-cyan bg-white hover:bg-brand-ice/20 shadow-sm hover:shadow-cyan-sm transition-all duration-300 group"
                    >
                      <div className="w-11 h-11 rounded-xl bg-brand-navy text-brand-cyan flex items-center justify-center mb-4 group-hover:bg-brand-cyan group-hover:text-white transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-brand-navy mb-2">{ind.title}</h3>
                      <p className="text-xs sm:text-sm text-brand-slate leading-relaxed line-clamp-3">
                        {ind.summary}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-ocean group-hover:text-brand-cyan">
                        View Practice <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* SECTION 7: TECHNOLOGY EXPERTISE */}
        <section className="py-20 bg-brand-navy text-white relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-35" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Technology Expertise"
              title="Core Stacks & Specialized Engineering Skills"
              subtitle="We maintain active talent pipelines across cloud platforms, modern full-stack frameworks, AI pipelines, and enterprise security."
              dark
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 gsap-reveal">
              {technologyExpertise.map((group) => (
                <div
                  key={group.category}
                  className="p-7 rounded-2xl bg-white/5 border border-brand-cyan/25 hover:border-brand-cyan/60 transition-all duration-300"
                >
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-brand-cyan" />
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3.5 py-1.5 rounded-xl bg-brand-ocean/30 border border-brand-cyan/30 text-brand-ice text-xs sm:text-sm font-medium hover:bg-brand-cyan hover:text-white transition"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 8: WHY CHOOSE IRONIX TECHNOLOGY */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="The IRONIX Advantage"
              title="Why Enterprise Leaders Choose IRONIX TECHNOLOGY"
              subtitle="Disciplined technical screening, national US reach, and accountable account governance."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 gsap-reveal">
              {whyChooseItems.map((item, idx) => (
                <div
                  key={item.title}
                  className="p-7 rounded-2xl border border-brand-ice bg-gradient-to-b from-white to-brand-ice/15 hover:border-brand-cyan hover:shadow-cyan-sm transition-all duration-300"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-brand-gradient text-white text-xs font-bold mb-4">
                    0{idx + 1}
                  </span>
                  <h3 className="text-lg font-bold text-brand-navy mb-2">{item.title}</h3>
                  <p className="text-sm text-brand-slate leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 9: RECRUITMENT PROCESS */}
        <section className="py-20 bg-brand-ice/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Our Delivery Methodology"
              title="Five-Stage Precision Recruitment Process"
              subtitle="Every requisition follows a transparent, repeatable lifecycle engineered for speed and quality."
            />

            <div className="grid grid-cols-1 md:grid-cols-5 gap-5 gsap-reveal">
              {recruitmentProcess.map((stage) => (
                <div
                  key={stage.step}
                  className="relative p-6 rounded-2xl bg-white border border-brand-ice hover:border-brand-cyan shadow-sm hover:shadow-cyan-sm transition-all duration-300"
                >
                  <span className="text-2xl font-extrabold text-brand-cyan font-display">
                    {stage.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-brand-navy">{stage.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-brand-slate leading-relaxed">
                    {stage.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 10: FEATURED JOB OPPORTUNITIES */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-widest mb-3 bg-brand-ice/45 text-brand-ocean border border-brand-ice">
                  Live Opportunities
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-brand-navy">
                  Featured IT Job Openings
                </h2>
                <p className="mt-2 text-brand-slate">
                  Real-time openings synced directly with our MongoDB Job Portal.
                </p>
              </div>
              <AnimatedButton to="/jobs" variant="secondary">
                Browse All Jobs
              </AnimatedButton>
            </div>

            {jobsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-48 rounded-2xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : featuredJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {featuredJobs.map((job) => (
                  <motion.div
                    key={job._id}
                    whileHover={{ y: -4 }}
                    className="p-6 rounded-2xl border border-brand-ice hover:border-brand-cyan bg-white shadow-sm hover:shadow-cyan-sm transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="px-3 py-1 rounded-full bg-brand-ice/50 text-brand-ocean text-xs font-bold">
                          {job.category}
                        </span>
                        <span className="text-xs font-semibold text-brand-slate px-2.5 py-1 rounded-lg bg-slate-100">
                          {job.employmentType}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-brand-navy">{job.title}</h3>
                      <p className="text-sm font-medium text-brand-ocean mt-1">{job.company}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-brand-slate">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-4 h-4 text-brand-cyan" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-brand-cyan" />
                          {job.salaryLabel}
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(job.skills || []).slice(0, 4).map((sk) => (
                          <span
                            key={sk}
                            className="px-2.5 py-0.5 rounded-md bg-brand-ice/35 text-brand-navy text-xs font-medium"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-brand-slate font-medium">
                        {job.experienceLevel} Level &bull; {job.workMode}
                      </span>
                      <Link
                        to={`/jobs/${job._id}`}
                        className="inline-flex items-center gap-1 text-sm font-bold text-brand-ocean hover:text-brand-cyan transition"
                      >
                        View &amp; Apply <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-2xl border border-brand-ice text-center text-brand-slate">
                Visit the <Link to="/jobs" className="text-brand-ocean font-semibold underline">Job Portal</Link> to browse active roles.
              </div>
            )}
          </div>
        </section>

        {/* SECTION 11 & 12: CANDIDATE BENEFITS & EMPLOYER BENEFITS */}
        <section className="py-20 bg-brand-ice/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 gsap-reveal">
              {/* Candidate Benefits */}
              <div className="p-8 rounded-3xl bg-white border border-brand-ice shadow-card-enterprise flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-ice/50 text-brand-ocean text-xs font-bold uppercase tracking-wider mb-4">
                    <UserCheck className="w-4 h-4" /> For IT Professionals
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-brand-navy mb-4">
                    Candidate Benefits
                  </h3>
                  <ul className="space-y-3.5">
                    {candidateBenefits.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-brand-slate">
                        <CheckCircle2 className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-8">
                  <AnimatedButton to="/candidates" variant="secondary">
                    Open Candidate Portal
                  </AnimatedButton>
                </div>
              </div>

              {/* Employer Benefits */}
              <div className="p-8 rounded-3xl bg-brand-navy text-white border border-brand-cyan/30 shadow-card-enterprise flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-cyan/20 text-brand-ice text-xs font-bold uppercase tracking-wider mb-4">
                    <Building2 className="w-4 h-4 text-brand-cyan" /> For US Employers
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                    Employer Benefits
                  </h3>
                  <ul className="space-y-3.5">
                    {employerBenefits.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-brand-ice/90">
                        <CheckCircle2 className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-8">
                  <AnimatedButton to="/employers" variant="primary">
                    Open Employer Portal
                  </AnimatedButton>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 13: CLIENT TESTIMONIALS (CLEARLY LABELED DEMONSTRATION CONTENT) */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Illustrative Feedback (Demo)"
              title="Enterprise Stakeholder Perspectives"
              subtitle="Sample demonstration testimonials illustrating how US engineering leaders and IT professionals collaborate with IRONIX TECHNOLOGY."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 gsap-reveal">
              {demoTestimonials.map((t, idx) => (
                <div
                  key={idx}
                  className="p-7 rounded-2xl border border-brand-ice bg-brand-ice/15 flex flex-col justify-between hover:border-brand-cyan transition"
                >
                  <p className="text-sm text-brand-slate leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-6 pt-4 border-t border-brand-ice">
                    <p className="text-sm font-bold text-brand-navy">{t.author}</p>
                    <p className="text-xs text-brand-ocean font-medium">{t.company}</p>
                    <span className="mt-2 inline-block px-2.5 py-0.5 rounded-full bg-white text-[11px] font-semibold text-brand-slate border border-brand-ice">
                      {t.engagement}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 14: TECHNOLOGY PARTNERS / ECOSYSTEM */}
        <section className="py-16 bg-brand-ice/30 border-y border-brand-ice">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-brand-ocean mb-8">
              Technology Ecosystem Capabilities
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {techEcosystemPartners.map((partner) => (
                <div
                  key={partner.name}
                  className="p-4 rounded-xl bg-white border border-brand-ice text-center hover:border-brand-cyan hover:shadow-cyan-sm transition"
                >
                  <p className="text-sm font-bold text-brand-navy">{partner.name}</p>
                  <p className="text-xs text-brand-slate mt-1">{partner.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 15: DIRECT STAFFING REQUIREMENT & CONTACT SECTION */}
        <section id="contact" className="py-20 bg-brand-ice/20 border-t border-brand-ice">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Start Hiring Today"
              title="Submit a US IT Staffing Requirement"
              subtitle="Share your role specifications, skills, target start date, and time zone. Our staffing desk receives immediate email and mobile notifications."
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-5">
                <div className="p-7 rounded-3xl bg-brand-navy text-white border border-brand-cyan/30 shadow-card-enterprise space-y-5">
                  <div>
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-cyan mb-2">
                      <Briefcase className="w-4 h-4" /> US Staffing Desk
                    </span>
                    <h3 className="text-2xl font-bold text-white">
                      Connect With IRONIX TECHNOLOGY
                    </h3>
                    <p className="mt-2 text-sm text-brand-ice/85 leading-relaxed">
                      Partner with our technical staffing architects for Contract, Contract-to-Hire,
                      Direct Hire, Executive Search, and RPO engagements nationwide.
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-white/10 text-sm text-brand-ice/90">
                    <div className="flex items-start gap-2.5">
                      <Mail className="w-4 h-4 text-brand-cyan shrink-0 mt-0.5" />
                      <span className="break-all">
                        {settings?.businessEmail || 'info.ironixtechnology@gmail.com'}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone className="w-4 h-4 text-brand-cyan shrink-0 mt-0.5" />
                      <span>{settings?.phoneNumber}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-brand-cyan shrink-0 mt-0.5" />
                      <span>
                        {settings?.officeAddressLine1}, {settings?.cityStateZip}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <AnimatedButton to="/contact" variant="outlineDark">
                      General Contact Page
                    </AnimatedButton>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-white p-6 sm:p-9 rounded-3xl border border-brand-ice shadow-card-enterprise">
                <h3 className="text-xl sm:text-2xl font-bold text-brand-navy">
                  Hiring Manager Requirement Intake
                </h3>
                <p className="text-sm text-brand-slate mt-1">
                  All required fields are validated and saved directly to MongoDB.
                </p>
                <StaffingRequirementForm compact />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 16: PREMIUM CTA SECTION */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="relative rounded-3xl bg-brand-navy text-white p-10 sm:p-14 overflow-hidden border border-brand-cyan/35 shadow-card-enterprise"
            >
              <div className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-brand-cyan/20 blur-3xl" />
              <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-cyan mb-3">
                    <Briefcase className="w-4 h-4" /> Ready to Scale Your Technology Team?
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
                    Partner With IRONIX TECHNOLOGY Today
                  </h2>
                  <p className="mt-3 text-brand-ice/85 text-base sm:text-lg">
                    Send a staffing requirement to our team on WhatsApp, or explore active US IT
                    opportunities in our Job Portal.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 shrink-0">
                  <AnimatedButton to="/hire-talent" variant="primary">
                    Submit Hiring Request
                  </AnimatedButton>
                  <AnimatedButton to="/contact" variant="outlineDark">
                    Contact Our Team
                  </AnimatedButton>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
};

export default HomePage;
