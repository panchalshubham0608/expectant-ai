import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PARENTING_SCENARIO_BY_ID,
  PARENTING_SCENARIO_ID_SET,
  PARENTING_SCENARIOS,
} from '../../data/parentingMoments';
import {
  getLocalDateKey,
  loadAllInteractedScenarioIds,
  loadCachedDailyScenario,
  loadStoredScenarioIds,
  saveCachedDailyScenario,
  saveStoredScenarioIds,
  type ParentingScenario,
} from '../../models/parentingMoments';
import ParentingCarouselPost from '../parenting/ParentingCarouselPost';

interface DailyParentingCardProps {
  profileId: string;
}

const resolveDailyScenario = (profileId: string, todayKey: string): ParentingScenario => {
  const cached = loadCachedDailyScenario(profileId, PARENTING_SCENARIO_ID_SET);
  if (cached?.date === todayKey) {
    const match = PARENTING_SCENARIO_BY_ID.get(cached.scenarioId);
    if (match) return match;
  }

  const interacted = loadAllInteractedScenarioIds(profileId, PARENTING_SCENARIO_ID_SET);
  const previousId = cached?.scenarioId;

  // Prefer unseen/uninteracted cards first, and avoid repeating yesterday's card back-to-back.
  const freshPool = PARENTING_SCENARIOS.filter(
    (s) => !interacted.has(s.id) && s.id !== previousId,
  );
  const fallbackPool =
    freshPool.length > 0
      ? freshPool
      : PARENTING_SCENARIOS.filter((s) => s.id !== previousId);
  const pool = fallbackPool.length > 0 ? fallbackPool : PARENTING_SCENARIOS;

  return pool[Math.floor(Math.random() * pool.length)];
};

/**
 * Displays one cached Parenting Moment card per local calendar day on Daily Digest
 * during the 3rd trimester, preferring unseen cards on each new day and recording
 * user interactions in localStorage so explored tips rotate toward the end.
 */
export default function DailyParentingCard({ profileId }: DailyParentingCardProps) {
  return <DailyParentingCardInner key={profileId} profileId={profileId} />;
}

function DailyParentingCardInner({ profileId }: DailyParentingCardProps) {
  const navigate = useNavigate();
  const [dailyPick] = useState<{ date: string; scenario: ParentingScenario }>(() => {
    const date = getLocalDateKey();
    return { date, scenario: resolveDailyScenario(profileId, date) };
  });
  const { date: todayKey, scenario } = dailyPick;
  const safeProfileId = encodeURIComponent(profileId.trim());

  // Persist today's selected card in localStorage so reloads keep the same daily card.
  useEffect(() => {
    saveCachedDailyScenario(profileId, todayKey, scenario.id, PARENTING_SCENARIO_ID_SET);
  }, [profileId, todayKey, scenario.id]);

  const [isSaved, setIsSaved] = useState<boolean>(() =>
    loadStoredScenarioIds('saved', profileId, PARENTING_SCENARIO_ID_SET).has(scenario.id),
  );
  const [isPracticed, setIsPracticed] = useState<boolean>(() =>
    loadStoredScenarioIds('practiced', profileId, PARENTING_SCENARIO_ID_SET).has(scenario.id),
  );

  const recordInteraction = (scenarioId: string) => {
    if (!PARENTING_SCENARIO_ID_SET.has(scenarioId)) return;
    const current = loadStoredScenarioIds('interacted', profileId, PARENTING_SCENARIO_ID_SET);
    if (!current.has(scenarioId)) {
      current.add(scenarioId);
      saveStoredScenarioIds('interacted', profileId, current, PARENTING_SCENARIO_ID_SET);
    }
  };

  const handleToggleSave = (scenarioId: string) => {
    if (!PARENTING_SCENARIO_ID_SET.has(scenarioId)) return;
    const current = loadStoredScenarioIds('saved', profileId, PARENTING_SCENARIO_ID_SET);
    if (current.has(scenarioId)) {
      current.delete(scenarioId);
      setIsSaved(false);
    } else {
      current.add(scenarioId);
      setIsSaved(true);
    }
    saveStoredScenarioIds('saved', profileId, current, PARENTING_SCENARIO_ID_SET);
    recordInteraction(scenarioId);
  };

  const handleMarkPracticed = (scenarioId: string) => {
    if (!PARENTING_SCENARIO_ID_SET.has(scenarioId)) return;
    const current = loadStoredScenarioIds('practiced', profileId, PARENTING_SCENARIO_ID_SET);
    if (!current.has(scenarioId)) {
      current.add(scenarioId);
      saveStoredScenarioIds('practiced', profileId, current, PARENTING_SCENARIO_ID_SET);
    }
    setIsPracticed(true);
    recordInteraction(scenarioId);
  };

  const handleAskCompanion = (prompt: string) => {
    recordInteraction(scenario.id);
    navigate(`/profile/${safeProfileId}/journal`, {
      state: { prefillPrompt: prompt.slice(0, 600) },
    });
  };

  return (
    <ParentingCarouselPost
      scenario={scenario}
      eyebrowLabel="Today’s Parenting Moment"
      isSaved={isSaved}
      isPracticed={isPracticed}
      onInteract={recordInteraction}
      onToggleSave={handleToggleSave}
      onMarkPracticed={handleMarkPracticed}
      onAskCompanion={handleAskCompanion}
    />
  );
}
