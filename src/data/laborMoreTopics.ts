import type { GlossaryItem, GuideChapter } from '../models/laborDelivery';

/**
 * Optional, in-depth reference chapters shown collapsed by default inside the
 * "More to Explore" expandable section on the Labor & Delivery Overview tab.
 */
export const MORE_DEEP_DIVE_CHAPTERS: readonly GuideChapter[] = [
  {
    id: 'more-hospital-triage',
    tag: 'Arrival',
    title: 'Hospital Admission & Triage',
    summary: 'What happens in the first hour after you arrive—and decoding cervical check numbers.',
    sections: [
      {
        heading: 'What happens in triage / assessment',
        points: [
          'Quick registration, vital signs (blood pressure, pulse, temperature), urine check, and questions about contractions, water breaking, and baby’s movements.',
          'A 20–30 minute heart-rate & contraction trace (CTG or NST) using two soft elastic belts across your belly.',
          'If your water may have broken, a gentle swab test confirms amniotic fluid.',
          'An optional vaginal exam checks how ready your cervix is—you can always ask your provider to pause or go slowly.',
        ],
      },
      {
        heading: 'Decoding cervical check numbers',
        points: [
          'Dilation (0 to 10 cm): how wide the cervix has opened. Active labor usually begins around 6 cm; 10 cm is fully open for pushing.',
          'Effacement (0% to 100%): how much the cervix has thinned and softened from thick (0%) to paper-thin (100%).',
          'Station (-3 to +3): how low baby’s head sits in your pelvis. Negative means higher up, 0 is "engaged" at mid-pelvis, and +2/+3 means very close to birth.',
        ],
      },
      {
        heading: 'If you are sent home to rest',
        points: [
          'If both you and baby look great and you are still in early labor (for example 1–3 cm), your team may recommend resting, showering, and walking at home before admitting you.',
          'Going home from triage is very common and never a wasted trip—it means you checked in safely.',
        ],
      },
    ],
    goodToKnow:
      'Cervical numbers are a snapshot, not a crystal ball: someone at 1 cm can progress quickly, while someone at 3 cm can stay steady for days.',
    askCompanionPrompt:
      'Walk me through what typically happens during hospital labor triage and what dilation, effacement, and station mean.',
  },
  {
    id: 'more-labor-induction',
    tag: 'Induction',
    title: 'Labor Induction: What to Expect',
    timing: 'Often 24–48+ hours start to finish',
    summary: 'Why induction is recommended, step-by-step methods, and why patience matters.',
    sections: [
      {
        heading: 'Common reasons doctors suggest induction',
        points: [
          'Pregnancy going past 40–41 weeks (to keep the placenta working at its best).',
          'Water breaking without regular contractions starting on their own.',
          'Medical conditions such as high blood pressure, preeclampsia, gestational diabetes, low amniotic fluid, or slow baby growth.',
        ],
      },
      {
        heading: 'Step-by-step induction methods',
        points: [
          'Bishop score check: your doctor scores cervical softness, position, thinning, opening, and baby’s station to pick the gentlest starting step.',
          'Cervical ripening (if the cervix is still closed/firm): a prostaglandin gel, tablet, or insert placed near the cervix—or a tiny soft Foley/Cook balloon catheter that gently widens the opening mechanically.',
          'Breaking the waters (ARM / amniotomy): releasing amniotic fluid once the cervix is open a couple of centimeters; painless for you and baby.',
          'Oxytocin (Pitocin / Syntocinon) IV drip: started low and raised gradually to build steady, effective contractions while monitoring baby’s heart rate.',
        ],
      },
      {
        heading: 'How induced labor feels different',
        points: [
          'It frequently takes longer than spontaneous labor—pack extra snacks (confirm eating rules), books, downloaded shows, chargers, and your own pillow.',
          'Oxytocin contractions can ramp up more briskly than natural ones; ask about wireless monitoring, moving around, or pain relief whenever you need it.',
        ],
      },
    ],
    goodToKnow:
      'Ask your OB/GYN whether your induction starts with cervical ripening overnight—knowing it is a marathon rather than a sprint keeps spirits high.',
    askCompanionPrompt:
      'Explain the steps of a labor induction (Bishop score, Foley balloon, prostaglandin gel, and oxytocin drip) and how I should prepare.',
  },
  {
    id: 'more-water-breaking-gbs',
    tag: 'Safety',
    title: 'Water Breaking (PROM) & GBS Guide',
    summary: 'What to do (and avoid) after waters break, wait vs. induce timelines, and GBS explained.',
    sections: [
      {
        heading: 'Right after your water breaks',
        points: [
          'Put on a clean maternity pad (never a tampon) so you can easily check the color and amount.',
          'Note C.O.A.T.: Color, Odor, Amount, and Time—and call your doctor or maternity unit even if you feel zero contractions.',
          'To lower infection risk, avoid putting anything inside the vagina: no tampons, intercourse, douching, or unsupervised tub baths.',
        ],
      },
      {
        heading: 'Waiting vs. starting labor (PROM)',
        points: [
          'If you are full term (37+ weeks), fluid is clear, baby is active, and infection risk is low, some providers offer gentle "expectant management" (waiting up to ~12–24 hours for contractions to start naturally), while others advise starting induction sooner.',
          'If fluid is green, brown, or foul-smelling, or you are under 37 weeks (PPROM), head in promptly so the team can assess baby right away.',
        ],
      },
      {
        heading: 'What GBS-positive means',
        points: [
          'Group B Streptococcus (GBS) is a harmless, common bacteria many healthy adults carry temporarily—it is NOT an infection or STI.',
          'In countries/hospitals that screen around 35–37 weeks, testing positive simply means receiving a quick, safe IV antibiotic (usually penicillin) every few hours during active labor to protect the newborn.',
          'If you tested GBS-positive and your water breaks, doctors usually ask you to come in right away to start antibiotics promptly.',
        ],
      },
    ],
    askCompanionPrompt:
      'What should I do if my water breaks before contractions start, and how do hospitals handle wait-versus-induce and GBS?',
  },
  {
    id: 'more-positions-and-terms',
    tag: 'Terms',
    title: 'Pregnancy Term Labels & Baby Positions',
    summary: 'Understanding early vs. full term (37–42 wks) and head-down, OP, or breech positions.',
    sections: [
      {
        heading: 'What "full term" actually means',
        points: [
          'Preterm: before 37 weeks 0 days.',
          'Early term: 37 weeks 0 days – 38 weeks 6 days (baby’s lungs and brain are still adding helpful finishing touches).',
          'Full term: 39 weeks 0 days – 40 weeks 6 days (ideal window for planned C-sections/elective inductions when uncomplicated).',
          'Late term: 41 weeks 0 days – 41 weeks 6 days · Post-term: 42 weeks 0 days and beyond.',
        ],
      },
      {
        heading: 'Common baby positions near birth',
        points: [
          'Cephalic / OA (head down, facing your back): the classic, smoothest fit for vaginal birth (~95% of babies turn head-down by late 3rd trimester).',
          'OP ("sunny-side up" — head down, facing your belly): can cause stronger lower-back pressure ("back labor") and slightly longer labor; hands-and-knees, side-lying, and swaying often help baby rotate during labor.',
          'Breech (bottom or feet down): happens in ~3–4% of full-term pregnancies. Options typically include discussing an ECV (a gentle, ultrasound-guided belly maneuver around 36–37 weeks to help turn baby) or planning a safe C-section.',
          'Transverse (sideways across the belly): if baby remains sideways at term, a planned C-section is recommended.',
        ],
      },
    ],
    askCompanionPrompt:
      'Explain the different fetal positions near birth (OA, OP, breech, transverse) and what options exist if baby is breech around 36 weeks.',
  },
  {
    id: 'more-breathing-positions',
    tag: 'Practice',
    title: 'Guided Breathing & Labor Positions',
    summary: 'Simple breathing rhythms and movement ideas you can practice together right now.',
    sections: [
      {
        heading: 'Two easy breathing techniques',
        points: [
          '4-in, 6-out ("Up-breathing") for contractions: inhale gently through your nose for a slow count of 4 letting your belly rise, then sigh out softly through loosely parted lips for 6–8. Longer exhales calm your nervous system.',
          'Relaxed jaw = relaxed pelvis: keep your teeth unclenched, tongue resting gently down, and drop your shoulders on every exhale. Low hums or "horse lips" fluttering work wonders.',
          'Slow J-breath / "Down-breathing" for pushing: steady inhale, then smooth controlled downward breath guiding baby gently toward the exit rather than straining in your face and throat (follow your midwife’s cue when crowning).',
        ],
      },
      {
        heading: 'Helpful positions by need',
        points: [
          'Early & active labor (let gravity help): slow walking, rocking hip circles on a birthing ball, leaning forward over the raised head of the hospital bed, or slow-dancing with your partner.',
          'Back labor / OP baby: hands-and-knees leaning over pillows or a birth ball, asymmetrical lunges (one foot up on a sturdy stool), and firm partner hip-squeezes or lower-back counter-pressure.',
          'Resting or with an epidural: side-lying with a peanut ball or stacked pillows between your knees/ankles—switch sides every 30–45 minutes to keep the pelvis open and balanced.',
        ],
      },
    ],
    goodToKnow:
      'Practice 2 minutes of 4-in / 6-out breathing together each evening during the 3rd trimester so your body remembers it automatically on birth day.',
    askCompanionPrompt:
      'Guide me through a simple daily 3rd-trimester breathing routine I can practice with my partner to stay calm during contractions.',
  },
  {
    id: 'more-postpartum-surprises',
    tag: 'Recovery',
    title: 'Postpartum Surprises (Normal & C-Section)',
    summary: 'Normal, startling body changes in days 1–10 that parents often wish someone had mentioned.',
    sections: [
      {
        heading: 'Common surprises after BOTH birth types',
        points: [
          'Swollen feet, ankles & hands (days 3–5): extra pregnancy blood volume plus IV fluids temporarily shift downward before your kidneys clear them. Elevate legs, hydrate well, and call your doctor if swelling is sudden in the face, one-sided, or paired with headache/high BP.',
          'Night sweats: rapid hormone drops flush out extra fluid through drenching sleep sweats for 1–2 weeks—keep an extra cotton tee and towel beside the bed.',
          'Afterpains: period-like uterine cramps as your uterus shrinks back to pre-pregnancy size—often stronger during breastfeeding (oxytocin helps!) and after second/subsequent babies.',
          'Breast fullness / engorgement (days 3–5): breasts can abruptly turn very warm, firm, and heavy as mature milk transitions in. Frequent feeding, gentle warmth before feeds, and cool compresses afterward soothe discomfort.',
          'The first bowel movement & hemorrhoids: feeling nervous is completely normal. Take prescribed stool softeners, drink warm water, eat fiber, prop your feet on a low stool, and hold a clean folded pad (or pillow on a C-section scar) for gentle support without straining.',
        ],
      },
      {
        heading: 'Extra C-section recovery notes',
        points: [
          'Trapped gas & shoulder-tip pain: tiny pockets of air during abdominal surgery can irritate a nerve referring a sharp ache right to your shoulder tip 24–48 hours later. Gentle slow walking, warm water/peppermint tea, and doctor-approved anti-gas medicine clear it quickly.',
          'Abdominal binder / support belt: some parents love the gentle "hugged" feeling when standing or walking; ask your OB/GYN before using one, keep it comfortably snug (never tight), and give your skin breaks.',
          'Scar care later on: wait until the incision is 100% closed with zero scabs and cleared at your ~6-week checkup before trying silicone strips or gentle scar massage.',
        ],
      },
    ],
    askCompanionPrompt:
      'What are the most common physical surprises in the first two weeks postpartum, and how can I tell normal healing from warning signs?',
  },
  {
    id: 'more-emotional-health',
    tag: 'Wellbeing',
    title: 'Baby Blues vs. Postpartum Depression & Anxiety',
    summary: 'Understanding the days 3–10 hormone shift, warning signs, and how partners can help.',
    sections: [
      {
        heading: 'The "Baby Blues" (very common — ~70–80% of new moms)',
        points: [
          'Typically peaks around days 3–5 after birth as estrogen and progesterone drop sharply, combined with deep sleep deprivation.',
          'Feels like sudden happy/sad tears, overwhelm, irritability, or mild worry that comes in waves—yet you still have moments of warmth and can rest when supported.',
          'Settles gently on its own within about 10–14 days with rest, nourishment, reassurance, and hands-on help.',
        ],
      },
      {
        heading: 'Postpartum Depression (PPD) & Anxiety (PPA)',
        points: [
          'Persists beyond 2 weeks (or starts anytime during the first year) and feels heavier or interferes with daily care.',
          'Signs include lasting sadness, numbness, hopelessness, feeling disconnected from baby, guilt, racing thoughts, scary intrusive "what-if" images, panic, or being unable to sleep even when baby is peacefully asleep.',
          'Important: PPD and PPA are treatable medical conditions—never a personal failing. Early support (counseling, peer groups, and safe medications when needed) works very well.',
        ],
      },
      {
        heading: 'How partners & family help most',
        points: [
          'Protect at least one uninterrupted 4-hour stretch of sleep whenever possible in the early weeks.',
          'Ask gentle, specific check-ins ("What felt hardest today?") rather than only asking about the baby.',
          'Seek urgent medical help immediately if there are ever thoughts of self-harm, harming the baby, severe confusion, or seeing/hearing things that aren’t there.',
        ],
      },
    ],
    goodToKnow:
      'Partners can experience postpartum anxiety or depression too (roughly 1 in 10 new dads/partners). Check in on each other kindly.',
    askCompanionPrompt:
      'Help us make a simple, supportive postpartum mental-health check-in plan for the first six weeks after birth.',
  },
  {
    id: 'more-newborn-first-24h',
    tag: 'Newborn',
    title: "Baby's First 24 Hours & Routine Checks",
    summary: 'APGAR scores, Vitamin K, first bath, vaccines, normal weight loss, and screenings.',
    sections: [
      {
        heading: 'First minutes after birth',
        points: [
          'APGAR score (checked at 1 and 5 minutes): quick 0–10 score checking Appearance (color), Pulse, Grimace (reflex), Activity (muscle tone), and Respiration. A score of 7–9 is completely normal—almost nobody scores a 10 at 1 minute because hands and feet start slightly bluish.',
          'Drying, warming, gentle suction only if needed, weight/length/head measurement, and matching ID bands placed on mom, baby (and often partner).',
          'Vitamin K injection: tiny routine shot giving newborns essential clotting protection against rare, serious bleeding (VKDB).',
        ],
      },
      {
        heading: 'First 24 hours & before discharge',
        points: [
          'Delaying the first bath (often 24+ hours): leaving the creamy white coating (vernix) on baby’s skin moisturizes, warms, and naturally protects against germs.',
          'First immunizations: commonly Hepatitis B—and depending on your country’s schedule (such as India’s UIP/IAP), BCG and oral polio (OPV) birth doses before going home.',
          'Newborn screenings: gentle painless pulse-oximetry check (oxygen/heart), hearing screen, bilirubin/jaundice skin check, and in many hospitals a quick heel-prick metabolic screen.',
          'Feeding & weight loss: tiny bellies hold only ~5–7 mL (a teaspoon!) of golden colostrum on day 1. Losing up to ~7–10% of birth weight in the first 3–5 days is normal; babies typically regain it by ~10–14 days.',
          'First diapers: sticky dark greenish-black tarry poop (meconium) for the first 1–2 days is completely normal and gradually transitions to soft yellow/mustard.',
        ],
      },
    ],
    askCompanionPrompt:
      'Summarize what routine checks, vaccines, and feeding milestones happen during a newborn’s first 24 to 48 hours in the hospital.',
  },
  {
    id: 'more-brain-framework',
    tag: 'Decisions',
    title: 'The B.R.A.I.N. Decision Framework',
    summary: 'Five calm questions to ask whenever your team recommends an option or plan change.',
    sections: [
      {
        heading: 'When non-emergency choices come up in labor',
        points: [
          'B — Benefits: "How will this help me or our baby right now?"',
          'R — Risks: "Are there side effects, trade-offs, or extra steps this might lead to?"',
          'A — Alternatives: "What other options could we try first (like changing position or monitoring)?"',
          'I — Intuition: "How do I feel about this in my gut? Can my partner and I take 2 minutes to talk?"',
          'N — Nothing / Next: "What happens if we wait an hour and re-check? Is this urgent right now?"',
        ],
      },
    ],
    goodToKnow:
      'In a true split-second emergency, your team will act first and debrief afterward—B.R.A.I.N. is ideal for the majority of calm, everyday labor decisions.',
    askCompanionPrompt:
      'Walk me through an example of using the B.R.A.I.N. framework calmly if my doctor suggests breaking my water or starting oxytocin.',
  },
  {
    id: 'more-doctor-questions',
    tag: 'Hospital',
    title: 'Questions for Your OB/GYN & Hospital',
    summary: 'Practical 3rd-trimester questions—since rules vary widely between hospitals & regions.',
    sections: [
      {
        heading: 'Partner, policies & hospital variations',
        points: [
          'Note: Policies vary significantly across countries and hospitals (for example, in India some hospitals allow a birth companion inside the labor suite but restrict entry inside the C-section OT). Ask early so there are zero surprises.',
          '"Who is allowed with me during active labor, pushing, and during an awake C-section?"',
          '"If labor starts at 2 AM, which emergency phone number do we call and which hospital gate/desk do we go to?"',
          '"If my primary OB/GYN is away or off shift, who attends the delivery?"',
        ],
      },
      {
        heading: 'Birth & comfort practices',
        points: [
          '"Is an anesthesiologist in-house 24/7 if I decide I want an epidural?"',
          '"How do you typically approach delayed cord clamping, uninterrupted Golden Hour skin-to-skin, and routine vs. selective episiotomy?"',
          '"Can I move around, change positions, sip clear fluids, and play soft music in the labor room?"',
          '"Does the hospital offer gentle C-section options (like cheek-to-cheek time or recovery room skin-to-skin)?"',
        ],
      },
      {
        heading: 'Postpartum & newborn care',
        points: [
          '"Does baby room-in with us 24/7, and is a lactation consultant available during our stay?"',
          '"What is the typical discharge timeline after an uncomplicated normal birth vs. C-section, and what items does the hospital supply vs. expect us to pack?"',
        ],
      },
    ],
    askCompanionPrompt:
      'Turn these 3rd-trimester OB/GYN & hospital questions into a concise personalized checklist I can take to my next prenatal visit.',
  },
];

export const DELIVERY_GLOSSARY: readonly GlossaryItem[] = [
  {
    term: 'Active management (3rd stage)',
    category: 'Labor',
    definition:
      'Standard method for delivering the placenta: giving an oxytocin shot/IV shortly after baby arrives plus gentle controlled cord traction to deliver the placenta in ~5–15 minutes and lower the risk of heavy bleeding.',
  },
  {
    term: 'Amniotomy (ARM)',
    category: 'Labor',
    definition:
      'Artificial rupture of membranes—gently opening the water sac with a tiny smooth tool to start or speed up labor. Feels warm and wet, not painful.',
  },
  {
    term: 'APGAR score',
    category: 'Newborn',
    definition:
      'Quick 0–10 newborn check at 1 and 5 minutes (Appearance, Pulse, Grimace, Activity, Respiration). Scores of 7–9 are typical and healthy.',
  },
  {
    term: 'Bishop score',
    category: 'Medical',
    definition:
      'A 0–13 pre-induction score measuring how soft, thin, open, and forward your cervix is, plus how low baby sits.',
  },
  {
    term: 'Colostrum',
    category: 'Newborn',
    definition:
      'The first thick, golden, nutrient- and antibody-rich milk your breasts produce in tiny teaspoon-sized amounts during the first few days.',
  },
  {
    term: 'Controlled cord traction',
    category: 'Labor',
    definition:
      'Gentle, steady downward pull on the umbilical cord by your provider while bracing your lower abdomen with the other hand to guide a detached placenta out smoothly.',
  },
  {
    term: 'Crowning',
    category: 'Labor',
    definition:
      'The moment the widest part of baby’s head stays visible at the vaginal opening right before birth.',
  },
  {
    term: 'CTG / NST',
    category: 'Medical',
    definition:
      'Cardiotocography / Non-Stress Test—two soft elastic belly straps that trace your baby’s heartbeat and your contraction pattern.',
  },
  {
    term: 'Delayed cord clamping',
    category: 'Newborn',
    definition:
      'Waiting 30–60+ seconds (or until the cord stops pulsing) after birth before clamping and cutting the umbilical cord so extra iron-rich blood transfers from the placenta to your baby.',
  },
  {
    term: 'Dilation',
    category: 'Labor',
    definition:
      'How wide your cervix has opened, measured from 0 cm (closed) to 10 cm (fully open and ready for pushing).',
  },
  {
    term: 'ECV (External Cephalic Version)',
    category: 'Medical',
    definition:
      'A gentle, ultrasound-guided procedure where a doctor uses firm hands on the outside of your belly (around 36–37 wks) to help turn a breech baby head-down.',
  },
  {
    term: 'Effacement',
    category: 'Labor',
    definition:
      'How much your cervix has softened, shortened, and thinned out for birth, measured from 0% to 100%.',
  },
  {
    term: 'Episiotomy',
    category: 'Medical',
    definition:
      'A small surgical cut at the perineum to widen the vaginal opening—no longer routine, used selectively when baby needs to arrive quickly or to prevent a severe tear.',
  },
  {
    term: 'Fundal massage',
    category: 'Postpartum',
    definition:
      'Firm, brief circular presses on the top of your belly by a nurse after birth to confirm your uterus stays firm and minimize bleeding where the placenta detached.',
  },
  {
    term: 'GBS (Group B Strep)',
    category: 'Medical',
    definition:
      'A common, harmless bacteria many healthy adults carry. If positive, quick IV antibiotics during labor protect the newborn.',
  },
  {
    term: 'Lochia',
    category: 'Postpartum',
    definition:
      'Normal postpartum vaginal bleeding after BOTH normal and C-section births (from the healing site where the placenta attached), fading from red to pink/brown to pale cream over 4–6 weeks.',
  },
  {
    term: 'Meconium',
    category: 'Newborn',
    definition:
      'Your baby’s first dark greenish-black, sticky stool. Usually passed in the first diapers; if seen in amniotic fluid, the baby team stands by for a gentle check at birth.',
  },
  {
    term: 'Nuchal cord',
    category: 'Labor',
    definition:
      'When the umbilical cord is loosely looped around baby’s neck at delivery—very common (~1 in 3 births) and usually slipped right over the head or shoulders in seconds.',
  },
  {
    term: 'Perineum',
    category: 'Labor',
    definition:
      'The stretchable skin and muscle area between the vagina and rectum; warm compresses and slow crowning help protect it.',
  },
  {
    term: 'Physiological (expectant) 3rd stage',
    category: 'Labor',
    definition:
      'Delivering the placenta naturally without routine oxytocin medication or cord pulling—relying on your own contractions, skin-to-skin hormones, and gravity (typically 15–60 min).',
  },
  {
    term: 'Placenta (afterbirth)',
    category: 'Labor',
    definition:
      'The temporary, dinner-plate-sized organ that transfers oxygen and nutrients to baby through the umbilical cord during pregnancy; delivered as Part 2 of every birth (normal or C-section).',
  },
  {
    term: 'PROM / PPROM',
    category: 'Labor',
    definition:
      'Prelabor Rupture of Membranes—water breaking before contractions start (at 37+ weeks = PROM; before 37 weeks = PPROM).',
  },
  {
    term: 'Restitution',
    category: 'Labor',
    definition:
      'The gentle, natural sideways turn baby’s head makes right after being born so their shoulders line up smoothly with the pelvis to emerge next.',
  },
  {
    term: 'Retained placenta',
    category: 'Medical',
    definition:
      'When the placenta (or a small fragment) has not detached and delivered within ~30–60 minutes after birth (~1–3% of vaginal births). Managed safely with bladder emptying, oxytocin, or gentle removal under anesthesia.',
  },
  {
    term: 'Spinal block',
    category: 'C-Section',
    definition:
      'Single-dose regional numbing given in the lower back before most planned C-sections so you stay fully awake and pain-free from the chest down.',
  },
  {
    term: 'Station',
    category: 'Labor',
    definition:
      'How low baby’s head sits relative to your mid-pelvis, from -3 (floating high) through 0 (engaged) to +3 (about to crown).',
  },
  {
    term: 'VBAC / TOLAC',
    category: 'C-Section',
    definition:
      'Vaginal Birth After Cesarean (VBAC) / Trial of Labor After Cesarean (TOLAC)—an option many parents with one prior low-transverse C-section can discuss in future pregnancies.',
  },
  {
    term: 'Vernix',
    category: 'Newborn',
    definition:
      'Soft, creamy white protective coating on a newborn’s skin that moisturizes, insulates, and supports healthy skin immunity.',
  },
];
