import React, { useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { SafeImage } from './components';
import { useApp } from './store';

export function getEmbed(src) {
  try {
    const u = new URL(src, window.location.origin);
    let id;
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(u.hostname)) id = u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).at(-1);
    if (u.hostname === 'youtu.be') id = u.pathname.slice(1);
    if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
    if (['vimeo.com', 'www.vimeo.com'].includes(u.hostname) && /^\/\d+\/?$/.test(u.pathname)) return `https://player.vimeo.com/video/${u.pathname.replaceAll('/', '')}`;
  } catch {}
  return null;
}
export function MediaFrame({ media, name = '', className = '' }) {
  const { t } = useApp();
  const [error, setError] = useState(false);
  if (media.type !== 'video') return <SafeImage src={media.src} alt={name} className={`media-image ${className}`}/>;
  const embed = getEmbed(media.src);
  if (embed) return <iframe className={`media-video ${className}`} src={embed} title={name || t('video')} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy"/>;
  if (/\.(mp4|webm)(?:[?#].*)?$/i.test(media.src) && !error) return <video className={`media-video ${className}`} src={media.src} controls preload="metadata" onError={() => setError(true)} playsInline/>;
  return <a href={media.src} target="_blank" rel="noopener noreferrer" className="external-video"><span><Play size={28}/></span>{t('openVideo')}<ArrowUpRight size={17}/></a>;
}
