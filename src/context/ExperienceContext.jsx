import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { watchExperienceSettings } from '../firebase';
import { useAdminLookPreview, useAdminSession } from '../adminPreview';
import { colomboDateKey, normalizeExperienceSettings, resolveExperience, withFullLookPreview } from '../siteStatus';

const ExperienceContext = createContext(null);

// Local preview switches for `npm run dev` only: ?orders=open, ?look=final|drop-3.
// Production builds never read them, so the public pause cannot be bypassed by URL.
function previewOverrides() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  return {
    ...(params.has('orders') ? { orderMode: params.get('orders') } : {}),
    ...(params.has('look') ? { lookMode: params.get('look') } : {}),
  };
}

export const ExperienceProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => normalizeExperienceSettings());
  const [today, setToday] = useState(() => colomboDateKey());
  const isAdmin = useAdminSession();
  const [lookPreview, setLookPreview] = useAdminLookPreview();
  const adminPreview = isAdmin && lookPreview;

  useEffect(() => watchExperienceSettings(
    (value) => setSettings(normalizeExperienceSettings(value)),
    (error) => console.error('Unable to load site experience settings:', error),
  ), []);

  useEffect(() => {
    const refresh = () => setToday((current) => {
      const next = colomboDateKey();
      return next === current ? current : next;
    });
    const timer = window.setInterval(refresh, 15_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const value = useMemo(() => {
    const published = normalizeExperienceSettings(settings);
    const previewed = withFullLookPreview(published, adminPreview);
    const merged = normalizeExperienceSettings({ ...previewed, ...previewOverrides() });
    const now = new Date(`${today}T04:00:00Z`);
    return {
      ...resolveExperience(now, merged),
      settings: published,
      adminPreview,
      setAdminLookPreview: setLookPreview,
    };
  }, [settings, today, adminPreview, setLookPreview]);

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
};

export const useExperience = () => {
  const context = useContext(ExperienceContext);
  if (!context) throw new Error('useExperience must be used within ExperienceProvider');
  return context;
};
