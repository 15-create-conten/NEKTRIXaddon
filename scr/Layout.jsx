import React, { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, BookOpen, ChevronRight, Code2, Compass, Globe2, Heart, Home, Menu, Plus, Search, ShieldCheck, X } from 'lucide-react';
import { useApp } from './store';
import { BrandMark, CATEGORY_KEYS, CategoryIcon, IconButton, Logo, MinecraftBlock, WhatsAppIcon } from './components';

export default function Layout() {
  const { t, lang, setLang, addons, favorites, search, setSearch, openDeveloper, openEditor, openCommunity, auth } = useApp();
  const [mobileMenu, setMobileMenu] = useState(false);
  const searchRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { setMobileMenu(false); window.scrollTo({ top: 0, behavior: 'instant' }); }, [location.pathname]);
  useEffect(() => {
    const handler = e => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName))) {
        e.preventDefault(); searchRef.current?.focus();
      }
      if (e.key === 'Escape') setMobileMenu(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
  const navClick = () => { setSearch(''); setMobileMenu(false); };
  const active = path => location.pathname === path;
  const onSearch = e => {
    setSearch(e.target.value);
    if (!['/', '/browse'].includes(location.pathname) && !location.pathname.startsWith('/category/')) navigate('/browse');
  };
  return <div className="app-shell">
    {mobileMenu && <button className="sidebar-backdrop" aria-label={t('close')} onClick={() => setMobileMenu(false)} />}
    <aside id="main-sidebar" className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><Logo /><IconButton label={t('close')} className="sidebar-close" onClick={() => setMobileMenu(false)}><X size={20}/></IconButton></div>
      <div className="sidebar-scroll">
        <div className="nav-section-label">{t('explore')}</div>
        <nav className="main-navigation" aria-label={t('explore')}>
          <Link to="/" onClick={navClick} className={`nav-item ${active('/') ? 'active' : ''}`}><Home size={18} /><span>{t('home')}</span>{active('/') && <span className="nav-active-dot"/>}</Link>
          <Link to="/browse" onClick={navClick} className={`nav-item ${active('/browse') ? 'active' : ''}`}><Compass size={18} /><span>{t('browse')}</span></Link>
          <Link to="/saved" onClick={navClick} className={`nav-item ${active('/saved') ? 'active' : ''}`}><Heart size={18} /><span>{t('saved')}</span>{favorites.length > 0 && <span className="nav-count">{favorites.length}</span>}</Link>
        </nav>
        <div className="nav-section-label">{t('categories')}</div>
        <nav className="main-navigation" aria-label={t('categories')}>
          {CATEGORY_KEYS.map(category => <Link key={category} to={`/category/${category}`} onClick={navClick} className={`nav-item ${active(`/category/${category}`) ? 'active' : ''}`}><CategoryIcon category={category} /><span>{t(category)}</span><span className="nav-count subtle">{addons.filter(a => a.category === category).length}</span></Link>)}
        </nav>
        <div className="nav-section-label">{t('community')}</div>
        <button className="nav-item whatsapp-nav" onClick={openCommunity}><WhatsAppIcon size={19}/><span>{t('whatsapp')}</span><ArrowUpRight size={14} className="nav-end-icon"/></button>
        <button onClick={openDeveloper} className={`nav-item ${active('/developer') ? 'active' : ''}`}><Code2 size={19}/><span>{t('developer')}</span>{auth.authenticated && <span className="online-dot"/>}</button>
      </div>
      <div className="sidebar-bottom">
        <div className="creator-card"><div className="creator-card-icon"><Code2 size={19}/><span className="creator-spark">+</span></div><h3>{t('creatorTitle')}</h3><p>{t('creatorText')}</p><button className="creator-button" onClick={() => openEditor()}><Plus size={15}/>{t('publishAddon')}<ArrowUpRight size={13}/></button></div>
        <div className="sidebar-footer"><span className="online-dot"/><span>{t('bedrock')}</span><span className="sidebar-version">1.21+</span></div>
      </div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <IconButton label={t('openNavigation')} className="mobile-menu-button" aria-expanded={mobileMenu} aria-controls="main-sidebar" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={22}/></IconButton>
        <Link className="mobile-brand" to="/" aria-label="NEKTRIX"><BrandMark size={27}/></Link>
        <div className="game-label"><MinecraftBlock size={30}/><div><strong>Minecraft<span className="game-chevron"><ChevronRight size={11}/></span></strong><span>BEDROCK EDITION</span></div></div>
        <form className={`global-search ${search ? 'has-value' : ''}`} role="search" onSubmit={e => { e.preventDefault(); navigate('/browse'); }}><Search size={18}/><input id="global-search" aria-label={t('search')} ref={searchRef} value={search} onChange={onSearch} placeholder={t('searchPlaceholder')} autoComplete="off" onKeyDown={e => { if (e.key === 'Escape') { setSearch(''); e.currentTarget.blur(); } }}/>{search ? <IconButton label={t('clearSearch')} onClick={() => { setSearch(''); searchRef.current?.focus(); }}><X size={14}/></IconButton> : <kbd>⌘ K</kbd>}</form>
        <div className="header-actions"><div className="language-control" aria-label={t('switchLanguage')}><Globe2 size={16}/><button className={lang === 'id' ? 'selected' : ''} onClick={() => setLang('id')} aria-pressed={lang === 'id'} title="Bahasa Indonesia">ID</button><span>/</span><button className={lang === 'en' ? 'selected' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'} title="English">EN</button></div><span className="header-divider"/><IconButton label={t('developer')} className={`developer-avatar ${auth.authenticated ? 'authenticated' : ''}`} onClick={openDeveloper}>{auth.authenticated ? <ShieldCheck size={20}/> : <Code2 size={20}/>}</IconButton></div>
      </header>
      <main id="main-content" className="content-area"><Outlet/></main>
      <footer className="site-footer"><div className="footer-brand"><BrandMark size={18}/><span>NEKTRIX</span><i/> <p>{t('footerText')}</p></div><p>© {new Date().getFullYear()} NEKTRIX <span>·</span> {t('notAffiliated')}</p><div className="demo-footer">{t('demoDisclaimer')}</div></footer>
    </div>
  </div>;
}
