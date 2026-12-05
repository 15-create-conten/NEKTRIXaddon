import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, FileArchive, ImagePlus, Languages, Link2, LockKeyhole, Play, Plus, Save, Send, UploadCloud, Video, X } from 'lucide-react';
import { useApp } from './store';
import { CATEGORY_KEYS, CategoryIcon, ErrorBanner, IconButton, Modal, SafeImage, Spinner, handleTabKeys } from './components';

export default function Editor({ addon }) {
  const { t, lang, api, refresh, notify, setModal } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const initial = {
    name: addon?.name || '', author: addon?.author || '', category: addon?.category || 'addon',
    description: { id: addon?.description?.id || '', en: addon?.description?.en || '' },
    icon: addon?.icon || '', gallery: addon?.gallery || [], versions: addon?.versions?.join(', ') || '',
    releaseVersion: addon?.releaseVersion || '1.0.0', downloadUrl: addon?.downloadUrl || ''
  };
  const initialRef = useRef(JSON.stringify(initial));
  const [form, setForm] = useState(initial);
  const [language, setLanguage] = useState(lang);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState('video');
  const iconInput = useRef(null);
  const galleryInput = useRef(null);
  const scrollRef = useRef(null);
  const locked = busy || uploading || translating;
  const dirty = JSON.stringify(form) !== initialRef.current;
  const change = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const close = () => { if (locked) return; if (dirty) setLeaving(true); else setModal(null); };
  const showError = code => { setError(code); scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' }); };
  const upload = async (list, kind) => {
    const files = Array.from(list || []);
    if (!files.length || locked) return;
    if (kind === 'gallery' && files.length > 12) return showError('UPLOAD_FAILED');
    if (files.some(f => f.size > 32 * 1024 * 1024)) return showError('FILE_TOO_LARGE');
    if (kind === 'icon' && files.some(f => !/^image\/(png|jpeg|webp|gif|avif)$/.test(f.type))) return showError('INVALID_FILE_TYPE');
    if (kind === 'gallery' && form.gallery.length + files.length > 20) return showError('galleryLimit');
    setUploading(true); setError('');
    try {
      const data = new FormData();
      files.slice(0, kind === 'icon' ? 1 : 12).forEach(file => data.append('files', file));
      const response = await api('/uploads', { method: 'POST', body: data });
      if (kind === 'icon') change('icon', response.files[0].src);
      else setForm(f => ({ ...f, gallery: [...f.gallery, ...response.files].slice(0, 20) }));
      notify(t('uploaded'));
    } catch (e) { showError(e.message); }
    finally { setUploading(false); if (iconInput.current) iconInput.current.value = ''; if (galleryInput.current) galleryInput.current.value = ''; }
  };
  const addLink = () => {
    try {
      const u = new URL(mediaUrl.trim());
      if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password) throw Error();
      if (form.gallery.length >= 20) return showError('galleryLimit');
      setForm(f => ({ ...f, gallery: [...f.gallery, { id: crypto.randomUUID(), type: mediaType, src: u.href }] }));
      setMediaUrl(''); setError('');
    } catch { showError('INVALID_URL'); }
  };
  const autoTranslate = async () => {
    const other = language === 'id' ? 'en' : 'id';
    const from = form.description[language]?.trim() ? language : other;
    const to = from === 'id' ? 'en' : 'id';
    if (!form.description[from]?.trim()) return showError('DESCRIPTION_REQUIRED');
    setTranslating(true); setError('');
    try {
      const result = await api('/translate', { method: 'POST', body: { text: form.description[from], from } });
      setForm(f => ({ ...f, description: { ...f.description, [to]: result.text } }));
      setLanguage(to); notify(t('translateSuccess'));
    } catch (e) { showError(e.message); }
    finally { setTranslating(false); }
  };
  const submit = async status => {
    if (locked) return;
    if (!form.name.trim()) return showError('NAME_REQUIRED');
    setBusy(true); setError('');
    try {
      const result = await api(addon ? `/addons/${addon.id}` : '/addons', {
        method: addon ? 'PUT' : 'POST',
        body: { ...form, versions: form.versions.split(',').map(v => v.trim()).filter(Boolean), status }
      });
      await refresh();
      notify(t(status === 'published' ? 'addonPublished' : 'addonSaved'));
      setModal(null);
      if (location.pathname.startsWith('/addon/') && status === 'published') navigate(`/addon/${result.slug}`);
      else navigate('/developer');
    } catch (e) { showError(e.message); }
    finally { setBusy(false); }
  };
  return <Modal label={t(addon ? 'edit' : 'addAddon')} onClose={leaving ? () => setLeaving(false) : close} className="editor-modal" closeButton={false}>
    <header className="editor-header"><div className="editor-title-icon"><Plus size={24}/></div><div><span className="page-eyebrow">NEKTRIX CREATOR STUDIO</span><h2>{t(addon ? 'editTitle' : 'createTitle')}</h2><p>{t('createSubtitle')}</p></div><IconButton label={t('cancelEditor')} disabled={locked} onClick={close}><X size={21}/></IconButton></header>
    <div className="editor-scroll" ref={scrollRef}><ErrorBanner>{error ? t(error) : null}</ErrorBanner>
      <form id="addon-editor-form" onSubmit={e => { e.preventDefault(); submit('published'); }}>
        <section className="editor-section"><h3><span>01</span>{t('basicInfo')}</h3><div className="form-two-col"><label className="form-field"><span>{t('addonName')} <b>*</b></span><input value={form.name} onChange={e => change('name', e.target.value)} required maxLength={100} placeholder={t('namePlaceholder')} data-autofocus/></label><label className="form-field"><span>{t('authorName')}</span><input value={form.author} onChange={e => change('author', e.target.value)} maxLength={80} placeholder={t('authorPlaceholder')}/></label></div><label className="form-field category-field"><span>{t('category')} <b>*</b></span><div className="editor-category-options">{CATEGORY_KEYS.map(key => <button key={key} type="button" className={form.category === key ? 'selected' : ''} aria-pressed={form.category === key} onClick={() => change('category', key)}><CategoryIcon category={key} size={16}/>{t(key)}{form.category === key && <Check size={13}/>}</button>)}</div></label>
          <div className="description-field"><div className="description-field-top"><div className="editor-language-tabs" role="tablist" onKeyDown={handleTabKeys} aria-label={t('description')}>{['id', 'en'].map(key => <button type="button" role="tab" aria-selected={language === key} key={key} className={language === key ? 'selected' : ''} onClick={() => setLanguage(key)}>{key === 'id' ? 'Bahasa Indonesia' : 'English'}{form.description[key]?.trim() && <span className="translation-done"/>}</button>)}</div><button className="translate-button" type="button" onClick={autoTranslate} disabled={locked || (!form.description.id.trim() && !form.description.en.trim())}>{translating ? <Spinner size={13}/> : <Languages size={14}/>}<span>{t(translating ? 'translating' : 'autoTranslate')}</span></button></div><label className="form-field"><span className="sr-only">{t(language === 'id' ? 'descriptionId' : 'descriptionEn')}</span><textarea value={form.description[language]} onChange={e => setForm(f => ({ ...f, description: { ...f.description, [language]: e.target.value } }))} maxLength={12000} rows={7} placeholder={t(language === 'id' ? 'descPlaceholderId' : 'descPlaceholderEn')}/></label><div className="description-help"><span><Languages size={12}/>{t('translateHelp')}</span><small>{form.description[language].length}/12000</small></div></div>
        </section>
        <section className="editor-section"><h3><span>02</span>{t('mediaGallery')}</h3><input type="file" hidden ref={iconInput} accept="image/png,image/jpeg,image/webp,image/gif,image/avif" onChange={e => upload(e.target.files, 'icon')}/><input type="file" hidden multiple ref={galleryInput} accept="image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm" onChange={e => upload(e.target.files, 'gallery')}/><div className="icon-upload-row"><button type="button" className={`icon-upload-preview ${form.icon ? 'has-icon' : ''}`} onClick={() => iconInput.current?.click()} disabled={locked} aria-label={t('uploadIcon')}>{form.icon ? <SafeImage src={form.icon} alt={t('addonIcon')}/> : <ImagePlus size={26}/>}<span><Plus size={11}/></span></button><div><strong>{t('addonIcon')} <b>*</b></strong><p>{t('iconHelp')}</p><button type="button" className="text-button" disabled={locked} onClick={() => iconInput.current?.click()}>{t(form.icon ? 'replaceIcon' : 'uploadIcon')}<ArrowRight size={13}/></button></div></div>
          <div className={`gallery-dropzone ${dragging ? 'is-dragging' : ''} ${uploading ? 'is-uploading' : ''}`} role="button" tabIndex={locked ? -1 : 0} aria-label={t('uploadGallery')} onClick={() => !locked && galleryInput.current?.click()} onKeyDown={e => { if (!locked && ['Enter', ' '].includes(e.key)) { e.preventDefault(); galleryInput.current?.click(); } }} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={e => { e.preventDefault(); setDragging(false); upload(e.dataTransfer.files, 'gallery'); }}>{uploading ? <Spinner size={29}/> : <UploadCloud size={28}/>}<strong>{t(uploading ? 'uploadBusy' : 'uploadGallery')}</strong><p>{t('uploadGalleryHelp')}</p></div>
          {form.gallery.length > 0 && <div className="editor-gallery">{form.gallery.map((media, i) => <div className="editor-gallery-item" key={media.id || i}>{media.type === 'image' ? <SafeImage src={media.src} alt={`${t('image')} ${i + 1}`}/> : <div className="editor-video-thumbnail"><Video size={25}/><span>{t('video')}</span></div>}<span className="gallery-item-number">{String(i + 1).padStart(2, '0')}</span><IconButton label={`${t('removeMedia')} ${i + 1}`} disabled={locked} onClick={() => setForm(f => ({ ...f, gallery: f.gallery.filter((_, index) => index !== i) }))}><X size={12}/></IconButton></div>)}</div>}
          <p className="field-hint">{t('coverHelp')}</p><div className="media-link-form"><label className="form-field"><span><Link2 size={13}/>{t('addMediaLink')}</span><div className="media-link-inputs"><div className="media-type-select"><select aria-label={t('file')} value={mediaType} onChange={e => setMediaType(e.target.value)}><option value="video">{t('videoLink')}</option><option value="image">{t('photoLink')}</option></select><ChevronDown size={12}/></div><input aria-label={t('mediaURL')} value={mediaUrl} onChange={e => setMediaUrl(e.target.value)} placeholder="https://..." onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } }}/><button type="button" className="button button-secondary" onClick={addLink} disabled={!mediaUrl.trim() || locked}><Plus size={15}/>{t('add')}</button></div></label></div>
        </section>
        <section className="editor-section"><h3><span>03</span>{t('compatibility')}</h3><div className="form-two-col version-fields"><label className="form-field"><span>{t('supportedVersions')} <b>*</b></span><input value={form.versions} onChange={e => change('versions', e.target.value)} maxLength={500} placeholder={t('versionPlaceholder')}/><small>{t('versionsHelp')}</small></label><label className="form-field"><span>{t('addonVersion')}</span><input value={form.releaseVersion} onChange={e => change('releaseVersion', e.target.value)} maxLength={40} placeholder="1.0.0"/></label></div><label className="form-field"><span>{t('downloadLink')} <b>*</b></span><div className="input-with-icon"><Link2 size={16}/><input value={form.downloadUrl} onChange={e => change('downloadUrl', e.target.value)} maxLength={2000} inputMode="url" placeholder={t('downloadPlaceholder')}/></div><small>{t('downloadHelp')}</small></label></section>
      </form>
    </div>
    <footer className="editor-footer"><span className="editor-footer-note"><LockKeyhole size={13}/>{t('creatorAccess')}</span><button className="button button-secondary cancel-editor-button" type="button" disabled={locked} onClick={close}>{t('cancel')}</button><button className="button button-secondary" type="button" disabled={locked} onClick={() => submit('draft')}><Save size={15}/>{t('saveDraft')}</button><button className="button button-primary" form="addon-editor-form" type="submit" disabled={locked}>{busy ? <Spinner size={16}/> : <Send size={15}/>}<span>{t(busy ? 'saving' : addon?.status === 'published' ? 'updateAddon' : 'publish')}</span></button></footer>
    {leaving && <div className="editor-leave-overlay"><div><div className="delete-modal-icon"><FileArchive size={26}/></div><h3>{t('unsavedTitle')}</h3><p>{t('confirmLeave')}</p><button className="button button-primary" onClick={() => setLeaving(false)}>{t('keepEditing')}</button><button className="button button-ghost" onClick={() => setModal(null)}>{t('discard')}</button></div></div>}
  </Modal>;
}
