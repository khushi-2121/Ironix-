import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { SkipForward } from 'lucide-react';
import officialLogo from '../../assets/ironix-logo.png';
import symbolAsset from '../../assets/ironix-symbol.png';
import { useIntro } from '../../context/IntroContext';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

const PARTICLES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 19 + 7) % 94}%`,
  top: `${(idx * 29 + 11) % 90}%`,
  size: (idx % 3) + 2,
  delay: (idx % 5) * 0.35,
  duration: 3.2 + (idx % 4) * 0.8,
}));

const CinematicIntro = () => {
  const { showIntro, completeIntro } = useIntro();
  const prefersReduced = useReducedMotionSafe();
  const overlayRef = useRef(null);
  const streakRef = useRef(null);
  const symbolRef = useRef(null);
  const swooshTrailRef = useRef(null);
  const brandRevealRef = useRef(null);
  const fullLogoRef = useRef(null);
  const flashExpandRef = useRef(null);
  const timelineRef = useRef(null);
  const [sceneLabel, setSceneLabel] = useState('INITIALIZING ENTERPRISE TALENT NETWORK');

  useEffect(() => {
    if (!showIntro) return;

    if (prefersReduced) {
      const timer = setTimeout(completeIntro, 900);
      return () => clearTimeout(timer);
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          completeIntro();
        },
      });
      timelineRef.current = tl;

      // Scene 1: Dark atmospheric intro (0.0s - 0.8s)
      tl.set(symbolRef.current, { opacity: 0, scale: 0.72, x: -30 })
        .set(brandRevealRef.current, { opacity: 0, x: 42, clipPath: 'inset(0 100% 0 0)' })
        .set(fullLogoRef.current, { opacity: 0, scale: 0.94 })
        .set(streakRef.current, { x: '-120%', opacity: 0 })
        .set(swooshTrailRef.current, { scaleX: 0, transformOrigin: 'left center', opacity: 0 })
        .set(flashExpandRef.current, { scale: 0, opacity: 0 })
        .to({}, { duration: 0.65 })

        // Scene 2: Light streak enters from left + Symbol reveal (0.65s - 2.0s)
        .call(() => setSceneLabel('ENGINEERING PRECISION'))
        .to(streakRef.current, {
          x: '140%',
          opacity: 1,
          duration: 1.05,
          ease: 'power3.inOut',
        })
        .to(
          symbolRef.current,
          {
            opacity: 1,
            scale: 1,
            x: 0,
            duration: 0.85,
            ease: 'power3.out',
          },
          '-=0.75'
        )

        // Scene 3: Brand Name & Swoosh Trail Reveal (2.0s - 3.3s)
        .call(() => setSceneLabel('IRONIX TECHNOLOGY'))
        .to(brandRevealRef.current, {
          opacity: 1,
          x: 0,
          clipPath: 'inset(0 0% 0 0)',
          duration: 0.95,
          ease: 'power3.out',
        })
        .to(
          swooshTrailRef.current,
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
          },
          '-=0.65'
        )

        // Scene 4: Complete Logo Center Hold with Cyan Lighting (3.3s - 4.35s)
        .call(() => setSceneLabel('US ENTERPRISE IT STAFFING & SOLUTIONS'))
        .to([symbolRef.current, brandRevealRef.current, swooshTrailRef.current], {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.in',
        })
        .to(
          fullLogoRef.current,
          {
            opacity: 1,
            scale: 1,
            duration: 0.55,
            ease: 'power3.out',
          },
          '-=0.1'
        )
        .to({}, { duration: 0.75 })

        // Scene 5: Expanding Cyan Light Transition to Homepage (4.35s - 5.1s)
        .to(flashExpandRef.current, {
          scale: 28,
          opacity: 0.95,
          duration: 0.55,
          ease: 'power3.in',
        })
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.35,
            ease: 'power2.out',
          },
          '-=0.18'
        );
    }, overlayRef);

    return () => ctx.revert();
  }, [showIntro, prefersReduced, completeIntro]);

  const handleSkip = () => {
    if (timelineRef.current) {
      timelineRef.current.kill();
    }
    completeIntro();
  };

  return (
    <AnimatePresence>
      {showIntro && (
        <motion.div
          ref={overlayRef}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-brand-navy text-white select-none"
          aria-label="IRONIX TECHNOLOGY Cinematic Introduction"
        >
          {/* Ambient radial cyan/ocean glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(11,165,207,0.22)_0%,rgba(8,100,149,0.10)_38%,rgba(5,12,30,1)_78%)]" />
          <div className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40" />

          {/* Floating futuristic particles */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
                animate={{
                  y: [0, -24, 0],
                  opacity: [0.18, 0.75, 0.18],
                }}
                transition={{
                  duration: p.duration,
                  repeat: Infinity,
                  delay: p.delay,
                  ease: 'easeInOut',
                }}
                className="absolute rounded-full bg-brand-cyan shadow-[0_0_10px_#0BA5CF]"
              />
            ))}
          </div>

          {/* Scene 2 Light Streak */}
          <div
            ref={streakRef}
            className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-[3px] w-72 sm:w-[420px] bg-gradient-to-r from-transparent via-brand-cyan to-white shadow-[0_0_24px_#0BA5CF]"
          />

          {/* Center Stage */}
          <div className="relative z-10 flex flex-col items-center justify-center px-6 max-w-3xl w-full">
            {/* Sequential Symbol + Wordmark Stage (Scenes 2 & 3) */}
            <div className="relative flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-6 min-h-[140px]">
              <div
                ref={symbolRef}
                className="relative flex items-center justify-center p-2"
              >
                <img
                  src={symbolAsset}
                  alt="IRONIX Symbol"
                  className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_0_24px_rgba(11,165,207,0.75)]"
                />
              </div>

              <div ref={brandRevealRef} className="flex flex-col items-center sm:items-start">
                <span className="text-3xl sm:text-5xl font-extrabold tracking-[0.22em] text-white font-display">
                  IRONIX
                </span>
                <span className="mt-1 text-xs sm:text-sm font-bold tracking-[0.42em] text-brand-ice">
                  TECHNOLOGY
                </span>
                <div
                  ref={swooshTrailRef}
                  className="mt-3 h-[3px] w-48 sm:w-64 rounded-full bg-gradient-to-r from-brand-ocean via-brand-cyan to-brand-ice shadow-[0_0_18px_#0BA5CF]"
                />
              </div>

              {/* Scene 4 Complete Official Logo Hold */}
              <div
                ref={fullLogoRef}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className="relative px-7 py-4 rounded-3xl bg-white border-2 border-brand-cyan/60 shadow-[0_0_70px_rgba(11,165,207,0.5)]">
                  <img
                    src={officialLogo}
                    alt="IRONIX TECHNOLOGY Official Logo"
                    className="h-16 sm:h-24 w-auto object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Scene caption */}
            <motion.p
              key={sceneLabel}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mt-8 text-[11px] sm:text-xs font-semibold tracking-[0.32em] text-brand-ice/80 text-center uppercase"
            >
              {sceneLabel}
            </motion.p>
          </div>

          {/* Scene 5 Expanding Light Ring */}
          <div
            ref={flashExpandRef}
            className="pointer-events-none absolute w-24 h-24 rounded-full bg-gradient-to-r from-brand-cyan to-brand-ice blur-xl"
          />

          {/* Skip Intro Button */}
          <button
            type="button"
            onClick={handleSkip}
            className="fixed bottom-8 right-6 sm:bottom-10 sm:right-10 z-20 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-brand-cyan text-white border border-brand-cyan/40 hover:border-brand-cyan backdrop-blur-md text-xs sm:text-sm font-semibold transition-all duration-300 shadow-cyan-sm hover:shadow-cyan-glow"
          >
            <span>Skip Intro</span>
            <SkipForward className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CinematicIntro;
