import type { WalkthroughDeckId } from '../models/laborDelivery';

export interface LaborVideoClipSpec {
  id: string;
  deckId: WalkthroughDeckId;
  deckSlug: 'normal' | 'c-section';
  title: string;
  keyframeFileName: string;
  videoFileName: string;
  motionPrompt: string;
}

const SHARED_VIDEO_STYLE_GUARD =
  'Maintain the exact warm watercolor-and-gouache editorial storybook illustration style, soft ink linework, warm cream-sage-teal-amber lighting, and exact character appearances from the starting frame. Gentle, subtle, smooth cinematic motion only. No morphing faces, no extra fingers, no text overlays, no graphic medical imagery.';

export const LABOR_VIDEO_CLIP_SPECS: readonly LaborVideoClipSpec[] = [
  {
    id: 'normal-01-early',
    deckId: 'normal-delivery',
    deckSlug: 'normal',
    title: 'Early Signs & Preparing at Home',
    keyframeFileName: 'normal-01-early.jpg',
    videoFileName: 'normal-01-early.mp4',
    motionPrompt: `Slow gentle zoom-in. The expectant mother subtly sways and takes a slow calming breath while seated on the birthing ball. Her partner smiles warmly, gently patting her shoulder while checking the timer on his phone. Soft steam rises slowly from the mug of tea, and dappled morning sunlight shifts gently through the window curtains. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'normal-02-active',
    deckId: 'normal-delivery',
    deckSlug: 'normal',
    title: 'Active Labor & Hospital Support',
    keyframeFileName: 'normal-02-active.jpg',
    videoFileName: 'normal-02-active.mp4',
    motionPrompt: `Subtle slow horizontal camera drift. The expectant mother and her partner sway gently together in a comforting embrace during a contraction as he softly rubs her shoulder. The smiling midwife stands calmly nearby, nodding reassuringly and glancing down at her clipboard. Warm bedside lamp light glows steadily while sheer curtains stir softly. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'normal-03-comfort',
    deckId: 'normal-delivery',
    deckSlug: 'normal',
    title: 'Transition, Breathing & Pain Relief',
    keyframeFileName: 'normal-03-comfort.jpg',
    videoFileName: 'normal-03-comfort.mp4',
    motionPrompt: `Very slow serene camera push-in. The mother rests on plush pillows with her eyes gently closed, chest rising and falling slowly with deep paced breathing as the delicate translucent pastel breath-swirl drifts gracefully across the warm air. Her partner holds her hand softly and nods in steady rhythm. Warm golden evening lamp glow. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'normal-04-birth',
    deckId: 'normal-delivery',
    deckSlug: 'normal',
    title: 'Pushing & Meeting Your Baby',
    keyframeFileName: 'normal-04-birth.jpg',
    videoFileName: 'normal-04-birth.mp4',
    motionPrompt: `Gentle warm camera push-in. The smiling midwife smoothly brings the tiny swaddled newborn closer toward the radiant, happy-tearful mother's outstretched hands. The loving partner leans closer beside his wife, blinking happily and beaming with joy. Soft warm golden sparkles shimmer gently around the baby blanket. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'normal-05-golden-hour',
    deckId: 'normal-delivery',
    deckSlug: 'normal',
    title: 'The Placenta & Golden Hour',
    keyframeFileName: 'normal-05-golden-hour.jpg',
    videoFileName: 'normal-05-golden-hour.mp4',
    motionPrompt: `Slow peaceful pull-back. The mother gently strokes the knitted blanket over her peacefully sleeping newborn resting on her chest as the baby breathes softly. Her partner leans gently close beside her, smiling tenderly. Warm golden morning sunbeams softly brighten through the sheer hospital curtains. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'csection-01-prep',
    deckId: 'c-section-delivery',
    deckSlug: 'c-section',
    title: 'Calm Pre-Op Preparation',
    keyframeFileName: 'csection-01-prep.jpg',
    videoFileName: 'csection-01-prep.mp4',
    motionPrompt: `Slow steady push-in. The friendly doctor nods calmly and gestures gently toward her clipboard while explaining the plan. The expectant mother smiles with reassurance and glances lovingly at her partner in blue scrubs, who gently squeezes her hand. Soft warm sunlight filters steadily through the pastel curtains. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'csection-02-anesthesia',
    deckId: 'c-section-delivery',
    deckSlug: 'c-section',
    title: 'Anesthesia & Staying Comfortable',
    keyframeFileName: 'csection-02-anesthesia.jpg',
    videoFileName: 'csection-02-anesthesia.mp4',
    motionPrompt: `Subtle slow pan-right. The expectant mother sits calmly hugging her plush pillow, shoulders softening slightly as she takes a slow, steady breath with eyes peacefully closed. The kind nurse standing directly in front of her offers a gentle reassuring nod while steadying her forearms. Serene soft lighting. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'csection-03-or',
    deckId: 'c-section-delivery',
    deckSlug: 'c-section',
    title: 'Inside the Operating Room',
    keyframeFileName: 'csection-03-or.jpg',
    videoFileName: 'csection-03-or.mp4',
    motionPrompt: `Calm, steady subtle push-in at the head of the bed. On the left side of the teal drape screen, the partner gently holds and squeezes the awake, smiling mother's hand while speaking softly and reassuringly. The mother blinks warmly and smiles back. In the soft background, the friendly anesthesiologist calmly checks the softly glowing monitors. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'csection-04-meeting',
    deckId: 'c-section-delivery',
    deckSlug: 'c-section',
    title: 'Hearing the First Cry & Meeting Baby',
    keyframeFileName: 'csection-04-meeting.jpg',
    videoFileName: 'csection-04-meeting.mp4',
    motionPrompt: `Tender, ultra-slow cinematic zoom-in. The father in blue scrubs gently rocks the tiny swaddled sleeping newborn just beside the radiant mother's cheek. The awake mother smiles softly through happy tears, gazing lovingly at her baby beneath the warm golden glow. Subtle serene movement only. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
  {
    id: 'csection-05-recovery',
    deckId: 'c-section-delivery',
    deckSlug: 'c-section',
    title: 'Supported Recovery & First Days',
    keyframeFileName: 'csection-05-recovery.jpg',
    videoFileName: 'csection-05-recovery.mp4',
    motionPrompt: `Slow peaceful camera pull-back. The mother rests comfortably propped on pillows cradling her sleeping newborn on the nursing pillow, gently swaying a fraction as she gazes down lovingly. Her partner smiles warmly while offering her the glass of water. Gentle golden afternoon light illuminates the quiet recovery room. ${SHARED_VIDEO_STYLE_GUARD}`,
  },
] as const;

export const LABOR_VIDEO_CLIP_BY_ID: Readonly<Record<string, LaborVideoClipSpec>> =
  Object.fromEntries(LABOR_VIDEO_CLIP_SPECS.map((spec) => [spec.id, spec]));
