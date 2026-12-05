import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Clock3, Code2, Eye, EyeOff, LockKeyhole, ShieldCheck, Trash2, X } from 'lucide-react';
import { useApp } from './store';
import { ErrorBanner, IconButton, Modal, SafeImage, Spinner, WhatsAppIcon } from './components';
import Editor from './Editor';
import { MediaFrame } from './Media';

export default function Dialogs() {
  const { modal } = useApp();
  if (!modal) return null;
  if (modal.type === 'login') return <LoginDialog next={modal.next}/>;
  if (modal.type === 'download') return <DownloadDialog key={`${modal.addon.id}-${modal.release?.id || 'latest'}`} addon={modal.addon} release={modal.release}/>;
  if (modal.type === 'editor') return <Editor key={modal.addon?.id || 'new'} addon={modal.addon}/>;
  if (modal.type === 'community') return <CommunityDialog/>;
  if (modal.type === 'delete') return <DeleteDialog addon={modal.addon}/>;
  if (modal.type === 'lightbox') return <Lightbox {...modal}/>;
  return null;
}
function LoginDialog({ next }) {
  const { t, api, setAuth, setModal } = useApp();
  const [code, setCode] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const submit = async e => {
    e.preventDefault(); if (busy || !code.trim()) return;
    setBusy(true); setError('');
    try {
      const session = await api('/login', { method: 'POST', body: { code: code.trim() } });
      setAuth(session);
      if (next === 'editor') setModal({ type: 'editor' });
      else { setModal(null); navigate('/developer'); }
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  return <Modal onClose={() => !busy && setModal(null)} label={t('loginTitle')} className="login-modal"><div className="login-emblem"><Code2 size={32}/><span><LockKeyhole size={12}/></span></div><span className="dialog-eyebrow">{t('creatorAccess')}</span><h2>{t('loginTitle')}</h2><p className="dialog-description">{t('loginText')}</p><form onSubmit={submit}><ErrorBanner>{error ? t(error) : null}</ErrorBanner><label className="form-field"><span>{t('accessCode')}</span><div className={`code-input ${error ? 'input-error' : ''}`}><LockKeyhole size={17}/><input data-autofocus type={show ? 'text' : 'password'} value={code} onChange={e => { setCode(e.target.value); setError(''); }} placeholder={t('codePlaceholder')} autoComplete="off" maxLength={100} spellCheck={false}/><IconButton label={t(show ? 'hideCode' : 'showCode')} onClick={() => setShow(!show)}>{show ? <EyeOff size={17}/> : <Eye size={17}/>}</IconButton></div></label><button type="submit" className="button button-primary dialog-full-button" disabled={busy || !code.trim()}>{busy ? <Spinner size={17}/> : <LockKeyhole size={16}/>}<span>{t(busy ? 'unlocking' : 'unlock')}</span><ArrowRight size={17}/></button></form><div className="login-security"><ShieldCheck size={14}/><span>{t('secureSession')}</span></div></Modal>;
}
function DownloadDialog({ addon, release }) {
  const { t, api, setModal, refresh } = useApp();
  const [count, setCount] = useState(5);
  const [ticket, setTicket] = useState('');
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    let alive = true, interval, refreshTimer;
    started.current = false; setError(''); setComplete(false); setCount(5); setTicket('');
    api(`/addons/${addon.id}/download`, { method: 'POST', body: { releaseId: release?.id } }).then(data => {
      if (!alive) return;
      setTicket(data.ticket);
      interval = setInterval(() => {
        if (!alive) return;
        const remaining = Math.max(0, Math.ceil((data.readyAt + 100 - Date.now()) / 1000));
        setCount(Math.min(5, remaining));
        if (remaining <= 0 && !started.current) {
          started.current = true; clearInterval(interval); setComplete(true);
          window.location.assign(`/api/download/${data.ticket}`);
          refreshTimer = setTimeout(() => refresh().catch(() => {}), 800);
        }
      }, 100);
    }).catch(e => { if (alive) setError(e.message); });
    return () => { alive = false; clearInterval(interval); clearTimeout(refreshTimer); };
  }, [addon.id, release?.id, api, attempt, refresh]);
  return <Modal onClose={() => setModal(null)} label={t(complete ? 'downloadStarted' : 'preparing')} className="download-modal"><div className="download-addon-heading"><SafeImage src={addon.icon} alt=""/><div><strong>{addon.name}</strong><span>v{release?.version || addon.releaseVersion} <i/> {t(addon.category)}</span></div></div><div className={`countdown-circle ${complete ? 'is-complete' : ''}`}><svg viewBox="0 0 128 128" aria-hidden="true"><circle className="countdown-track" cx="64" cy="64" r="55"/><circle className="countdown-progress" cx="64" cy="64" r="55" strokeDasharray="345.58" strokeDashoffset={complete ? 0 : (1 - count / 5) * 345.58}/></svg>{complete ? <Check size={40}/> : <div><strong>{error ? '!' : count}</strong><span>{t('seconds')}</span></div>}</div><h2>{t(complete ? 'downloadStarted' : 'preparing')}</h2><p className="dialog-description">{t(complete ? 'downloadStartedText' : 'waitDownload')}{!complete && <span className="countdown-inline"> {count} {t('seconds')}.</span>}</p><ErrorBanner>{error ? t(error) : null}</ErrorBanner>{addon.isDemo && <div className="download-demo-note">{t('demoDetail')}</div>}{error ? <button className="button button-primary dialog-full-button" onClick={() => setAttempt(v => v + 1)}>{t('retry')}</button> : complete ? <a className="button button-primary dialog-full-button" href={`/api/download/${ticket}`}><ArrowDownToLine size={17}/>{t('downloadAgain')}<ArrowUpRight size={15}/></a> : <button className="button button-secondary dialog-full-button" onClick={() => setModal(null)}>{t('cancelDownload')}</button>}<div className="login-security"><ShieldCheck size={13}/>{t('downloadNote')}</div></Modal>;
}
function CommunityDialog() {
  const { t, auth, setModal } = useApp();
  const navigate = useNavigate();
  return <Modal onClose={() => setModal(null)} label={t('comingSoon')} className="community-modal"><div className="community-dialog-icon"><WhatsAppIcon size={38}/></div><span className="dialog-eyebrow">NEKTRIX COMMUNITY</span><h2>{t('comingSoon')}</h2><p className="dialog-description">{t('comingSoonText')}</p><button className="button button-primary dialog-full-button" onClick={() => { setModal(null); if (auth.authenticated) navigate('/developer?tab=settings'); }}>{t(auth.authenticated ? 'configureChannel' : 'gotIt')}{auth.authenticated && <ArrowUpRight size={16}/>}</button></Modal>;
}
function DeleteDialog({ addon }) {
  const { t, api, setModal, notify, refresh } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const remove = async () => {
    setBusy(true); setError('');
    try { await api(`/addons/${addon.id}`, { method: 'DELETE' }); await refresh(); setModal(null); notify(t('addonDeleted')); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  return <Modal onClose={() => !busy && setModal(null)} label={t('deleteTitle')} className="delete-modal"><div className="delete-modal-icon"><Trash2 size={27}/></div><h2>{t('deleteTitle')}</h2><p className="dialog-description">{t('deleteText', { name: addon.name })}</p><ErrorBanner>{error ? t(error) : null}</ErrorBanner><div className="delete-dialog-buttons"><button className="button button-secondary" onClick={() => setModal(null)} disabled={busy}>{t('cancel')}</button><button className="button button-primary" onClick={remove} disabled={busy}>{busy ? <Spinner size={16}/> : <Trash2 size={15}/>}<span>{t('deleteConfirm')}</span></button></div></Modal>;
}
function Lightbox({ gallery, index: initial, name }) {
  const { t, setModal } = useApp();
  const [index, setIndex] = useState(initial || 0);
  const previous = () => setIndex(i => (i - 1 + gallery.length) % gallery.length);
  const next = () => setIndex(i => (i + 1) % gallery.length);
  useEffect(() => {
    const handler = e => { if (e.key === 'ArrowLeft') previous(); if (e.key === 'ArrowRight') next(); };
    window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler);
  }, [gallery.length]);
  return <Modal onClose={() => setModal(null)} label={`${name} — ${t('gallery')}`} className="lightbox-modal" closeButton={false}><header className="lightbox-header"><div><strong>{name}</strong><span>{index + 1} / {gallery.length}</span></div><IconButton label={t('close')} onClick={() => setModal(null)}><X size={23}/></IconButton></header><div className="lightbox-stage">{gallery.length > 1 && <IconButton className="lightbox-prev" label={t('prevImage')} onClick={previous}><ChevronLeft size={26}/></IconButton>}<MediaFrame key={gallery[index].src} media={gallery[index]} name={`${name} — ${index + 1}`}/>{gallery.length > 1 && <IconButton className="lightbox-next" label={t('nextImage')} onClick={next}><ChevronRight size={26}/></IconButton>}</div><div className="lightbox-dots">{gallery.map((media, i) => <button key={i} className={i === index ? 'selected' : ''} onClick={() => setIndex(i)} aria-label={`${t('viewMedia')} ${i + 1}`} aria-current={i === index}/>)}</div></Modal>;
}
