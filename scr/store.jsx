import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { translate } from './i18n';

const AppContext = createContext(null);
function stored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export async function rawRequest(path, options = {}) {
  try {
    const headers = { ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...options.headers };
    const response = await fetch(`/api${path}`, { credentials: 'same-origin', ...options, headers, body: options.body && !(options.body instanceof FormData) ? JSON.stringify(options.body) : options.body });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error || 'SERVER_ERROR'), { status: response.status });
    return data;
  } catch (error) {
    if (error instanceof TypeError) throw new Error('NETWORK_ERROR');
    throw error;
  }
}
export function AppProvider({ children }) {
  const navigate = useNavigate();
  const [lang, setLang] = useState(() => stored('nektrix-language', 'id') === 'en' ? 'en' : 'id');
  const [favorites, setFavorites] = useState(() => { const v = stored('nektrix-favorites', []); return Array.isArray(v) ? v : []; });
  const [addons, setAddons] = useState([]);
  const [settings, setSettings] = useState({ whatsappUrl: '', whatsappName: 'NEKTRIX Community' });
  const [auth, setAuth] = useState({ authenticated: false, csrf: null });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [adminRevision, setAdminRevision] = useState(0);
  const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);
  const notify = useCallback((text, kind = 'success') => setToast({ text, kind, id: Date.now() }), []);
  useEffect(() => {
    try { localStorage.setItem('nektrix-language', JSON.stringify(lang)); } catch {}
    document.documentElement.lang = lang;
    document.title = `NEKTRIX — ${translate(lang, 'tagline')}`;
  }, [lang]);
  useEffect(() => { try { localStorage.setItem('nektrix-favorites', JSON.stringify(favorites)); } catch {} }, [favorites]);
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(null), 5000); return () => clearTimeout(timer); } }, [toast]);
  const refresh = useCallback(async () => {
    const data = await rawRequest('/bootstrap');
    setAddons(data.addons); setSettings(data.settings); setLoadError(false);
    setAdminRevision(v => v + 1);
    return data;
  }, []);
  const initialize = useCallback(async () => {
    setLoading(true);
    try {
      const [, session] = await Promise.all([refresh(), rawRequest('/session')]);
      setAuth(session); setLoadError(false);
    } catch { setLoadError(true); }
    finally { setLoading(false); }
  }, [refresh]);
  useEffect(() => { initialize(); }, [initialize]);
  const api = useCallback(async (path, options = {}) => {
    try { return await rawRequest(path, { ...options, headers: { ...options.headers, ...(auth.csrf ? { 'X-Nektrix-CSRF': auth.csrf } : {}) } }); }
    catch (error) {
      if (error.message === 'SESSION_EXPIRED' || error.message === 'AUTH_REQUIRED') setAuth({ authenticated: false, csrf: null });
      throw error;
    }
  }, [auth.csrf]);
  const toggleFavorite = id => setFavorites(old => old.includes(id) ? old.filter(v => v !== id) : [...old, id]);
  const openDeveloper = () => auth.authenticated ? navigate('/developer') : setModal({ type: 'login', next: 'developer' });
  const openEditor = addon => auth.authenticated ? setModal({ type: 'editor', addon }) : setModal({ type: 'login', next: 'editor' });
  const openCommunity = () => {
    if (settings.whatsappUrl) window.open(settings.whatsappUrl, '_blank', 'noopener,noreferrer');
    else setModal({ type: 'community' });
  };
  return <AppContext.Provider value={{ lang, setLang, t, favorites, toggleFavorite, addons, settings, setSettings, auth, setAuth, loading, loadError, initialize, refresh, search, setSearch, modal, setModal, toast, setToast, notify, api, openDeveloper, openEditor, openCommunity, adminRevision }}>{children}</AppContext.Provider>;
}
export const useApp = () => useContext(AppContext);
