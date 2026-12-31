import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { app } from './firebase';

export const ADMIN_EMAIL = 'stharunindu@gmail.com';

const PREVIEW_STORAGE_KEY = 'nhubx:admin-look-preview';
const PREVIEW_EVENT = 'nhubx:admin-look-preview-change';

export function readAdminLookPreview() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(PREVIEW_STORAGE_KEY) === 'final';
  } catch {
    return false;
  }
}

export function setAdminLookPreview(enabled) {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) window.localStorage.setItem(PREVIEW_STORAGE_KEY, 'final');
    else window.localStorage.removeItem(PREVIEW_STORAGE_KEY);
  } catch {
    // Storage blocked (private mode): the preview simply stays off.
  }
  window.dispatchEvent(new Event(PREVIEW_EVENT));
}

export function useAdminSession() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => onAuthStateChanged(getAuth(app), (user) => {
    setIsAdmin((user?.email ?? '').toLowerCase() === ADMIN_EMAIL);
  }), []);

  return isAdmin;
}

export function useAdminLookPreview() {
  const [previewing, setPreviewing] = useState(readAdminLookPreview);

  useEffect(() => {
    const sync = () => setPreviewing(readAdminLookPreview());
    window.addEventListener('storage', sync);
    window.addEventListener(PREVIEW_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(PREVIEW_EVENT, sync);
    };
  }, []);

  return [previewing, setAdminLookPreview];
}
