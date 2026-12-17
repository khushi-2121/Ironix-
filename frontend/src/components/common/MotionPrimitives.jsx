import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { fadeUp, easeEnterprise } from '../../animations/motionVariants';

export const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  dark = false,
}) => {
  const isCenter = align === 'center';
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      className={`max-w-3xl ${isCenter ? 'mx-auto text-center' : 'text-left'} mb-12`}
    >
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-widest mb-4 border ${
            dark
              ? 'bg-brand-cyan/15 text-brand-ice border-brand-cyan/30'
              : 'bg-brand-ice/45 text-brand-ocean border-brand-ice'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
          {eyebrow}
        </span>
      )}
      <h2
        className={`text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-tight ${
          dark ? 'text-white' : 'text-brand-navy'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-base sm:text-lg leading-relaxed ${
            dark ? 'text-brand-ice/85' : 'text-brand-slate'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};

export const AnimatedButton = ({
  to,
  onClick,
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled = false,
  icon = true,
}) => {
  const styles = {
    primary:
      'bg-brand-gradient text-white shadow-cyan-sm hover:shadow-cyan-glow border border-transparent',
    secondary:
      'bg-white text-brand-navy border border-brand-ice hover:border-brand-cyan hover:text-brand-ocean hover:shadow-cyan-sm',
    outlineDark:
      'bg-brand-navy/60 text-white border border-brand-cyan/50 hover:bg-brand-cyan/15 hover:border-brand-cyan hover:shadow-cyan-glow',
  };

  const inner = (
    <motion.span
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.2, ease: easeEnterprise }}
      className={`group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base transition-all duration-300 ${
        styles[variant]
      } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
    >
      <span>{children}</span>
      {icon && (
        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
      )}
    </motion.span>
  );

  if (to) {
    return <Link to={to}>{inner}</Link>;
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className="inline-block">
      {inner}
    </button>
  );
};

export const StatusBadge = ({ status }) => {
  const map = {
    Active: 'bg-brand-ice/50 text-brand-ocean border-brand-cyan/30',
    Matched: 'bg-brand-ice/50 text-brand-ocean border-brand-cyan/30',
    Offered: 'bg-brand-cyan/15 text-brand-ocean border-brand-cyan/40',
    Resolved: 'bg-brand-ice/50 text-brand-ocean border-brand-cyan/30',
    Shortlisted: 'bg-brand-cyan/10 text-brand-ocean border-brand-cyan/30',
    Interview: 'bg-brand-ocean text-white border-brand-ocean',
    Reviewing: 'bg-brand-ice/40 text-brand-navy border-brand-ice',
    'In Progress': 'bg-brand-ice/40 text-brand-navy border-brand-ice',
    Pending: 'bg-slate-100 text-brand-slate border-slate-200',
    New: 'bg-brand-cyan/15 text-brand-ocean border-brand-cyan/40',
    Paused: 'bg-slate-100 text-brand-slate border-slate-300',
    Closed: 'bg-slate-200 text-brand-slate border-slate-300',
    Rejected: 'bg-slate-200 text-brand-slate border-slate-300',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        map[status] || 'bg-slate-100 text-brand-slate border-slate-200'
      }`}
    >
      {status}
    </span>
  );
};
