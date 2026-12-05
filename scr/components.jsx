import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpRight, Box, Check, CheckCheck, CheckCircle2, CircleAlert, Heart, Image as ImageIcon, Layers3, LoaderCircle, Package, Palette, Puzzle, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from './store';
import { formatCount } from './i18n';

export function handleTabKeys(event) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...event.currentTarget.querySelectorAll('[role=tab]:not(:disabled)')];
  const current = tabs.indexOf(document.activeElement);
  if (current < 0 || !tabs.length) return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  tabs[next].focus(); tabs[next].click();
}

export const CATEGORY_KEYS = ['addon', 'addonpack', 'resource', 'behavior'];
export function CategoryIcon({ category, size = 18, ...props }) {
  const Icon = { addon: Puzzle, addonpack: Layers3, resource: Palette, behavior: SlidersHorizontal }[category] || Box;
  return <Icon size={size} strokeWidth={1.7} {...props} />;
}
export function WhatsAppIcon({ size = 20, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.5L3 20.5l1.4-5.1a8.4 8.4 0 1 1 16.1-3.8Z"/><path d="m8.7 7.5 1.2 2.1-.9 1.1a8 8 0 0 0 3.4 3.3l1-1 2.3 1.2c.1 1.4-.7 2.2-1.8 2.2-3.4-.3-6.6-3.5-7-6.6 0-1 .7-2.1 1.8-2.3Z"/></svg>;
}
export function BrandMark({ size = 31 }) {
  return <svg width={size} height={size} viewBox="0 0 36 38" fill="none" aria-hidden="true"><path d="M2 31V7l8-4 17 19V7l7-4v28l-7 4L9 15v12z" fill="#e32b3e"/><path d="m2 7 8-4 24 28-7 4Z" fill="#aa1428"/><path d="M2 31V7l7 8v12Z" fill="#f44a58"/></svg>;
}
export function Logo({ compact = false }) {
  const { t } = useApp();
  return <Link to="/" className="brand" aria-label={`NEKTRIX — ${t('home')}`}><BrandMark /><span className="wordmark">NEKTRIX<span className="brand-dot">.</span></span>{!compact && <span className="brand-sr">{t('tagline')}</span>}</Link>;
}
export function MinecraftBlock({ size = 29 }) {
  return <svg width={size} height={size} viewBox="0 0 32 34" aria-hidden="true"><path d="m2 9 14-8 14 8v16l-14 8-14-8Z" fill="#725039"/><path d="m2 9 14 8v16L2 25Z" fill="#956947"/><path d="m2 9 14-8 14 8-14 8Z" fill="#91b654"/><path d="m2 9 14 8v9l-4-3v-5l-5-3v5l-5-3Z" fill="#668d3c"/><path d="m16 17 14-8v8l-4 3v-4l-5 3v5l-5 3Z" fill="#4c762e"/><path d="m7 9 5-3 5 3-5 3Z" fill="#b3d178"/><path d="m5 24 4 2v3l-4-2Zm16 2 5-3v3l-5 3Z" fill="#bd9868"/></svg>;
}
export function IconButton({ label, children, className = '', ...props }) {
  return <button type="button" title={label} aria-label={label} className={`icon-button ${className}`} {...props}>{children}</button>;
}
export function SafeImage({ src, alt = '', ...props }) {
  return <img src={src || '/images/icon-grass.svg'} alt={alt} {...props} onError={e => { if (!e.currentTarget.dataset.fallback) { e.currentTarget.dataset.fallback = 'true'; e.currentTarget.src = '/images/icon-grass.svg'; } }} />;
}
export function Spinner({ size = 20 }) { return <LoaderCircle size={size} className="spin" aria-hidden="true" />; }
export function ErrorBanner({ children }) {
  return children ? <div className="error-banner" role="alert"><CircleAlert size={17} /><span>{children}</span></div> : null;
}
export function Modal({ children, onClose, label, className = '', closeButton = true }) {
  const { t } = useApp();
  const panel = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prior = document.activeElement;
    const old = document.body.style.overflow;
    const appRoot = document.getElementById('root');
    const wasInert = appRoot?.inert;
    if (appRoot) appRoot.inert = true;
    document.body.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => (panel.current?.querySelector('[data-autofocus]') || panel.current)?.focus());
    const keydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current?.(); }
      if (event.key === 'Tab' && panel.current) {
        const elements = [...panel.current.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], video[controls], iframe, [tabindex="0"]')].filter(el => el.offsetParent !== null);
        if (!elements.length) { event.preventDefault(); return; }
        const first = elements[0], last = elements[elements.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', keydown);
    return () => { cancelAnimationFrame(raf); document.body.style.overflow = old; if (appRoot) appRoot.inert = wasInert || false; document.removeEventListener('keydown', keydown); prior?.focus?.(); };
  }, []);
  return createPortal(<div className={`modal-backdrop ${className}`} onMouseDown={event => { if (event.target === event.currentTarget) onClose?.(); }}><div className="modal-panel" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={panel}>{closeButton && <IconButton label={t('close')} className="modal-close" onClick={onClose}><X size={20} /></IconButton>}{children}</div></div>, document.body);
}
export function AddonCard({ addon, index = 1, highlighted = false }) {
  const { t, lang, favorites, toggleFavorite, setModal } = useApp();
  const saved = favorites.includes(addon.id);
  return <article className="addon-card" style={{ '--card-index': Math.min(index, 5) }}>
    <div className="card-art">
      <Link to={`/addon/${addon.slug}`} className="card-cover" aria-label={addon.name}><SafeImage src={addon.cover} alt={addon.name} loading="lazy" /></Link>
      <span className={`category-badge badge-${addon.category}`}><CategoryIcon category={addon.category} size={12} />{t(addon.category)}</span>
      <IconButton label={`${t(saved ? 'unsave' : 'save')} ${addon.name}`} className={`card-save ${saved ? 'is-saved' : ''}`} onClick={() => toggleFavorite(addon.id)}><Heart size={16} fill={saved ? 'currentColor' : 'none'} /></IconButton>
      {highlighted && <span className="card-popular"><span />{t('popular')}</span>}
    </div>
    <div className="card-body">
      <div className="card-heading"><Link to={`/addon/${addon.slug}`} className="card-icon" aria-label={addon.name}><SafeImage src={addon.icon} alt="" /></Link><div><Link to={`/addon/${addon.slug}`} className="card-title">{addon.name}</Link><span className="card-author">{t('by')} <span>{addon.author}</span><CheckCircle2 size={11} /></span></div></div>
      <p className="card-description">{addon.summary?.[lang] || addon.description?.[lang]?.split('\n')[0] || t('noDescription')}</p>
      <div className="card-footer"><span className="card-downloads" title={`${addon.downloads} ${t('downloads')}`}><ArrowDownToLine size={13} />{formatCount(addon.downloads, lang)}</span><span className="card-version"><span />{addon.versions?.[0] || '—'}<span className="version-plus">{addon.versions?.length > 1 ? '+' : ''}</span></span><IconButton label={`${t('download')} ${addon.name}`} className="card-download-button" onClick={() => setModal({ type: 'download', addon })}><ArrowDownToLine size={16} /></IconButton></div>
    </div>
  </article>;
}
export function EmptyState({ icon: Icon = Package, title, text, action }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={30} strokeWidth={1.3} /></div><h3>{title}</h3>{text && <p>{text}</p>}{action}</div>;
}
export function Toast() {
  const { toast, setToast, t } = useApp();
  if (!toast) return null;
  return createPortal(<div className={`toast toast-${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>{toast.kind === 'error' ? <CircleAlert size={20} /> : <CheckCircle2 size={20} />}<span>{toast.text}</span><IconButton label={t('close')} onClick={() => setToast(null)}><X size={16} /></IconButton></div>, document.body);
}
export function SkeletonCards() {
  return <div className="addon-grid">{Array.from({ length: 6 }, (_, i) => <div key={i} className="addon-card skeleton-card"><div className="skeleton skeleton-cover"/><div className="skeleton-body"><div className="skeleton skeleton-title"/><div className="skeleton skeleton-line"/><div className="skeleton skeleton-line short"/></div></div>)}</div>;
}
