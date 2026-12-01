/**
 * One-time CLI generator that animates the cohesive same-theme keyframes in
 * `src/assets/labor/*.jpg` into short MP4 educational clips using Google Veo
 * via the installed `@google/genai` SDK (`ai.models.generateVideos`).
 *
 * Usage examples:
 *   # Preview all 10 clips without calling the API or spending credits:
 *   npx tsx scripts/generate-labor-videos.ts --dry-run
 *
 *   # Generate a single clip to inspect style & quality first:
 *   GEMINI_API_KEY=... npx tsx scripts/generate-labor-videos.ts --clip=normal-01-early --update-manifest
 *
 *   # Generate one full deck (normal or c-section):
 *   GEMINI_API_KEY=... npx tsx scripts/generate-labor-videos.ts --deck=normal --update-manifest
 *
 * Hosting tip:
 *   Each 6s 720p MP4 clip is typically 2–6 MB. Rather than committing all 10 MP4s
 *   to Git (which increases GitHub Pages deploy, Workbox cache, and Android WebView
 *   bundle size), consider uploading them to Firebase Storage and pasting their
 *   HTTPS download URLs into `src/data/laborVideoManifest.ts`.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { LABOR_VIDEO_CLIP_SPECS, type LaborVideoClipSpec } from '../src/data/laborVideoClips';

const DEFAULT_VEO_MODEL = 'veo-3.0-generate-001';
const DEFAULT_DURATION_SECONDS = 6;
const ALLOWED_DURATIONS = new Set([4, 6, 8]);
const POLL_INTERVAL_MS = 10_000;
const MAX_POLL_ATTEMPTS = 60; // 10 minutes per clip safety cap
const SAFE_MODEL_REGEX = /^[a-zA-Z0-9._-]{3,100}$/;
const SAFE_FILENAME_REGEX = /^[a-z0-9][a-z0-9-]*\.(?:jpg|jpeg|png|mp4|webm)$/;

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(SCRIPT_DIR, '..');
const KEYFRAMES_DIR = path.resolve(PROJECT_ROOT, 'src', 'assets', 'labor');
const DEFAULT_OUT_DIR = path.resolve(PROJECT_ROOT, 'public', 'videos', 'labor');
const MANIFEST_PATH = path.resolve(PROJECT_ROOT, 'src', 'data', 'laborVideoManifest.ts');

interface CliOptions {
  dryRun: boolean;
  force: boolean;
  updateManifest: boolean;
  deck: 'all' | 'normal' | 'c-section';
  clipId: string | null;
  model: string;
  durationSeconds: number;
  outDir: string;
}

const redactSecrets = (message: string, secrets: readonly string[] = []): string => {
  let sanitized = message;
  for (const secret of secrets) {
    if (secret && secret.length >= 6) {
      sanitized = sanitized.split(secret).join('[REDACTED]');
    }
  }
  return sanitized
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED]')
    .replace(/([?&](?:key|api_key|apiKey|token)=)[^&\s]+/gi, '$1[REDACTED]');
};

const assertInsideProjectRoot = (targetPath: string, label: string): string => {
  const resolved = path.resolve(targetPath);
  const rootWithSep = PROJECT_ROOT.endsWith(path.sep) ? PROJECT_ROOT : `${PROJECT_ROOT}${path.sep}`;
  if (!resolved.startsWith(rootWithSep)) {
    throw new Error(`${label} must resolve inside the repository root.`);
  }
  return resolved;
};

const resolveSafeChildFile = (dir: string, fileName: string, label: string): string => {
  const baseName = path.basename(fileName);
  if (baseName !== fileName || !SAFE_FILENAME_REGEX.test(baseName)) {
    throw new Error(`Invalid ${label} filename: "${fileName}".`);
  }
  const resolvedDir = assertInsideProjectRoot(dir, `${label} directory`);
  const resolvedFile = path.resolve(resolvedDir, baseName);
  if (!resolvedFile.startsWith(`${resolvedDir}${path.sep}`)) {
    throw new Error(`${label} path escapes target directory.`);
  }
  return resolvedFile;
};

const readFlagValue = (argv: readonly string[], name: string): string | undefined => {
  const prefix = `--${name}=`;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith(prefix)) return arg.slice(prefix.length).trim();
    if (arg === `--${name}` && i + 1 < argv.length) return argv[i + 1].trim();
  }
  return undefined;
};

const parseCliOptions = (
  argv: readonly string[] = process.argv.slice(2),
  env: NodeJS.ProcessEnv = process.env,
): CliOptions => {
  const dryRun = argv.includes('--dry-run');
  const force = argv.includes('--force');
  const updateManifest = argv.includes('--update-manifest');

  const rawDeck = readFlagValue(argv, 'deck') ?? 'all';
  if (rawDeck !== 'all' && rawDeck !== 'normal' && rawDeck !== 'c-section') {
    throw new Error(`Invalid --deck value "${rawDeck}". Expected "all", "normal", or "c-section".`);
  }

  const clipId = readFlagValue(argv, 'clip') ?? null;

  const model = readFlagValue(argv, 'model') ?? env.VEO_MODEL?.trim() ?? DEFAULT_VEO_MODEL;
  if (!SAFE_MODEL_REGEX.test(model)) {
    throw new Error(`Invalid --model identifier "${model}".`);
  }

  const rawDuration = readFlagValue(argv, 'duration');
  const durationSeconds = rawDuration
    ? Number.parseInt(rawDuration, 10)
    : DEFAULT_DURATION_SECONDS;
  if (!ALLOWED_DURATIONS.has(durationSeconds)) {
    throw new Error(`Invalid --duration "${rawDuration}". Supported values: 4, 6, or 8 seconds.`);
  }

  const rawOutDir = readFlagValue(argv, 'out-dir');
  const outDir = rawOutDir
    ? assertInsideProjectRoot(path.resolve(PROJECT_ROOT, rawOutDir), '--out-dir')
    : DEFAULT_OUT_DIR;

  return {
    dryRun,
    force,
    updateManifest,
    deck: rawDeck,
    clipId,
    model,
    durationSeconds,
    outDir,
  };
};

const fileExists = async (filePath: string): Promise<boolean> => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const selectClips = (options: CliOptions): LaborVideoClipSpec[] => {
  let clips = [...LABOR_VIDEO_CLIP_SPECS];
  if (options.deck !== 'all') {
    clips = clips.filter((clip) => clip.deckSlug === options.deck);
  }
  if (options.clipId) {
    clips = clips.filter((clip) => clip.id === options.clipId);
    if (clips.length === 0) {
      const validIds = LABOR_VIDEO_CLIP_SPECS.map((c) => c.id).join(', ');
      throw new Error(`Unknown --clip "${options.clipId}". Valid IDs: ${validIds}`);
    }
  }
  return clips;
};

const writeVideoManifest = async (outDir: string): Promise<void> => {
  const entries: [string, string][] = [];
  for (const clip of LABOR_VIDEO_CLIP_SPECS) {
    const outPath = resolveSafeChildFile(outDir, clip.videoFileName, 'video output');
    if (await fileExists(outPath)) {
      entries.push([clip.id, clip.videoFileName]);
    }
  }

  const body =
    entries.length === 0
      ? '{}'
      : `{\n${entries.map(([id, file]) => `  ${JSON.stringify(id)}: ${JSON.stringify(file)},`).join('\n')}\n}`;

  const content = `/**
 * Manifest mapping walkthrough slide IDs (e.g., "normal-01-early") to pre-generated
 * video clip references.
 *
 * Each entry may be either:
 * - A safe filename under \`public/videos/labor/\` (e.g., \`"normal-01-early.mp4"\`), or
 * - An HTTPS URL hosted on Firebase Storage / Google Cloud Storage.
 *
 * Slides omitted from this manifest automatically play as animated, narrated
 * illustrated walkthroughs using the cohesive keyframes in \`src/assets/labor/\`
 * with zero extra network requests or 404s.
 *
 * Run \`npx tsx scripts/generate-labor-videos.ts --update-manifest\` to generate
 * Veo video clips conditioned on those keyframes and populate this file.
 */
export const LABOR_VIDEO_MANIFEST: Readonly<Partial<Record<string, string>>> = ${body};
`;

  const safeManifest = assertInsideProjectRoot(MANIFEST_PATH, 'manifest');
  await fs.writeFile(safeManifest, content, 'utf8');
  console.log(`📝 Updated src/data/laborVideoManifest.ts with ${entries.length} clip(s).`);
};

const generateSingleClip = async (
  ai: GoogleGenAI,
  clip: LaborVideoClipSpec,
  options: CliOptions,
): Promise<'generated' | 'skipped'> => {
  const keyframePath = resolveSafeChildFile(KEYFRAMES_DIR, clip.keyframeFileName, 'keyframe');
  const outPath = resolveSafeChildFile(options.outDir, clip.videoFileName, 'video output');

  if (!options.force && (await fileExists(outPath))) {
    console.log(`⏭️  [Skip] ${clip.id} already exists at ${path.relative(PROJECT_ROOT, outPath)}`);
    return 'skipped';
  }

  const imageBuffer = await fs.readFile(keyframePath);
  const imageBytes = imageBuffer.toString('base64');

  console.log(`🎬 [Start] Generating ${clip.id} ("${clip.title}") via ${options.model}...`);

  let operation = await ai.models.generateVideos({
    model: options.model,
    source: {
      prompt: clip.motionPrompt,
      image: {
        imageBytes,
        mimeType: 'image/jpeg',
      },
    },
    config: {
      numberOfVideos: 1,
      aspectRatio: '16:9',
      resolution: '720p',
      durationSeconds: options.durationSeconds,
      negativePrompt:
        'text, captions, watermark, logo, blood, graphic surgery, distorted faces, extra fingers, flashing lights',
    },
  });

  let attempts = 0;
  while (!operation.done) {
    attempts += 1;
    if (attempts > MAX_POLL_ATTEMPTS) {
      throw new Error(`Timed out waiting for Veo operation on clip "${clip.id}".`);
    }
    await sleep(POLL_INTERVAL_MS);
    operation = await ai.operations.getVideosOperation({ operation });
    console.log(`   … polling ${clip.id} (attempt ${attempts}/${MAX_POLL_ATTEMPTS})`);
  }

  if (operation.error) {
    throw new Error(`Veo operation failed for "${clip.id}".`);
  }

  const generatedVideo = operation.response?.generatedVideos?.[0]?.video;
  if (!generatedVideo) {
    const filteredCount = operation.response?.raiMediaFilteredCount ?? 0;
    throw new Error(
      filteredCount > 0
        ? `Clip "${clip.id}" was filtered by safety policies (${filteredCount}). Try softening its motion prompt.`
        : `No video payload returned for clip "${clip.id}".`,
    );
  }

  if (generatedVideo.videoBytes) {
    const videoBuffer = Buffer.from(generatedVideo.videoBytes, 'base64');
    await fs.writeFile(outPath, videoBuffer);
  } else {
    await ai.files.download({
      file: generatedVideo,
      downloadPath: outPath,
    });
  }

  const stats = await fs.stat(outPath);
  const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(
    `✅ [Done] Saved ${clip.id} -> ${path.relative(PROJECT_ROOT, outPath)} (${sizeMb} MB)`,
  );
  return 'generated';
};

async function main(): Promise<void> {
  const options = parseCliOptions();
  const clips = selectClips(options);

  console.log(
    `Labor & Delivery Veo Video Generator — ${clips.length} clip(s), model=${options.model}, duration=${options.durationSeconds}s, outDir=${path.relative(PROJECT_ROOT, options.outDir)}`,
  );

  if (options.dryRun) {
    console.log('⚠️  DRY RUN MODE — verifying keyframes without calling Veo:\n');
    for (const clip of clips) {
      const keyframePath = resolveSafeChildFile(KEYFRAMES_DIR, clip.keyframeFileName, 'keyframe');
      const outPath = resolveSafeChildFile(options.outDir, clip.videoFileName, 'video output');
      const hasKeyframe = await fileExists(keyframePath);
      const hasVideo = await fileExists(outPath);
      console.log(
        `• ${clip.id} [${clip.deckSlug}] — keyframe: ${hasKeyframe ? 'OK' : 'MISSING'} (${clip.keyframeFileName}), output: ${hasVideo ? 'EXISTS' : 'pending'} -> ${path.relative(PROJECT_ROOT, outPath)}`,
      );
      if (!hasKeyframe) {
        throw new Error(`Missing keyframe file: ${path.relative(PROJECT_ROOT, keyframePath)}`);
      }
    }
    console.log('\nDry run passed. Re-run without --dry-run and with GEMINI_API_KEY set to render.');
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim() || process.env.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'Missing GEMINI_API_KEY (or VITE_GEMINI_API_KEY). Pass it in the environment to run Veo generation.',
    );
  }

  await fs.mkdir(options.outDir, { recursive: true });
  const ai = new GoogleGenAI({ apiKey });

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const clip of clips) {
    try {
      const result = await generateSingleClip(ai, clip, options);
      if (result === 'generated') generated += 1;
      else skipped += 1;
    } catch (error: unknown) {
      failed += 1;
      const rawMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`❌ [Failed] ${clip.id}: ${redactSecrets(rawMessage, [apiKey])}`);
    }
  }

  if (options.updateManifest) {
    if (options.outDir !== DEFAULT_OUT_DIR) {
      console.log(
        'ℹ️  Skipping --update-manifest because a custom --out-dir was specified. Upload clips to Firebase Storage and update src/data/laborVideoManifest.ts with their HTTPS URLs.',
      );
    } else {
      await writeVideoManifest(options.outDir);
    }
  }

  console.log(
    `\nSummary: generated=${generated}, skipped=${skipped}, failed=${failed}.`,
  );
  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  const rawMessage = error instanceof Error ? error.message : 'Unknown error';
  console.error('Fatal error:', redactSecrets(rawMessage));
  process.exit(1);
});
