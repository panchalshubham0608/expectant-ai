import { useState } from 'react';
import {
  Baby,
  Bath,
  Car,
  Check,
  ChevronDown,
  Clock,
  EyeOff,
  FileText,
  Heart,
  HeartHandshake,
  Home,
  Moon,
  Package,
  Plus,
  Trash2,
  Utensils,
} from 'lucide-react';
import {
  MAX_ITEM_LABEL_LENGTH,
  MAX_ITEM_NOTE_LENGTH,
  MAX_ITEM_QUANTITY_LENGTH,
  type ChecklistCategoryId,
  type ChecklistCategoryMeta,
  type DeliveryModeFilter,
  type PrepChecklistItem,
} from '../../models/prepChecklist';

interface ChecklistCategoryCardProps {
  category: ChecklistCategoryMeta;
  visibleItems: readonly PrepChecklistItem[];
  totalCategoryCount: number;
  packedCategoryCount: number;
  packedIds: ReadonlySet<string>;
  deliveryFilter: DeliveryModeFilter;
  isExpanded: boolean;
  canAddMoreCustom: boolean;
  onToggleExpand: (categoryId: ChecklistCategoryId) => void;
  onTogglePacked: (itemId: string) => void;
  onHideBuiltIn: (itemId: string) => void;
  onDeleteCustom: (itemId: string) => void;
  onAddCustom: (payload: {
    categoryId: ChecklistCategoryId;
    label: string;
    quantity: string;
    note: string;
    essential: boolean;
  }) => boolean;
}

const CATEGORY_ICONS: Record<ChecklistCategoryId, typeof FileText> = {
  docs: FileText,
  mom: Heart,
  partner: HeartHandshake,
  baby: Baby,
  'last-minute': Clock,
  sleep: Moon,
  travel: Car,
  feeding: Utensils,
  diapering: Package,
  'bath-care': Bath,
  'home-recovery': Home,
};

const ACCENT_STYLES: Record<
  ChecklistCategoryMeta['accent'],
  { iconBg: string; bar: string; badge: string }
> = {
  teal: {
    iconBg: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200/70',
    bar: 'bg-teal-600',
    badge: 'bg-teal-50 text-teal-800',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
    bar: 'bg-emerald-600',
    badge: 'bg-emerald-50 text-emerald-800',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
    bar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800',
  },
  sky: {
    iconBg: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/70',
    bar: 'bg-sky-600',
    badge: 'bg-sky-50 text-sky-800',
  },
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70',
    bar: 'bg-indigo-600',
    badge: 'bg-indigo-50 text-indigo-800',
  },
  violet: {
    iconBg: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200/70',
    bar: 'bg-violet-600',
    badge: 'bg-violet-50 text-violet-800',
  },
};

export default function ChecklistCategoryCard({
  category,
  visibleItems,
  totalCategoryCount,
  packedCategoryCount,
  packedIds,
  deliveryFilter,
  isExpanded,
  canAddMoreCustom,
  onToggleExpand,
  onTogglePacked,
  onHideBuiltIn,
  onDeleteCustom,
  onAddCustom,
}: ChecklistCategoryCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [labelDraft, setLabelDraft] = useState('');
  const [qtyDraft, setQtyDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [essentialDraft, setEssentialDraft] = useState(false);

  const Icon = CATEGORY_ICONS[category.id];
  const accent = ACCENT_STYLES[category.accent];
  const percent =
    totalCategoryCount > 0 ? Math.round((packedCategoryCount / totalCategoryCount) * 100) : 0;
  const isComplete = totalCategoryCount > 0 && packedCategoryCount === totalCategoryCount;
  const canSubmit = labelDraft.trim().length >= 2 && canAddMoreCustom;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    const ok = onAddCustom({
      categoryId: category.id,
      label: labelDraft,
      quantity: qtyDraft,
      note: noteDraft,
      essential: essentialDraft,
    });
    if (ok) {
      setLabelDraft('');
      setQtyDraft('');
      setNoteDraft('');
      setEssentialDraft(false);
      setIsAdding(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-[1.75rem] bg-white shadow-xs ring-1 ring-gray-200/80">
      {/* Accordion Header */}
      <button
        type="button"
        onClick={() => onToggleExpand(category.id)}
        aria-expanded={isExpanded}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50/70"
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${
            isComplete ? 'bg-emerald-600 text-white' : accent.iconBg
          }`}
        >
          {isComplete ? <Check size={17} strokeWidth={3} /> : <Icon size={17} />}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="truncate text-[14.5px] font-bold text-slate-900">{category.title}</h2>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold tabular-nums ${
                isComplete ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {packedCategoryCount}/{totalCategoryCount}
            </span>
          </div>

          <div className="mt-0.5 flex items-center justify-between gap-2">
            <p className="truncate text-[11px] text-slate-500">{category.subtitle}</p>
            <span className="hidden shrink-0 text-[10px] font-medium text-slate-400 sm:inline">
              {category.recommendedBy}
            </span>
          </div>

          {/* Slim hairline progress bar */}
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isComplete ? 'bg-emerald-500' : accent.bar
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <ChevronDown
          size={17}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Accordion Body */}
      {isExpanded && (
        <div className="border-t border-slate-100 px-3 pb-3 pt-1.5">
          {visibleItems.length === 0 ? (
            <p className="px-2 py-3 text-center text-xs text-slate-400">
              No items match this filter in {category.title}.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100/90">
              {visibleItems.map((item) => {
                const isPacked = packedIds.has(item.id);
                return (
                  <li key={item.id} className="flex items-start gap-2.5 py-2.5 pl-1 pr-0.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isPacked}
                      onClick={() => onTogglePacked(item.id)}
                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          isPacked
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white hover:border-emerald-500'
                        }`}
                      >
                        {isPacked && <Check size={13} strokeWidth={3} />}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[13px] font-semibold leading-snug transition ${
                              isPacked ? 'text-slate-400 line-through' : 'text-slate-800'
                            }`}
                          >
                            {item.label}
                          </span>

                          {item.quantity && (
                            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-600">
                              {item.quantity}
                            </span>
                          )}

                          {item.essential && !isPacked && (
                            <span
                              title="Essential item"
                              className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-200/70"
                            >
                              Must-have
                            </span>
                          )}

                          {deliveryFilter === 'all' && item.deliveryType === 'c-section' && (
                            <span className="rounded-full bg-indigo-50 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700">
                              C-Section
                            </span>
                          )}

                          {deliveryFilter === 'all' && item.deliveryType === 'normal' && (
                            <span className="rounded-full bg-sky-50 px-1.5 py-0.5 text-[9px] font-bold text-sky-700">
                              Normal
                            </span>
                          )}

                          {item.isCustom && (
                            <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                              Custom
                            </span>
                          )}
                        </div>

                        {item.note && (
                          <p
                            className={`mt-0.5 text-[11px] leading-snug ${
                              isPacked ? 'text-slate-400/80' : 'text-slate-500'
                            }`}
                          >
                            {item.note}
                          </p>
                        )}
                      </div>
                    </button>

                    {item.isCustom ? (
                      <button
                        type="button"
                        onClick={() => onDeleteCustom(item.id)}
                        aria-label={`Remove ${item.label}`}
                        title="Delete custom item"
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Trash2 size={13} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onHideBuiltIn(item.id)}
                        aria-label={`Hide ${item.label}`}
                        title="Not needed — hide item"
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-300 transition hover:bg-slate-100 hover:text-slate-600"
                      >
                        <EyeOff size={13} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {/* Inline Add Custom Item */}
          <div className="mt-2 border-t border-slate-100 pt-2">
            {!isAdding ? (
              <button
                type="button"
                disabled={!canAddMoreCustom}
                onClick={() => setIsAdding(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-200 px-3 py-2 text-[11.5px] font-semibold text-teal-700 transition hover:border-teal-300 hover:bg-teal-50/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={13} />
                <span>
                  {canAddMoreCustom ? `Add custom item to ${category.title}` : 'Custom item limit reached'}
                </span>
              </button>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-2 rounded-2xl bg-slate-50/90 p-3 ring-1 ring-slate-200/80"
              >
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={labelDraft}
                    maxLength={MAX_ITEM_LABEL_LENGTH}
                    onChange={(e) => setLabelDraft(e.target.value)}
                    placeholder="Item name (e.g., Cozy slippers)"
                    aria-label="Custom item name"
                    className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="text"
                    value={qtyDraft}
                    maxLength={MAX_ITEM_QUANTITY_LENGTH}
                    onChange={(e) => setQtyDraft(e.target.value)}
                    placeholder="Qty (optional)"
                    aria-label="Quantity (optional)"
                    className="w-full rounded-xl bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:w-28"
                  />
                </div>

                <input
                  type="text"
                  value={noteDraft}
                  maxLength={MAX_ITEM_NOTE_LENGTH}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Optional reminder or note…"
                  aria-label="Optional note"
                  className="w-full rounded-xl bg-white px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={essentialDraft}
                      onChange={(e) => setEssentialDraft(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Mark as must-have</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(false);
                        setLabelDraft('');
                        setQtyDraft('');
                        setNoteDraft('');
                        setEssentialDraft(false);
                      }}
                      className="rounded-full px-3 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-200/70"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className="rounded-full bg-emerald-600 px-3.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Add item
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
