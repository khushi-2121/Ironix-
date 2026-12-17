import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { inquiryService } from '../services';

const DEFAULT_SETTINGS = {
  companyName: 'IRONIX TECHNOLOGY',
  businessEmail: 'info.ironixtechnology@gmail.com',
  phoneNumber: '+1 (000) 000-0000 [Configurable Placeholder]',
  officeAddressLine1: '[Configurable US Corporate Office Address]',
  officeAddressLine2: '[Suite / Floor — Configurable via Admin Settings]',
  cityStateZip: '[City, State ZIP — United States]',
  businessHours: 'Monday – Friday, 8:30 AM – 6:00 PM EST',
  mapQuery: 'United States',
  socialLinks: {
    linkedin: 'https://www.linkedin.com',
    twitter: 'https://x.com',
    github: 'https://github.com',
  },
};

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await inquiryService.getSettings();
      if (res?.settings) {
        setSettings(res.settings);
      }
    } catch (_err) {
      // Keep safe defaults if API is unavailable
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
};
