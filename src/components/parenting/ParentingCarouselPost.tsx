import { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  Brain,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Hand,
  HeartHandshake,
  HelpCircle,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Sprout,
  Star,
  X,
} from 'lucide-react';
import type {
  ParentingCardPalette,
  ParentingScenario,
  PracticeChoiceOutcome,
} from '../../models/parentingMoments';
import CuratedVideoCard from '../labor/CuratedVideoCard';
import ParentingCoverArtwork from './ParentingCoverArtwork';

interface ParentingCarouselPostProps {
  scenario: ParentingScenario;
  eyebrowLabel?: string;
  isSaved: boolean;
  isPracticed: boolean;
  onInteract?: (scenarioId: string) => void;
  onToggleSave: (scenarioId: string) => void;
  onMarkPracticed: (scenarioId: string) => void;
  onAskCompanion: (prompt: string) => void;
}

const CHOICE_STYLES: Record<
  PracticeChoiceOutcome,
  { badge: string; ring: string; bg: string }
> = {
  reflex: {
    badge: 'bg-rose-100 text-rose-800',
    ring: 'ring-rose-300',
    bg: 'bg-rose-50/75',
  },
  closer: {
    badge: 'bg-amber-100 text-amber-800',
    ring: 'ring-amber-300',
    bg: 'bg-amber-50/75',
  },
  reset: {
    badge: 'bg-emerald-100 text-emerald-800',
    ring: 'ring-emerald-400',
    bg: 'bg-emerald-50/80',
  },
};

const PALETTE_STYLES: Record<
  ParentingCardPalette,
  {
    coverBg: string;
    chip: string;
    accentBubble: string;
    accentTail: string;
    borderSoft: string;
    labelText: string;
    teachBg: string;
    teachPill: string;
  }
> = {
  sage: {
    coverBg: 'bg-emerald-800 bg-gradient-to-br from-emerald-700 via-teal-700 to-emerald-800',
    chip: 'bg-emerald-100/90 text-emerald-900',
    accentBubble: 'bg-emerald-700 bg-gradient-to-br from-emerald-600 to-teal-700',
    accentTail: 'bg-teal-700',
    borderSoft: 'ring-emerald-200/80',
    labelText: 'text-emerald-800',
    teachBg: 'bg-emerald-50 bg-gradient-to-br from-emerald-50/95 via-[#fbfaf6] to-teal-50/90',
    teachPill: 'bg-emerald-600 text-white',
  },
  amber: {
    coverBg: 'bg-amber-800 bg-gradient-to-br from-amber-700 via-orange-700 to-amber-800',
    chip: 'bg-amber-100/90 text-amber-900',
    accentBubble: 'bg-teal-700 bg-gradient-to-br from-teal-600 to-emerald-700',
    accentTail: 'bg-emerald-700',
    borderSoft: 'ring-amber-200/80',
    labelText: 'text-amber-800',
    teachBg: 'bg-amber-50 bg-gradient-to-br from-amber-50/95 via-[#fcfaf5] to-orange-50/85',
    teachPill: 'bg-amber-600 text-white',
  },
  sky: {
    coverBg: 'bg-sky-800 bg-gradient-to-br from-sky-700 via-teal-700 to-cyan-800',
    chip: 'bg-sky-100/90 text-sky-900',
    accentBubble: 'bg-sky-700 bg-gradient-to-br from-sky-600 to-teal-700',
    accentTail: 'bg-teal-700',
    borderSoft: 'ring-sky-200/80',
    labelText: 'text-sky-800',
    teachBg: 'bg-sky-50 bg-gradient-to-br from-sky-50/95 via-[#f9fbfd] to-cyan-50/85',
    teachPill: 'bg-sky-600 text-white',
  },
  rose: {
    coverBg: 'bg-violet-800 bg-gradient-to-br from-violet-700 via-purple-700 to-indigo-800',
    chip: 'bg-violet-100/90 text-violet-900',
    accentBubble: 'bg-teal-700 bg-gradient-to-br from-emerald-600 to-teal-700',
    accentTail: 'bg-teal-700',
    borderSoft: 'ring-violet-200/80',
    labelText: 'text-violet-800',
    teachBg: 'bg-violet-50 bg-gradient-to-br from-violet-50/90 via-[#fbfafe] to-indigo-50/75',
    teachPill: 'bg-violet-600 text-white',
  },
  indigo: {
    coverBg: 'bg-indigo-800 bg-gradient-to-br from-indigo-700 via-slate-700 to-teal-800',
    chip: 'bg-indigo-100/90 text-indigo-900',
    accentBubble: 'bg-indigo-700 bg-gradient-to-br from-indigo-600 to-teal-700',
    accentTail: 'bg-teal-700',
    borderSoft: 'ring-indigo-200/80',
    labelText: 'text-indigo-800',
    teachBg: 'bg-indigo-50 bg-gradient-to-br from-indigo-50/95 via-[#fafafe] to-sky-50/85',
    teachPill: 'bg-indigo-600 text-white',
  },
  teal: {
    coverBg: 'bg-teal-800 bg-gradient-to-br from-teal-700 via-emerald-700 to-cyan-800',
    chip: 'bg-teal-100/90 text-teal-900',
    accentBubble: 'bg-teal-700 bg-gradient-to-br from-teal-700 to-emerald-600',
    accentTail: 'bg-emerald-600',
    borderSoft: 'ring-teal-200/80',
    labelText: 'text-teal-800',
    teachBg: 'bg-teal-50 bg-gradient-to-br from-teal-50/95 via-[#f9fcfb] to-emerald-50/85',
    teachPill: 'bg-teal-700 text-white',
  },
};

/**
 * Interactive swipeable carousel card:
 * - "Instead of" cards (`illustrated-comic` & `quote-comic`) use a 5-slide flow:
 *   1. Title cover -> 2. What NOT to do -> 3. What TO do -> 4. Why it works -> 5. Repair & video
 * - "Teach From Day One" cards (`teach-early`) use a 3-slide flow:
 *   1. Habit tip -> 2. Why starting early sticks -> 3. Keep going & video
 */
export default function ParentingCarouselPost({
  scenario,
  eyebrowLabel,
  isSaved,
  isPracticed,
  onInteract,
  onToggleSave,
  onMarkPracticed,
  onAskCompanion,
}: ParentingCarouselPostProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const { slides } = scenario;
  const palette = PALETTE_STYLES[scenario.palette];
  const isTeachEarly = scenario.kind === 'teach-early';
  const isIllustratedComic =
    scenario.kind === 'illustrated-comic' &&
    Boolean(scenario.reflexImageSrc) &&
    Boolean(scenario.imageSrc);

  const slideNames = isTeachEarly
    ? (['Habit tip', 'How it builds', 'Keep going & video'] as const)
    : ([
        'Title',
        'Instead of',
        'Try this instead',
        'Why it works',
        'Repair & video',
      ] as const);

  const lastSlide = slideNames.length - 1;
  const isWhySlide = isTeachEarly ? slideIndex === 1 : slideIndex === 3;
  const isRepairSlide = isTeachEarly ? slideIndex === 2 : slideIndex === 4;

  // Dark translucent progress bar works best over dark cover art/gradients.
  const isLightProgressOverlay =
    (!isTeachEarly && slideIndex === 0) ||
    (isIllustratedComic && (slideIndex === 1 || slideIndex === 2)) ||
    (isTeachEarly && slideIndex === 0 && Boolean(scenario.imageSrc));

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(lastSlide, next));
    if (clamped !== slideIndex) {
      setSlideIndex(clamped);
      onInteract?.(scenario.id);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    // Only swipe horizontally when clearly intentional so vertical feed scroll stays silky.
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx < 0 && slideIndex < lastSlide) {
      goTo(slideIndex + 1);
    } else if (dx > 0 && slideIndex > 0) {
      goTo(slideIndex - 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' && slideIndex < lastSlide) {
      e.preventDefault();
      goTo(slideIndex + 1);
    } else if (e.key === 'ArrowLeft' && slideIndex > 0) {
      e.preventDefault();
      goTo(slideIndex - 1);
    }
  };

  const handleSelectChoice = (choiceId: string) => {
    setSelectedChoiceId(choiceId);
    onMarkPracticed(scenario.id);
  };

  const selectedChoice = scenario.practiceChoices.find((c) => c.id === selectedChoiceId) ?? null;

  return (
    <article className="overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-gray-200/80">
      {eyebrowLabel && (
        <div className="flex items-center gap-1.5 border-b border-emerald-100/80 bg-emerald-50/75 px-4 py-2 text-emerald-800">
          <HeartHandshake size={13} className="shrink-0 text-emerald-600" />
          <span className="truncate text-[10.5px] font-extrabold uppercase tracking-wider">
            {eyebrowLabel}
          </span>
        </div>
      )}

      {/* Compact Header for "Teach From Day One" cards */}
      {isTeachEarly && (
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="min-w-0">
            <h2 className="line-clamp-2 text-[15px] font-extrabold leading-tight text-slate-900">
              {scenario.title}
            </h2>
            <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">{slides.hook}</p>
          </div>
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold tabular-nums text-slate-600">
            {slideIndex + 1}/{slideNames.length}
          </span>
        </div>
      )}

      {/* Swipeable Carousel Stage */}
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-roledescription="carousel"
        aria-label={scenario.title}
        className="relative select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
      >
        {/* Top Segmented Progress Strip (for "Instead of" 5-slide carousels) */}
        {!isTeachEarly && (
          <div className="pointer-events-none absolute inset-x-3.5 top-2.5 z-20 flex items-center gap-2">
            <div className="pointer-events-auto grid flex-1 grid-cols-5 gap-1">
              {slideNames.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Slide ${idx + 1}: ${label}`}
                  aria-current={slideIndex === idx ? 'step' : undefined}
                  className="py-1 focus:outline-none"
                >
                  <div
                    className={`h-1 w-full rounded-full transition-colors ${
                      isLightProgressOverlay
                        ? idx <= slideIndex
                          ? 'bg-white shadow-2xs'
                          : 'bg-white/40'
                        : idx <= slideIndex
                          ? 'bg-emerald-600'
                          : 'bg-slate-900/15'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                isLightProgressOverlay
                  ? 'bg-black/45 text-white backdrop-blur-xs'
                  : 'bg-slate-900/10 text-slate-700'
              }`}
            >
              {slideIndex + 1}/{slideNames.length}
            </span>
          </div>
        )}

        {/* ============================================================ */}
        {/* "INSTEAD OF" FLOW — SLIDE 1: TITLE COVER                     */}
        {/* ============================================================ */}
        {!isTeachEarly && slideIndex === 0 && (
          <div
            onClick={() => goTo(1)}
            className={`group relative flex min-h-[296px] w-full cursor-pointer flex-col justify-end overflow-hidden text-left sm:min-h-[316px] ${
              isIllustratedComic && scenario.imageSrc ? 'bg-slate-900' : palette.coverBg
            }`}
          >
            {isIllustratedComic && scenario.imageSrc ? (
              <>
                <img
                  src={scenario.imageSrc}
                  alt={scenario.imageAlt ?? scenario.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(15, 23, 42, 0.92) 0%, rgba(15, 23, 42, 0.5) 55%, rgba(15, 23, 42, 0.28) 100%)',
                  }}
                />
              </>
            ) : (
              <>
                <ParentingCoverArtwork
                  badgeLabel={scenario.badgeLabel}
                  scenarioId={scenario.id}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(15, 23, 42, 0.36) 0%, rgba(15, 23, 42, 0.08) 52%, transparent 100%)',
                  }}
                />
              </>
            )}

            <div
              className={`relative z-10 mt-auto w-full px-5 pb-5 ${
                isIllustratedComic && scenario.imageSrc ? 'pt-16' : 'pt-28 sm:pt-30'
              }`}
            >
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex w-fit items-center rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ring-1 ring-white/25 backdrop-blur-xs">
                  {scenario.badgeLabel}
                </span>
                {!isIllustratedComic && (
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-bold tracking-wide text-white/95 backdrop-blur-xs">
                    <ArrowLeftRight size={10} />
                    <span>Phrase swap</span>
                  </span>
                )}
              </div>
              <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-white drop-shadow-sm sm:text-2xl">
                {scenario.title}
              </h2>
              <p className="mt-1.5 text-sm font-medium leading-snug text-white/95">
                {slides.hook}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(1);
                }}
                className="mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-900 shadow-xs transition hover:bg-emerald-50"
              >
                <span>Swipe to see instead of</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* "INSTEAD OF" FLOW — SLIDE 2: WHAT NOT TO DO                  */}
        {/* ============================================================ */}
        {!isTeachEarly &&
          slideIndex === 1 &&
          (isIllustratedComic && scenario.reflexImageSrc ? (
            <div className="flex min-h-[296px] flex-col bg-amber-50/60 pb-4 sm:min-h-[316px]">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-amber-50">
                <img
                  src={scenario.reflexImageSrc}
                  alt={scenario.reflexImageAlt ?? scenario.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-20"
                  style={{
                    background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.55), transparent)',
                  }}
                />
                <span className="absolute left-3.5 top-9 inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-xs">
                  <X size={10} strokeWidth={3} />
                  <span>Instead of</span>
                </span>
              </div>

              <div className="relative mx-4 -mt-3.5 flex flex-1 flex-col items-center justify-center rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-amber-200/80">
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 right-9 h-3 w-3 rotate-45 border-l border-t border-amber-200/80 bg-white"
                />
                <p className="relative z-10 text-center text-[14px] font-semibold italic leading-snug text-slate-700">
                  &ldquo;{slides.insteadOf}&rdquo;
                </p>
                <p className="relative z-10 mt-1 text-[10px] font-semibold text-slate-400">
                  {scenario.title}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[296px] flex-col justify-center bg-stone-50 bg-gradient-to-br from-stone-50 via-[#fcfaf6] to-amber-50/70 px-5 pb-6 pt-12 sm:min-h-[316px]">
              <p className="mb-3 text-center text-xs font-bold text-slate-600">{scenario.title}</p>
              <div className="rounded-3xl bg-white px-5 py-6 text-center shadow-sm ring-1 ring-amber-200/75">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                  <X size={11} strokeWidth={3} />
                  <span>Instead of</span>
                </span>
                <p className="mt-4 text-lg font-bold italic leading-snug text-slate-700 line-through decoration-slate-300">
                  &ldquo;{slides.insteadOf}&rdquo;
                </p>
                {slides.insteadOfTag && (
                  <p className="mt-3 inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {slides.insteadOfTag}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => goTo(2)}
                className="mx-auto mt-4 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1 text-[11px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
              >
                <span>See what to try instead</span>
                <ChevronRight size={12} />
              </button>
            </div>
          ))}

        {/* ============================================================ */}
        {/* "INSTEAD OF" FLOW — SLIDE 3: WHAT TO DO                      */}
        {/* ============================================================ */}
        {!isTeachEarly &&
          slideIndex === 2 &&
          (isIllustratedComic && scenario.imageSrc ? (
            <div className="flex min-h-[296px] flex-col bg-emerald-50/85 pb-4 sm:min-h-[316px]">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-emerald-50">
                <img
                  src={scenario.imageSrc}
                  alt={scenario.imageAlt ?? scenario.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-20"
                  style={{
                    background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.55), transparent)',
                  }}
                />
                <span className="absolute left-3.5 top-9 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-xs">
                  <Check size={10} strokeWidth={3} />
                  <span>Try this instead</span>
                </span>
              </div>

              <div className="relative mx-4 -mt-3.5 flex flex-1 flex-col items-center justify-center rounded-2xl bg-emerald-700 bg-gradient-to-r from-emerald-600 to-teal-700 px-4 py-3 text-white shadow-sm">
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 right-9 h-3 w-3 rotate-45 bg-teal-700"
                />
                <p className="relative z-10 text-center text-[14.5px] font-extrabold leading-snug text-white">
                  &ldquo;{slides.doInstead}&rdquo;
                </p>
                <p className="relative z-10 mt-1 text-[10px] font-semibold text-white/80">
                  {scenario.title}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[296px] flex-col justify-center bg-emerald-50 bg-gradient-to-br from-emerald-50 via-[#f6fbf9] to-teal-50/90 px-5 pb-6 pt-12 sm:min-h-[316px]">
              <p className="mb-3 text-center text-xs font-bold text-slate-600">{scenario.title}</p>
              <div
                className={`rounded-3xl px-5 py-6 text-center text-white shadow-sm ${palette.accentBubble}`}
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  <Check size={11} strokeWidth={3} />
                  <span>Try this instead</span>
                </span>
                <p className="mt-4 text-lg font-extrabold leading-snug text-white">
                  &ldquo;{slides.doInstead}&rdquo;
                </p>
                {slides.doInsteadTag && (
                  <p className="mt-3 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white/95">
                    {slides.doInsteadTag}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => goTo(3)}
                className="mx-auto mt-4 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-teal-800 ring-1 ring-teal-200/80 transition hover:bg-teal-50"
              >
                <span>Why it works</span>
                <ChevronRight size={12} />
              </button>
            </div>
          ))}

        {/* ============================================================ */}
        {/* "TEACH FROM DAY ONE" FLOW — SLIDE 1: HABIT TIP               */}
        {/* ============================================================ */}
        {isTeachEarly && slideIndex === 0 && (
          <div className={`relative overflow-hidden ${palette.teachBg}`}>
            {scenario.imageSrc && (
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-emerald-50">
                <img
                  src={scenario.imageSrc}
                  alt={scenario.imageAlt ?? scenario.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black/25 to-transparent" />
                <span
                  className={`absolute left-3 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-xs ${palette.teachPill}`}
                >
                  <Sprout size={10} />
                  <span>Teach from day one</span>
                </span>
              </div>
            )}

            <div className="space-y-3 px-4 pb-5 pt-4">
              {!scenario.imageSrc && (
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-2xs ${palette.teachPill}`}
                  >
                    <Sprout size={10} />
                    <span>Teach from day one</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${palette.chip}`}
                  >
                    {scenario.badgeLabel}
                  </span>
                </div>
              )}

              <div className={`rounded-3xl bg-white p-4 shadow-xs ring-1 ${palette.borderSoft}`}>
                <p
                  className={`text-[10px] font-extrabold uppercase tracking-widest ${palette.labelText}`}
                >
                  Make this everyday normal
                </p>
                <p className="mt-1.5 text-[16px] font-extrabold leading-snug text-slate-900">
                  &ldquo;{slides.doInstead}&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {slides.startHabit && (
                  <div className="flex items-start gap-2 rounded-2xl bg-white/85 px-3 py-2.5 ring-1 ring-slate-200/70">
                    <Hand size={14} className="mt-0.5 shrink-0 text-teal-600" />
                    <div>
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-teal-700">
                        Start early
                      </p>
                      <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-slate-800">
                        {slides.startHabit}
                      </p>
                    </div>
                  </div>
                )}
                {slides.superpower && (
                  <div className="flex items-start gap-2 rounded-2xl bg-white/85 px-3 py-2.5 ring-1 ring-slate-200/70">
                    <Star size={14} className="mt-0.5 shrink-0 text-amber-500" />
                    <div>
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-amber-700">
                        Lifelong gift
                      </p>
                      <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-slate-800">
                        {slides.superpower}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* SHARED SLIDE: WHY IT WORKS / HOW IT BUILDS                   */}
        {/* ============================================================ */}
        {isWhySlide && (
          <div
            className={`flex min-h-[296px] flex-col justify-center bg-gradient-to-br from-sky-50/80 via-[#faf9f6] to-teal-50/80 px-5 pb-5 sm:min-h-[316px] ${
              isTeachEarly ? 'pt-5' : 'pt-11'
            }`}
          >
            <p className="mb-2.5 text-center text-[10px] font-extrabold uppercase tracking-widest text-teal-700">
              {isTeachEarly ? 'Why starting early sticks' : 'Why it works'}
            </p>

            <div className="space-y-2">
              <div className="flex items-start gap-3 rounded-2xl bg-white p-3 shadow-2xs ring-1 ring-sky-200/70">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                  <Brain size={15} />
                </span>
                <div>
                  <p className="text-[9.5px] font-extrabold uppercase tracking-wider text-sky-700">
                    {isTeachEarly ? 'The science' : 'Inside their brain'}
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-semibold leading-snug text-slate-800">
                    {slides.whyShort}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-white p-3 shadow-2xs ring-1 ring-teal-200/70">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                  <Hand size={15} />
                </span>
                <div>
                  <p className="text-[9.5px] font-extrabold uppercase tracking-wider text-teal-700">
                    {isTeachEarly ? 'Daily micro-habit' : 'One move to do'}
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-semibold leading-snug text-slate-800">
                    {slides.oneMove}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-white p-3 shadow-2xs ring-1 ring-emerald-200/70">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Sparkles size={15} />
                </span>
                <div>
                  <p className="text-[9.5px] font-extrabold uppercase tracking-wider text-emerald-700">
                    {isTeachEarly ? 'What they grow up believing' : 'What they feel'}
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-semibold italic leading-snug text-slate-800">
                    &ldquo;{slides.theyLearn}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* SHARED SLIDE: 10-SEC REPAIR / REMINDER + VERIFIED VIDEO      */}
        {/* ============================================================ */}
        {isRepairSlide && (
          <div
            className={`flex min-h-[296px] flex-col justify-center gap-3 bg-gradient-to-br from-indigo-50/80 via-[#faf9f6] to-amber-50/60 px-4 pb-4 sm:min-h-[316px] ${
              isTeachEarly ? 'pt-4' : 'pt-11'
            }`}
          >
            <div className="rounded-2xl bg-white p-3.5 shadow-2xs ring-1 ring-indigo-200/75">
              <div className="flex items-center gap-1.5 text-indigo-700">
                {isTeachEarly ? <Sprout size={12} /> : <RefreshCw size={12} />}
                <p className="text-[10px] font-extrabold uppercase tracking-wider">
                  {isTeachEarly ? 'Keep it gentle & easy' : 'Already snapped? 10-sec repair'}
                </p>
              </div>
              <p className="mt-1.5 text-[13.5px] font-bold leading-snug text-indigo-950">
                &ldquo;{slides.repairShort}&rdquo;
              </p>
              <p className="mt-2 flex items-center gap-1.5 border-t border-indigo-50 pt-2 text-[11px] font-medium text-amber-900">
                <HeartHandshake size={13} className="shrink-0 text-amber-600" />
                <span>{slides.partnerLine}</span>
              </p>
            </div>

            <CuratedVideoCard video={scenario.video} variant="compact" accent="indigo" />
          </div>
        )}

      </div>

      {/* Social-Style Slim Footer Action Bar */}
      <div className="flex items-center justify-between gap-1.5 border-t border-gray-100 px-3 py-2.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleSave(scenario.id)}
            aria-label={isSaved ? `Unsave ${scenario.title}` : `Save ${scenario.title}`}
            className={`inline-flex h-8 items-center gap-1 rounded-full px-2 text-[11px] font-semibold transition ${
              isSaved
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
            }`}
          >
            <Bookmark size={14} className={isSaved ? 'fill-emerald-600 text-emerald-600' : ''} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsQuizOpen((open) => {
                if (!open) onInteract?.(scenario.id);
                return !open;
              });
            }}
            aria-expanded={isQuizOpen}
            className={`inline-flex h-8 items-center gap-1 rounded-full px-2 text-[11px] font-semibold transition ${
              isQuizOpen
                ? 'bg-indigo-600 text-white'
                : isPracticed
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 hover:bg-emerald-100'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
            }`}
          >
            {isPracticed && !isQuizOpen ? (
              <CheckCircle2 size={13} />
            ) : (
              <HelpCircle size={14} />
            )}
            <span>{isQuizOpen ? 'Close' : 'Try it'}</span>
          </button>

          <button
            type="button"
            onClick={() => onAskCompanion(scenario.askCompanionPrompt)}
            aria-label={`Ask MIRA about ${scenario.title}`}
            className="inline-flex h-8 items-center gap-1 rounded-full px-2 text-[11px] font-semibold text-gray-500 transition hover:bg-teal-50 hover:text-teal-700"
          >
            <MessageCircle size={14} />
            <span>Ask</span>
          </button>
        </div>

        {/* Non-overlapping Footer Carousel Controls */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={slideIndex === 0}
            onClick={() => goTo(slideIndex - 1)}
            aria-label={
              slideIndex > 0 ? `Previous slide: ${slideNames[slideIndex - 1]}` : 'Previous slide'
            }
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-1">
            {slideNames.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Slide ${idx + 1}: ${label}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === slideIndex ? 'w-3.5 bg-emerald-600' : 'w-1.5 bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={slideIndex === lastSlide}
            onClick={() => goTo(slideIndex + 1)}
            aria-label={
              slideIndex < lastSlide ? `Next slide: ${slideNames[slideIndex + 1]}` : 'Next slide'
            }
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Inline Expandable "What Would You Say?" Quick Quiz */}
      {isQuizOpen && (
        <div className="space-y-2 border-t border-indigo-100 bg-indigo-50/35 px-4 py-3.5">
          <p className="text-xs font-bold leading-snug text-slate-900">
            {scenario.practicePrompt}
          </p>

          <div className="space-y-1.5">
            {scenario.practiceChoices.map((choice, idx) => {
              const isSelected = selectedChoiceId === choice.id;
              const style = CHOICE_STYLES[choice.outcome];
              const letter = String.fromCharCode(65 + idx);
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handleSelectChoice(choice.id)}
                  className={`flex w-full items-start gap-2 rounded-2xl p-2.5 text-left transition ${
                    isSelected
                      ? `${style.bg} shadow-2xs ring-2 ${style.ring}`
                      : 'bg-white ring-1 ring-gray-200/80 hover:bg-gray-50'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      isSelected ? style.badge : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {letter}
                  </span>
                  <div className="min-w-0 flex-1">
                    {isSelected && (
                      <span
                        className={`mb-0.5 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${style.badge}`}
                      >
                        {choice.outcomeLabel}
                      </span>
                    )}
                    <p className="text-[11px] font-semibold leading-snug text-slate-800">
                      &ldquo;{choice.text}&rdquo;
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedChoice && (
            <p className="rounded-xl bg-white px-3 py-2 text-[11px] leading-snug text-slate-700 ring-1 ring-gray-200/70">
              <span className="font-bold text-slate-900">Likely next: </span>
              {selectedChoice.childReaction}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
