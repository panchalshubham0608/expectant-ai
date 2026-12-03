import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  HeartHandshake,
  Info,
  Layers,
  MessageCircle,
  Play,
  Send,
  Shuffle,
  Sprout,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import {
  buildPrioritizedBalancedFeed,
  CUSTOM_SITUATION_EXAMPLES,
  PARENTING_SCENARIO_ID_SET,
  PARENTING_SCENARIOS,
  type PrioritizedParentingFeed,
} from '../data/parentingMoments';
import {
  buildCustomSituationPrompt,
  loadAllInteractedScenarioIds,
  loadStoredScenarioIds,
  MAX_CUSTOM_SITUATION_LENGTH,
  saveStoredScenarioIds,
} from '../models/parentingMoments';
import ParentingCarouselPost from '../components/parenting/ParentingCarouselPost';

const PAGE_SIZE = 10;

export default function ParentingMomentsPage() {
  const { id } = useParams<{ id: string }>();
  return <ParentingMomentsFeed key={id ?? 'none'} id={id} />;
}

function ParentingMomentsFeed({ id }: { id: string | undefined }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { error, isLoading, profile } = useProfile(user?.uid, id);

  const [showSavedOnly, setShowSavedOnly] = useState(false);
  // Compute prioritized order on mount (unseen first, interacted toward the end)
  // so cards never jump unexpectedly while the user is actively interacting with them.
  const [prioritizedFeed, setPrioritizedFeed] = useState<PrioritizedParentingFeed>(() =>
    buildPrioritizedBalancedFeed(loadAllInteractedScenarioIds(id, PARENTING_SCENARIO_ID_SET)),
  );
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [customSituation, setCustomSituation] = useState('');

  const [savedIds, setSavedIds] = useState<Set<string>>(() =>
    loadStoredScenarioIds('saved', id, PARENTING_SCENARIO_ID_SET),
  );
  const [practicedIds, setPracticedIds] = useState<Set<string>>(() =>
    loadStoredScenarioIds('practiced', id, PARENTING_SCENARIO_ID_SET),
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const { feed: orderedFeed, freshCount } = prioritizedFeed;

  const filteredScenarios = useMemo(() => {
    if (!showSavedOnly) return orderedFeed;
    return orderedFeed.filter((scenario) => savedIds.has(scenario.id));
  }, [orderedFeed, savedIds, showSavedOnly]);

  const displayedScenarios = useMemo(
    () => filteredScenarios.slice(0, visibleCount),
    [filteredScenarios, visibleCount],
  );

  const remainingCount = Math.max(0, filteredScenarios.length - displayedScenarios.length);

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(filteredScenarios.length, prev + PAGE_SIZE));
  }, [filteredScenarios.length]);

  // Smooth progressive auto-load as the user scrolls casually down the feed.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || remainingCount === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMore();
        }
      },
      { rootMargin: '420px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, remainingCount]);

  const recordInteraction = useCallback(
    (scenarioId: string) => {
      if (!PARENTING_SCENARIO_ID_SET.has(scenarioId)) return;
      const current = loadStoredScenarioIds('interacted', id, PARENTING_SCENARIO_ID_SET);
      if (!current.has(scenarioId)) {
        current.add(scenarioId);
        saveStoredScenarioIds('interacted', id, current, PARENTING_SCENARIO_ID_SET);
      }
    },
    [id],
  );

  const handleToggleSaved = () => {
    setShowSavedOnly((prev) => !prev);
    setVisibleCount(PAGE_SIZE);
  };

  const handleShuffle = () => {
    setShowSavedOnly(false);
    setPrioritizedFeed(
      buildPrioritizedBalancedFeed(loadAllInteractedScenarioIds(id, PARENTING_SCENARIO_ID_SET)),
    );
    setVisibleCount(PAGE_SIZE);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSave = (scenarioId: string) => {
    if (!PARENTING_SCENARIO_ID_SET.has(scenarioId)) return;
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(scenarioId)) {
        next.delete(scenarioId);
      } else {
        next.add(scenarioId);
      }
      saveStoredScenarioIds('saved', id, next, PARENTING_SCENARIO_ID_SET);
      return next;
    });
    recordInteraction(scenarioId);
  };

  const handleMarkPracticed = (scenarioId: string) => {
    if (!PARENTING_SCENARIO_ID_SET.has(scenarioId)) return;
    setPracticedIds((prev) => {
      if (prev.has(scenarioId)) return prev;
      const next = new Set(prev);
      next.add(scenarioId);
      saveStoredScenarioIds('practiced', id, next, PARENTING_SCENARIO_ID_SET);
      return next;
    });
    recordInteraction(scenarioId);
  };

  const handleAskCompanion = (prompt: string, scenarioId?: string) => {
    if (scenarioId) recordInteraction(scenarioId);
    if (!id) return;
    const safeProfileId = encodeURIComponent(id.trim());
    navigate(`/profile/${safeProfileId}/journal`, {
      state: { prefillPrompt: prompt.slice(0, 600) },
    });
  };

  const handleCustomSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const prompt = buildCustomSituationPrompt(customSituation);
    if (!prompt) return;
    handleAskCompanion(prompt);
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl bg-white p-6 text-sm text-gray-500 shadow-sm">
        Loading parenting moments…
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-lg font-semibold text-gray-900">Profile not found</p>
        <p className="mt-2 text-sm text-gray-500">
          {error || 'This profile may have been removed or is unavailable.'}
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex rounded-full bg-green-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to profiles
        </Link>
      </div>
    );
  }

  const hasCustomDraft = customSituation.trim().length >= 4;
  const hasBothFreshAndSeen = !showSavedOnly && freshCount > 0 && freshCount < orderedFeed.length;

  return (
    <div className="-mx-4 -mt-6 pb-24">
      {/* Hero Header Panel */}
      <header className="relative overflow-hidden rounded-b-[2.25rem] bg-gradient-to-br from-emerald-700 via-teal-700 to-amber-700 px-5 pb-7 pt-10 shadow-md">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber-200 opacity-15 blur-3xl" />
        <div className="pointer-events-none absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-white opacity-10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-emerald-50 backdrop-blur-xs">
              <HeartHandshake size={12} />
              <span>Real-Life Parenting Guide</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleShuffle}
                aria-label="Shuffle feed order"
                title="Shuffle stories"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-xs transition hover:bg-white/25"
              >
                <Shuffle size={12} />
              </button>

              <button
                type="button"
                onClick={handleToggleSaved}
                aria-pressed={showSavedOnly}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-xs transition ${
                  showSavedOnly
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'bg-white/15 text-white ring-1 ring-white/25 hover:bg-white/25'
                }`}
              >
                <Bookmark
                  size={12}
                  className={showSavedOnly ? 'fill-emerald-600 text-emerald-600' : ''}
                />
                <span>Saved{savedIds.size > 0 ? ` (${savedIds.size})` : ''}</span>
              </button>
            </div>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">Parenting Moments</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/90 sm:text-[13px]">
            A full 3rd-trimester collection of two-panel comics, quick phrase swaps, and positive
            day-one habits to scroll casually—zero guilt attached.
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-[10px] font-semibold text-white/95 backdrop-blur-xs">
              <Layers size={11} />
              <span>{PARENTING_SCENARIOS.length} daily stories</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-[10px] font-semibold text-white/95 backdrop-blur-xs">
              <Sprout size={11} />
              <span>Swaps &amp; day-one habits</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-[10px] font-semibold text-white/95 backdrop-blur-xs">
              <Play size={10} fill="currentColor" />
              <span>Swipe for why &amp; video</span>
            </span>
            {practicedIds.size > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/25 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                <CheckCircle2 size={11} />
                <span>
                  {practicedIds.size}/{PARENTING_SCENARIOS.length} practiced
                </span>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Pure Vertical Scrollable Storyboard Feed */}
      <div className="space-y-5 px-4 pt-5">
        {displayedScenarios.length === 0 ? (
          <div className="rounded-3xl bg-white p-7 text-center shadow-xs ring-1 ring-gray-200/80">
            <p className="text-sm font-bold text-gray-900">No saved storyboards yet</p>
            <p className="mt-1 text-xs text-gray-500">
              Tap Save on any card to keep your favorite phrases and habits right here.
            </p>
            <button
              type="button"
              onClick={() => setShowSavedOnly(false)}
              className="mt-3.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Back to feed
            </button>
          </div>
        ) : (
          <>
            {displayedScenarios.map((scenario, idx) => (
              <Fragment key={scenario.id}>
                {hasBothFreshAndSeen && idx === freshCount && (
                  <div className="flex items-center gap-3 py-1" role="separator">
                    <span className="h-px flex-1 bg-slate-200" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Previously explored
                    </span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>
                )}
                <ParentingCarouselPost
                  scenario={scenario}
                  isSaved={savedIds.has(scenario.id)}
                  isPracticed={practicedIds.has(scenario.id)}
                  onInteract={recordInteraction}
                  onToggleSave={handleToggleSave}
                  onMarkPracticed={handleMarkPracticed}
                  onAskCompanion={(prompt) => handleAskCompanion(prompt, scenario.id)}
                />
              </Fragment>
            ))}

            {/* Progressive Infinite Scroll Sentinel + Manual Fallback */}
            {remainingCount > 0 ? (
              <div ref={sentinelRef} className="flex flex-col items-center gap-2 py-2">
                <p className="text-[11px] font-medium text-slate-400">
                  Showing {displayedScenarios.length} of {filteredScenarios.length} stories
                </p>
                <button
                  type="button"
                  onClick={loadMore}
                  className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-emerald-800 shadow-xs ring-1 ring-emerald-200/80 transition hover:bg-emerald-50"
                >
                  Show {Math.min(PAGE_SIZE, remainingCount)} more ({remainingCount} left)
                </button>
              </div>
            ) : (
              !showSavedOnly && (
                <p className="py-1 text-center text-[11px] font-semibold text-teal-700">
                  You&apos;ve reached the end — all {PARENTING_SCENARIOS.length} daily stories
                  explored!
                </p>
              )
            )}
          </>
        )}

        {/* Compact Custom Situation Card */}
        <section className="rounded-[2rem] bg-gradient-to-br from-teal-50/90 via-white to-indigo-50/70 p-4 shadow-xs ring-1 ring-teal-200/80">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <MessageCircle size={15} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-gray-900">Have a different moment?</h2>
              <p className="text-[11px] text-gray-500">
                MIRA turns it into a quick “try this instead” script.
              </p>
            </div>
          </div>

          <form onSubmit={handleCustomSubmit} className="mt-3 space-y-2">
            <textarea
              rows={2}
              value={customSituation}
              maxLength={MAX_CUSTOM_SITUATION_LENGTH}
              onChange={(e) => setCustomSituation(e.target.value)}
              placeholder="e.g., Refuses to leave the park and kicks the stroller…"
              aria-label="Describe a parenting moment"
              className="w-full resize-none rounded-2xl bg-white p-3 text-xs text-gray-800 placeholder-gray-400 ring-1 ring-teal-200/80 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <div className="flex flex-wrap gap-1.5">
              {CUSTOM_SITUATION_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setCustomSituation(example)}
                  className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-teal-800 ring-1 ring-teal-200/70 hover:bg-teal-50"
                >
                  {example}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={!hasCustomDraft}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send size={13} />
              <span>Get script from MIRA</span>
            </button>
          </form>
        </section>

        <p className="flex items-start gap-2 px-2 text-[11px] leading-relaxed text-slate-500">
          <Info size={13} className="mt-0.5 shrink-0 text-slate-400" />
          <span>
            For everyday inspiration—take what fits your family, and check with your pediatrician
            for ongoing safety, feeding, or sleep concerns.
          </span>
        </p>
      </div>
    </div>
  );
}
