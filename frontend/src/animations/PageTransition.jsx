import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { pageTransitionVariants } from './motionVariants';
import { useReducedMotionSafe } from '../hooks/useReducedMotionSafe';

const PageTransition = ({ children, title }) => {
  const prefersReduced = useReducedMotionSafe();

  useEffect(() => {
    if (title) {
      document.title = `${title} | IRONIX TECHNOLOGY`;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [title]);

  if (prefersReduced) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
