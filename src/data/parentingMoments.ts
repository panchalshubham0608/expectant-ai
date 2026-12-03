import type { ParentingScenario } from '../models/parentingMoments';
import { ILLUSTRATED_PARENTING_STORIES } from './parentingIllustratedStories';
import { QUOTE_COMIC_STORIES_A } from './parentingQuoteStoriesA';
import { QUOTE_COMIC_STORIES_B } from './parentingQuoteStoriesB';
import { TEACH_EARLY_STORIES } from './parentingTeachEarlyStories';

export const CUSTOM_SITUATION_EXAMPLES: readonly string[] = [
  'Screams in the car seat',
  'Won’t share at the park',
  'Meltdown when TV ends',
  'Cries at drop-off',
] as const;

const shuffleCopy = <T,>(items: readonly T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Interleaves illustrated flagship cards, two-panel quote-comic cards, and
 * proactive "Teach From Day One" cards in a balanced 7-card rhythm regardless
 * of subset size, draining any remaining bucket entries at the end.
 */
const interleaveFeeds = (
  illustrated: readonly ParentingScenario[],
  quotes: readonly ParentingScenario[],
  teach: readonly ParentingScenario[],
): ParentingScenario[] => {
  const feed: ParentingScenario[] = [];
  let iIdx = 0;
  let qIdx = 0;
  let tIdx = 0;

  const pattern: readonly ('i' | 'q' | 't')[] = ['i', 't', 'q', 'q', 't', 'q', 'q'];
  let cycle = 0;

  while (iIdx < illustrated.length || qIdx < quotes.length || tIdx < teach.length) {
    for (let slot = 0; slot < pattern.length; slot++) {
      if (iIdx >= illustrated.length && qIdx >= quotes.length && tIdx >= teach.length) {
        break;
      }
      // On every 3rd cycle, swap the final quote slot for a 3rd teach-early card.
      const want =
        slot === 6 && cycle % 3 === 1 && tIdx < teach.length ? 't' : pattern[slot];

      if (want === 'i' && iIdx < illustrated.length) {
        feed.push(illustrated[iIdx++]);
      } else if (want === 't' && tIdx < teach.length) {
        feed.push(teach[tIdx++]);
      } else if (qIdx < quotes.length) {
        feed.push(quotes[qIdx++]);
      } else if (tIdx < teach.length) {
        feed.push(teach[tIdx++]);
      } else if (iIdx < illustrated.length) {
        feed.push(illustrated[iIdx++]);
      }
    }
    cycle++;
  }

  return feed;
};

const ALL_QUOTES: readonly ParentingScenario[] = [
  ...QUOTE_COMIC_STORIES_A,
  ...QUOTE_COMIC_STORIES_B,
];

/**
 * All 91 unique daily parenting stories in deterministic balanced order.
 */
export const PARENTING_SCENARIOS: readonly ParentingScenario[] = interleaveFeeds(
  ILLUSTRATED_PARENTING_STORIES,
  ALL_QUOTES,
  TEACH_EARLY_STORIES,
);

export const PARENTING_SCENARIO_BY_ID: ReadonlyMap<string, ParentingScenario> = new Map(
  PARENTING_SCENARIOS.map((s) => [s.id, s]),
);

export const PARENTING_SCENARIO_ID_SET: ReadonlySet<string> = new Set(
  PARENTING_SCENARIO_BY_ID.keys(),
);

export interface PrioritizedParentingFeed {
  feed: ParentingScenario[];
  freshCount: number;
}

/**
 * Builds a randomized, rhythm-balanced feed with unseen/uninteracted cards first
 * and previously interacted cards moved toward the end.
 */
export const buildPrioritizedBalancedFeed = (
  interactedIds: ReadonlySet<string>,
): PrioritizedParentingFeed => {
  const isFresh = (s: ParentingScenario) => !interactedIds.has(s.id);
  const isInteracted = (s: ParentingScenario) => interactedIds.has(s.id);

  const freshFeed = interleaveFeeds(
    shuffleCopy(ILLUSTRATED_PARENTING_STORIES.filter(isFresh)),
    shuffleCopy(ALL_QUOTES.filter(isFresh)),
    shuffleCopy(TEACH_EARLY_STORIES.filter(isFresh)),
  );

  const interactedFeed = interleaveFeeds(
    shuffleCopy(ILLUSTRATED_PARENTING_STORIES.filter(isInteracted)),
    shuffleCopy(ALL_QUOTES.filter(isInteracted)),
    shuffleCopy(TEACH_EARLY_STORIES.filter(isInteracted)),
  );

  return {
    feed: [...freshFeed, ...interactedFeed],
    freshCount: freshFeed.length,
  };
};
