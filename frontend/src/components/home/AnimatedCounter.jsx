import { useEffect, useRef } from 'react';
import { animateCounterValue } from '../../animations/gsapAnimations';

const AnimatedCounter = ({ value, suffix = '', label }) => {
  const numRef = useRef(null);

  useEffect(() => {
    if (numRef.current) {
      animateCounterValue(numRef.current, value, suffix);
    }
  }, [value, suffix]);

  return (
    <div className="p-6 rounded-2xl bg-white/5 border border-brand-cyan/25 backdrop-blur-sm hover:border-brand-cyan/60 hover:shadow-cyan-glow transition-all duration-300">
      <div
        ref={numRef}
        className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-brand-cyan font-display"
      >
        0{suffix}
      </div>
      <p className="mt-2 text-sm text-brand-ice/85 font-medium">{label}</p>
    </div>
  );
};

export default AnimatedCounter;
