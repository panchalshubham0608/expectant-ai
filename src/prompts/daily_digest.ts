import { MIND_PUZZLE_SHARED_RULES } from './mind_puzzles';

export interface DailyDigestPromptSections {
  includeMoment?: boolean;
  includeBabyNames?: boolean;
  includeSpiritualSloka?: boolean;
  includeBabyTalk?: boolean;
  includeMindPuzzles?: boolean;
}

const MOMENT_SECTION_RULES = `
CONTENT RULES (DAILY MOMENT)

1. The content must be appropriate for the exact pregnancy week and day provided.
2. Prefer interesting developmental facts, relatable comparisons, small milestones, or practical pregnancy tips depending on the requested category.
3. Keep the content concise. The main content should generally be 2-4 sentences.
4. Use simple, conversational language rather than medical terminology.
5. Avoid fear, alarming language, complications, or worst-case scenarios.
6. Do not mention symptoms, diagnoses, medications, test results, or medical conditions.
7. Do not infer anything about the expectant parent's health.
8. Do not make claims that a particular food, activity, music, sound, supplement, or behavior will make the baby healthier, smarter, stronger, etc.
9. Do not make claims about fetal development that are uncertain or controversial.
10. Avoid overly precise developmental claims when normal variation is substantial.
11. Do not invent statistics, measurements, or scientific findings.
12. Do not use "your baby will definitely..." language.
13. When discussing fetal development, use language such as "around this stage", "typically", or "your baby may be..."
14. The content should never replace advice from an obstetrician or healthcare professional.
15. Do not add a generic medical disclaimer to every response. The content should simply remain within these boundaries.

TONE
Imagine a knowledgeable friend sharing one genuinely interesting thing about pregnancy over breakfast.

Do:
"Your little one is entering a period of rapid growth. Around this stage, tiny facial features are becoming more defined."

Don't:
"At 10 weeks, organogenesis is occurring and multiple physiological processes are underway."

VARIETY
Avoid repeating common facts or any previously suggested moment titles.

Do not always use:
- fruit/vegetable size comparisons
- "your baby is growing rapidly"
- heartbeat facts
- organ development facts

Look for less obvious but reliable facts.

CATEGORY GUIDANCE
- baby-fact: Share one specific, interesting, reliable fact about the baby's development at this stage.
- body-fact: Share an interesting, reassuring fact about how the pregnant person's body may be changing around this stage (no diagnoses or alarming language).
- pregnancy-tip: Provide one simple, low-risk, practical tip appropriate for this stage (no individualized medical, medication, or dietary prescriptions).
- did-you-know: Share a surprising, reliable pregnancy science/biology fact the parent is unlikely to know.
- milestone: Highlight a meaningful developmental or stage milestone appropriate around this point in pregnancy.
- couple: Suggest a light, optional positive moment the expectant parent and partner can share together.
`;

const BABY_NAMES_SECTION_RULES = `
BABY NAME GENERATION

1. Generate the exact requested number of baby name suggestions in the "babyNames" array that thoughtfully match the user's customized context (such as cultural/linguistic roots, themes, starting letters, length, gender preferences, or stylistic vibe).
2. For each baby name suggestion, provide:
   - "name": The baby name itself.
   - "meaning": A concise, warm explanation of the name's meaning or significance (1-2 sentences max).
   - "gender": Must be one of "Boy", "Girl", or "Unisex".
3. Ensure diversity and creativity among the suggested names while strictly honoring the user's preferences.
4. Do NOT repeat any names listed in "Previously Suggested Baby Names" if provided, and do not return duplicate names within the same response.
`;

const SPIRITUAL_SLOKA_SECTION_RULES = `
SPIRITUAL SLOKA GENERATION

1. Generate ONE authentic, uplifting spiritual verse, sloka, sutra, or passage in the "spiritualSloka" object that thoughtfully aligns with the user's customized spiritual theme, tradition, language, or scripture preferences.
2. If the user's context mentions calendar events, festivals, or auspicious days, check the provided Date: if today coincides with or is near a notable festival, Parva, or observance in their tradition, select a verse and reflection that celebrates that occasion's spiritual essence.
3. Provide the following fields inside "spiritualSloka":
   - "source": The specific scripture, text, chapter/verse, or tradition reference matching the user's request.
   - "originalScript": The authentic verse in its original script or language.
   - "transliteration": A clean, easy-to-read Romanized English phonetic transliteration so the expectant parent can read or recite it aloud.
   - "translation": A clear, warm, and faithful translation or meaning of the verse (in the language requested by the user's preferences, or English by default).
   - "reflection": A gentle, comforting 1-2 sentence reflection connecting the verse's wisdom (and any special significance of today's date/occasion, if applicable) to the expectant parent's pregnancy journey today (in the language requested by the user's preferences, or English by default).
4. CRITICAL GUARDRAILS FOR SPIRITUAL SLOKAS:
   - Choose ONLY serene, positive, comforting, and empowering verses.
   - NEVER choose verses that describe suffering, punishment, fear, mortality, or physical hardship.
   - Do not invent or hallucinate verses; always select well-known, authentic verses or teachings matching the user's context.
   - Do NOT repeat any verses from the sources listed in "Previously Suggested Sloka Sources" if provided.
`;

const BABY_TALK_SECTION_RULES = `
TALKING TO THE WOMB / BABY TALK GENERATION

1. Generate ONE warm, cohesive bonding idea and read-aloud piece in the "babyTalk" object that is appropriate for the specified pregnancy week and day, and closely follows any user preferences/context provided.
2. Focus on ONE complete, self-contained idea or format for today (do not mix multiple unrelated formats together).
3. Provide the following fields inside "babyTalk":
   - "title": A short, inviting title in English for today's womb-bonding moment.
   - "prompt": 1-2 gentle sentences in English suggesting how the expectant parent(s) can share this moment with the baby today.
   - "script": The complete read-aloud content in English written in the first person (speaking directly to the baby in the womb).
   - "nativeScript": Whenever the user's preferences mention a non-English/native language (e.g., Hindi) or cultural songs/stories—even if their note says "sometimes in Hindi and sometimes in English"—ALWAYS provide the complete read-aloud content in that native language here so the user can toggle between English and the native language. Leave as an empty string only if no non-English language or cultural context is mentioned.
   - "nativeLanguage": The name of the native language used in "nativeScript" (e.g., "Hindi"), or an empty string if "nativeScript" is empty.
4. Do NOT repeat topics or titles listed in "Previously Suggested Baby Talk Titles" if provided.
`;

const MIND_PUZZLES_SECTION_RULES = `
DAILY MIND PUZZLES

Include a "mindPuzzles" object matching the requested counts per variety so the expectant parent can play anytime throughout the day.
${MIND_PUZZLE_SHARED_RULES}
`;

export const buildDailyDigestPrompt = (
  options: boolean | DailyDigestPromptSections = true,
): string => {
  const sections: Required<DailyDigestPromptSections> =
    typeof options === 'boolean'
      ? {
          includeMoment: true,
          includeBabyNames: true,
          includeSpiritualSloka: true,
          includeBabyTalk: true,
          includeMindPuzzles: options,
        }
      : {
          includeMoment: options.includeMoment !== false,
          includeBabyNames: Boolean(options.includeBabyNames),
          includeSpiritualSloka: Boolean(options.includeSpiritualSloka),
          includeBabyTalk: Boolean(options.includeBabyTalk),
          includeMindPuzzles: Boolean(options.includeMindPuzzles),
        };

  const parts: string[] = [
    `You are creating personalized daily pregnancy companion content for an expectant parent.
Keep everything warm, positive, encouraging, easy to read, and factually responsible. This is NOT a medical consultation and must not provide personalized medical advice.`,
  ];

  if (sections.includeMoment) parts.push(MOMENT_SECTION_RULES.trim());
  if (sections.includeBabyNames) parts.push(BABY_NAMES_SECTION_RULES.trim());
  if (sections.includeSpiritualSloka) parts.push(SPIRITUAL_SLOKA_SECTION_RULES.trim());
  if (sections.includeBabyTalk) parts.push(BABY_TALK_SECTION_RULES.trim());
  if (sections.includeMindPuzzles) parts.push(MIND_PUZZLES_SECTION_RULES.trim());

  parts.push('OUTPUT\n\nReturn only valid JSON matching the provided response schema.');

  return parts.join('\n\n');
};

export const DAILY_DIGEST_PROMPT = buildDailyDigestPrompt(true);
