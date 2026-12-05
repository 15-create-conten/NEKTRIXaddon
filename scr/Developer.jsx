import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpRight, BarChart3, CheckCircle2, ChevronDown, Code2, Eye, FileBox, Globe2, Layers3, LockKeyhole, LogOut, Package, Pencil, Plus, Save, Search, Settings2, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from './store';
import { CategoryIcon, EmptyState, ErrorBanner, IconButton, SafeImage, Spinner, WhatsAppIcon, handleTabKeys } from './components';
import { formatCount, formatDate } from './i18n';

export default function Developer() {
  const { t, lang, auth, setAuth, api, openDeveloper, openEditor, adminRevision, notify, setModal } = useApp();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'settings' ? 'settings' : 'addons';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const navigate = useNavigate();
  useEffect(() => {
    if (!auth.authenticated) return;
    let alive = true;
    setLoading(true);
    api('/admin/addons').then(data => { if (alive) { setItems(data); setError(''); } }).catch(e => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [auth.authenticated, api, adminRevision]);
  const filtered = useMemo(() => items.filter(a => (status === 'all' || a.status === status) && `${a.name} ${a.author}`.toLowerCase().includes(query.toLowerCase())), [items, status, query]);
  const logout = async () => {
    try { await api('/logout', { method: 'POST' }); setAuth({ authenticated: false, csrf: null }); notify(t('signOutSuccess')); navigate('/'); }
    catch (e) { notify(t(e.message), 'error'); }
  };
  if (!auth.authenticated) return <div className="protected-page page-enter"><div className="protected-art"><div className="protected-orbit orbit-one"/><div className="protected-orbit orbit-two"/><div className="protected-lock"><Code2 size={44}/><span><LockKeyhole size={18}/></span></div></div><span className="page-eyebrow">{t('adminEyebrow')}</span><h1>{t('protectedTitle')}</h1><p>{t('protectedText')}</p><button className="button button-primary" onClick={openDeveloper}><LockKeyhole size={17}/>{t('unlock')}<ArrowUpRight size={16}/></button><span className="protected-secure"><ShieldCheck size={13}/>{t('secureSession')}</span></div>;
  return <div className="developer-page page-enter"><div className="page-heading"><div><span className="page-eyebrow">{t('adminEyebrow')}</span><h1>{t('adminTitle')}</h1><p>{t('adminSub')}</p></div><div className="admin-heading-actions"><IconButton label={t('logout')} onClick={logout} className="logout-button"><LogOut size={19}/></IconButton><button className="button button-primary" onClick={() => openEditor()}><Plus size={17}/>{t('addAddon')}</button></div></div>
    <div className="admin-metrics"><div className="metric-card"><span className="metric-icon metric-red"><Layers3 size={22}/></span><div><span>{t('totalAddons')}</span><strong>{items.length}<small>{t('allAddons')}</small></strong></div><span className="metric-decoration"/></div><div className="metric-card"><span className="metric-icon metric-green"><CheckCircle2 size={22}/></span><div><span>{t('published')}</span><strong>{items.filter(a => a.status === 'published').length}<small>{items.filter(a => a.status === 'draft').length} {t('draft').toLowerCase()}</small></strong></div></div><div className="metric-card"><span className="metric-icon metric-purple"><ArrowDownToLine size={22}/></span><div><span>{t('totalDownloads')}</span><strong>{formatCount(items.reduce((n, a) => n + a.downloads, 0), lang)}<small> Minecraft Bedrock</small></strong></div><BarChart3 size={34} className="metric-chart"/></div></div>
    <div className="admin-tabs" role="tablist" onKeyDown={handleTabKeys} aria-label={t('creatorSpace')}><button role="tab" aria-selected={tab === 'addons'} className={tab === 'addons' ? 'active' : ''} onClick={() => setParams({})}><Package size={16}/>{t('myAddons')}<span>{items.length}</span></button><button role="tab" aria-selected={tab === 'settings'} className={tab === 'settings' ? 'active' : ''} onClick={() => setParams({ tab: 'settings' })}><Settings2 size={16}/>{t('websiteSettings')}</button></div>
    <ErrorBanner>{error ? t(error) : null}</ErrorBanner>
    {tab === 'settings' ? <WebsiteSettings/> : <><div className="admin-list-controls"><div className="admin-search"><Search size={16}/><input aria-label={t('manageSearch')} placeholder={t('manageSearch')} value={query} onChange={e => setQuery(e.target.value)}/></div><div className="status-filter"><select aria-label={t('status')} value={status} onChange={e => setStatus(e.target.value)}><option value="all">{t('allStatus')}</option><option value="published">{t('published')}</option><option value="draft">{t('draft')}</option></select><ChevronDown size={13}/></div></div>
      {loading ? <div className="admin-loading"><Spinner size={26}/><p>{t('loading')}</p></div> : !filtered.length ? <EmptyState icon={Package} title={t(items.length ? 'noAdminResults' : 'noAddons')} text={!items.length ? t('noAddonsText') : undefined} action={!items.length ? <button className="button button-primary" onClick={() => openEditor()}><Plus size={16}/>{t('addAddon')}</button> : undefined}/> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{t('addonName')}</th><th>{t('category')}</th><th>{t('status')}</th><th>{t('downloads')}</th><th>{t('updated')}</th><th>{t('actions')}</th></tr></thead><tbody>{filtered.map(addon => <tr key={addon.id}><td><button className="admin-addon-name" onClick={() => openEditor(addon)}><SafeImage src={addon.icon} alt=""/><span><strong>{addon.name}</strong><small>v{addon.releaseVersion} <span>·</span> {addon.author}</small></span></button></td><td><span className="table-category"><CategoryIcon category={addon.category} size={13}/>{t(addon.category)}</span></td><td><span className={`status-badge status-${addon.status}`}><span/>{t(addon.status)}</span></td><td className="table-number">{formatCount(addon.downloads, lang)}</td><td className="table-date">{formatDate(addon.updatedAt, lang)}</td><td><div className="table-actions">{addon.status === 'published' && <Link className="icon-button table-view" to={`/addon/${addon.slug}`} title={t('viewAddon')} aria-label={`${t('viewAddon')} ${addon.name}`}><Eye size={15}/></Link>}<IconButton label={`${t('edit')} ${addon.name}`} onClick={() => openEditor(addon)}><Pencil size={15}/></IconButton><IconButton label={`${t('delete')} ${addon.name}`} className="delete-action" onClick={() => setModal({ type: 'delete', addon })}><Trash2 size={15}/></IconButton></div></td></tr>)}</tbody></table></div>}
      <div className="admin-table-footer"><span>{t('results', { count: filtered.length })}</span><span><InfoIcon/>{t('demoDisclaimer')}</span></div>
    </>}
  </div>;
}
function InfoIcon() { return <span className="admin-foot-dot"/>; }
function WebsiteSettings() {
  const { t, settings, setSettings, api, notify } = useApp();
  const [form, setForm] = useState(settings);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { setForm(settings); }, [settings]);
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try { const data = await api('/settings', { method: 'PUT', body: form }); setSettings(data); notify(t('settingsSaved')); }
    catch (error) { setError(error.message); }
    finally { setBusy(false); }
  };
  return <div className="settings-layout"><form className="settings-panel" onSubmit={submit}><div className="settings-heading"><span><WhatsAppIcon size={24}/></span><div><h2>{t('settingsTitle')}</h2><p>{t('settingsText')}</p></div></div><ErrorBanner>{error ? t(error) : null}</ErrorBanner><label className="form-field"><span>{t('channelName')}</span><input value={form.whatsappName} maxLength={80} onChange={e => setForm({ ...form, whatsappName: e.target.value })} placeholder="NEKTRIX Community"/></label><label className="form-field"><span>{t('channelLink')}</span><input type="url" value={form.whatsappUrl} onChange={e => setForm({ ...form, whatsappUrl: e.target.value })} placeholder={t('channelPlaceholder')}/><small>{t('channelHelp')}</small></label><button className="button button-primary" disabled={busy} type="submit">{busy ? <Spinner size={16}/> : <Save size={16}/>}{t(busy ? 'saving' : 'saveSettings')}</button></form><aside className="security-panel"><div><ShieldCheck size={25}/></div><h3>{t('securityTitle')}</h3><p>{t('securityText')}</p><span className="security-badge"><span className="online-dot"/>{t('secureTechnical')}</span></aside></div>;
}
