import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import MainLayout from '../layouts/MainLayout';
import HomePage from '../pages/HomePage';
import AboutPage from '../pages/AboutPage';
import SolutionsIndexPage from '../pages/SolutionsIndexPage';
import SolutionDetailPage from '../pages/SolutionDetailPage';
import IndustriesIndexPage from '../pages/IndustriesIndexPage';
import IndustryDetailPage from '../pages/IndustryDetailPage';
import JobsPage from '../pages/JobsPage';
import JobDetailPage from '../pages/JobDetailPage';
import CandidatesPage from '../pages/CandidatesPage';
import EmployersPage from '../pages/EmployersPage';
import HireTalentPage from '../pages/HireTalentPage';
import ContactPage from '../pages/ContactPage';
import AdminPage from '../pages/AdminPage';
import NotFoundPage from '../pages/NotFoundPage';

const AppRoutes = () => {
  const location = useLocation();

  return (
    <MainLayout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/solutions" element={<SolutionsIndexPage />} />
          <Route path="/solutions/:slug" element={<SolutionDetailPage />} />
          <Route path="/industries" element={<IndustriesIndexPage />} />
          <Route path="/industries/:slug" element={<IndustryDetailPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/candidates" element={<CandidatesPage />} />
          <Route path="/employers" element={<EmployersPage />} />
          <Route path="/hire-talent" element={<HireTalentPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
    </MainLayout>
  );
};

export default AppRoutes;
