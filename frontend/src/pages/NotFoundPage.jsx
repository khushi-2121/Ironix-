import { Link } from 'react-router-dom';
import PageTransition from '../animations/PageTransition';

const NotFoundPage = () => {
  return (
    <PageTransition title="Page Not Found">
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center bg-brand-ice/20">
        <span className="text-6xl font-extrabold text-brand-cyan font-display">404</span>
        <h1 className="mt-3 text-3xl font-bold text-brand-navy">Page Not Found</h1>
        <p className="mt-2 text-brand-slate max-w-md">
          The page you requested could not be located on the IRONIX TECHNOLOGY platform.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            to="/"
            className="px-5 py-3 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-cyan-sm"
          >
            Return Home
          </Link>
          <Link
            to="/jobs"
            className="px-5 py-3 rounded-xl bg-white border border-brand-ice text-brand-navy font-semibold text-sm"
          >
            Browse Jobs
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};

export default NotFoundPage;
