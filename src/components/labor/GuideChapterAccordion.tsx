import { ChevronDown, Lightbulb, MessageCircle, Play } from 'lucide-react';
import { getVideosForTopic } from '../../data/laborCuratedVideos';
import type { GuideChapter } from '../../models/laborDelivery';
import { CuratedVideoList } from './CuratedVideoCard';

interface GuideChapterAccordionProps {
  chapter: GuideChapter;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onAskCompanion: (prompt: string) => void;
  accent?: 'emerald' | 'sky' | 'indigo';
}

const ACCENT_STYLES = {
  emerald: {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
    dot: 'bg-emerald-500',
    askBtn: 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 ring-1 ring-emerald-200/80',
  },
  sky: {
    badge: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/70',
    dot: 'bg-sky-500',
    askBtn: 'bg-sky-50 text-sky-800 hover:bg-sky-100 ring-1 ring-sky-200/80',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70',
    dot: 'bg-indigo-500',
    askBtn: 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 ring-1 ring-indigo-200/80',
  },
} as const;

export default function GuideChapterAccordion({
  chapter,
  index,
  isExpanded,
  onToggle,
  onAskCompanion,
  accent = 'emerald',
}: GuideChapterAccordionProps) {
  const { badge: badgeClass, dot: dotClass, askBtn: askBtnClass } = ACCENT_STYLES[accent];
  const chapterVideos = getVideosForTopic(chapter.id);

  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-xs ring-1 ring-gray-200/80 transition">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={`chapter-panel-${chapter.id}`}
        className="flex w-full items-start justify-between gap-3 p-5 text-left transition hover:bg-gray-50/70"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badgeClass}`}>
              {index + 1}. {chapter.tag}
            </span>
            {chapterVideos.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                <Play size={8} fill="currentColor" />
                <span>
                  {chapterVideos.length === 1
                    ? chapterVideos[0].durationLabel
                    : `${chapterVideos.length} videos`}
                </span>
              </span>
            )}
            {chapter.timing && (
              <span className="text-[11px] font-medium text-gray-400">{chapter.timing}</span>
            )}
          </div>
          <h3 className="mt-1.5 text-base font-bold leading-snug text-gray-900">
            {chapter.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">{chapter.summary}</p>
        </div>
        <span
          className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-transform duration-200 ${
            isExpanded ? 'rotate-180 bg-gray-200 text-gray-800' : ''
          }`}
        >
          <ChevronDown size={16} />
        </span>
      </button>

      {isExpanded && (
        <div
          id={`chapter-panel-${chapter.id}`}
          className="space-y-4 border-t border-gray-100 px-5 pb-5 pt-4"
        >
          {chapter.sections.map((section) => (
            <div key={section.heading}>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                {section.heading}
              </h4>
              <ul className="mt-2 space-y-2">
                {section.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-700"
                  >
                    <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {chapterVideos.length > 0 && (
            <CuratedVideoList
              videos={chapterVideos}
              heading={chapterVideos.length === 1 ? 'Watch & Understand' : 'Watch & Understand (Videos)'}
              variant="compact"
              accent={accent}
              className="pt-1"
            />
          )}

          {chapter.goodToKnow && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950 ring-1 ring-amber-200/60">
              <Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <span className="font-bold">Good to know: </span>
                <span>{chapter.goodToKnow}</span>
              </div>
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={() => onAskCompanion(chapter.askCompanionPrompt)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${askBtnClass}`}
            >
              <MessageCircle size={14} />
              <span>Ask MIRA about this</span>
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
