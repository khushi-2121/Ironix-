import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Menu,
  X,
  Briefcase,
  UserCheck,
  Building2,
  ShieldCheck,
  ArrowRight,
  LogOut,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { solutionsData } from '../../data/solutionsData';
import { industriesData } from '../../data/industriesData';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileSection, setMobileSection] = useState('');
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleDropdownBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setOpenDropdown(null);
    }
  };

  const portalLink =
    user?.role === 'admin'
      ? { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck }
      : user?.role === 'employer'
      ? { to: '/employers', label: 'Employer Portal', icon: Building2 }
      : { to: '/candidates', label: 'Candidate Portal', icon: UserCheck };

  const navLinkClass = ({ isActive }) =>
    `relative py-2 text-sm font-semibold transition-colors duration-200 ${
      isActive ? 'text-brand-cyan' : 'text-brand-navy hover:text-brand-ocean'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_6px_28px_rgba(5,12,30,0.08)] border-b border-brand-ice/70'
          : 'bg-white border-b border-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Official Logo with subtle entrance */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="flex items-center shrink-0"
          >
            <Link to="/" aria-label="IRONIX TECHNOLOGY Home">
              <BrandLogo variant="dark-text" className="h-10 sm:h-11 w-auto" />
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Home</span>
                  {isActive && (
                    <motion.span
                      layoutId="navUnderline"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-brand-cyan rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>

            <NavLink to="/about" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>About Us</span>
                  {isActive && (
                    <motion.span
                      layoutId="navUnderline"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-brand-cyan rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>

            {/* Staffing Solutions Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('solutions')}
              onMouseLeave={() => setOpenDropdown(null)}
              onFocus={() => setOpenDropdown('solutions')}
              onBlur={handleDropdownBlur}
            >
              <Link
                to="/solutions"
                aria-haspopup="true"
                aria-expanded={openDropdown === 'solutions'}
                className={`inline-flex items-center gap-1 py-2 text-sm font-semibold transition-colors ${
                  location.pathname.startsWith('/solutions')
                    ? 'text-brand-cyan'
                    : 'text-brand-navy hover:text-brand-ocean'
                }`}
              >
                <span>Solutions</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openDropdown === 'solutions' ? 'rotate-180 text-brand-cyan' : ''
                  }`}
                />
              </Link>
              <AnimatePresence>
                {openDropdown === 'solutions' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 top-full pt-2 w-80 z-50"
                  >
                    <div className="bg-white rounded-2xl border border-brand-ice shadow-card-enterprise p-3">
                      <Link
                        to="/solutions"
                        className="block px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-brand-ocean bg-brand-ice/35 hover:bg-brand-ice/60 mb-2 transition"
                      >
                        View All Staffing Solutions
                      </Link>
                      <div className="space-y-1">
                        {solutionsData.map((sol) => (
                          <Link
                            key={sol.slug}
                            to={`/solutions/${sol.slug}`}
                            className="block px-3 py-2 rounded-xl text-sm font-medium text-brand-navy hover:bg-brand-ice/30 hover:text-brand-ocean transition"
                          >
                            {sol.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Industries Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('industries')}
              onMouseLeave={() => setOpenDropdown(null)}
              onFocus={() => setOpenDropdown('industries')}
              onBlur={handleDropdownBlur}
            >
              <Link
                to="/industries"
                aria-haspopup="true"
                aria-expanded={openDropdown === 'industries'}
                className={`inline-flex items-center gap-1 py-2 text-sm font-semibold transition-colors ${
                  location.pathname.startsWith('/industries')
                    ? 'text-brand-cyan'
                    : 'text-brand-navy hover:text-brand-ocean'
                }`}
              >
                <span>Industries</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openDropdown === 'industries' ? 'rotate-180 text-brand-cyan' : ''
                  }`}
                />
              </Link>
              <AnimatePresence>
                {openDropdown === 'industries' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 top-full pt-2 w-72 z-50"
                  >
                    <div className="bg-white rounded-2xl border border-brand-ice shadow-card-enterprise p-3">
                      <Link
                        to="/industries"
                        className="block px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-brand-ocean bg-brand-ice/35 hover:bg-brand-ice/60 mb-2 transition"
                      >
                        All 8 Industries
                      </Link>
                      <div className="space-y-1">
                        {industriesData.map((ind) => (
                          <Link
                            key={ind.slug}
                            to={`/industries/${ind.slug}`}
                            className="block px-3 py-2 rounded-xl text-sm font-medium text-brand-navy hover:bg-brand-ice/30 hover:text-brand-ocean transition"
                          >
                            {ind.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/jobs" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Job Portal</span>
                  {isActive && (
                    <motion.span
                      layoutId="navUnderline"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-brand-cyan rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>

            {/* Portals Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('portals')}
              onMouseLeave={() => setOpenDropdown(null)}
              onFocus={() => setOpenDropdown('portals')}
              onBlur={handleDropdownBlur}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={openDropdown === 'portals'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'portals' ? null : 'portals'))
                }
                className={`inline-flex items-center gap-1 py-2 text-sm font-semibold transition-colors ${
                  ['/candidates', '/employers', '/admin'].some((p) =>
                    location.pathname.startsWith(p)
                  )
                    ? 'text-brand-cyan'
                    : 'text-brand-navy hover:text-brand-ocean'
                }`}
              >
                <span>Portals</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openDropdown === 'portals' ? 'rotate-180 text-brand-cyan' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {openDropdown === 'portals' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full pt-2 w-64 z-50"
                  >
                    <div className="bg-white rounded-2xl border border-brand-ice shadow-card-enterprise p-3 space-y-1">
                      <Link
                        to="/candidates"
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-brand-navy hover:bg-brand-ice/30 hover:text-brand-ocean transition"
                      >
                        <UserCheck className="w-4 h-4 text-brand-cyan" />
                        <span>Candidate Portal</span>
                      </Link>
                      <Link
                        to="/employers"
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-brand-navy hover:bg-brand-ice/30 hover:text-brand-ocean transition"
                      >
                        <Building2 className="w-4 h-4 text-brand-cyan" />
                        <span>Employer Portal</span>
                      </Link>
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-brand-navy hover:bg-brand-ice/30 hover:text-brand-ocean transition"
                      >
                        <ShieldCheck className="w-4 h-4 text-brand-ocean" />
                        <span>Admin Dashboard</span>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/contact" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Contact</span>
                  {isActive && (
                    <motion.span
                      layoutId="navUnderline"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-brand-cyan rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          </nav>

          {/* Desktop Right CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to={portalLink.to}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-ice/40 text-brand-navy hover:bg-brand-ice/70 transition"
                >
                  <portalLink.icon className="w-4 h-4 text-brand-ocean" />
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  className="p-2 rounded-xl border border-slate-200 text-brand-slate hover:text-brand-ocean hover:border-brand-cyan transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/candidates"
                className="text-sm font-semibold text-brand-slate hover:text-brand-ocean px-3 py-2 transition"
              >
                Sign In
              </Link>
            )}

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/hire-talent"
                className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-cyan-sm hover:shadow-cyan-glow transition-all duration-300"
              >
                <Briefcase className="w-4 h-4" />
                <span>Hire Talent</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2.5 rounded-xl border border-brand-ice text-brand-navy hover:border-brand-cyan hover:text-brand-ocean transition"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28 }}
            className="lg:hidden bg-white border-t border-brand-ice overflow-hidden"
          >
            <div className="px-4 py-5 space-y-2 max-h-[82vh] overflow-y-auto">
              <Link to="/" className="block px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30">
                Home
              </Link>
              <Link to="/about" className="block px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30">
                About Us
              </Link>

              {/* Mobile Solutions Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileSection(mobileSection === 'sol' ? '' : 'sol')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30"
                >
                  <span>Staffing Solutions</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'sol' ? 'rotate-180' : ''}`} />
                </button>
                {mobileSection === 'sol' && (
                  <div className="pl-4 mt-1 space-y-1 border-l-2 border-brand-ice ml-3">
                    <Link to="/solutions" className="block px-3 py-1.5 text-sm font-semibold text-brand-ocean">
                      All Solutions Overview
                    </Link>
                    {solutionsData.map((s) => (
                      <Link key={s.slug} to={`/solutions/${s.slug}`} className="block px-3 py-1.5 text-sm text-brand-slate hover:text-brand-ocean">
                        {s.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Industries Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileSection(mobileSection === 'ind' ? '' : 'ind')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30"
                >
                  <span>Industries</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'ind' ? 'rotate-180' : ''}`} />
                </button>
                {mobileSection === 'ind' && (
                  <div className="pl-4 mt-1 space-y-1 border-l-2 border-brand-ice ml-3">
                    <Link to="/industries" className="block px-3 py-1.5 text-sm font-semibold text-brand-ocean">
                      All Industries Overview
                    </Link>
                    {industriesData.map((ind) => (
                      <Link key={ind.slug} to={`/industries/${ind.slug}`} className="block px-3 py-1.5 text-sm text-brand-slate hover:text-brand-ocean">
                        {ind.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link to="/jobs" className="block px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30">
                Job Portal
              </Link>
              <Link to="/candidates" className="block px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30">
                Candidate Portal
              </Link>
              <Link to="/employers" className="block px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30">
                Employer Portal
              </Link>
              <Link to="/admin" className="block px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30">
                Admin Dashboard
              </Link>
              <Link to="/contact" className="block px-3 py-2.5 rounded-xl font-semibold text-brand-navy hover:bg-brand-ice/30">
                Contact Us
              </Link>

              <div className="pt-3 flex flex-col gap-2">
                <Link
                  to="/hire-talent"
                  className="w-full text-center px-5 py-3 rounded-xl bg-brand-gradient text-white font-semibold shadow-cyan-sm"
                >
                  Hire IT Talent
                </Link>
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full text-center px-5 py-2.5 rounded-xl border border-slate-200 text-brand-slate font-semibold"
                  >
                    Sign Out ({user.name})
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
