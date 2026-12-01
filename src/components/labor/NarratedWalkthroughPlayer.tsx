import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Film,
  HeartHandshake,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LABOR_VIDEO_MANIFEST } from '../../data/laborVideoManifest';
import {
  resolveSlideVideoUrl,
  type SlideMotionPreset,
  type WalkthroughDeck,
} from '../../models/laborDelivery';

interface NarratedWalkthroughPlayerProps {
  deck: WalkthroughDeck;
  initialSlideIndex?: number;
}

const SPEED_OPTIONS = [0.85, 1, 1.15] as const;
type PlaybackSpeed = (typeof SPEED_OPTIONS)[number];

/** Base speech rate kept gently below 1.0 for a calm, unhurried maternal cadence. */
const CALM_BASE_SPEECH_RATE = 0.87;
const CALM_SPEECH_PITCH = 1.02;
const CALM_SPEECH_VOLUME = 0.88;
const SENTENCE_PAUSE_MS = 380;

const MOTION_KEYFRAME_NAME: Record<SlideMotionPreset, string> = {
  'zoom-in': 'labor-ken-burns-zoom-in',
  'zoom-out': 'labor-ken-burns-zoom-out',
  'pan-right': 'labor-ken-burns-pan-right',
  'pan-left': 'labor-ken-burns-pan-left',
};

const SOFT_FEMALE_VOICE_TOKENS = new Set([
  'ava',
  'zoe',
  'serena',
  'veena',
  'neerja',
  'swara',
  'lekha',
  'sangeeta',
  'isha',
  'tara',
  'priya',
  'meera',
  'kavya',
  'ananya',
  'kiara',
  'aditi',
  'raveena',
  'heera',
  'kalpana',
  'aria',
  'jenny',
  'sonia',
  'emma',
  'libby',
  'clara',
  'maisie',
  'samantha',
  'karen',
  'moira',
  'tessa',
  'allison',
  'victoria',
  'fiona',
  'kate',
  'stephanie',
  'joanna',
  'salli',
  'kendra',
  'susan',
  'heather',
  'female',
  'woman',
]);

const MALE_VOICE_TOKENS = new Set([
  'rishi',
  'neel',
  'hemant',
  'madhur',
  'prabhat',
  'ravi',
  'amit',
  'raj',
  'kunal',
  'daniel',
  'alex',
  'aaron',
  'fred',
  'oliver',
  'thomas',
  'david',
  'mark',
  'james',
  'guy',
  'christopher',
  'eric',
  'steffan',
  'ryan',
  'george',
  'arthur',
  'martin',
  'gordon',
  'lee',
  'malcolm',
  'bruce',
  'ralph',
  'tom',
  'male',
  'man',
]);

const NOVELTY_VOICE_PHRASES = [
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'eddy',
  'flo',
  'good news',
  'grandma',
  'grandpa',
  'jester',
  'junior',
  'kathy',
  'organ',
  'reed',
  'rocko',
  'sandy',
  'shelley',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
  'espeak',
];

const isNoveltyVoice = (voice: SpeechSynthesisVoice): boolean => {
  const id = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  return NOVELTY_VOICE_PHRASES.some((phrase) => id.includes(phrase));
};

const scoreVoiceForCalmNarration = (voice: SpeechSynthesisVoice): number => {
  const id = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  const tokens = id.split(/[^a-z0-9]+/).filter(Boolean);
  let score = 0;

  if (isNoveltyVoice(voice)) {
    score -= 140;
  }
  if (tokens.some((token) => SOFT_FEMALE_VOICE_TOKENS.has(token))) {
    score += 45;
  }
  if (tokens.includes('female')) {
    score += 25;
  }
  if (tokens.some((token) => MALE_VOICE_TOKENS.has(token))) {
    score -= 75;
  }
  if (id.includes('google uk english female')) {
    score += 35;
  } else if (id.includes('google')) {
    score += 10;
  }
  if (
    id.includes('natural') ||
    id.includes('neural') ||
    id.includes('premium') ||
    id.includes('enhanced') ||
    id.includes('wavenet') ||
    id.includes('studio')
  ) {
    score += 35;
  }
  if (id.includes('compact')) {
    score -= 15;
  }

  const normalizedLang = voice.lang.toLowerCase().replace(/_/g, '-');
  if (normalizedLang === 'en-in' || normalizedLang === 'en-gb' || normalizedLang === 'en-us') {
    score += 8;
  }

  return score;
};

const getRankedCalmEnglishVoices = (voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] => {
  const englishVoices = voices.filter((voice) =>
    voice.lang.toLowerCase().replace(/_/g, '-').startsWith('en'),
  );
  const nonNovelty = englishVoices.filter((voice) => !isNoveltyVoice(voice));
  const pool = nonNovelty.length > 0 ? nonNovelty : englishVoices.length > 0 ? englishVoices : voices;

  return [...pool].sort((a, b) => scoreVoiceForCalmNarration(b) - scoreVoiceForCalmNarration(a));
};

const splitNarrationSentences = (text: string): string[] => {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  // Keep sentences cohesive for natural breathing pauses between utterances
  const rawParts = normalized.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
  if (!rawParts) return [normalized];
  return rawParts.map((part) => part.trim()).filter(Boolean);
};

const formatVoiceLabel = (voice: SpeechSynthesisVoice): string => {
  const cleanName = voice.name.replace(/^Microsoft\s+/i, '').replace(/\s+Online\s+\(Natural\)/i, ' · Natural');
  return `${cleanName} (${voice.lang})`;
};

export default function NarratedWalkthroughPlayer({
  deck,
  initialSlideIndex = 0,
}: NarratedWalkthroughPlayerProps) {
  const safeInitialIndex = Math.min(Math.max(initialSlideIndex, 0), deck.slides.length - 1);
  const [activeIndex, setActiveIndex] = useState(safeInitialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const [progress, setProgress] = useState(0);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [showVoicePicker, setShowVoicePicker] = useState(false);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [playbackEpoch, setPlaybackEpoch] = useState(0);
  const [failedVideoIds, setFailedVideoIds] = useState<Record<string, true>>({});
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    return window.speechSynthesis.getVoices();
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const playbackRunIdRef = useRef(0);
  const progressIntervalRef = useRef<number | null>(null);
  const pauseTimeoutRef = useRef<number | null>(null);

  const isSpeechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const currentSlide = deck.slides[activeIndex] ?? deck.slides[0];

  const narrationSentences = useMemo(
    () => splitNarrationSentences(currentSlide.narration),
    [currentSlide.narration],
  );

  const rankedVoices = useMemo(() => getRankedCalmEnglishVoices(voices), [voices]);

  const activeVoice = useMemo(() => {
    if (rankedVoices.length === 0) return null;
    if (selectedVoiceURI) {
      const explicit = rankedVoices.find((voice) => voice.voiceURI === selectedVoiceURI);
      if (explicit) return explicit;
    }
    return rankedVoices[0] ?? null;
  }, [rankedVoices, selectedVoiceURI]);

  const resolvedVideoUrl = useMemo(() => {
    if (failedVideoIds[currentSlide.id]) return null;
    return resolveSlideVideoUrl(LABOR_VIDEO_MANIFEST[currentSlide.id]);
  }, [currentSlide.id, failedVideoIds]);

  const stopPlaybackMedia = useCallback(() => {
    playbackRunIdRef.current += 1;
    activeUtteranceRef.current = null;

    if (progressIntervalRef.current !== null) {
      window.clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    if (pauseTimeoutRef.current !== null) {
      window.clearTimeout(pauseTimeoutRef.current);
      pauseTimeoutRef.current = null;
    }
    if (isSpeechSupported) {
      window.speechSynthesis.cancel();
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }, [isSpeechSupported]);

  useEffect(() => {
    if (!isSpeechSupported) return;
    const handleVoicesChanged = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
    };
  }, [isSpeechSupported]);

  useEffect(() => {
    return () => {
      stopPlaybackMedia();
    };
  }, [stopPlaybackMedia]);

  useEffect(() => {
    if (!isPlaying) {
      stopPlaybackMedia();
      return;
    }

    stopPlaybackMedia();
    const runId = playbackRunIdRef.current;
    const sentences = narrationSentences.length > 0 ? narrationSentences : [currentSlide.summary];
    const effectiveDurationMs = Math.max(
      7000,
      Math.round((currentSlide.estimatedSeconds * 1000) / (playbackSpeed * CALM_BASE_SPEECH_RATE)),
    );
    const startedAt = Date.now();

    const advanceSlide = () => {
      if (playbackRunIdRef.current !== runId) return;
      if (activeIndex < deck.slides.length - 1) {
        setProgress(0);
        setActiveSentenceIdx(0);
        setActiveIndex((prev) => Math.min(prev + 1, deck.slides.length - 1));
      } else {
        setProgress(100);
        setIsPlaying(false);
      }
    };

    if (videoRef.current && resolvedVideoUrl) {
      videoRef.current.playbackRate = playbackSpeed;
      videoRef.current.play().catch(() => {
        // Ignore browser autoplay restrictions; narration/timer continues cleanly.
      });
    }

    if (isSpeechSupported && !isMuted) {
      const latestVoices =
        voices.length > 0 ? voices : getRankedCalmEnglishVoices(window.speechSynthesis.getVoices());
      const chosenVoice =
        activeVoice ?? getRankedCalmEnglishVoices(latestVoices)[0] ?? null;

      const speakSentence = (sentenceIndex: number) => {
        if (playbackRunIdRef.current !== runId) return;
        const text = sentences[sentenceIndex];
        if (!text) {
          setProgress(100);
          pauseTimeoutRef.current = window.setTimeout(advanceSlide, 500);
          return;
        }

        setActiveSentenceIdx(sentenceIndex);
        const startPercent = Math.round((sentenceIndex / sentences.length) * 100);
        const endPercent = Math.min(99, Math.round(((sentenceIndex + 1) / sentences.length) * 100));
        const sentenceStartedAt = Date.now();
        const estimatedSentenceMs = Math.max(
          1800,
          Math.round((text.length / 13) * (1000 / (CALM_BASE_SPEECH_RATE * playbackSpeed))),
        );

        if (progressIntervalRef.current !== null) {
          window.clearInterval(progressIntervalRef.current);
        }
        progressIntervalRef.current = window.setInterval(() => {
          if (playbackRunIdRef.current !== runId) return;
          const fraction = Math.min(0.95, (Date.now() - sentenceStartedAt) / estimatedSentenceMs);
          setProgress(Math.round(startPercent + (endPercent - startPercent) * fraction));
        }, 180);

        // Replace em-dashes with brief soft comma pauses for gentler cadence
        const gentleText = text.replace(/\s*—\s*/g, ', ');
        const utterance = new SpeechSynthesisUtterance(gentleText);
        activeUtteranceRef.current = utterance;

        if (chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang;
        } else {
          utterance.lang = 'en-GB';
        }
        utterance.rate = Math.min(1.2, Math.max(0.68, CALM_BASE_SPEECH_RATE * playbackSpeed));
        utterance.pitch = CALM_SPEECH_PITCH;
        utterance.volume = CALM_SPEECH_VOLUME;

        const moveNext = () => {
          if (playbackRunIdRef.current !== runId) return;
          activeUtteranceRef.current = null;
          if (sentenceIndex + 1 >= sentences.length) {
            setProgress(100);
            pauseTimeoutRef.current = window.setTimeout(advanceSlide, 550);
            return;
          }
          setProgress(endPercent);
          const pauseMs = Math.round(SENTENCE_PAUSE_MS / playbackSpeed);
          pauseTimeoutRef.current = window.setTimeout(() => {
            speakSentence(sentenceIndex + 1);
          }, pauseMs);
        };

        utterance.onend = moveNext;
        utterance.onerror = (event) => {
          if (playbackRunIdRef.current !== runId) return;
          if (event.error === 'canceled' || event.error === 'interrupted') return;
          moveNext();
        };

        window.speechSynthesis.speak(utterance);
      };

      speakSentence(0);
    } else {
      progressIntervalRef.current = window.setInterval(() => {
        if (playbackRunIdRef.current !== runId) return;
        const elapsed = Date.now() - startedAt;
        const ratio = Math.min(0.99, elapsed / effectiveDurationMs);
        setProgress(Math.round(ratio * 100));
        setActiveSentenceIdx(Math.min(sentences.length - 1, Math.floor(ratio * sentences.length)));
      }, 200);

      pauseTimeoutRef.current = window.setTimeout(advanceSlide, effectiveDurationMs);
    }

    return () => {
      stopPlaybackMedia();
    };
  }, [
    activeIndex,
    activeVoice,
    currentSlide.estimatedSeconds,
    currentSlide.summary,
    deck.slides.length,
    isMuted,
    isPlaying,
    isSpeechSupported,
    narrationSentences,
    playbackEpoch,
    playbackSpeed,
    resolvedVideoUrl,
    stopPlaybackMedia,
    voices,
  ]);

  const handleSelectSlide = (nextIndex: number) => {
    const clamped = Math.min(Math.max(nextIndex, 0), deck.slides.length - 1);
    stopPlaybackMedia();
    setActiveIndex(clamped);
    setActiveSentenceIdx(0);
    setProgress(0);
    setPlaybackEpoch((epoch) => epoch + 1);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  };

  const handleTogglePlay = () => {
    if (!isPlaying && progress >= 100 && activeIndex === deck.slides.length - 1) {
      setActiveIndex(0);
      setActiveSentenceIdx(0);
      setProgress(0);
      setPlaybackEpoch((epoch) => epoch + 1);
      setIsPlaying(true);
      return;
    }
    if (!isPlaying) {
      setActiveSentenceIdx(0);
      setProgress(0);
      setPlaybackEpoch((epoch) => epoch + 1);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleReplaySlide = () => {
    stopPlaybackMedia();
    setActiveSentenceIdx(0);
    setProgress(0);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
    setPlaybackEpoch((epoch) => epoch + 1);
    setIsPlaying(true);
  };

  const handleCycleSpeed = () => {
    const currentIdx = SPEED_OPTIONS.indexOf(playbackSpeed);
    const nextSpeed = SPEED_OPTIONS[(currentIdx + 1) % SPEED_OPTIONS.length];
    setPlaybackSpeed(nextSpeed);
    if (isPlaying) {
      setActiveSentenceIdx(0);
      setProgress(0);
      setPlaybackEpoch((epoch) => epoch + 1);
    }
  };

  const handleVoiceChange = (nextVoiceURI: string) => {
    setSelectedVoiceURI(nextVoiceURI);
    if (isPlaying && !isMuted) {
      setActiveSentenceIdx(0);
      setProgress(0);
      setPlaybackEpoch((epoch) => epoch + 1);
    }
  };

  const isSky = deck.accent === 'sky';
  const accentPillClass = isSky
    ? 'bg-sky-100 text-sky-800 ring-1 ring-sky-200/80'
    : 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/80';
  const accentBarClass = isSky ? 'bg-sky-400' : 'bg-emerald-400';
  const accentBtnClass = isSky
    ? 'bg-sky-600 hover:bg-sky-700 text-white'
    : 'bg-emerald-600 hover:bg-emerald-700 text-white';
  const accentThumbActive = isSky
    ? 'ring-2 ring-sky-500 ring-offset-1 opacity-100'
    : 'ring-2 ring-emerald-500 ring-offset-1 opacity-100';
  const accentPartnerBox = isSky
    ? 'bg-sky-50/80 ring-1 ring-sky-100 text-sky-900'
    : 'bg-amber-50/80 ring-1 ring-amber-100 text-amber-950';
  const accentPartnerIcon = isSky ? 'text-sky-600' : 'text-amber-600';

  const motionDurationSec = Math.max(
    12,
    Math.round(currentSlide.estimatedSeconds / (playbackSpeed * CALM_BASE_SPEECH_RATE)),
  );
  const liveCaptionText = isPlaying
    ? (narrationSentences[activeSentenceIdx] ?? currentSlide.summary)
    : currentSlide.summary;

  return (
    <section
      aria-label={deck.title}
      className="overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-gray-200/80"
    >
      {/* Deck Heading */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-3 pt-5">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${accentPillClass}`}
          >
            {resolvedVideoUrl ? <Film size={12} /> : <Sparkles size={12} />}
            <span>
              {resolvedVideoUrl ? 'Pre-generated AI Video' : 'Narrated Storyboard'} · {deck.badge}
            </span>
          </span>
          <h2 className="mt-1.5 text-lg font-bold tracking-tight text-gray-900">{deck.title}</h2>
          <p className="text-xs leading-relaxed text-gray-500">{deck.subtitle}</p>
        </div>
      </div>

      {/* 16:9 Cinema Frame */}
      <div className="relative mx-4 overflow-hidden rounded-2xl bg-slate-900 shadow-inner">
        <div className="relative aspect-video w-full overflow-hidden">
          {resolvedVideoUrl ? (
            <video
              key={`${currentSlide.id}-video`}
              ref={videoRef}
              src={resolvedVideoUrl}
              poster={currentSlide.imageSrc}
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => {
                setFailedVideoIds((prev) => ({ ...prev, [currentSlide.id]: true }));
              }}
              className="h-full w-full object-cover"
              aria-label={currentSlide.imageAlt}
            />
          ) : (
            <img
              key={`${currentSlide.id}-${playbackEpoch}`}
              src={currentSlide.imageSrc}
              alt={currentSlide.imageAlt}
              className="labor-motion-safe h-full w-full object-cover will-change-transform"
              style={
                isPlaying
                  ? {
                      animationName: MOTION_KEYFRAME_NAME[currentSlide.motionPreset],
                      animationDuration: `${motionDurationSec}s`,
                      animationTimingFunction: 'ease-in-out',
                      animationFillMode: 'forwards',
                      animationPlayState: 'running',
                    }
                  : undefined
              }
            />
          )}

          {/* Top Chapter Progress Bars */}
          <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/55 via-black/20 to-transparent px-3 pb-6 pt-2.5">
            <div className="flex gap-1">
              {deck.slides.map((slide, idx) => {
                const widthPercent =
                  idx < activeIndex ? 100 : idx === activeIndex ? progress : 0;
                return (
                  <div
                    key={slide.id}
                    className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-200 ${accentBarClass}`}
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-white/95">
              <span className="truncate rounded-full bg-black/40 px-2.5 py-0.5 backdrop-blur-xs">
                {currentSlide.stageLabel}
              </span>
              <span className="shrink-0 rounded-full bg-black/40 px-2 py-0.5 backdrop-blur-xs">
                {activeIndex + 1} / {deck.slides.length}
              </span>
            </div>
          </div>

          {/* Center Play Button Overlay when paused */}
          {!isPlaying && (
            <button
              type="button"
              onClick={handleTogglePlay}
              className="group absolute inset-0 flex items-center justify-center bg-black/15 transition hover:bg-black/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label={`Play chapter ${currentSlide.stepNumber}: ${currentSlide.title}`}
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full shadow-lg ring-4 ring-white/40 transition group-hover:scale-105 ${accentBtnClass}`}
              >
                <Play size={24} className="translate-x-0.5" fill="currentColor" />
              </span>
            </button>
          )}

          {/* Bottom Caption Overlay */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3.5 pb-3 pt-10">
            <p className="text-sm font-bold text-white drop-shadow-xs">
              {currentSlide.stepNumber}. {currentSlide.title}
            </p>
            {showCaptions && (
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/90">
                {liveCaptionText}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSelectSlide(activeIndex - 1)}
            disabled={activeIndex === 0}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous chapter"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold shadow-xs transition ${accentBtnClass}`}
            aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>
              {isPlaying
                ? 'Pause'
                : progress >= 100 && activeIndex === deck.slides.length - 1
                  ? 'Replay All'
                  : 'Play'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectSlide(activeIndex + 1)}
            disabled={activeIndex === deck.slides.length - 1}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next chapter"
          >
            <ChevronRight size={18} />
          </button>

          <button
            type="button"
            onClick={handleReplaySlide}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200"
            aria-label="Replay current chapter"
            title="Replay chapter"
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCycleSpeed}
            className="h-8 rounded-full bg-gray-100 px-2.5 text-[11px] font-semibold text-gray-700 transition hover:bg-gray-200"
            aria-label={`Change narration speed, currently ${playbackSpeed}x`}
          >
            {playbackSpeed}x
          </button>

          <button
            type="button"
            onClick={() => setShowCaptions((prev) => !prev)}
            className={`h-8 rounded-full px-2.5 text-[11px] font-semibold transition ${
              showCaptions
                ? 'bg-gray-800 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            aria-pressed={showCaptions}
          >
            CC
          </button>

          {isSpeechSupported && rankedVoices.length > 1 && (
            <button
              type="button"
              onClick={() => setShowVoicePicker((prev) => !prev)}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                showVoicePicker
                  ? 'bg-teal-100 text-teal-800'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              aria-label="Choose narration voice"
              aria-expanded={showVoicePicker}
              title="Choose narration voice"
            >
              <AudioLines size={15} />
            </button>
          )}

          {isSpeechSupported && (
            <button
              type="button"
              onClick={() => {
                setIsMuted((prev) => !prev);
                if (isPlaying) {
                  setActiveSentenceIdx(0);
                  setProgress(0);
                  setPlaybackEpoch((epoch) => epoch + 1);
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-700 transition hover:bg-gray-200"
              aria-label={isMuted ? 'Unmute narration' : 'Mute narration'}
              title={isMuted ? 'Unmute voice narration' : 'Mute voice narration'}
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
          )}
        </div>
      </div>

      {/* Optional Soft Voice Selector */}
      {isSpeechSupported && showVoicePicker && rankedVoices.length > 1 && (
        <div className="mx-4 mt-2.5 flex items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70">
          <label
            htmlFor={`voice-select-${deck.id}`}
            className="shrink-0 text-[11px] font-semibold text-slate-600"
          >
            Voice
          </label>
          <select
            id={`voice-select-${deck.id}`}
            value={activeVoice?.voiceURI ?? ''}
            onChange={(event) => handleVoiceChange(event.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            {rankedVoices.slice(0, 12).map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {formatVoiceLabel(voice)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Chapter Thumbnail Strip */}
      <div className="flex gap-2 overflow-x-auto px-4 pb-1 pt-3">
        {deck.slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => handleSelectSlide(idx)}
              className={`group relative w-24 shrink-0 overflow-hidden rounded-xl text-left transition ${
                isActive ? accentThumbActive : 'opacity-65 hover:opacity-95'
              }`}
              aria-current={isActive ? 'step' : undefined}
              aria-label={`Jump to chapter ${slide.stepNumber}: ${slide.title}`}
            >
              <img
                src={slide.imageSrc}
                alt=""
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 pb-1 pt-3">
                <p className="truncate text-[10px] font-semibold text-white">
                  {slide.stepNumber}. {slide.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Chapter Narration & Takeaways */}
      <div className="space-y-3.5 p-5 pt-4">
        <div className="rounded-2xl bg-gray-50/90 p-4 ring-1 ring-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Voiceover script · {currentSlide.durationLabel}
            </p>
            {isSpeechSupported && activeVoice && !isMuted && (
              <p className="text-[10px] font-medium text-gray-400">
                Calm voice · {activeVoice.name.replace(/^Microsoft\s+/i, '')}
              </p>
            )}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-700">{currentSlide.narration}</p>
        </div>

        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Key moments in this step
          </p>
          <ul className="space-y-1.5">
            {currentSlide.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-relaxed text-gray-700"
              >
                <CheckCircle2
                  size={15}
                  className={`mt-0.5 shrink-0 ${isSky ? 'text-sky-600' : 'text-emerald-600'}`}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`flex items-start gap-2.5 rounded-2xl p-3.5 ${accentPartnerBox}`}>
          <HeartHandshake size={17} className={`mt-0.5 shrink-0 ${accentPartnerIcon}`} />
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider opacity-80">
              Partner&apos;s role here
            </p>
            <p className="mt-0.5 text-xs leading-relaxed">{currentSlide.partnerTip}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
