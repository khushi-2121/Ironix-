import { createContext, useContext, useState } from 'react';

const INTRO_STORAGE_KEY = 'ironix_cinematic_intro_played';
const IntroContext = createContext(null);

export const IntroProvider = ({ children }) => {
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return !sessionStorage.getItem(INTRO_STORAGE_KEY);
    } catch (_err) {
      return true;
    }
  });

  const completeIntro = () => {
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');
    } catch (_err) {
      // Ignore storage failures in restricted contexts
    }
    setShowIntro(false);
  };

  const replayIntro = () => {
    try {
      sessionStorage.removeItem(INTRO_STORAGE_KEY);
    } catch (_err) {
      // Ignore storage failures
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowIntro(true);
  };

  return (
    <IntroContext.Provider value={{ showIntro, completeIntro, replayIntro }}>
      {children}
    </IntroContext.Provider>
  );
};

export const useIntro = () => {
  const ctx = useContext(IntroContext);
  if (!ctx) throw new Error('useIntro must be used inside IntroProvider');
  return ctx;
};
