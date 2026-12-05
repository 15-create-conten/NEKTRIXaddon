import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowDownWideNarrow, ArrowRight, ArrowUpRight, Box, ChevronDown, Grid2X2, Heart, LayoutList, Plus, Search, Sparkles, X } from 'lucide-react';
import { useApp } from './store';
import { AddonCard, CATEGORY_KEYS, CategoryIcon, EmptyState, IconButton, SafeImage, SkeletonCards, WhatsAppIcon, handleTabKeys } from './components';

export default function Home() {
  const { t, lang, addons, favorites, search, setSearch, loading, loadError, initialize, openCommunity } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const category = CATEGORY_KEYS.includes(params.category) ? params.category : 'all';
  const isSaved = location.pathname === '/saved';
  const isHome = location.pathname === '/' && !search;
  const [sort, setSort] = useState('popular');
  const [version, setVersion] = useState('all');
  const [view, setView] = useState('grid');
  const [limit, setLimit] = useState(6);
  const tabsRef = useRef(null);
  useEffect(() => {
    const tabs = tabsRef.current;
    const selected = tabs?.querySelector('.category-tab.active');
    if (tabs && selected && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: category === 'all' ? 0 : selected.offsetLeft - (tabs.clientWidth - selected.offsetWidth) / 2, behavior: 'smooth' });
  }, [category]);
  const versions = useMemo(() => [...new Set(addons.flatMap(a => a.versions || []))].sort((a, b) => b.localeCompare(a, undefined, { numeric: true })), [addons]);
  const filtered = useMemo(() => {
    const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = addons.filter(a => {
      const text = `${a.name} ${a.author} ${a.description?.[lang]} ${t(a.category)}`.toLowerCase();
      return (category === 'all' || a.category === category) && (!isSaved || favorites.includes(a.id)) && (version === 'all' || a.versions?.includes(version)) && words.every(word => text.includes(word));
    });
    return [...matches].sort((a, b) => sort === 'newest' ? new Date(b.updatedAt) - new Date(a.updatedAt) : sort === 'az' ? a.name.localeCompare(b.name, lang) : b.downloads - a.downloads);
  }, [addons, search, lang, category, isSaved, favorites, version, sort, t]);
  useEffect(() => { setLimit(6); }, [search, category, version, sort, isSaved]);
  const reset = () => { setSearch(''); setVersion('all'); setSort('popular'); navigate(isSaved ? '/saved' : '/browse'); };
  const spotlight = addons.find(a => a.id === 'better-adventures') || addons[0];
  return <div className="home-page page-enter">
    <div className="page-heading"><div>{isHome && <span className="page-eyebrow">{t('welcomeEyebrow')}</span>}<h1>{isHome ? t('welcome') : isSaved ? t('savedTitle') : search ? t('searchResults') : category !== 'all' ? t(category) : t('catalogTitle')}</h1><p>{isHome ? t('welcomeSub') : isSaved ? t('savedSub') : search ? t('searchFor', { query: search }) : category !== 'all' ? t('categorySub', { category: t(category) }) : t('catalogSub')}</p></div><button className="button button-whatsapp" onClick={openCommunity}><WhatsAppIcon size={17}/><span>{t('whatsapp')}</span><ArrowUpRight size={14}/></button></div>
    {isHome && <section className="hero" aria-label={t('heroEyebrow')}>
      <img className="hero-art" src="/images/hero-world.webp" alt="" fetchpriority="high"/><div className="hero-gradient"/><div className="hero-grid"/>
      <div className="hero-body"><span className="hero-eyebrow"><span/>{t('heroEyebrow')}</span><h2>{t('heroTitle1')}<br/><span>{t('heroTitle2')}</span></h2><p>{t('heroDescription')}</p><button className="button button-primary hero-button" onClick={() => { document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}><span>{t('startExploring')}</span><ArrowUpRight size={17}/></button><div className="hero-community"><span className="tiny-avatars"><img src="/images/icon-grass.svg" alt=""/><img src="/images/icon-sword.svg" alt=""/><img src="/images/icon-flower.svg" alt=""/></span><span>{t('madeByCommunity')}</span></div></div>
      <div className="hero-edition"><span className="online-dot"/>MINECRAFT BEDROCK<span className="edition-divider"/>1.21+</div>
      {spotlight && <Link to={`/addon/${spotlight.slug}`} className="hero-spotlight"><SafeImage src={spotlight.icon} alt=""/><div><span>{t('featured')}</span><strong>{spotlight.name}</strong></div><span className="spotlight-arrow"><ArrowUpRight size={20}/></span></Link>}
      <div className="hero-pagination"><span className="selected"/><span/><span/></div>
    </section>}
    <section id="catalog" className="catalog-section">
      <div className="catalog-heading"><h2><span className="section-marker"/>{isSaved ? t('saved') : t('browse')}<span className="section-count">{filtered.length}</span></h2><div className="sort-control"><ArrowDownWideNarrow size={14}/><select aria-label={t('sortBy')} value={sort} onChange={e => setSort(e.target.value)}><option value="popular">{t('popular')}</option><option value="newest">{t('newest')}</option><option value="az">{t('az')}</option></select><ChevronDown size={12}/></div></div>
      <div className="catalog-controls"><div className="category-tabs" ref={tabsRef} role="tablist" onKeyDown={handleTabKeys} aria-label={t('categories')}>{['all', ...CATEGORY_KEYS].map(key => <button key={key} role="tab" aria-selected={key === category} className={`category-tab ${key === category ? 'active' : ''}`} onClick={() => { if (isSaved && key === 'all') return; navigate(key === 'all' ? '/browse' : `/category/${key}`); }}>{key === 'all' ? <Box size={14}/> : <CategoryIcon category={key} size={14}/>}<span>{t(key)}</span></button>)}</div><div className="catalog-filter-actions"><div className="version-select"><select aria-label={t('filterVersion')} value={version} onChange={e => setVersion(e.target.value)}><option value="all">{t('allVersions')}</option>{versions.map(v => <option key={v} value={v}>{v}</option>)}</select><ChevronDown size={12}/></div><span className="filter-divider"/><div className="view-toggle"><IconButton label={t('gridView')} className={view === 'grid' ? 'selected' : ''} aria-pressed={view === 'grid'} onClick={() => setView('grid')}><Grid2X2 size={16}/></IconButton><IconButton label={t('listView')} className={view === 'list' ? 'selected' : ''} aria-pressed={view === 'list'} onClick={() => setView('list')}><LayoutList size={17}/></IconButton></div></div></div>
      {(search || version !== 'all') && <div className="active-filters"><span>{t('results', { count: filtered.length })}</span>{search && <button onClick={() => setSearch('')}>“{search}”<X size={12}/></button>}{version !== 'all' && <button onClick={() => setVersion('all')}>{version}<X size={12}/></button>}</div>}
      {loading ? <SkeletonCards/> : loadError ? <EmptyState icon={Box} title={t('errorTitle')} text={t('errorText')} action={<button className="button button-secondary" onClick={initialize}>{t('retry')}</button>}/> : filtered.length ? <><div className={`addon-grid ${view === 'list' ? 'list-view' : ''}`}>{filtered.slice(0, limit).map((addon, i) => <AddonCard key={addon.id} addon={addon} index={i} highlighted={sort === 'popular' && i === 0}/>)}</div><div className="catalog-bottom"><span>{t('showing', { shown: Math.min(limit, filtered.length), total: filtered.length })}</span>{limit < filtered.length ? <button className="button button-load-more" onClick={() => setLimit(v => v + 6)}><Plus size={16}/>{t('loadMore')}</button> : <span className="end-of-list">{t('endOfList')}</span>}</div></> : <EmptyState icon={isSaved ? Heart : Search} title={t(isSaved && !search ? 'noSaved' : 'noResults')} text={t(isSaved && !search ? 'noSavedText' : 'noResultsText')} action={<button className="button button-secondary" onClick={isSaved ? () => navigate('/browse') : reset}>{t(isSaved ? 'browse' : 'resetFilters')}<ArrowRight size={16}/></button>}/>}
    </section>
    <section className="community-banner"><div className="community-banner-icon"><WhatsAppIcon size={31}/></div><div><h2>{t('communityTitle')}</h2><p>{t('communityDescription')}</p></div><button className="button button-community" onClick={openCommunity}>{t('joinCommunity')}<ArrowUpRight size={16}/></button><div className="community-banner-pattern"/></section>
  </div>;
}
