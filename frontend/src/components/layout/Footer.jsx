import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail,
  Phone,
  MapPin,
  PlayCircle,
  Linkedin,
  Globe,
  Github,
  ArrowUpRight,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { solutionsData } from '../../data/solutionsData';
import { industriesData } from '../../data/industriesData';
import { useIntro } from '../../context/IntroContext';
import { useSettings } from '../../context/SettingsContext';
import { fadeUp, staggerContainer, cardItem } from '../../animations/motionVariants';

const Footer = () => {
  const { replayIntro } = useIntro();
  const { settings } = useSettings();

  return (
    <footer className="relative bg-brand-navy text-white overflow-hidden border-t border-brand-cyan/25">
      <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-35" />
      <div className="pointer-events-none absolute -top-40 right-0 w-96 h-96 rounded-full bg-brand-cyan/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10"
        >
          {/* Brand Column */}
          <motion.div variants={cardItem} className="space-y-5">
            <Link to="/" className="inline-block">
              <BrandLogo variant="light-text" className="h-11 w-auto" />
            </Link>
            <p className="text-sm text-brand-ice/80 leading-relaxed">
              IRONIX TECHNOLOGY helps businesses connect with skilled technology professionals
              through flexible staffing, recruitment, and technology consulting solutions across
              the United States.
            </p>
            <div className="flex items-center gap-3">
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                href={settings?.socialLinks?.linkedin || 'https://www.linkedin.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-brand-ice hover:text-white hover:border-brand-cyan hover:bg-brand-cyan/20 transition"
              >
                <Linkedin className="w-4 h-4" />
              </motion.a>
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                href={settings?.socialLinks?.twitter || 'https://x.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="Website / X"
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-brand-ice hover:text-white hover:border-brand-cyan hover:bg-brand-cyan/20 transition"
              >
                <Globe className="w-4 h-4" />
              </motion.a>
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                href={settings?.socialLinks?.github || 'https://github.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-brand-ice hover:text-white hover:border-brand-cyan hover:bg-brand-cyan/20 transition"
              >
                <Github className="w-4 h-4" />
              </motion.a>
            </div>
          </motion.div>

          {/* Staffing Solutions Column */}
          <motion.div variants={cardItem}>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-cyan mb-4">
              Staffing Solutions
            </h3>
            <ul className="space-y-2.5 text-sm">
              {solutionsData.map((sol) => (
                <li key={sol.slug}>
                  <Link
                    to={`/solutions/${sol.slug}`}
                    className="group inline-flex items-center gap-1 text-brand-ice/80 hover:text-white transition"
                  >
                    <span className="relative after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:w-0 after:h-[1px] after:bg-brand-cyan group-hover:after:w-full after:transition-all after:duration-300">
                      {sol.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Industries & Portals Column */}
          <motion.div variants={cardItem}>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-cyan mb-4">
              Industries &amp; Portals
            </h3>
            <ul className="space-y-2.5 text-sm">
              {industriesData.slice(0, 4).map((ind) => (
                <li key={ind.slug}>
                  <Link
                    to={`/industries/${ind.slug}`}
                    className="text-brand-ice/80 hover:text-white transition"
                  >
                    {ind.title}
                  </Link>
                </li>
              ))}
              <li className="pt-1 border-t border-white/10">
                <Link to="/jobs" className="text-brand-ice hover:text-brand-cyan font-medium transition">
                  Browse Open IT Jobs
                </Link>
              </li>
              <li>
                <Link to="/candidates" className="text-brand-ice hover:text-brand-cyan font-medium transition">
                  Candidate Portal
                </Link>
              </li>
              <li>
                <Link to="/employers" className="text-brand-ice hover:text-brand-cyan font-medium transition">
                  Employer Portal
                </Link>
              </li>
              <li>
                <Link to="/hire-talent" className="inline-flex items-center gap-1 text-brand-cyan font-semibold hover:underline">
                  <span>Request IT Talent</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* Contact & Replay Intro Column */}
          <motion.div variants={cardItem} className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-cyan">
              Corporate Contact
            </h3>
            <div className="space-y-3 text-sm text-brand-ice/85">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-brand-cyan shrink-0 mt-0.5" />
                <span className="break-all">{settings?.businessEmail}</span>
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

            <div className="pt-2">
              <button
                type="button"
                onClick={replayIntro}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-brand-cyan/20 border border-brand-cyan/40 text-xs font-semibold text-brand-ice hover:text-white transition-all duration-300 shadow-cyan-sm"
              >
                <PlayCircle className="w-4 h-4 text-brand-cyan" />
                <span>Replay Intro Animation</span>
              </button>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-ice/65"
        >
          <p>&copy; {new Date().getFullYear()} IRONIX TECHNOLOGY. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/about" className="hover:text-white transition">
              About Us
            </Link>
            <Link to="/contact" className="hover:text-white transition">
              Contact Support
            </Link>
            <Link to="/admin" className="hover:text-white transition">
              Admin Console
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
