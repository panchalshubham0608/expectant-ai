import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Baby,
  Check,
  ChevronsDownUp,
  ChevronsUpDown,
  CloudCheck,
  Copy,
  Info,
  Luggage,
  MessageCircle,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import { getPregnancyAge } from '../utils/pregnancyUtils';
import {
  BUILTIN_PREP_ITEMS,
  CHECKLIST_CATEGORIES,
  CHECKLIST_CATEGORIES_BY_TAB,
  CHECKLIST_CATEGORY_ID_SET,
} from '../data/prepChecklistItems';
import {
  buildPlainTextChecklistExport,
  createCustomChecklistItem,
  createEmptyChecklistDoc,
  MAX_CUSTOM_ITEMS,
  type ChecklistCategoryId,
  type ChecklistTabId,
  type DeliveryModeFilter,
  type ItemStatusFilter,
  type PrepChecklistDoc,
  type PrepChecklistItem,
} from '../models/prepChecklist';
import {
  savePrepChecklist,
  subscribeToPrepChecklist,
} from '../services/checklists/prepChecklistService';
import ChecklistCategoryCard from '../components/checklist/ChecklistCategoryCard';

const DELIVERY_OPTIONS: readonly { id: DeliveryModeFilter; label: string }[] = [
  { id: 'all', label: 'All births' },
  { id: 'normal', label: 'Normal' },
  { id: 'c-section', label: 'C-Section' },
] as const;

const STATUS_OPTIONS: readonly { id: ItemStatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'remaining', label: 'To pack' },
  { id: 'essentials', label: 'Must-haves' },
  { id: 'packed', label: 'Packed' },
] as const;

const getTimelineHint = (currentWeek: number | null): string => {
  if (!currentWeek || currentWeek < 28) return 'Great to browse early · pack around Wk 35';
  if (currentWeek < 34) return 'Ideal time to start newborn home setup';
  if (currentWeek < 37) return 'Prime window to pack your hospital bags';
  return 'Final stretch · keep bags ready by the door';
};

export default function PrepChecklistPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  return <PrepChecklistContent key={`${user?.uid ?? 'anon'}-${id ?? 'none'}`} id={id} />;
}

function PrepChecklistContent({ id }: { id: string | undefined }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { error: profileError, isLoading: profileLoading, profile } = useProfile(user?.uid, id);

  const [activeTab, setActiveTab] = useState<ChecklistTabId>('hospital');
  const [statusFilter, setStatusFilter] = useState<ItemStatusFilter>('all');
  const [docState, setDocState] = useState<PrepChecklistDoc>(() => createEmptyChecklistDoc());
  const [isChecklistLoaded, setIsChecklistLoaded] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'error'>('idle');
  const [confirmResetTab, setConfirmResetTab] = useState(false);

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CHECKLIST_CATEGORIES.map((c) => [c.id, true])),
  );

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!user?.uid || !id) return;

    const unsubscribe = subscribeToPrepChecklist(
      user.uid,
      id,
      (nextDoc) => {
        setDocState(nextDoc);
        setIsChecklistLoaded(true);
        setSyncError(null);
      },
      () => {
        setIsChecklistLoaded(true);
        setSyncError(
          'Unable to sync your checklist right now. Check your connection or Firestore permissions.',
        );
      },
    );

    return unsubscribe;
  }, [user?.uid, id]);

  const packedSet = useMemo(() => new Set(docState.packedIds), [docState.packedIds]);
  const hiddenSet = useMemo(() => new Set(docState.hiddenIds), [docState.hiddenIds]);
  const deliveryFilter = docState.deliveryFilter;

  // Combine active built-in items and custom user items.
  const allActiveItems = useMemo<PrepChecklistItem[]>(() => {
    const builtIns = BUILTIN_PREP_ITEMS.filter((item) => !hiddenSet.has(item.id));
    const customs: PrepChecklistItem[] = docState.customItems.map((c) => ({
      id: c.id,
      categoryId: c.categoryId,
      label: c.label,
      quantity: c.quantity,
      note: c.note,
      essential: c.essential,
      deliveryType: 'both',
      isCustom: true,
    }));
    return [...builtIns, ...customs];
  }, [docState.customItems, hiddenSet]);

  const itemsForTab = useMemo(() => {
    const getForTab = (tab: ChecklistTabId) => {
      const catIds = new Set(CHECKLIST_CATEGORIES_BY_TAB[tab].map((c) => c.id));
      return allActiveItems.filter((item) => {
        if (!catIds.has(item.categoryId)) return false;
        if (tab === 'hospital' && deliveryFilter !== 'all') {
          return item.deliveryType === 'both' || item.deliveryType === deliveryFilter;
        }
        return true;
      });
    };
    return {
      hospital: getForTab('hospital'),
      newborn: getForTab('newborn'),
    };
  }, [allActiveItems, deliveryFilter]);

  const hospitalStats = useMemo(() => {
    const list = itemsForTab.hospital;
    const packed = list.filter((item) => packedSet.has(item.id)).length;
    return { total: list.length, packed };
  }, [itemsForTab.hospital, packedSet]);

  const newbornStats = useMemo(() => {
    const list = itemsForTab.newborn;
    const packed = list.filter((item) => packedSet.has(item.id)).length;
    return { total: list.length, packed };
  }, [itemsForTab.newborn, packedSet]);

  const activeStats = activeTab === 'hospital' ? hospitalStats : newbornStats;
  const activePercent =
    activeStats.total > 0 ? Math.round((activeStats.packed / activeStats.total) * 100) : 0;

  const activeCategories = CHECKLIST_CATEGORIES_BY_TAB[activeTab];
  const activeTabItems = itemsForTab[activeTab];

  const hiddenCountInActiveTab = useMemo(() => {
    const catIds = new Set(activeCategories.map((c) => c.id));
    return BUILTIN_PREP_ITEMS.filter((item) => catIds.has(item.categoryId) && hiddenSet.has(item.id))
      .length;
  }, [activeCategories, hiddenSet]);

  const allExpandedInActiveTab = activeCategories.every((c) => expandedIds[c.id]);

  const persistUpdate = async (updater: (prev: PrepChecklistDoc) => PrepChecklistDoc) => {
    if (!user?.uid || !id) return;
    const previous = docState;
    const next = updater(previous);
    setDocState(next);
    setIsSaving(true);
    setSyncError(null);
    try {
      await savePrepChecklist(user.uid, id, next);
    } catch {
      setDocState(previous);
      setSyncError('Couldn’t save your latest change. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePacked = (itemId: string) => {
    void persistUpdate((prev) => {
      const next = new Set(prev.packedIds);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return { ...prev, packedIds: [...next] };
    });
  };

  const handleHideBuiltIn = (itemId: string) => {
    void persistUpdate((prev) => {
      const hidden = new Set(prev.hiddenIds);
      hidden.add(itemId);
      const packed = prev.packedIds.filter((pid) => pid !== itemId);
      return { ...prev, hiddenIds: [...hidden], packedIds: packed };
    });
  };

  const handleRestoreHiddenInTab = () => {
    const catIds = new Set(activeCategories.map((c) => c.id));
    const tabBuiltInIds = new Set(
      BUILTIN_PREP_ITEMS.filter((item) => catIds.has(item.categoryId)).map((item) => item.id),
    );
    void persistUpdate((prev) => ({
      ...prev,
      hiddenIds: prev.hiddenIds.filter((hid) => !tabBuiltInIds.has(hid)),
    }));
  };

  const handleDeleteCustom = (itemId: string) => {
    void persistUpdate((prev) => ({
      ...prev,
      customItems: prev.customItems.filter((item) => item.id !== itemId),
      packedIds: prev.packedIds.filter((pid) => pid !== itemId),
    }));
  };

  const handleAddCustom = (payload: {
    categoryId: ChecklistCategoryId;
    label: string;
    quantity: string;
    note: string;
    essential: boolean;
  }): boolean => {
    if (docState.customItems.length >= MAX_CUSTOM_ITEMS) return false;
    const created = createCustomChecklistItem(payload, CHECKLIST_CATEGORY_ID_SET);
    if (!created) return false;

    void persistUpdate((prev) => ({
      ...prev,
      customItems: [...prev.customItems, created],
    }));
    return true;
  };

  const handleDeliveryFilterChange = (nextFilter: DeliveryModeFilter) => {
    if (nextFilter === docState.deliveryFilter) return;
    void persistUpdate((prev) => ({ ...prev, deliveryFilter: nextFilter }));
  };

  const handleResetActiveTab = () => {
    const tabItemIds = new Set(activeTabItems.map((item) => item.id));
    setConfirmResetTab(false);
    void persistUpdate((prev) => ({
      ...prev,
      packedIds: prev.packedIds.filter((pid) => !tabItemIds.has(pid)),
    }));
  };

  const handleToggleExpandAll = () => {
    const nextValue = !allExpandedInActiveTab;
    setExpandedIds((prev) => {
      const updated = { ...prev };
      for (const cat of activeCategories) {
        updated[cat.id] = nextValue;
      }
      return updated;
    });
  };

  const handleShareOrCopy = async () => {
    const remainingCount = activeStats.total - activeStats.packed;
    const tabTitle =
      activeTab === 'hospital'
        ? deliveryFilter === 'all'
          ? 'Hospital Bag Checklist'
          : `Hospital Bag Checklist (${deliveryFilter === 'c-section' ? 'C-Section' : 'Normal'})`
        : 'Newborn Home Prep Checklist';

    const sections = activeCategories.map((cat) => ({
      title: cat.title,
      items: activeTabItems.filter((item) => item.categoryId === cat.id),
    }));

    const text = buildPlainTextChecklistExport(
      remainingCount > 0 ? `${tabTitle} — Remaining (${remainingCount})` : tabTitle,
      sections,
      packedSet,
      remainingCount > 0,
    );

    const flashFeedback = (state: 'copied' | 'error') => {
      setCopyFeedback(state);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopyFeedback('idle'), 2400);
    };

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ title: tabTitle, text });
        flashFeedback('copied');
        return;
      }
    } catch (err) {
      // User canceled native share sheet — do not treat as an error.
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        flashFeedback('copied');
        return;
      }
      flashFeedback('error');
    } catch {
      flashFeedback('error');
    }
  };

  const handleAskMira = () => {
    if (!id) return;
    const safeProfileId = encodeURIComponent(id.trim());
    const remainingLabels = activeTabItems
      .filter((item) => !packedSet.has(item.id) && item.essential)
      .slice(0, 6)
      .map((item) => item.label)
      .join(', ');
    const prompt =
      activeTab === 'hospital'
        ? `Help me personalize my hospital bag checklist (${deliveryFilter} birth). What weather, hospital-stay, or comfort extras should I consider adding beyond the basics?${
            remainingLabels ? ` Key must-haves still to pack: ${remainingLabels}.` : ''
          }`
        : `Help me prioritize my newborn home prep checklist for the first two weeks home so I only buy what actually matters early on.`;
    navigate(`/profile/${safeProfileId}/journal`, {
      state: { prefillPrompt: prompt.slice(0, 600) },
    });
  };

  if (profileLoading) {
    return (
      <div className="rounded-3xl bg-white p-6 text-sm text-gray-500 shadow-sm">
        Loading checklist…
      </div>
    );
  }

  if (!profile || !user?.uid || !id) {
    return (
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-lg font-semibold text-gray-900">Profile not found</p>
        <p className="mt-2 text-sm text-gray-500">
          {profileError || 'This profile may have been removed or is unavailable.'}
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
  const currentWeek = age && !age.isFuture ? age.currentWeek : null;
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const remainingInTab = activeStats.total - activeStats.packed;

  return (
    <div className="-mx-4 -mt-6 pb-24">
      {/* Warm Gradient Hero */}
      <header className="relative overflow-hidden rounded-b-[2.25rem] bg-gradient-to-br from-teal-700 via-emerald-700 to-amber-700 px-5 pb-7 pt-10 shadow-md">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber-200 opacity-15 blur-3xl" />
        <div className="pointer-events-none absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-white opacity-10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-emerald-50 backdrop-blur-xs">
              <Luggage size={12} />
              <span>Ready-for-Baby List</span>
            </span>

            <button
              type="button"
              onClick={() => void handleShareOrCopy()}
              aria-label={canShare ? 'Share remaining checklist' : 'Copy remaining checklist'}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/25 backdrop-blur-xs transition hover:bg-white/25"
            >
              {copyFeedback === 'copied' ? (
                <>
                  <Check size={12} />
                  <span>{canShare ? 'Shared' : 'Copied!'}</span>
                </>
              ) : copyFeedback === 'error' ? (
                <span>Copy failed</span>
              ) : (
                <>
                  {canShare ? <Share2 size={12} /> : <Copy size={12} />}
                  <span>{remainingInTab > 0 ? 'Share left' : 'Share list'}</span>
                </>
              )}
            </button>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
            Hospital Bag &amp; Prep
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-emerald-50/90 sm:text-[13px]">
            {getTimelineHint(currentWeek)}
          </p>

          {/* Compact Progress Summary Card inside Hero */}
          <div className="mt-4 rounded-2xl bg-black/20 p-3.5 backdrop-blur-xs ring-1 ring-white/15">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-100/85">
                  {activeTab === 'hospital' ? 'Hospital bag progress' : 'Home prep progress'}
                </p>
                <p className="mt-0.5 text-base font-extrabold tabular-nums text-white">
                  {activeStats.packed} of {activeStats.total}{' '}
                  <span className="text-xs font-semibold text-emerald-100/90">
                    {activeTab === 'hospital' ? 'packed' : 'ready'}
                  </span>
                </p>
              </div>

              <div className="text-right">
                <span className="text-xl font-extrabold tabular-nums text-white">
                  {activePercent}%
                </span>
                {isChecklistLoaded && !syncError && (
                  <p className="flex items-center justify-end gap-1 text-[10px] font-medium text-emerald-100/85">
                    <CloudCheck size={11} />
                    <span>{isSaving ? 'Saving…' : 'Synced'}</span>
                  </p>
                )}
              </div>
            </div>

            <div
              role="progressbar"
              aria-label={
                activeTab === 'hospital' ? 'Hospital bag completion' : 'Newborn home prep completion'
              }
              aria-valuenow={activePercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 transition-all duration-500"
                style={{ width: `${activePercent}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="space-y-4 px-4 pt-4">
        {/* Sync Error Alert (fail-visible, generic message) */}
        {syncError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 ring-1 ring-amber-200/90"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-700" />
            <p>{syncError}</p>
          </div>
        )}

        {/* 2-Tab Switcher: Hospital Bag vs Newborn Home */}
        <div
          role="tablist"
          aria-label="Checklist sections"
          className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100/90 p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hospital'}
            onClick={() => {
              setActiveTab('hospital');
              setConfirmResetTab(false);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
              activeTab === 'hospital'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Luggage size={14} />
            <span>Hospital Bag</span>
            <span className="rounded-full bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-teal-700">
              {hospitalStats.packed}/{hospitalStats.total}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'newborn'}
            onClick={() => {
              setActiveTab('newborn');
              setConfirmResetTab(false);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
              activeTab === 'newborn'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Baby size={14} />
            <span>Newborn Home</span>
            <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-emerald-700">
              {newbornStats.packed}/{newbornStats.total}
            </span>
          </button>
        </div>

        {/* Delivery Type Filter (Hospital Bag only) */}
        {activeTab === 'hospital' && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2 shadow-2xs ring-1 ring-gray-200/75">
            <span className="text-[11px] font-semibold text-slate-500">Birth plan:</span>
            <div className="flex items-center gap-1">
              {DELIVERY_OPTIONS.map((opt) => {
                const isSelected = deliveryFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleDeliveryFilterChange(opt.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      isSelected
                        ? 'bg-teal-700 text-white shadow-2xs'
                        : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Status Filter Pills + Expand/Collapse */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_OPTIONS.map((opt) => {
              const isSelected = statusFilter === opt.id;
              const label =
                opt.id === 'remaining'
                  ? activeTab === 'hospital'
                    ? 'To pack'
                    : 'To do'
                  : opt.id === 'packed'
                    ? activeTab === 'hospital'
                      ? 'Packed'
                      : 'Done'
                    : opt.label;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setStatusFilter(opt.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-white text-slate-600 ring-1 ring-gray-200/80 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleToggleExpandAll}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            {allExpandedInActiveTab ? <ChevronsDownUp size={13} /> : <ChevronsUpDown size={13} />}
            <span>{allExpandedInActiveTab ? 'Collapse' : 'Expand'}</span>
          </button>
        </div>

        {/* Category Accordion List */}
        {!isChecklistLoaded ? (
          <div className="rounded-3xl bg-white p-6 text-center text-xs text-slate-500 shadow-xs ring-1 ring-gray-200/70">
            Syncing your saved checklist…
          </div>
        ) : (
          <div className="space-y-3">
            {activeCategories.map((category) => {
              const catItems = activeTabItems.filter((item) => item.categoryId === category.id);
              const packedCatCount = catItems.filter((item) => packedSet.has(item.id)).length;
              const visibleItems = catItems.filter((item) => {
                if (statusFilter === 'remaining') return !packedSet.has(item.id);
                if (statusFilter === 'packed') return packedSet.has(item.id);
                if (statusFilter === 'essentials') return item.essential;
                return true;
              });

              return (
                <ChecklistCategoryCard
                  key={category.id}
                  category={category}
                  visibleItems={visibleItems}
                  totalCategoryCount={catItems.length}
                  packedCategoryCount={packedCatCount}
                  packedIds={packedSet}
                  deliveryFilter={activeTab === 'hospital' ? deliveryFilter : 'all'}
                  isExpanded={Boolean(expandedIds[category.id])}
                  canAddMoreCustom={docState.customItems.length < MAX_CUSTOM_ITEMS}
                  onToggleExpand={(catId) =>
                    setExpandedIds((prev) => ({ ...prev, [catId]: !prev[catId] }))
                  }
                  onTogglePacked={handleTogglePacked}
                  onHideBuiltIn={handleHideBuiltIn}
                  onDeleteCustom={handleDeleteCustom}
                  onAddCustom={handleAddCustom}
                />
              );
            })}
          </div>
        )}

        {/* Utility Row: Restore Hidden Items & Two-Step Uncheck Tab */}
        {(hiddenCountInActiveTab > 0 || activeStats.packed > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1">
            {hiddenCountInActiveTab > 0 ? (
              <button
                type="button"
                onClick={handleRestoreHiddenInTab}
                className="text-[11px] font-semibold text-teal-700 underline decoration-teal-300 underline-offset-2 hover:text-teal-900"
              >
                Restore {hiddenCountInActiveTab} hidden{' '}
                {hiddenCountInActiveTab === 1 ? 'item' : 'items'}
              </button>
            ) : (
              <span />
            )}

            {activeStats.packed > 0 &&
              (!confirmResetTab ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetTab(true)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <RotateCcw size={11} />
                  <span>Uncheck tab</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1">
                  <span className="text-[10.5px] font-semibold text-slate-700">
                    Uncheck all {activeStats.packed}?
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmResetTab(false)}
                    className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-slate-500 hover:bg-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleResetActiveTab}
                    className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10.5px] font-semibold text-white hover:bg-slate-900"
                  >
                    Confirm
                  </button>
                </div>
              ))}
          </div>
        )}

        {/* Ask MIRA Customization Card */}
        <section className="flex items-center justify-between gap-3 rounded-[2rem] bg-gradient-to-br from-teal-50/90 via-white to-amber-50/65 p-4 shadow-xs ring-1 ring-teal-200/75">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <MessageCircle size={16} />
            </span>
            <div className="min-w-0">
              <h2 className="text-xs font-bold text-slate-900">Want a personalized suggestion?</h2>
              <p className="text-[11px] leading-snug text-slate-500">
                Ask MIRA for climate, season, or hospital-stay packing tips.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAskMira}
            className="shrink-0 rounded-full bg-emerald-600 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-emerald-700"
          >
            Ask MIRA
          </button>
        </section>

        <p className="flex items-start gap-2 px-2 text-[11px] leading-relaxed text-slate-500">
          <Info size={13} className="mt-0.5 shrink-0 text-slate-400" />
          <span>
            Every hospital supplies slightly different basics—check your maternity ward’s welcome
            sheet, and follow safe-sleep &amp; car-seat guidance from your care team.
          </span>
        </p>
      </div>
    </div>
  );
}
