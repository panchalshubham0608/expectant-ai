interface ParentingCoverArtworkProps {
  badgeLabel: string;
  scenarioId: string;
}

type ArtworkTheme =
  | 'sleep'
  | 'screens'
  | 'feeding'
  | 'bath'
  | 'outings'
  | 'mornings'
  | 'park'
  | 'voice'
  | 'feelings'
  | 'play'
  | 'messes'
  | 'boundaries'
  | 'health'
  | 'newborn'
  | 'heart';

const BADGE_TO_THEME: Record<string, ArtworkTheme> = {
  Sleep: 'sleep',
  Night: 'sleep',
  Screens: 'screens',
  Feeding: 'feeding',
  Evening: 'bath',
  Care: 'bath',
  Errands: 'outings',
  Outings: 'outings',
  Mornings: 'mornings',
  Routines: 'mornings',
  Autonomy: 'mornings',
  Habits: 'mornings',
  Transitions: 'park',
  Goodbyes: 'park',
  Listening: 'voice',
  Communication: 'voice',
  Manners: 'voice',
  Language: 'voice',
  Sensory: 'voice',
  'Big feelings': 'feelings',
  Comfort: 'feelings',
  Temperament: 'feelings',
  Play: 'play',
  Sharing: 'play',
  Siblings: 'play',
  Messes: 'messes',
  Mistakes: 'messes',
  Honesty: 'messes',
  Boundaries: 'boundaries',
  Safety: 'boundaries',
  Health: 'health',
  Newborn: 'newborn',
  Family: 'heart',
  'For you': 'heart',
  Empathy: 'heart',
  Confidence: 'heart',
};

const resolveTheme = (badgeLabel: string, scenarioId: string): ArtworkTheme => {
  if (scenarioId.includes('bath') || scenarioId.includes('hair-wash') || scenarioId.includes('spit-out-water')) {
    return 'bath';
  }
  if (scenarioId.includes('spilled') || scenarioId.includes('crayon') || scenarioId.includes('drawing')) {
    return 'messes';
  }
  if (scenarioId.includes('car-seat') || scenarioId.includes('stroller') || scenarioId.includes('shopping')) {
    return 'outings';
  }
  if (scenarioId.includes('park') || scenarioId.includes('dropoff')) {
    return 'park';
  }
  if (scenarioId.includes('doctor') || scenarioId.includes('medicine') || scenarioId.includes('scrape')) {
    return 'health';
  }
  return BADGE_TO_THEME[badgeLabel] ?? 'heart';
};

/**
 * Hand-crafted, lightweight editorial SVG cover artwork for quote-comic Slide 1 covers.
 * Uses pure translucent white & warm cream fills (zero shared gradient IDs) so dozens
 * of cards render safely together on Retina screens with ~zero bandwidth cost.
 */
export default function ParentingCoverArtwork({
  badgeLabel,
  scenarioId,
}: ParentingCoverArtworkProps) {
  const theme = resolveTheme(badgeLabel, scenarioId);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle ambient paper-cut waves & soft backdrop glow */}
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        {/* Soft corner halo circles */}
        <circle cx="330" cy="78" r="128" fill="#FFFFFF" fillOpacity="0.06" />
        <circle cx="330" cy="78" r="90" fill="#FEF3C7" fillOpacity="0.07" />
        <circle cx="48" cy="260" r="115" fill="#FFFFFF" fillOpacity="0.05" />

        {/* Subtle arched decorative hairline */}
        <circle
          cx="330"
          cy="78"
          r="108"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* Soft organic horizon waves */}
        <path
          d="M-20 225 Q110 185 240 218 T420 198 L420 320 L-20 320 Z"
          fill="#0F172A"
          fillOpacity="0.14"
        />
        <path
          d="M-20 258 Q140 225 275 252 T420 232 L420 320 L-20 320 Z"
          fill="#0F172A"
          fillOpacity="0.16"
        />

        {/* Subtle star/dot texture accents */}
        <circle cx="52" cy="76" r="2.2" fill="#FEF3C7" fillOpacity="0.35" />
        <circle cx="96" cy="54" r="1.6" fill="#FFFFFF" fillOpacity="0.3" />
        <circle cx="176" cy="88" r="1.8" fill="#FFFFFF" fillOpacity="0.24" />
        <circle cx="215" cy="52" r="2.2" fill="#FEF3C7" fillOpacity="0.3" />
        <circle cx="372" cy="186" r="2" fill="#FFFFFF" fillOpacity="0.28" />
        <path
          d="M142 60 L144 65 L149 67 L144 69 L142 74 L140 69 L135 67 L140 65 Z"
          fill="#FEF3C7"
          fillOpacity="0.4"
        />
      </svg>

      {/* Focal boutique spot illustration tucked in the upper-right negative space */}
      <svg
        viewBox="0 0 180 160"
        className="absolute -right-2 top-5 h-36 w-40 sm:right-1 sm:top-6 sm:h-40 sm:w-44"
      >
        {theme === 'sleep' && (
          <g>
            {/* Glowing crescent moon */}
            <path
              d="M108 32 A36 36 0 1 0 144 86 A28 28 0 1 1 108 32 Z"
              fill="#FEF3C7"
              fillOpacity="0.88"
            />
            {/* Twinkling stars */}
            <path
              d="M52 38 L55 46 L63 49 L55 52 L52 60 L49 52 L41 49 L49 46 Z"
              fill="#FFFFFF"
              fillOpacity="0.78"
            />
            <path
              d="M126 42 L128 47 L133 49 L128 51 L126 56 L124 51 L119 49 L124 47 Z"
              fill="#FFFFFF"
              fillOpacity="0.65"
            />
            <circle cx="72" cy="30" r="2.5" fill="#FEF3C7" fillOpacity="0.7" />
            <circle cx="148" cy="58" r="2" fill="#FFFFFF" fillOpacity="0.55" />
            {/* Layered scalloped cloud */}
            <path
              d="M42 118 H134 A16 16 0 0 0 132 87 A22 22 0 0 0 92 78 A18 18 0 0 0 60 88 A15 15 0 0 0 42 118 Z"
              fill="#FFFFFF"
              fillOpacity="0.24"
            />
            <path
              d="M66 130 H148 A13 13 0 0 0 146 105 A18 18 0 0 0 113 98 A14 14 0 0 0 88 106 A12 12 0 0 0 66 130 Z"
              fill="#FFFFFF"
              fillOpacity="0.34"
            />
          </g>
        )}

        {theme === 'screens' && (
          <g>
            {/* Tilted rounded tablet frame */}
            <g transform="rotate(-7 96 84)">
              <rect
                x="42"
                y="46"
                width="108"
                height="74"
                rx="14"
                fill="#FFFFFF"
                fillOpacity="0.22"
                stroke="#FFFFFF"
                strokeOpacity="0.75"
                strokeWidth="2.5"
              />
              <rect
                x="52"
                y="55"
                width="88"
                height="56"
                rx="8"
                fill="#FFFFFF"
                fillOpacity="0.16"
              />
              {/* Centered pause button circle */}
              <circle cx="96" cy="83" r="16" fill="#FEF3C7" fillOpacity="0.88" />
              <rect x="90" y="75" width="4" height="16" rx="2" fill="#0F172A" fillOpacity="0.55" />
              <rect x="98" y="75" width="4" height="16" rx="2" fill="#0F172A" fillOpacity="0.55" />
              {/* Home indicator */}
              <circle cx="144" cy="83" r="2.2" fill="#FFFFFF" fillOpacity="0.7" />
            </g>
            {/* Floating sparkle & crescent moon ("rest time") */}
            <path
              d="M142 22 A12 12 0 1 0 154 40 A9.5 9.5 0 1 1 142 22 Z"
              fill="#FEF3C7"
              fillOpacity="0.85"
            />
            <path
              d="M42 28 L44 33 L49 35 L44 37 L42 42 L40 37 L35 35 L40 33 Z"
              fill="#FFFFFF"
              fillOpacity="0.7"
            />
          </g>
        )}

        {theme === 'feeding' && (
          <g>
            {/* Soft rising steam curls */}
            <path
              d="M72 62 C66 52 78 46 72 36"
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.65"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M94 56 C88 46 100 38 94 28"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.7"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M116 62 C110 52 122 46 116 36"
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.6"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Resting spoon angled out of bowl */}
            <path
              d="M120 76 L146 46"
              stroke="#FEF3C7"
              strokeOpacity="0.85"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="149"
              cy="42"
              rx="8"
              ry="5.5"
              transform="rotate(-48 149 42)"
              fill="#FEF3C7"
              fillOpacity="0.88"
            />
            {/* Ceramic bowl */}
            <path
              d="M44 78 H144 C144 108 122 126 94 126 C66 126 44 108 44 78 Z"
              fill="#FFFFFF"
              fillOpacity="0.3"
              stroke="#FFFFFF"
              strokeOpacity="0.82"
              strokeWidth="2.5"
            />
            <path
              d="M52 94 Q94 104 136 94"
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {/* Bowl base & soft placemat */}
            <rect x="74" y="126" width="40" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.65" />
            <ellipse cx="94" cy="135" rx="54" ry="5" fill="#FFFFFF" fillOpacity="0.16" />
          </g>
        )}

        {theme === 'bath' && (
          <g>
            {/* Floating soap bubbles with specular arcs */}
            <circle
              cx="116"
              cy="56"
              r="26"
              fill="#FFFFFF"
              fillOpacity="0.16"
              stroke="#FFFFFF"
              strokeOpacity="0.75"
              strokeWidth="2"
            />
            <path
              d="M102 44 A16 16 0 0 1 118 36"
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.9"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle
              cx="66"
              cy="50"
              r="14"
              fill="#FEF3C7"
              fillOpacity="0.2"
              stroke="#FFFFFF"
              strokeOpacity="0.72"
              strokeWidth="1.8"
            />
            <path
              d="M59 44 A8 8 0 0 1 67 40"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.85"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx="144"
              cy="88"
              r="11"
              fill="#FFFFFF"
              fillOpacity="0.2"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="1.6"
            />
            <circle cx="84" cy="74" r="7" fill="#FFFFFF" fillOpacity="0.3" />
            <circle cx="136" cy="26" r="5" fill="#FEF3C7" fillOpacity="0.55" />
            {/* Minimalist floating duck silhouette */}
            <path
              d="M54 114 C54 99 66 96 77 99 C76 89 84 82 93 82 C102 82 108 88 108 95 L116 97 L108 101 C112 104 114 110 112 116 H54 Z"
              fill="#FEF3C7"
              fillOpacity="0.82"
            />
            <circle cx="96" cy="91" r="1.8" fill="#0F172A" fillOpacity="0.55" />
            {/* Rippling water lines */}
            <path
              d="M36 120 Q56 112 76 120 T116 120 T156 120"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.72"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M50 132 Q72 126 94 132 T140 132"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        )}

        {theme === 'outings' && (
          <g>
            {/* Warm sun behind hill */}
            <circle cx="136" cy="48" r="18" fill="#FEF3C7" fillOpacity="0.78" />
            {/* Small puffy cloud */}
            <path
              d="M44 54 H84 A9 9 0 0 0 83 37 A12 12 0 0 0 60 35 A9 9 0 0 0 44 54 Z"
              fill="#FFFFFF"
              fillOpacity="0.35"
            />
            {/* Rolling road arc */}
            <path
              d="M24 128 Q94 94 166 122"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            {/* Friendly rounded toy car */}
            <g transform="rotate(-6 92 92)">
              <path
                d="M48 96 H134 C138 96 141 99 141 103 V109 C141 112 138 114 135 114 H47 C44 114 41 112 41 109 V103 C41 99 44 96 48 96 Z"
                fill="#FFFFFF"
                fillOpacity="0.32"
                stroke="#FFFFFF"
                strokeOpacity="0.85"
                strokeWidth="2.2"
              />
              <path
                d="M58 96 L68 74 C70 70 74 68 79 68 H103 C108 68 112 70 115 74 L125 96 Z"
                fill="#FFFFFF"
                fillOpacity="0.22"
                stroke="#FFFFFF"
                strokeOpacity="0.85"
                strokeWidth="2.2"
              />
              <line
                x1="92"
                y1="69"
                x2="92"
                y2="96"
                stroke="#FFFFFF"
                strokeOpacity="0.65"
                strokeWidth="2"
              />
              {/* Wheels */}
              <circle cx="67" cy="114" r="10" fill="#FEF3C7" fillOpacity="0.9" />
              <circle cx="67" cy="114" r="4" fill="#0F172A" fillOpacity="0.4" />
              <circle cx="117" cy="114" r="10" fill="#FEF3C7" fillOpacity="0.9" />
              <circle cx="117" cy="114" r="4" fill="#0F172A" fillOpacity="0.4" />
            </g>
          </g>
        )}

        {theme === 'mornings' && (
          <g>
            {/* Glowing rising sun over horizon */}
            <path d="M56 108 A40 40 0 0 1 136 108 Z" fill="#FEF3C7" fillOpacity="0.86" />
            <path d="M68 108 A28 28 0 0 1 124 108 Z" fill="#FFFFFF" fillOpacity="0.42" />
            {/* Radiating crisp rays */}
            <g stroke="#FEF3C7" strokeOpacity="0.78" strokeWidth="2.8" strokeLinecap="round">
              <line x1="96" y1="54" x2="96" y2="36" />
              <line x1="62" y1="68" x2="50" y2="56" />
              <line x1="130" y1="68" x2="142" y2="56" />
              <line x1="44" y1="94" x2="30" y2="90" />
              <line x1="148" y1="94" x2="162" y2="90" />
              <line x1="78" y1="58" x2="73" y2="46" strokeOpacity="0.45" />
              <line x1="114" y1="58" x2="119" y2="46" strokeOpacity="0.45" />
            </g>
            {/* Horizon lines */}
            <line
              x1="28"
              y1="108"
              x2="164"
              y2="108"
              stroke="#FFFFFF"
              strokeOpacity="0.82"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="48"
              y1="120"
              x2="144"
              y2="120"
              stroke="#FFFFFF"
              strokeOpacity="0.42"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="70"
              y1="131"
              x2="122"
              y2="131"
              stroke="#FFFFFF"
              strokeOpacity="0.28"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        )}

        {theme === 'park' && (
          <g>
            {/* Sweeping tree branch & leaves */}
            <path
              d="M28 40 Q94 26 168 44"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.82"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M52 36 Q42 14 66 20 Q68 34 52 36 Z" fill="#FEF3C7" fillOpacity="0.65" />
            <path d="M132 36 Q142 12 158 24 Q152 38 132 36 Z" fill="#FFFFFF" fillOpacity="0.55" />
            <path d="M148 42 Q166 28 168 44 Q156 50 148 42 Z" fill="#FEF3C7" fillOpacity="0.45" />
            {/* Swing ropes tilted mid-arc */}
            <line x1="76" y1="35" x2="64" y2="108" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="2" />
            <line x1="116" y1="36" x2="104" y2="112" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="2" />
            {/* Wooden swing seat */}
            <rect
              x="54"
              y="107"
              width="60"
              height="9"
              rx="4.5"
              transform="rotate(4 84 111)"
              fill="#FEF3C7"
              fillOpacity="0.9"
            />
            {/* Gentle breeze swirl */}
            <path
              d="M126 84 Q146 80 144 68 Q142 60 134 64"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="44" cy="78" r="2.5" fill="#FEF3C7" fillOpacity="0.55" />
          </g>
        )}

        {theme === 'voice' && (
          <g>
            {/* Back translucent speech bubble */}
            <rect
              x="36"
              y="40"
              width="78"
              height="52"
              rx="18"
              fill="#FFFFFF"
              fillOpacity="0.22"
              stroke="#FFFFFF"
              strokeOpacity="0.68"
              strokeWidth="2"
            />
            <path d="M54 92 L46 106 L68 92 Z" fill="#FFFFFF" fillOpacity="0.28" />
            <line x1="56" y1="60" x2="94" y2="60" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="56" y1="72" x2="82" y2="72" stroke="#FFFFFF" strokeOpacity="0.48" strokeWidth="2.8" strokeLinecap="round" />

            {/* Foreground warm glowing speech bubble */}
            <rect
              x="76"
              y="68"
              width="78"
              height="52"
              rx="18"
              fill="#FEF3C7"
              fillOpacity="0.88"
            />
            <path d="M134 120 L142 134 L120 120 Z" fill="#FEF3C7" fillOpacity="0.88" />
            {/* Tiny calm heart inside */}
            <path
              d="M115 104 C115 104 102 96 102 88 C102 84 105.5 81 109 81 C111.5 81 113.8 82.4 115 84.5 C116.2 82.4 118.5 81 121 81 C124.5 81 128 84 128 88 C128 96 115 104 115 104 Z"
              fill="#0F172A"
              fillOpacity="0.4"
            />
          </g>
        )}

        {theme === 'feelings' && (
          <g>
            {/* Warm sun peeking behind cloud */}
            <circle cx="122" cy="58" r="24" fill="#FEF3C7" fillOpacity="0.88" />
            {/* Soft concentric rainbow arches */}
            <path
              d="M42 108 A52 52 0 0 1 146 108"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M54 108 A40 40 0 0 1 134 108"
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.55"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Soft calm cloud in foreground */}
            <path
              d="M40 124 H136 A16 16 0 0 0 134 93 A24 24 0 0 0 88 86 A18 18 0 0 0 58 95 A15 15 0 0 0 40 124 Z"
              fill="#FFFFFF"
              fillOpacity="0.34"
              stroke="#FFFFFF"
              strokeOpacity="0.72"
              strokeWidth="2"
            />
            {/* Gentle sparkle */}
            <path
              d="M54 44 L56 49 L61 51 L56 53 L54 58 L52 53 L47 51 L52 49 Z"
              fill="#FEF3C7"
              fillOpacity="0.8"
            />
          </g>
        )}

        {theme === 'play' && (
          <g>
            {/* Montessori wooden rainbow arch block */}
            <path
              d="M44 122 A28 28 0 0 1 100 122 H84 A12 12 0 0 0 60 122 Z"
              fill="#FFFFFF"
              fillOpacity="0.36"
              stroke="#FFFFFF"
              strokeOpacity="0.8"
              strokeWidth="2"
            />
            {/* Square block */}
            <rect
              x="104"
              y="88"
              width="34"
              height="34"
              rx="6"
              fill="#FFFFFF"
              fillOpacity="0.26"
              stroke="#FFFFFF"
              strokeOpacity="0.78"
              strokeWidth="2"
            />
            <circle cx="121" cy="105" r="6" fill="#FEF3C7" fillOpacity="0.7" />
            {/* Triangle block perched on top */}
            <path
              d="M121 52 L141 84 H101 Z"
              strokeLinejoin="round"
              fill="#FEF3C7"
              fillOpacity="0.86"
            />
            {/* Rolling wooden ball */}
            <circle cx="72" cy="74" r="14" fill="#FEF3C7" fillOpacity="0.65" />
            <circle cx="67" cy="69" r="3" fill="#FFFFFF" fillOpacity="0.8" />
            {/* Base line */}
            <line
              x1="34"
              y1="126"
              x2="152"
              y2="126"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {theme === 'messes' && (
          <g>
            {/* Playful crayon/paint ribbon swoop */}
            <path
              d="M36 96 C54 48 84 128 110 66 C126 30 144 58 152 80"
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.82"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M44 114 C72 86 98 134 146 102"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.42"
              strokeWidth="3"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            {/* Playful floating drops & sparkles */}
            <path d="M72 44 C72 44 80 55 80 60 A8 8 0 0 1 64 60 C64 55 72 44 72 44 Z" fill="#FFFFFF" fillOpacity="0.45" />
            <circle cx="132" cy="118" r="6" fill="#FEF3C7" fillOpacity="0.65" />
            <circle cx="52" cy="62" r="4" fill="#FFFFFF" fillOpacity="0.55" />
            <path
              d="M126 34 L129 42 L137 45 L129 48 L126 56 L123 48 L115 45 L123 42 Z"
              fill="#FFFFFF"
              fillOpacity="0.85"
            />
          </g>
        )}

        {theme === 'boundaries' && (
          <g>
            {/* Soft botanical arch / shield */}
            <path
              d="M96 30 L138 46 V82 C138 110 118 126 96 134 C74 126 54 110 54 82 V46 L96 30 Z"
              fill="#FFFFFF"
              fillOpacity="0.22"
              stroke="#FFFFFF"
              strokeOpacity="0.82"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Warm heart centered inside */}
            <path
              d="M96 101 C96 101 76 88 76 75 C76 68.5 81 64 86.8 64 C90.8 64 94.2 66.2 96 69.5 C97.8 66.2 101.2 64 105.2 64 C111 64 116 68.5 116 75 C116 88 96 101 96 101 Z"
              fill="#FEF3C7"
              fillOpacity="0.88"
            />
            {/* Framing tiny leaf sprigs */}
            <path d="M44 96 Q28 84 36 68 Q48 76 44 96 Z" fill="#FFFFFF" fillOpacity="0.34" />
            <path d="M148 96 Q164 84 156 68 Q144 76 148 96 Z" fill="#FFFFFF" fillOpacity="0.34" />
          </g>
        )}

        {theme === 'health' && (
          <g>
            {/* Concentric calm halo */}
            <circle cx="96" cy="82" r="44" fill="#FFFFFF" fillOpacity="0.16" />
            <circle
              cx="96"
              cy="82"
              r="32"
              fill="#FFFFFF"
              fillOpacity="0.24"
              stroke="#FFFFFF"
              strokeOpacity="0.72"
              strokeWidth="2"
            />
            {/* Rounded caring plus emblem */}
            <rect x="89" y="64" width="14" height="36" rx="7" fill="#FEF3C7" fillOpacity="0.92" />
            <rect x="78" y="75" width="36" height="14" rx="7" fill="#FEF3C7" fillOpacity="0.92" />
            {/* Tiny floating sparkles */}
            <path
              d="M140 42 L142 47 L147 49 L142 51 L140 56 L138 51 L133 49 L138 47 Z"
              fill="#FEF3C7"
              fillOpacity="0.85"
            />
            <circle cx="50" cy="54" r="3" fill="#FFFFFF" fillOpacity="0.55" />
            <circle cx="144" cy="112" r="2.5" fill="#FFFFFF" fillOpacity="0.5" />
          </g>
        )}

        {theme === 'newborn' && (
          <g>
            {/* Hanging nursery mobile star & moon */}
            <line x1="54" y1="16" x2="140" y2="16" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
            <line x1="68" y1="16" x2="68" y2="54" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="126" y1="16" x2="126" y2="48" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
            <path
              d="M68 48 L71 56 L79 59 L71 62 L68 70 L65 62 L57 59 L65 56 Z"
              fill="#FEF3C7"
              fillOpacity="0.86"
            />
            <circle cx="126" cy="52" r="6" fill="#FFFFFF" fillOpacity="0.55" />
            {/* Cozy cradle arc */}
            <path
              d="M52 84 H142 C142 110 122 126 97 126 C72 126 52 110 52 84 Z"
              fill="#FFFFFF"
              fillOpacity="0.26"
              stroke="#FFFFFF"
              strokeOpacity="0.82"
              strokeWidth="2.4"
            />
            <path
              d="M62 134 Q97 144 132 134"
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.8"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="86" cy="84" r="14" fill="#FEF3C7" fillOpacity="0.72" />
          </g>
        )}

        {theme === 'heart' && (
          <g>
            {/* Layered botanical leaves framing warm heart */}
            <path d="M62 118 Q36 92 48 56 Q72 78 62 118 Z" fill="#FFFFFF" fillOpacity="0.24" />
            <path d="M130 118 Q156 92 144 56 Q120 78 130 118 Z" fill="#FFFFFF" fillOpacity="0.24" />
            <path d="M78 122 Q68 94 74 72 Q90 92 78 122 Z" fill="#FFFFFF" fillOpacity="0.18" />
            <path d="M114 122 Q124 94 118 72 Q102 92 114 122 Z" fill="#FFFFFF" fillOpacity="0.18" />
            {/* Glowing heart */}
            <path
              d="M96 112 C96 112 64 92 64 70 C64 59 72.5 51 82.5 51 C88.8 51 93.8 54.4 96 59.5 C98.2 54.4 103.2 51 109.5 51 C119.5 51 128 59 128 70 C128 92 96 112 96 112 Z"
              fill="#FEF3C7"
              fillOpacity="0.86"
            />
            <path
              d="M96 30 L98 35 L103 37 L98 39 L96 44 L94 39 L89 37 L94 35 Z"
              fill="#FFFFFF"
              fillOpacity="0.82"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
