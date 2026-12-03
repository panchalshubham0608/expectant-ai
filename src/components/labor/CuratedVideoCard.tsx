import { useState } from 'react';
import { ExternalLink, Play, Video, X } from 'lucide-react';
import {
  getSafeYouTubeEmbedUrl,
  getSafeYouTubeThumbnailUrl,
  getSafeYouTubeWatchUrl,
} from '../../models/laborDelivery';

export type VideoCardAccent = 'emerald' | 'sky' | 'amber' | 'indigo' | 'rose';

export interface EmbeddableVideo {
  id: string;
  youtubeId: string;
  title: string;
  source: string;
  durationLabel: string;
  format: string;
  takeaway: string;
  contentNote?: string;
}

interface CuratedVideoCardProps {
  video: EmbeddableVideo;
  variant?: 'compact' | 'featured';
  accent?: VideoCardAccent;
}

const ACCENT_STYLES: Record<
  VideoCardAccent,
  {
    badge: string;
    playBtn: string;
    ringHover: string;
    activeRing: string;
    labelText: string;
    headingIcon: string;
  }
> = {
  emerald: {
    badge: 'bg-emerald-50 text-emerald-700',
    playBtn: 'bg-emerald-600/95 text-white group-hover:bg-emerald-500',
    ringHover: 'hover:ring-emerald-300',
    activeRing: 'ring-emerald-300/90',
    labelText: 'text-emerald-700',
    headingIcon: 'text-emerald-600',
  },
  sky: {
    badge: 'bg-sky-50 text-sky-700',
    playBtn: 'bg-sky-600/95 text-white group-hover:bg-sky-500',
    ringHover: 'hover:ring-sky-300',
    activeRing: 'ring-sky-300/90',
    labelText: 'text-sky-700',
    headingIcon: 'text-sky-600',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-800',
    playBtn: 'bg-amber-600/95 text-white group-hover:bg-amber-500',
    ringHover: 'hover:ring-amber-300',
    activeRing: 'ring-amber-300/90',
    labelText: 'text-amber-800',
    headingIcon: 'text-amber-600',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-700',
    playBtn: 'bg-indigo-600/95 text-white group-hover:bg-indigo-500',
    ringHover: 'hover:ring-indigo-300',
    activeRing: 'ring-indigo-300/90',
    labelText: 'text-indigo-700',
    headingIcon: 'text-indigo-600',
  },
  rose: {
    badge: 'bg-rose-50 text-rose-700',
    playBtn: 'bg-rose-600/95 text-white group-hover:bg-rose-500',
    ringHover: 'hover:ring-rose-300',
    activeRing: 'ring-rose-300/90',
    labelText: 'text-rose-700',
    headingIcon: 'text-rose-600',
  },
};

/**
 * Privacy-enhanced, click-to-play YouTube video card.
 *
 * No third-party iframe is loaded until the user explicitly taps Play.
 * Uses `youtube-nocookie.com` with strict 11-character ID allow-list validation
 * and provides a direct external YouTube link as a convenient fallback.
 */
export default function CuratedVideoCard({
  video,
  variant = 'compact',
  accent = 'emerald',
}: CuratedVideoCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const embedUrl = getSafeYouTubeEmbedUrl(video.youtubeId);
  const watchUrl = getSafeYouTubeWatchUrl(video.youtubeId);
  const thumbUrl = getSafeYouTubeThumbnailUrl(video.youtubeId);

  if (!embedUrl || !watchUrl || !thumbUrl) return null;

  const styles = ACCENT_STYLES[accent];

  if (isPlaying) {
    return (
      <div
        className={`overflow-hidden rounded-2xl bg-slate-950 shadow-sm ring-1 ${styles.activeRing}`}
      >
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            title={`${video.title} — ${video.source}`}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <div className="flex items-center justify-between gap-2 bg-slate-900 px-3.5 py-2.5 text-white">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{video.title}</p>
            <p className="truncate text-[11px] text-slate-300">
              {video.source} · {video.durationLabel}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
            >
              <span>YouTube</span>
              <ExternalLink size={11} />
            </a>
            <button
              type="button"
              onClick={() => setIsPlaying(false)}
              aria-label={`Close video player for ${video.title}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'featured') {
    return (
      <div
        className={`group overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-gray-200/80 transition hover:shadow-sm ${styles.ringHover}`}
      >
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play video: ${video.title} (${video.durationLabel})`}
          className="relative block aspect-video w-full overflow-hidden bg-slate-900 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          {!thumbFailed ? (
            <img
              src={thumbUrl}
              alt={`${video.title} video thumbnail`}
              loading="lazy"
              decoding="async"
              onError={() => setThumbFailed(true)}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400">
              <Video size={32} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />

          <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
            {video.format}
          </span>
          <span className="absolute bottom-3 right-3 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-bold tabular-nums text-white backdrop-blur-xs">
            {video.durationLabel}
          </span>

          <span
            className={`absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-lg ring-4 ring-white/25 transition duration-200 group-hover:scale-105 ${styles.playBtn}`}
          >
            <Play size={20} fill="currentColor" className="translate-x-0.5" />
          </span>
        </button>

        <div className="flex items-start justify-between gap-3 p-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${styles.badge}`}>
                {video.source}
              </span>
              {video.contentNote && (
                <span className="text-[10px] font-medium text-gray-400">{video.contentNote}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              className="mt-1 block text-left text-sm font-bold leading-snug text-gray-900 transition hover:text-emerald-700"
            >
              {video.title}
            </button>
            <p className="mt-0.5 text-xs leading-relaxed text-gray-500">{video.takeaway}</p>
          </div>

          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${video.title} on YouTube`}
            title="Open on YouTube"
            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group flex items-stretch gap-3 rounded-2xl bg-slate-50/90 p-2.5 ring-1 ring-gray-200/80 transition hover:bg-white ${styles.ringHover}`}
    >
      <button
        type="button"
        onClick={() => setIsPlaying(true)}
        aria-label={`Play video: ${video.title} (${video.durationLabel})`}
        className="relative aspect-video w-28 shrink-0 self-center overflow-hidden rounded-xl bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:w-32"
      >
        {!thumbFailed ? (
          <img
            src={thumbUrl}
            alt={`${video.title} video thumbnail`}
            loading="lazy"
            decoding="async"
            onError={() => setThumbFailed(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-800 text-slate-400">
            <Video size={20} />
          </div>
        )}
        <div className="absolute inset-0 bg-black/25 transition group-hover:bg-black/15" />
        <span
          className={`absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-md ring-2 ring-white/40 transition group-hover:scale-105 ${styles.playBtn}`}
        >
          <Play size={13} fill="currentColor" className="translate-x-0.5" />
        </span>
        <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold tabular-nums text-white">
          {video.durationLabel}
        </span>
      </button>

      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${styles.badge}`}>
            {video.format}
          </span>
          <span className="truncate text-[10px] font-medium text-gray-500">{video.source}</span>
        </div>
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          className="mt-0.5 line-clamp-2 text-left text-xs font-bold leading-snug text-gray-900 transition hover:text-emerald-700"
        >
          {video.title}
        </button>
        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-gray-500">
          {video.contentNote ? `${video.contentNote} · ` : ''}
          {video.takeaway}
        </p>
      </div>

      <a
        href={watchUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${video.title} on YouTube`}
        title="Open on YouTube"
        className="flex h-7 w-7 shrink-0 items-center justify-center self-start rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
      >
        <ExternalLink size={13} />
      </a>
    </div>
  );
}

interface CuratedVideoListProps {
  videos: readonly EmbeddableVideo[];
  heading?: string;
  variant?: 'compact' | 'featured';
  accent?: VideoCardAccent;
  className?: string;
}

/**
 * Renders one or more contextual clinician/animated videos with an optional quiet label.
 */
export function CuratedVideoList({
  videos,
  heading,
  variant = 'compact',
  accent = 'emerald',
  className = '',
}: CuratedVideoListProps) {
  if (videos.length === 0) return null;

  const headingIconClass = ACCENT_STYLES[accent].headingIcon;

  return (
    <div className={`space-y-2 ${className}`}>
      {heading && (
        <div className="flex items-center gap-1.5">
          <Video size={13} className={headingIconClass} />
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            {heading}
          </h4>
        </div>
      )}
      <div className="space-y-2">
        {videos.map((video) => (
          <CuratedVideoCard key={video.id} video={video} variant={variant} accent={accent} />
        ))}
      </div>
    </div>
  );
}
