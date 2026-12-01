export type DeliveryTabId = 'overview' | 'normal' | 'c-section' | 'compare' | 'partner' | 'more';

export type WalkthroughDeckId = 'normal-delivery' | 'c-section-delivery';

export type SlideMotionPreset = 'zoom-in' | 'zoom-out' | 'pan-right' | 'pan-left';

export interface WalkthroughSlide {
  id: string;
  stepNumber: number;
  stageLabel: string;
  title: string;
  durationLabel: string;
  estimatedSeconds: number;
  imageSrc: string;
  imageAlt: string;
  videoFileName: string;
  motionPreset: SlideMotionPreset;
  videoMotionPrompt: string;
  summary: string;
  narration: string;
  highlights: string[];
  partnerTip: string;
}

export interface WalkthroughDeck {
  id: WalkthroughDeckId;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  totalDurationLabel: string;
  accent: 'emerald' | 'sky';
  slides: WalkthroughSlide[];
}

export interface GuideChapterSection {
  heading: string;
  points: string[];
}

export interface GuideChapter {
  id: string;
  tag: string;
  title: string;
  timing?: string;
  summary: string;
  sections: GuideChapterSection[];
  goodToKnow?: string;
  askCompanionPrompt: string;
}

export interface BraxtonVsTrueRow {
  feature: string;
  braxtonHicks: string;
  trueLabor: string;
}

export interface UrgentSign {
  id: string;
  title: string;
  detail: string;
  urgency: 'call-now' | 'go-now';
}

export interface ComparisonRow {
  aspect: string;
  normal: string;
  cSection: string;
}

export type MythDeliveryScope = 'Both' | 'Normal' | 'C-Section';

export interface MythFactItem {
  id: string;
  myth: string;
  fact: string;
  deliveryType: MythDeliveryScope;
}

export interface PartnerPhaseCard {
  id: string;
  phase: string;
  title: string;
  subtitle: string;
  doList: string[];
  sayThis: string[];
  keepHandy: string[];
}

export type CuratedResourceKind = 'official-guide' | 'video-search';

export interface CuratedResource {
  id: string;
  tab: 'overview' | 'normal' | 'c-section' | 'compare';
  kind: CuratedResourceKind;
  title: string;
  source: string;
  description: string;
  url: string;
  formatLabel: string;
}

export interface GlossaryItem {
  term: string;
  category: 'Labor' | 'Medical' | 'C-Section' | 'Newborn' | 'Postpartum';
  definition: string;
}

const ALLOWED_RESOURCE_HOSTS = new Set<string>([
  'www.nhs.uk',
  'nhs.uk',
  'www.youtube.com',
  'youtube.com',
  'youtu.be',
  'www.acog.org',
  'www.mayoclinic.org',
  'my.clevelandclinic.org',
  'www.stanfordchildrens.org',
]);

const ALLOWED_VIDEO_HOSTS = new Set<string>([
  'firebasestorage.googleapis.com',
  'storage.googleapis.com',
]);

const SAFE_VIDEO_FILENAME_REGEX = /^[a-z0-9][a-z0-9-]*\.(?:mp4|webm)$/;

/**
 * Validates curated external resource links against an explicit HTTPS host allow-list.
 */
export const getSafeResourceUrl = (rawUrl: string): string | null => {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    if (!ALLOWED_RESOURCE_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed.toString();
  } catch {
    return null;
  }
};

/**
 * Resolves a pre-generated clip reference from the video manifest to a safe playable URL.
 * Accepts either a safe local filename (served from `public/videos/labor/`) or an HTTPS URL
 * hosted on an allow-listed storage host.
 */
export const resolveSlideVideoUrl = (
  manifestEntry: string | undefined,
  baseUrl: string = import.meta.env.BASE_URL || '/',
): string | null => {
  if (typeof manifestEntry !== 'string') return null;
  const trimmed = manifestEntry.trim();
  if (!trimmed) return null;

  if (SAFE_VIDEO_FILENAME_REGEX.test(trimmed)) {
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    return `${normalizedBase}videos/labor/${trimmed}`;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    if (!ALLOWED_VIDEO_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed.toString();
  } catch {
    return null;
  }
};

export const isSafeVideoFileName = (fileName: string): boolean =>
  SAFE_VIDEO_FILENAME_REGEX.test(fileName.trim());
