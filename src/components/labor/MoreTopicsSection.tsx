import { useMemo, useState } from 'react';
import { BookMarked, ChevronDown, Search, X } from 'lucide-react';
import { DELIVERY_GLOSSARY, MORE_DEEP_DIVE_CHAPTERS } from '../../data/laborMoreTopics';
import type { GlossaryItem } from '../../models/laborDelivery';
import GuideChapterAccordion from './GuideChapterAccordion';

interface MoreTopicsSectionProps {
  onAskCompanion: (prompt: string) => void;
}

const GLOSSARY_BADGE_STYLES: Record<GlossaryItem['category'], string> = {
  Labor: 'bg-emerald-50 text-emerald-700',
  Medical: 'bg-indigo-50 text-indigo-700',
  'C-Section': 'bg-sky-50 text-sky-700',
  Newborn: 'bg-amber-50 text-amber-800',
  Postpartum: 'bg-teal-50 text-teal-700',
};

const MAX_GLOSSARY_QUERY_LENGTH = 80;

export default function MoreTopicsSection({ onAskCompanion }: MoreTopicsSectionProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return DELIVERY_GLOSSARY;
    return DELIVERY_GLOSSARY.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [glossaryQuery]);

  const allExpanded =
    MORE_DEEP_DIVE_CHAPTERS.every((chapter) => expandedIds[chapter.id]) && isGlossaryOpen;

  const toggleChapter = (chapterId: string) => {
    setExpandedIds((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const handleToggleAll = () => {
    const next = !allExpanded;
    setExpandedIds(
      Object.fromEntries(MORE_DEEP_DIVE_CHAPTERS.map((chapter) => [chapter.id, next])),
    );
    setIsGlossaryOpen(next);
  };

  return (
    <section aria-label="More birth preparation topics" className="space-y-3">
      {/* Section Header matching Normal & C-Section tabs */}
      <div className="flex items-center justify-between gap-3 px-1 pt-1">
        <div>
          <h2 className="text-base font-bold text-gray-900">Optional Deep-Dive Guides</h2>
          <p className="text-xs text-gray-500">
            {MORE_DEEP_DIVE_CHAPTERS.length} extra chapters &amp; a {DELIVERY_GLOSSARY.length}-term
            glossary — open what you wish
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleAll}
          className="shrink-0 rounded-full bg-gray-100 px-3 py-1.5 text-[11px] font-semibold text-gray-700 transition hover:bg-gray-200"
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      {/* Individual Expandable Cards (reusing GuideChapterAccordion) */}
      <div className="space-y-3">
        {MORE_DEEP_DIVE_CHAPTERS.map((chapter, index) => (
          <GuideChapterAccordion
            key={chapter.id}
            chapter={chapter}
            index={index}
            isExpanded={Boolean(expandedIds[chapter.id])}
            onToggle={() => toggleChapter(chapter.id)}
            onAskCompanion={onAskCompanion}
            accent="indigo"
          />
        ))}

        {/* Standalone Expandable Delivery-Room Glossary Card */}
        <article className="overflow-hidden rounded-3xl bg-white shadow-xs ring-1 ring-gray-200/80 transition">
          <button
            type="button"
            onClick={() => setIsGlossaryOpen((prev) => !prev)}
            aria-expanded={isGlossaryOpen}
            aria-controls="more-topic-panel-glossary"
            className="flex w-full items-start justify-between gap-3 p-5 text-left transition hover:bg-gray-50/70"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-700 ring-1 ring-indigo-200/70">
                  <BookMarked size={10} />
                  <span>{MORE_DEEP_DIVE_CHAPTERS.length + 1}. A–Z Glossary</span>
                </span>
                <span className="text-[11px] font-medium text-gray-400">
                  {DELIVERY_GLOSSARY.length} plain-English terms
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-bold leading-snug text-gray-900">
                Delivery-Room Terms Explained Simply
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                Quick searchable reference for APGAR, Bishop score, CTG/NST, dilation, effacement,
                lochia, meconium, vernix, and more.
              </p>
            </div>
            <span
              className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-transform duration-200 ${
                isGlossaryOpen ? 'rotate-180 bg-gray-200 text-gray-800' : ''
              }`}
            >
              <ChevronDown size={16} />
            </span>
          </button>

          {isGlossaryOpen && (
            <div
              id="more-topic-panel-glossary"
              className="space-y-3 border-t border-gray-100 px-5 pb-5 pt-4"
            >
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={glossaryQuery}
                  maxLength={MAX_GLOSSARY_QUERY_LENGTH}
                  onChange={(event) =>
                    setGlossaryQuery(event.target.value.slice(0, MAX_GLOSSARY_QUERY_LENGTH))
                  }
                  placeholder="Filter terms (e.g., effacement, APGAR, lochia)…"
                  aria-label="Filter delivery-room glossary terms"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/70 py-2 pl-8.5 pr-8 text-xs text-gray-800 placeholder:text-gray-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                {glossaryQuery && (
                  <button
                    type="button"
                    onClick={() => setGlossaryQuery('')}
                    aria-label="Clear filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {filteredGlossary.length === 0 ? (
                <p className="rounded-2xl bg-gray-50 p-4 text-center text-xs text-gray-500 ring-1 ring-gray-100">
                  No glossary terms match &ldquo;{glossaryQuery.trim()}&rdquo;.
                </p>
              ) : (
                <dl className="space-y-2">
                  {filteredGlossary.map((item) => (
                    <div
                      key={item.term}
                      className="rounded-2xl bg-gray-50/85 p-3.5 ring-1 ring-gray-100"
                    >
                      <dt className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-xs font-bold text-gray-900">{item.term}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${GLOSSARY_BADGE_STYLES[item.category]}`}
                        >
                          {item.category}
                        </span>
                      </dt>
                      <dd className="mt-1 text-xs leading-relaxed text-gray-600">
                        {item.definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
