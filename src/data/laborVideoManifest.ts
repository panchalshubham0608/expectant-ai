/**
 * Manifest mapping walkthrough slide IDs (e.g., "normal-01-early") to pre-generated
 * video clip references.
 *
 * Each entry may be either:
 * - A safe filename under `public/videos/labor/` (e.g., `"normal-01-early.mp4"`), or
 * - An HTTPS URL hosted on Firebase Storage / Google Cloud Storage.
 *
 * Slides omitted from this manifest automatically play as animated, narrated
 * illustrated walkthroughs using the cohesive keyframes in `src/assets/labor/`
 * with zero extra network requests or 404s.
 *
 * Run `npx tsx scripts/generate-labor-videos.ts --update-manifest` to generate
 * Veo video clips conditioned on those keyframes and populate this file.
 */
export const LABOR_VIDEO_MANIFEST: Readonly<Partial<Record<string, string>>> = {};
