import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const shouldReduceMotion = () => {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
};

export const animateScrollReveals = (containerRef) => {
  if (!containerRef?.current || shouldReduceMotion()) return () => {};

  const ctx = gsap.context(() => {
    const items = gsap.utils.toArray('.gsap-reveal');
    items.forEach((el) => {
      gsap.fromTo(
        el,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    });

    const parallaxEls = gsap.utils.toArray('.gsap-parallax');
    parallaxEls.forEach((el) => {
      gsap.to(el, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    });
  }, containerRef);

  return () => ctx.revert();
};

export const animateCounterValue = (el, targetValue, suffix = '') => {
  if (!el) return;
  if (shouldReduceMotion()) {
    el.textContent = `${targetValue}${suffix}`;
    return;
  }

  const counter = { val: 0 };
  gsap.to(counter, {
    val: targetValue,
    duration: 1.8,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: el,
      start: 'top 88%',
      once: true,
    },
    onUpdate: () => {
      el.textContent = `${Math.round(counter.val).toLocaleString()}${suffix}`;
    },
  });
};
