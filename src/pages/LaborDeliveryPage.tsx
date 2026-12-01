import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Baby,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  HeartHandshake,
  Info,
  Layers,
  MessageCircle,
  Play,
  Scale,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import { getPregnancyAge } from '../utils/pregnancyUtils';
import {
  BRAXTON_VS_TRUE_LABOR,
  CSECTION_DELIVERY_CHAPTERS,
  CSECTION_DELIVERY_DECK,
  CURATED_RESOURCES,
  MYTHS_VS_FACTS,
  NORMAL_DELIVERY_CHAPTERS,
  NORMAL_DELIVERY_DECK,
  NORMAL_VS_CSECTION_COMPARISON,
  PARTNER_PHASE_CARDS,
  PRE_LABOR_SIGNS,
  URGENT_SIGNS,
} from '../data/laborDeliveryGuide';
import type { DeliveryTabId, MythDeliveryScope } from '../models/laborDelivery';
import NarratedWalkthroughPlayer from '../components/labor/NarratedWalkthroughPlayer';
import EmergencyCareCard from '../components/labor/EmergencyCareCard';
import ResourceLinkCard from '../components/labor/ResourceLinkCard';
import GuideChapterAccordion from '../components/labor/GuideChapterAccordion';
import MoreTopicsSection from '../components/labor/MoreTopicsSection';

const TABS: readonly {
  id: DeliveryTabId;
  label: string;
  icon: typeof Compass;
}[] = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'normal', label: 'Normal', icon: Baby },
  { id: 'c-section', label: 'C-Section', icon: Stethoscope },
  { id: 'compare', label: 'Compare', icon: Scale },
  { id: 'partner', label: 'Partner', icon: HeartHandshake },
  { id: 'more', label: 'More', icon: Layers },
] as const;

const MYTH_FILTERS: readonly ('All' | MythDeliveryScope)[] = ['All', 'Normal', 'C-Section', 'Both'];

export default function LaborDeliveryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { error, isLoading, profile } = useProfile(user?.uid, id);

  const [activeTab, setActiveTab] = useState<DeliveryTabId>('overview');
  const [expandedNormalIds, setExpandedNormalIds] = useState<Record<string, boolean>>({
    [NORMAL_DELIVERY_CHAPTERS[0].id]: true,
  });
  const [expandedCsectionIds, setExpandedCsectionIds] = useState<Record<string, boolean>>({
    [CSECTION_DELIVERY_CHAPTERS[0].id]: true,
  });
  const [mythFilter, setMythFilter] = useState<'All' | MythDeliveryScope>('All');

  const filteredMyths = useMemo(() => {
    if (mythFilter === 'All') return MYTHS_VS_FACTS;
    return MYTHS_VS_FACTS.filter((item) => item.deliveryType === mythFilter);
  }, [mythFilter]);

  const overviewResources = useMemo(
    () => CURATED_RESOURCES.filter((r) => r.tab === 'overview'),
    [],
  );
  const normalResources = useMemo(() => CURATED_RESOURCES.filter((r) => r.tab === 'normal'), []);
  const csectionResources = useMemo(
    () => CURATED_RESOURCES.filter((r) => r.tab === 'c-section'),
    [],
  );
  const compareResources = useMemo(
    () => CURATED_RESOURCES.filter((r) => r.tab === 'compare'),
    [],
  );

  const handleAskCompanion = (prompt: string) => {
    if (!id) return;
    navigate(`/profile/${id}/journal`, {
      state: { prefillPrompt: prompt.trim().slice(0, 500) },
    });
  };

  const handleTabChange = (nextTab: DeliveryTabId) => {
    setActiveTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleNormalChapter = (chapterId: string) => {
    setExpandedNormalIds((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const toggleCsectionChapter = (chapterId: string) => {
    setExpandedCsectionIds((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const setAllNormalChapters = (expanded: boolean) => {
    setExpandedNormalIds(
      Object.fromEntries(NORMAL_DELIVERY_CHAPTERS.map((c) => [c.id, expanded])),
    );
  };

  const setAllCsectionChapters = (expanded: boolean) => {
    setExpandedCsectionIds(
      Object.fromEntries(CSECTION_DELIVERY_CHAPTERS.map((c) => [c.id, expanded])),
    );
  };

  const allNormalExpanded = NORMAL_DELIVERY_CHAPTERS.every((c) => expandedNormalIds[c.id]);
  const allCsectionExpanded = CSECTION_DELIVERY_CHAPTERS.every((c) => expandedCsectionIds[c.id]);

  if (isLoading) {
    return (
      <div className="rounded-3xl bg-white p-6 text-sm text-gray-500 shadow-sm">
        Loading labor &amp; delivery guide…
      </div>
    );
  }

  if (!profile || !user?.uid || !id) {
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

  const age = getPregnancyAge(profile.lastMenstrualPeriod, profile.ultrasoundLastMenstrualPeriod);
  const currentWeek = age?.currentWeek || 0;
  const weeksLeft = currentWeek > 0 && currentWeek <= 40 ? 40 - currentWeek : null;
  const goNowSigns = URGENT_SIGNS.filter((sign) => sign.urgency === 'go-now');
  const callNowSigns = URGENT_SIGNS.filter((sign) => sign.urgency === 'call-now');

  return (
    <div className="-mx-4 -mt-6 pb-24">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-b-[2.5rem] bg-gradient-to-br from-emerald-700 via-teal-700 to-sky-800 px-6 pb-20 pt-11 shadow-lg">
        <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-white opacity-10 blur-3xl" />
        <div className="absolute -left-10 top-20 h-36 w-36 rounded-full bg-amber-200 opacity-10 blur-3xl" />

        <div className="relative z-10">
          <div className="mb-2 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-50 backdrop-blur-xs">
            <BookOpen size={13} />
            <span>
              Birth Preparation Guide
              {currentWeek > 0 ? ` · Week ${currentWeek}` : ''}
              {weeksLeft !== null && weeksLeft > 0 ? ` · ~${weeksLeft} wk to go` : ''}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Labor &amp; Delivery</h1>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-emerald-50/90">
            Your calm, complete reference for what to expect—narrated visual walkthroughs, normal
            vs. C-section guides, and partner support.
          </p>
        </div>
      </div>

      {/* Sticky Section Tabs (balanced 3×2 grid, zero horizontal scroll) */}
      <div className="sticky top-0 z-30 -mt-12 px-4 pb-2 pt-1">
        <div
          role="tablist"
          aria-label="Labor and delivery guide sections"
          className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white/95 p-1.5 shadow-md ring-1 ring-gray-200/80 backdrop-blur-md"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const activeStyle =
              tab.id === 'c-section'
                ? 'bg-sky-600 text-white shadow-xs'
                : tab.id === 'more'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-emerald-600 text-white shadow-xs';
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                className={`flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition ${
                  isActive
                    ? activeStyle
                    : 'bg-gray-50/70 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon size={14} className="shrink-0" />
                <span className="truncate whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Container */}
      <div className="space-y-4 px-4 pt-2">
        {/* Informational Medical Disclaimer */}
        <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600 ring-1 ring-slate-200/70">
          <Info size={14} className="mt-0.5 shrink-0 text-slate-500" />
          <p>
            Educational guide only—every pregnancy is unique. Always follow instructions from your
            OB/GYN, midwife, or hospital maternity team.
          </p>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <>
            {/* Dual Visual Walkthrough Launchers */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <div>
                  <h2 className="text-base font-bold text-gray-900">Visual Walkthroughs</h2>
                  <p className="text-xs text-gray-500">
                    Same-theme illustrated stories with voiceover &amp; captions
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                  <Sparkles size={11} />
                  <span>Offline-ready</span>
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    deck: NORMAL_DELIVERY_DECK,
                    targetTab: 'normal' as const,
                    pillClass: 'bg-emerald-600 text-white',
                    ringClass: 'hover:ring-emerald-300',
                  },
                  {
                    deck: CSECTION_DELIVERY_DECK,
                    targetTab: 'c-section' as const,
                    pillClass: 'bg-sky-600 text-white',
                    ringClass: 'hover:ring-sky-300',
                  },
                ].map(({ deck, targetTab, pillClass, ringClass }) => (
                  <button
                    key={deck.id}
                    type="button"
                    onClick={() => handleTabChange(targetTab)}
                    className={`group overflow-hidden rounded-3xl bg-white text-left shadow-xs ring-1 ring-gray-200/80 transition hover:shadow-md ${ringClass}`}
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                      <img
                        src={deck.slides[0].imageSrc}
                        alt={deck.slides[0].imageAlt}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <span
                        className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold shadow-xs ${pillClass}`}
                      >
                        <Play size={10} fill="currentColor" />
                        <span>{deck.badge}</span>
                      </span>
                      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-white">{deck.shortTitle}</p>
                          <p className="text-[11px] text-white/85">Tap to watch step-by-step</p>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-xs transition group-hover:bg-white group-hover:text-gray-900">
                          <ChevronRight size={16} />
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Hospital & Emergency Quick Access */}
            <EmergencyCareCard profile={profile} />

            {/* 5-1-1 Rule & COAT Water Check */}
            <section className="rounded-[2rem] bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 p-5 shadow-xs ring-1 ring-emerald-200/70">
              <div className="flex items-center gap-2">
                <Clock size={17} className="text-emerald-700" />
                <h2 className="text-base font-bold text-gray-900">
                  When to Head In: The 5-1-1 Rule
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                For a low-risk, full-term first pregnancy, doctors commonly suggest calling or going
                to your hospital when regular contractions reach:
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { value: '5 min', label: 'Apart', sub: 'Start of one to start of next' },
                  { value: '1 min', label: 'Long', sub: 'Each wave lasts ~60 sec' },
                  { value: '1 hour', label: 'Steady', sub: 'Consistent for 60+ min' },
                ].map((item) => (
                  <div
                    key={item.value}
                    className="rounded-2xl bg-white p-3 text-center shadow-xs ring-1 ring-emerald-100"
                  >
                    <p className="text-lg font-extrabold text-emerald-700">{item.value}</p>
                    <p className="text-xs font-bold text-gray-900">{item.label}</p>
                    <p className="mt-0.5 text-[10px] leading-tight text-gray-500">{item.sub}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-2xl bg-white/90 p-3.5 ring-1 ring-teal-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                  If your water breaks, note C.O.A.T.
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-700">
                  <p>
                    <span className="font-bold text-teal-800">C</span>olor: clear/pale vs.
                    green/brown/red
                  </p>
                  <p>
                    <span className="font-bold text-teal-800">O</span>dor: mild/sweet vs.
                    foul-smelling
                  </p>
                  <p>
                    <span className="font-bold text-teal-800">A</span>mount: slow trickle vs. big
                    gush
                  </p>
                  <p>
                    <span className="font-bold text-teal-800">T</span>ime: exact time you noticed
                    it
                  </p>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] text-gray-500">
                Check with your OB/GYN if you live far from the hospital, have had a previous birth,
                tested GBS-positive, or have a planned C-section—they may want you in earlier.
              </p>
            </section>

            {/* Pre-Labor Signs */}
            <section className="rounded-[2rem] bg-white p-5 shadow-xs ring-1 ring-gray-200/80">
              <h2 className="text-base font-bold text-gray-900">Early Signs Labor May Be Near</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Your body often gives quiet warm-up clues days or weeks ahead.
              </p>
              <div className="mt-3.5 space-y-2.5">
                {PRE_LABOR_SIGNS.map((sign) => (
                  <div
                    key={sign.title}
                    className="rounded-2xl bg-gray-50/90 p-3.5 ring-1 ring-gray-100"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <h3 className="text-sm font-bold text-gray-900">{sign.title}</h3>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-gray-500 ring-1 ring-gray-200/80">
                        {sign.timing}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-gray-600">{sign.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Braxton Hicks vs True Labor */}
            <section className="rounded-[2rem] bg-white p-5 shadow-xs ring-1 ring-gray-200/80">
              <h2 className="text-base font-bold text-gray-900">
                Practice (Braxton Hicks) vs. True Labor
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                How to tell warm-up tightenings apart from real contractions.
              </p>

              <div className="mt-3.5 space-y-2.5">
                {BRAXTON_VS_TRUE_LABOR.map((row) => (
                  <div
                    key={row.feature}
                    className="overflow-hidden rounded-2xl ring-1 ring-gray-200/70"
                  >
                    <div className="bg-gray-50 px-3.5 py-2 text-xs font-bold text-gray-800">
                      {row.feature}
                    </div>
                    <div className="grid divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                      <div className="bg-white p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                          Braxton Hicks
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
                          {row.braxtonHicks}
                        </p>
                      </div>
                      <div className="bg-emerald-50/35 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                          True Labor
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-gray-700">
                          {row.trueLabor}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Urgent Red Flags */}
            <section className="rounded-[2rem] bg-white p-5 shadow-xs ring-1 ring-rose-200/80">
              <div className="flex items-center gap-2 text-rose-700">
                <ShieldAlert size={18} />
                <h2 className="text-base font-bold text-gray-900">
                  When to Call or Go Immediately
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                You never have to wait for 5-1-1 if something feels off. Maternity teams always prefer
                checking a false alarm over missing something important.
              </p>

              <div className="mt-3.5 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                  Seek urgent / immediate hospital care
                </p>
                {goNowSigns.map((sign) => (
                  <div
                    key={sign.id}
                    className="flex items-start gap-2.5 rounded-2xl bg-rose-50/75 p-3 ring-1 ring-rose-100"
                  >
                    <AlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-600" />
                    <div>
                      <p className="text-xs font-bold text-rose-950">{sign.title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-rose-900/85">
                        {sign.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  Call your doctor / maternity unit promptly
                </p>
                {callNowSigns.map((sign) => (
                  <div
                    key={sign.id}
                    className="flex items-start gap-2.5 rounded-2xl bg-amber-50/70 p-3 ring-1 ring-amber-100"
                  >
                    <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-600" />
                    <div>
                      <p className="text-xs font-bold text-amber-950">{sign.title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-amber-900/85">
                        {sign.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Verified Reading */}
            <section className="space-y-2.5">
              <h2 className="px-1 text-sm font-bold text-gray-900">Verified Reference</h2>
              {overviewResources.map((resource) => (
                <ResourceLinkCard key={resource.id} resource={resource} />
              ))}
            </section>
          </>
        )}

        {/* NORMAL DELIVERY TAB */}
        {activeTab === 'normal' && (
          <>
            <NarratedWalkthroughPlayer key={NORMAL_DELIVERY_DECK.id} deck={NORMAL_DELIVERY_DECK} />

            <div className="flex items-center justify-between px-1 pt-2">
              <div>
                <h2 className="text-base font-bold text-gray-900">Complete Stage-by-Stage Guide</h2>
                <p className="text-xs text-gray-500">
                  {NORMAL_DELIVERY_CHAPTERS.length} detailed chapters from early labor to recovery
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAllNormalChapters(!allNormalExpanded)}
                className="rounded-full bg-gray-100 px-3 py-1.5 text-[11px] font-semibold text-gray-700 transition hover:bg-gray-200"
              >
                {allNormalExpanded ? 'Collapse all' : 'Expand all'}
              </button>
            </div>

            <div className="space-y-3">
              {NORMAL_DELIVERY_CHAPTERS.map((chapter, index) => (
                <GuideChapterAccordion
                  key={chapter.id}
                  chapter={chapter}
                  index={index}
                  isExpanded={Boolean(expandedNormalIds[chapter.id])}
                  onToggle={() => toggleNormalChapter(chapter.id)}
                  onAskCompanion={handleAskCompanion}
                  accent="emerald"
                />
              ))}
            </div>

            <section className="space-y-2.5 pt-2">
              <h2 className="px-1 text-sm font-bold text-gray-900">
                Trusted Guides &amp; Clinician Videos
              </h2>
              {normalResources.map((resource) => (
                <ResourceLinkCard key={resource.id} resource={resource} />
              ))}
            </section>
          </>
        )}

        {/* C-SECTION TAB */}
        {activeTab === 'c-section' && (
          <>
            <NarratedWalkthroughPlayer
              key={CSECTION_DELIVERY_DECK.id}
              deck={CSECTION_DELIVERY_DECK}
            />

            <div className="flex items-center justify-between px-1 pt-2">
              <div>
                <h2 className="text-base font-bold text-gray-900">Complete C-Section Guide</h2>
                <p className="text-xs text-gray-500">
                  {CSECTION_DELIVERY_CHAPTERS.length} reassuring chapters from pre-op to healing
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAllCsectionChapters(!allCsectionExpanded)}
                className="rounded-full bg-gray-100 px-3 py-1.5 text-[11px] font-semibold text-gray-700 transition hover:bg-gray-200"
              >
                {allCsectionExpanded ? 'Collapse all' : 'Expand all'}
              </button>
            </div>

            <div className="space-y-3">
              {CSECTION_DELIVERY_CHAPTERS.map((chapter, index) => (
                <GuideChapterAccordion
                  key={chapter.id}
                  chapter={chapter}
                  index={index}
                  isExpanded={Boolean(expandedCsectionIds[chapter.id])}
                  onToggle={() => toggleCsectionChapter(chapter.id)}
                  onAskCompanion={handleAskCompanion}
                  accent="sky"
                />
              ))}
            </div>

            <section className="space-y-2.5 pt-2">
              <h2 className="px-1 text-sm font-bold text-gray-900">
                Trusted Guides &amp; Clinician Videos
              </h2>
              {csectionResources.map((resource) => (
                <ResourceLinkCard key={resource.id} resource={resource} />
              ))}
            </section>
          </>
        )}

        {/* COMPARE TAB */}
        {activeTab === 'compare' && (
          <>
            <section className="rounded-[2rem] bg-white p-5 shadow-xs ring-1 ring-gray-200/80">
              <h2 className="text-base font-bold text-gray-900">
                Normal Delivery vs. C-Section at a Glance
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                Both pathways bring your baby safely into your arms. Here is how they compare across
                birth day and recovery—without judgment.
              </p>

              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTabChange('normal')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200/80 transition hover:bg-emerald-100"
                >
                  <Play size={13} />
                  <span>Watch Normal</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange('c-section')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-sky-50 px-3 py-2.5 text-xs font-bold text-sky-800 ring-1 ring-sky-200/80 transition hover:bg-sky-100"
                >
                  <Play size={13} />
                  <span>Watch C-Section</span>
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {NORMAL_VS_CSECTION_COMPARISON.map((row) => (
                  <div
                    key={row.aspect}
                    className="overflow-hidden rounded-2xl ring-1 ring-gray-200/75"
                  >
                    <div className="bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800">
                      {row.aspect}
                    </div>
                    <div className="grid divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                      <div className="bg-emerald-50/30 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                          Normal (Vaginal)
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-gray-700">{row.normal}</p>
                      </div>
                      <div className="bg-sky-50/35 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                          C-Section
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-gray-700">
                          {row.cSection}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Myths vs Facts */}
            <section className="rounded-[2rem] bg-white p-5 shadow-xs ring-1 ring-gray-200/80">
              <h2 className="text-base font-bold text-gray-900">Common Myths vs. Facts</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Clearing up common worries parents hear in the third trimester.
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {MYTH_FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setMythFilter(filter)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      mythFilter === filter
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="mt-3.5 space-y-3">
                {filteredMyths.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-gray-50/85 p-4 ring-1 ring-gray-200/60"
                  >
                    <div className="flex items-start gap-2">
                      <XCircle size={16} className="mt-0.5 shrink-0 text-rose-500" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                            Myth
                          </span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-500 ring-1 ring-gray-200">
                            {item.deliveryType}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-gray-800">{item.myth}</p>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-start gap-2 border-t border-gray-200/60 pt-2.5">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                          Fact
                        </span>
                        <p className="mt-0.5 text-xs leading-relaxed text-gray-700">{item.fact}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Ask Companion CTA */}
            <button
              type="button"
              onClick={() =>
                handleAskCompanion(
                  'Based on my pregnancy profile and recent reports, what questions should I ask my OB/GYN about preparing for normal vs. C-section delivery?',
                )
              }
              className="flex w-full items-center justify-between gap-3 rounded-[2rem] bg-gradient-to-br from-teal-600 to-emerald-700 p-5 text-left text-white shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
                  <MessageCircle size={19} />
                </div>
                <div>
                  <p className="text-sm font-bold">Prepare questions for your OB/GYN</p>
                  <p className="mt-0.5 text-xs text-emerald-50/90">
                    Open MIRA chat with a prompt grounded in your profile &amp; reports.
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className="shrink-0" />
            </button>

            <section className="space-y-2.5">
              <h2 className="px-1 text-sm font-bold text-gray-900">Clinician Comparison Videos</h2>
              {compareResources.map((resource) => (
                <ResourceLinkCard key={resource.id} resource={resource} />
              ))}
            </section>
          </>
        )}

        {/* PARTNER TAB */}
        {activeTab === 'partner' && (
          <>
            <section className="rounded-[2rem] bg-gradient-to-br from-amber-50 via-white to-emerald-50/60 p-5 shadow-xs ring-1 ring-amber-200/70">
              <div className="flex items-center gap-2 text-amber-700">
                <HeartHandshake size={18} />
                <h2 className="text-base font-bold text-gray-900">Partner&apos;s Birth-Day Guide</h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                You don&apos;t need to memorize medical terms to be an extraordinary birth partner.
                Your steady voice, calm breathing, hands, and protection of her rest matter more
                than anything.
              </p>
            </section>

            <div className="space-y-3.5">
              {PARTNER_PHASE_CARDS.map((card) => (
                <article
                  key={card.id}
                  className="rounded-[2rem] bg-white p-5 shadow-xs ring-1 ring-gray-200/80"
                >
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    {card.phase}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-gray-900">{card.title}</h3>
                  <p className="text-xs text-gray-500">{card.subtitle}</p>

                  <div className="mt-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      How to help
                    </p>
                    <ul className="mt-1.5 space-y-2">
                      {card.doList.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs leading-relaxed text-gray-700"
                        >
                          <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3.5 rounded-2xl bg-emerald-50/70 p-3.5 ring-1 ring-emerald-100">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Helpful phrases to say
                    </p>
                    <div className="mt-1.5 space-y-1.5">
                      {card.sayThis.map((phrase) => (
                        <p key={phrase} className="text-xs italic leading-relaxed text-emerald-950">
                          {phrase}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {card.keepHandy.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-semibold text-gray-600"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <EmergencyCareCard profile={profile} />
          </>
        )}

        {/* MORE TAB */}
        {activeTab === 'more' && (
          <>
            <MoreTopicsSection onAskCompanion={handleAskCompanion} />

            <button
              type="button"
              onClick={() =>
                handleAskCompanion(
                  'I have a question about labor, delivery, or postpartum recovery based on my pregnancy profile.',
                )
              }
              className="flex w-full items-center justify-between gap-3 rounded-[2rem] bg-gradient-to-br from-indigo-600 to-teal-700 p-5 text-left text-white shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
                  <MessageCircle size={19} />
                </div>
                <div>
                  <p className="text-sm font-bold">Still wondering about something?</p>
                  <p className="mt-0.5 text-xs text-indigo-50/90">
                    Ask MIRA anything about birth prep or recovery.
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className="shrink-0" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
