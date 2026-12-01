import normalEarlyImg from '../assets/labor/normal-01-early.jpg';
import normalActiveImg from '../assets/labor/normal-02-active.jpg';
import normalComfortImg from '../assets/labor/normal-03-comfort.jpg';
import normalBirthImg from '../assets/labor/normal-04-birth.jpg';
import normalGoldenHourImg from '../assets/labor/normal-05-golden-hour.jpg';

import csectionPrepImg from '../assets/labor/csection-01-prep.jpg';
import csectionAnesthesiaImg from '../assets/labor/csection-02-anesthesia.jpg';
import csectionOrImg from '../assets/labor/csection-03-or.jpg';
import csectionMeetingImg from '../assets/labor/csection-04-meeting.jpg';
import csectionRecoveryImg from '../assets/labor/csection-05-recovery.jpg';

import { LABOR_VIDEO_CLIP_BY_ID } from './laborVideoClips';
import type {
  BraxtonVsTrueRow,
  ComparisonRow,
  CuratedResource,
  GuideChapter,
  MythFactItem,
  PartnerPhaseCard,
  UrgentSign,
  WalkthroughDeck,
  WalkthroughDeckId,
} from '../models/laborDelivery';

export const PRE_LABOR_SIGNS: readonly { title: string; detail: string; timing: string }[] = [
  {
    title: 'Baby "drops" (lightening)',
    detail:
      'Your baby settles lower into your pelvis. Breathing often feels a little easier, though pelvic pressure and bathroom trips can increase.',
    timing: 'Days to weeks before',
  },
  {
    title: 'Cervical ripening & softening',
    detail:
      'Your cervix begins to soften, thin out (efface), and sometimes open slightly (dilate) even before noticeable contractions begin.',
    timing: 'Days to weeks before',
  },
  {
    title: 'Mucus plug or "bloody show"',
    detail:
      'A thick, jelly-like discharge—clear, pink, or lightly streaked with brown/red blood—can come away all at once or in pieces as the cervix changes.',
    timing: 'Hours to days before',
  },
  {
    title: 'Dull lower backache or mild cramping',
    detail:
      'Period-like cramps or a steady ache in your lower back and thighs that gradually shifts into a more regular pattern.',
    timing: 'Hours to days before',
  },
  {
    title: 'Burst of energy (nesting) or loose stools',
    detail:
      'Natural hormones called prostaglandins help soften the cervix and can also loosen bowel movements or trigger a sudden urge to tidy and prep.',
    timing: '1–3 days before',
  },
  {
    title: 'Waters breaking (rupture of membranes)',
    detail:
      'Can feel like a slow trickle or a sudden warm gush. Note the time, color, odor, and amount—and always call your doctor or maternity unit.',
    timing: 'Before or during labor',
  },
];

export const BRAXTON_VS_TRUE_LABOR: readonly BraxtonVsTrueRow[] = [
  {
    feature: 'Pattern & timing',
    braxtonHicks: 'Irregular and unpredictable; intervals do not steadily shorten.',
    trueLabor: 'Regular rhythm that gradually moves closer together over time.',
  },
  {
    feature: 'Duration & strength',
    braxtonHicks: 'Often stay mild or moderate and vary in length; usually taper off.',
    trueLabor: 'Grow steadily longer (45–60+ sec), stronger, and harder to talk through.',
  },
  {
    feature: 'Where you feel it',
    braxtonHicks: 'Mostly tightening across the front of your belly or pelvis.',
    trueLabor: 'Often starts in the lower back and wraps around to the lower abdomen.',
  },
  {
    feature: 'Effect of movement or rest',
    braxtonHicks: 'Usually eases when you walk, lie down, shower, or drink water.',
    trueLabor: 'Continues and builds regardless of changing position, rest, or hydration.',
  },
  {
    feature: 'Cervical change',
    braxtonHicks: 'Does not cause progressive dilation of the cervix.',
    trueLabor: 'Steadily thins (effaces) and opens (dilates) the cervix for birth.',
  },
];

export const URGENT_SIGNS: readonly UrgentSign[] = [
  {
    id: 'heavy-bleeding',
    title: 'Heavy bright-red vaginal bleeding',
    detail: 'More than light pink/brown spotting (like a period or soaking a pad).',
    urgency: 'go-now',
  },
  {
    id: 'reduced-movement',
    title: 'Noticeably fewer or absent baby movements',
    detail: 'Always get checked the same day if your baby feels quieter than their usual pattern.',
    urgency: 'go-now',
  },
  {
    id: 'cord-prolapse',
    title: 'Feeling or seeing the umbilical cord',
    detail: 'If your water breaks and you feel something slipping into the vagina, seek emergency care immediately.',
    urgency: 'go-now',
  },
  {
    id: 'constant-pain',
    title: 'Sudden, severe, non-stop abdominal pain',
    detail: 'Pain that does not soften between contractions or a belly that stays rock-hard.',
    urgency: 'go-now',
  },
  {
    id: 'preeclampsia-signs',
    title: 'Severe headache, vision changes, or upper belly pain',
    detail: 'Flashing lights, blurred vision, sudden swelling of face/hands, or pain under the right ribs.',
    urgency: 'go-now',
  },
  {
    id: 'meconium-water',
    title: 'Green, brown, or foul-smelling amniotic fluid',
    detail: 'Clear or pale-straw fluid is typical; tinted fluid means your team will want to monitor baby promptly.',
    urgency: 'call-now',
  },
  {
    id: 'waters-broke',
    title: 'Your water breaks (even without contractions)',
    detail: 'Call your doctor or maternity unit with COAT details: Color, Odor, Amount, and Time.',
    urgency: 'call-now',
  },
  {
    id: 'preterm-or-fever',
    title: 'Regular contractions before 37 weeks or fever',
    detail: 'A temperature of 38°C / 100.4°F or higher, chills, or rhythmic contractions before full term.',
    urgency: 'call-now',
  },
];

export const NORMAL_DELIVERY_DECK: WalkthroughDeck = {
  id: 'normal-delivery',
  title: 'Normal (Vaginal) Delivery Walkthrough',
  shortTitle: 'Normal Delivery',
  subtitle: 'A calm, 5-chapter visual story from early contractions at home to the Golden Hour.',
  badge: '5 Chapters · ~2.5 min',
  totalDurationLabel: '~2.5 min',
  accent: 'emerald',
  slides: [
    {
      id: 'normal-01-early',
      stepNumber: 1,
      stageLabel: 'Stage 1A · Early Labor (0–6 cm)',
      title: 'Early Signs & Preparing at Home',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: normalEarlyImg,
      imageAlt:
        'Illustrated expectant mother calmly breathing on a birthing ball at home while her partner times contractions with a packed hospital bag nearby.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['normal-01-early'].videoFileName,
      motionPreset: 'zoom-in',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['normal-01-early'].motionPrompt,
      summary:
        'Contractions start mild and spaced apart as your cervix softens and gradually opens up to about 6 cm.',
      narration:
        'Early labor is your body gently warming up. Contractions usually feel like manageable period cramps, spaced fifteen to twenty minutes apart at first. Most parents are most comfortable staying at home during this phase—resting, sipping water, eating light snacks, rocking gently on a birthing ball, and casually timing contractions once they start feeling regular. When they reach around five minutes apart, lasting one minute each, for an hour—or if your water breaks—call your care team.',
      highlights: [
        'Cervix thins (effaces) and slowly opens from 0 to ~6 cm',
        'Can last several hours (often 8–20+ hours for a first baby)',
        'Rest, hydrate, take a warm shower, and conserve energy',
      ],
      partnerTip:
        'Time a few contractions quietly without clock-watching every second. Keep snacks, water, phone chargers, and the hospital bag ready by the door.',
    },
    {
      id: 'normal-02-active',
      stepNumber: 2,
      stageLabel: 'Stage 1B · Active Labor (6–8 cm)',
      title: 'Active Labor & Hospital Support',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: normalActiveImg,
      imageAlt:
        'Illustrated expectant mother leaning comfortably against her partner in a warmly lit birthing suite while a smiling midwife checks in nearby.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['normal-02-active'].videoFileName,
      motionPreset: 'pan-right',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['normal-02-active'].motionPrompt,
      summary:
        'Contractions become stronger, longer, and closer together. It is usually time to settle into your birthing room.',
      narration:
        'In active labor, contractions settle into a purposeful rhythm—stronger, lasting about forty-five to sixty seconds, and arriving every three to five minutes. Talking through a peak becomes harder, so focus turns inward. Once you settle into your birthing suite, your nurse or midwife checks your vitals and your baby’s heartbeat periodically. Staying upright, swaying together, slow walking, or leaning over the bed uses gravity to help your baby move down comfortably.',
      highlights: [
        'Cervix dilates more steadily from ~6 cm toward 8 cm',
        'Upright positions, gentle swaying, and lower-back pressure ease discomfort',
        'A great window to request your preferred pain relief if you want it',
      ],
      partnerTip:
        'Offer cool water between waves, hold steady eye contact or let her lean her full weight on you, and handle questions from staff during contractions.',
    },
    {
      id: 'normal-03-comfort',
      stepNumber: 3,
      stageLabel: 'Stage 1C · Transition (8–10 cm)',
      title: 'Transition, Breathing & Pain Relief',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: normalComfortImg,
      imageAlt:
        'Illustrated expectant mother propped on pillows practicing calm slow breathing while her partner holds her hand under a warm bedside lamp.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['normal-03-comfort'].videoFileName,
      motionPreset: 'zoom-in',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['normal-03-comfort'].motionPrompt,
      summary:
        'The shortest yet most intense stretch as your cervix completes opening to 10 cm. Take it one breath at a time.',
      narration:
        'Transition is the final bridge to full dilation—usually the most intense part of labor, and happily also the shortest, often lasting fifteen minutes to a couple of hours. It is completely normal to feel shaky, warm, nauseous, or suddenly doubt yourself. That feeling actually signals you are almost ready to meet your baby. Whether you are using slow paced breathing, gas and air, or an epidural, focus only on the single wave in front of you and soften your jaw and shoulders between contractions.',
      highlights: [
        'Cervix finishes opening from 8 cm to full 10 cm dilation',
        'Feeling shaky, hot/cold, or saying "I can’t do this" is a classic sign of progress',
        'Slow exhale breathing ("in for 4, out for 6") relaxes pelvic muscles',
      ],
      partnerTip:
        'Keep your voice low, calm, and steady. Breathe visibly with her, offer a cool damp cloth on her forehead, and remind her each wave brings baby closer.',
    },
    {
      id: 'normal-04-birth',
      stepNumber: 4,
      stageLabel: 'Stage 2 · Pushing & Birth',
      title: 'Pushing & Meeting Your Baby',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: normalBirthImg,
      imageAlt:
        'Illustrated heartwarming moment of a midwife gently lifting a freshly swaddled newborn toward the joyful, emotional mother and partner.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['normal-04-birth'].videoFileName,
      motionPreset: 'zoom-in',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['normal-04-birth'].motionPrompt,
      summary:
        'At 10 cm dilated, you work with your body and care team to guide your baby down and into your arms.',
      narration:
        'Once your cervix is fully dilated at ten centimeters, stage two begins. Many parents feel a strong, natural downward pressure and relief at finally being able to work actively with each contraction. Your doctor or midwife will coach your breathing and pacing—especially right as your baby crowns—to help protect your perineum. Pushing can take anywhere from twenty minutes to a few hours for a first baby. Then, in one unforgettable moment, your baby’s head and shoulders glide out, you hear that first cry, and your little one is lifted right toward you.',
      highlights: [
        'Active pushing can take ~20 minutes to 2–3 hours (often shorter with subsequent births)',
        'Rest completely between contractions—your team watches both you and baby closely',
        'Slow, controlled breaths as baby crowns help gently stretch tissues',
      ],
      partnerTip:
        'Help support her leg or back if asked, cheer quietly without shouting over the midwife, and soak in the moment when your baby arrives.',
    },
    {
      id: 'normal-05-golden-hour',
      stepNumber: 5,
      stageLabel: 'Stage 3 · Afterbirth & First Hour',
      title: 'The Placenta & Golden Hour',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: normalGoldenHourImg,
      imageAlt:
        'Illustrated serene new mother resting in sunlit hospital room holding her sleeping newborn skin-to-skin while her partner leans warmly beside them.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['normal-05-golden-hour'].videoFileName,
      motionPreset: 'zoom-out',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['normal-05-golden-hour'].motionPrompt,
      summary:
        'Mild contractions deliver the placenta within 5–30 minutes while you enjoy uninterrupted skin-to-skin bonding.',
      narration:
        'Your baby is here, and stage three wraps up the birth gently. After delayed cord clamping—when safe and desired—mild contractions help the placenta detach and deliver, usually within five to thirty minutes with one small push. Your care team checks your uterus and gently stitches any minor tear under numbing medicine while you stay focused on your baby. Whenever both of you are well, this first Golden Hour is reserved for warm skin-to-skin cuddling, regulating your baby’s heartbeat and temperature, and offering a calm first feed.',
      highlights: [
        'Placenta typically delivers within 5–30 minutes with much gentler cramps',
        'Skin-to-skin stabilizes baby’s warmth, breathing, blood sugar, and bonding',
        'Nurse checks bleeding and gently presses your belly to ensure the uterus stays firm',
      ],
      partnerTip:
        'Protect the quiet bubble—phones and visitor updates can wait. Help drape a warm blanket over both of them and snap one candid photo for memories.',
    },
  ],
};

export const CSECTION_DELIVERY_DECK: WalkthroughDeck = {
  id: 'c-section-delivery',
  title: 'C-Section Delivery Walkthrough',
  shortTitle: 'C-Section Delivery',
  subtitle: 'A reassuring, 5-chapter visual walkthrough from prep room to gentle recovery.',
  badge: '5 Chapters · ~2.5 min',
  totalDurationLabel: '~2.5 min',
  accent: 'sky',
  slides: [
    {
      id: 'csection-01-prep',
      stepNumber: 1,
      stageLabel: 'Step 1 · Pre-Op Preparation',
      title: 'Calm Pre-Op Preparation',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: csectionPrepImg,
      imageAlt:
        'Illustrated smiling expectant mother in a sage gown and cap sitting beside her partner in blue scrubs as a friendly OB/GYN explains the plan.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['csection-01-prep'].videoFileName,
      motionPreset: 'zoom-in',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['csection-01-prep'].motionPrompt,
      summary:
        'Your team walks through every step, answers questions, starts an IV, and dresses your partner in scrubs.',
      narration:
        'Whether your C-section is planned ahead of time or decided during labor, knowing the routine makes the room feel far calmer. For a scheduled birth, you’ll arrive a couple of hours early after fasting as advised. Your nurse helps you into a gown and cap, checks your baby’s heartbeat, places an IV in your hand or arm for fluids and preventive antibiotics, and may give a quick drink to settle stomach acid. Your OB/GYN and anesthesiologist stop by to answer questions, and your partner changes into scrubs ready to stay by your side.',
      highlights: [
        'Quick check-in, consent review, vitals, and baby heartbeat check',
        'IV line gives hydration, antibiotics, and anti-nausea support if needed',
        'Partner changes into clean scrubs, cap, and shoe covers (hospital policy permitting)',
      ],
      partnerTip:
        'Keep her glasses, lip balm, and phone ready (check hospital camera rules). Ask the team where you’ll wait during anesthesia prep so there are no surprises.',
    },
    {
      id: 'csection-02-anesthesia',
      stepNumber: 2,
      stageLabel: 'Step 2 · Comfort & Numbing',
      title: 'Anesthesia & Staying Comfortable',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: csectionAnesthesiaImg,
      imageAlt:
        'Illustrated expectant mother calmly hugging a plush pillow while a smiling nurse holds her forearms and guides her breathing.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['csection-02-anesthesia'].videoFileName,
      motionPreset: 'pan-right',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['csection-02-anesthesia'].motionPrompt,
      summary:
        'A spinal block or epidural numbs the lower half of your body so you stay awake, comfortable, and pain-free.',
      narration:
        'Most C-sections use a spinal block—or top up an epidural you already have—so you remain completely awake and comfortable from the chest down. You’ll sit on the edge of the bed hugging a pillow while a nurse gently steadies you and guides slow breaths. First comes a small numbing pinch, and soon your legs feel warm, tingly, and very heavy. A soft urinary catheter is placed after you’re numb so you don’t feel it. Your anesthesiologist carefully tests the numbness—often with something cold—before the procedure ever starts.',
      highlights: [
        'You stay awake and alert to hear and see your baby right away',
        'Warmth, heaviness, mild shivering, or slight nausea are common and easily treated',
        'General anesthesia (being asleep) is uncommon and mostly used in urgent emergencies',
      ],
      partnerTip:
        'Wait just outside if the team asks for sterile space during placement; a nurse will bring you right to your seat next to her head as soon as numbing is done.',
    },
    {
      id: 'csection-03-or',
      stepNumber: 3,
      stageLabel: 'Step 3 · Inside the OR',
      title: 'Inside the Operating Room',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: csectionOrImg,
      imageAlt:
        'Illustrated calm operating room seen from the head of the bed: partner sits beside the awake smiling mother holding her hand on the safe side of a teal drape screen.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['csection-03-or'].videoFileName,
      motionPreset: 'zoom-in',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['csection-03-or'].motionPrompt,
      summary:
        'A chest-high drape shields your view while your partner sits right beside your head. Expect pressure, not sharp pain.',
      narration:
        'The operating room is bright, cool, and staffed with a warm team all dedicated to you and your baby. A soft sterile drape screen goes up at chest height so you cannot see the surgical area, and your partner sits right next to your pillow holding your hand. Your anesthesiologist stays near your head the entire time—tell them immediately if you feel lightheaded, nauseous, anxious, or any sharp discomfort. It is completely normal to feel firm tugging, pushing, or gentle rocking sensations—like someone rummaging inside a backpack—without feeling pain.',
      highlights: [
        'Baby is usually born surprisingly quickly—often within 10–15 minutes of starting',
        'Tugging, pressure, and mild shoulder/chest heaviness are normal sensations',
        'Speak up anytime—your anesthesiologist can adjust comfort medicines in seconds',
      ],
      partnerTip:
        'Sit right by her ear, hold her hand, share calm updates or soft conversation, and focus completely on her face and breathing.',
    },
    {
      id: 'csection-04-meeting',
      stepNumber: 4,
      stageLabel: 'Step 4 · Birth & Closing',
      title: 'Hearing the First Cry & Meeting Baby',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: csectionMeetingImg,
      imageAlt:
        'Illustrated heartwarming cheek-to-cheek first meeting as the father in scrubs holds the freshly swaddled newborn beside the awake, joyful mother.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['csection-04-meeting'].videoFileName,
      motionPreset: 'zoom-in',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['csection-04-meeting'].motionPrompt,
      summary:
        'Your baby arrives in minutes! While you meet cheek-to-cheek, your surgeon carefully closes each layer.',
      narration:
        'After a firm downward press at the top of your belly to help guide baby out, you’ll hear that magical first cry. Once the pediatrician or nurse checks that baby is breathing smoothly and wraps them snug and warm, your partner can often walk over to look, trim the extra cord length if permitted, and bring your baby right beside your cheek for skin-to-skin or a tender first kiss. While you gaze at your little one, the surgical team takes about thirty to forty minutes to gently deliver the placenta and carefully stitch every layer closed.',
      highlights: [
        'Closing takes longer than delivery (~30–40 min) and focuses on neat, strong healing',
        'Ask ahead about "gentle C-section" options: clear drape, lowered screen, or OR skin-to-skin',
        'If your arms feel shaky from hormones/anesthesia, your partner can safely steady baby beside you',
      ],
      partnerTip:
        'Follow the nurse’s cue to meet baby at the warmer, narrate tiny details ("so much hair! tiny fingers!"), and bring baby close to mom’s cheek as soon as cleared.',
    },
    {
      id: 'csection-05-recovery',
      stepNumber: 5,
      stageLabel: 'Step 5 · Recovery & Bonding',
      title: 'Supported Recovery & First Days',
      durationLabel: '30 sec',
      estimatedSeconds: 26,
      imageSrc: csectionRecoveryImg,
      imageAlt:
        'Illustrated serene postpartum room with mother resting propped on pillows holding her sleeping newborn on a nursing pillow while her partner hands her water.',
      videoFileName: LABOR_VIDEO_CLIP_BY_ID['csection-05-recovery'].videoFileName,
      motionPreset: 'zoom-out',
      videoMotionPrompt: LABOR_VIDEO_CLIP_BY_ID['csection-05-recovery'].motionPrompt,
      summary:
        'Numbing fades over a few hours. Scheduled pain relief, gentle early walks, and pillow support speed healing.',
      narration:
        'In the recovery room, nurses monitor your vitals, bleeding, and incision while sensation returns to your legs over two to four hours. Skin-to-skin cuddling and your first feed usually begin right away—a plush pillow across your lap or a side-lying hold keeps pressure off your tummy. Staying on top of scheduled pain relief makes bonding and moving much easier. Within twelve to twenty-four hours, your team helps you take a slow, supported first walk and removes the catheter. Most families go home after two to four days, resting deeply while avoiding lifting anything heavier than the baby for about six weeks.',
      highlights: [
        'Stay on schedule with prescribed pain relief rather than waiting for pain to spike',
        'Support your incision gently with a pillow when coughing, laughing, or standing',
        'Log-roll onto your side to get out of bed, and take short slow walks as cleared',
      ],
      partnerTip:
        'Handle diaper changes, lifting, water refills, and passing the baby for the first couple of weeks so her core and incision can heal smoothly.',
    },
  ],
};

export const WALKTHROUGH_DECKS: Readonly<Record<WalkthroughDeckId, WalkthroughDeck>> = {
  'normal-delivery': NORMAL_DELIVERY_DECK,
  'c-section-delivery': CSECTION_DELIVERY_DECK,
};

export const NORMAL_DELIVERY_CHAPTERS: readonly GuideChapter[] = [
  {
    id: 'normal-stage-1-early',
    tag: 'Stage 1A',
    title: 'Early (Latent) Labor: Opening to ~6 cm',
    timing: 'Typically 6–20+ hours (first birth)',
    summary:
      'Your body eases into labor as your cervix softens, thins out (effaces), and gradually dilates up to roughly 6 cm.',
    sections: [
      {
        heading: 'What it feels like',
        points: [
          'Mild to moderate period-like cramps, lower back pressure, or belly tightening that comes and goes.',
          'Early contractions may start 15–20 minutes apart and last 30–45 seconds; you can usually still talk, smile, and walk.',
          'Pinkish or brownish mucus discharge ("bloody show") is common as cervical blood vessels stretch.',
        ],
      },
      {
        heading: 'What helps most',
        points: [
          'Rest or nap if early labor starts at night—you’ll appreciate the saved energy later.',
          'Eat light, easy-to-digest snacks (toast, banana, soup, yogurt) and sip water or electrolytes.',
          'Take a warm shower, sway on a birth ball, listen to calming music, or watch a comforting show.',
        ],
      },
    ],
    goodToKnow:
      'Early labor can pause and restart. That is normal and does not mean anything is wrong—use pauses to sleep and hydrate.',
    askCompanionPrompt:
      'Can you help me understand early labor signs and when I should call my doctor based on my current pregnancy week and hospital?',
  },
  {
    id: 'normal-stage-1-active',
    tag: 'Stage 1B & 1C',
    title: 'Active Labor & Transition: 6 cm to 10 cm',
    timing: 'Active: ~4–8 hrs · Transition: ~15 min–2 hrs',
    summary:
      'Contractions grow noticeably stronger, longer, and closer together until the cervix is fully open at 10 cm.',
    sections: [
      {
        heading: 'Active labor (6–8 cm)',
        points: [
          'Contractions arrive every 3–5 minutes, lasting 45–60 seconds, requiring focused breathing during peaks.',
          'At the hospital, your team monitors your blood pressure, temperature, and baby’s heart rate periodically or continuously.',
          'Changing positions every 30–45 minutes—standing, swaying, hands-and-knees, side-lying with a peanut ball—helps baby rotate.',
        ],
      },
      {
        heading: 'Transition (8–10 cm)',
        points: [
          'Contractions peak close together (every 2–3 minutes, lasting 60–90 seconds) with brief rest in between.',
          'Shaking legs, hot flashes or chills, nausea, irritability, or thinking "I can’t do this anymore" are classic signs you are nearly ready to push.',
          'A feeling of rectal pressure or an urge to bear down may begin as baby descends low into the pelvis.',
        ],
      },
    ],
    goodToKnow:
      'Relaxing your jaw, dropping your shoulders, and letting out a low, slow sigh ("horse lips" or low hum) helps relax your pelvic floor too.',
    askCompanionPrompt:
      'What breathing exercises and upright labor positions are most helpful during active labor and transition?',
  },
  {
    id: 'normal-stage-2-pushing',
    tag: 'Stage 2 · Part 1 of Delivery',
    title: 'Pushing & Birth of Your Baby',
    timing: 'Typically 20 min – 3 hours (first birth)',
    summary:
      'Delivery Part 1: at full 10 cm dilation, your baby rotates through your pelvis and is born—head first, then shoulders, then body.',
    sections: [
      {
        heading: 'Getting ready & pushing',
        points: [
          'Your care team may let you "labor down" briefly (letting contractions move baby lower on their own) before active pushing, especially with an epidural.',
          'You push during each contraction—either instinctively as you feel downward urge ("spontaneous pushing") or guided by your team—then rest completely for 1–3 minutes between waves to catch your breath.',
          'Helpful positions include semi-reclined, side-lying (great with an epidural), upright/squatting bar, or hands-and-knees depending on comfort and monitoring.',
        ],
      },
      {
        heading: 'How your baby is delivered, step by step',
        points: [
          '1. Descent & rotation: Baby’s chin tucks to their chest as contractions guide them down the birth canal—usually turning to face your back for the smoothest fit.',
          '2. Crowning & "ring of fire": The widest part of baby’s head stays visible at the opening between pushes. Unmedicated, this feels like a brief intense warm stretch. Your provider may hold a warm, wet compress against your perineum and ask you to pause and take short "pant/blow" breaths so tissues stretch slowly.',
          '3. Head is born: Forehead, nose, mouth, and chin glide out gently. Your provider quickly checks if the umbilical cord is loosely looped around the neck (a "nuchal cord"—very common, ~1 in 3 births—usually slipped right over in seconds).',
          '4. Shoulders turn & emerge ("restitution"): Baby naturally turns sideways to face your inner thigh so the top shoulder slips under your pubic bone, followed right away by the bottom shoulder.',
          '5. Body glides out: With zero bone left wider than the shoulders, the rest of baby’s slippery body slides out effortlessly in seconds—often right up onto your warm belly or chest.',
          '6. Drying, first cry & cord clamping: Your team dries baby warmly (which stimulates crying and breathing). When baby is doing well, delayed cord clamping (30–60+ seconds or until pulsing slows) lets extra iron-rich blood flow in before the cord is clamped and cut—often by your partner if they’d like.',
        ],
      },
    ],
    goodToKnow:
      'Birth isn’t quite finished the moment baby cries: every delivery has two parts—your baby first (Stage 2), and then the placenta / "afterbirth" right after (Stage 3). The good news? Delivering the soft, boneless placenta is dramatically gentler and faster.',
    askCompanionPrompt:
      'Walk me through each step of delivering the baby during Stage 2, including pushing techniques, perineal protection, and delayed cord clamping.',
  },
  {
    id: 'normal-stage-3-placenta',
    tag: 'Stage 3 · Part 2 of Delivery',
    title: 'Delivering the Placenta & The Golden Hour',
    timing: 'Typically 5–30 minutes after baby (up to 60 min if unmedicated)',
    summary:
      'Delivery Part 2: after baby arrives, mild contractions detach and deliver the temporary organ ("afterbirth") that nourished baby for nine months.',
    sections: [
      {
        heading: 'How the placenta detaches & what it feels like',
        points: [
          'Now that your baby is out, your uterus shrinks sharply and keeps contracting mildly. Because the placenta (roughly dinner-plate sized, ~500–700 g / 1–1.5 lb) cannot shrink with it, it cleanly peels away from the spongy uterine wall.',
          'Classic signs of separation your provider watches for: a small fresh gush of blood, the umbilical cord visibly lengthening, and your uterus rising and feeling rounder and firmer.',
          'What it feels like: soft and completely boneless—most parents describe mild period-like cramps, a brief warm squishy sliding sensation with one gentle push, and immediate relief while distracted by holding baby.',
        ],
      },
      {
        heading: 'Two ways the placenta can be delivered',
        points: [
          'Active management (most common & widely recommended): Right as baby’s shoulder is born or minutes after, you receive a quick oxytocin (Pitocin / Syntocinon) shot in the thigh or through your IV. Once the uterus contracts firmly, your provider applies gentle, steady tug on the cord ("controlled cord traction") while bracing your lower belly with their other hand. Usually takes 5–15 minutes and significantly lowers the risk of heavy postpartum bleeding.',
          'Physiological / natural (expectant) management: An option in uncomplicated, low-risk births if you prefer no routine medication or cord pulling. Your own natural oxytocin (boosted by skin-to-skin contact and early nursing), sitting slightly upright (gravity), and mild contractions separate and push the placenta out. Typically takes 15–60 minutes; your team will switch to active management if bleeding picks up or it takes too long.',
        ],
      },
      {
        heading: 'What your team checks right after the placenta arrives',
        points: [
          'Inspecting the placenta & sac: Your provider carefully examines both sides of the placenta, the amniotic membranes, and the 3 umbilical cord vessels (2 arteries, 1 vein) to confirm everything came out intact and nothing was left behind.',
          'Fundal check (belly massage): A nurse presses firmly on your lower belly every ~15 minutes at first to ensure your uterus stays hard like a grapefruit. Firm contraction squeezes shut the open blood vessels where the placenta was attached—that internal healing site is what causes normal postpartum bleeding (lochia) for 4–6 weeks.',
          'Checking & repairing tears: Using local numbing medicine (or your existing epidural), your provider checks gently for any vaginal or perineal tears and places thin dissolvable stitches if needed.',
          'If the placenta is slow to release (retained placenta): Uncommon (~1–3% of vaginal births). If it hasn’t delivered within ~30–60 minutes, the team first tries emptying your bladder, skin-to-skin/nursing, or extra oxytocin. If part remains firmly attached, an OB/GYN gently removes it manually under strong anesthesia (epidural top-up or spinal) along with antibiotics to prevent infection.',
        ],
      },
      {
        heading: 'The Golden Hour',
        points: [
          'Placing baby bare-skin to bare-skin on your chest helps steady their temperature, heart rate, breathing, and blood sugar—and naturally releases oxytocin to help deliver the placenta and shrink your uterus.',
          'Routine weighing, measuring, and footprints can often wait until after the first hour of cuddling and first attempt at feeding.',
          'Postpartum shivering is very common from adrenaline and hormone shifts—ask for a warm blanket.',
        ],
      },
    ],
    goodToKnow:
      'Curious to see the "tree of life" that grew your baby? Just ask—midwives and OB/GYNs are happily used to giving a quick 30-second tour of your placenta and amniotic sac before discarding it (or follow hospital policy if you have cultural or cord-blood banking plans).',
    askCompanionPrompt:
      'Compare active vs. physiological delivery of the placenta, explain why fundal massages are done, and tell me what happens during the Golden Hour.',
  },
  {
    id: 'normal-pain-relief',
    tag: 'Comfort',
    title: 'Pain Relief & Comfort Options',
    summary:
      'There is no medal for suffering—you can mix natural comfort tools and medical pain relief freely based on how your labor feels.',
    sections: [
      {
        heading: 'Non-medical comfort tools',
        points: [
          'Paced breathing, calming audio, dim lighting, and visualization to stay steady between waves.',
          'Warm shower or tub, heat packs on the lower back, or cool cloths on the forehead and neck.',
          'Birthing ball, peanut ball, rhythmic swaying, counter-pressure (firm palm press on lower back/hips), and gentle massage.',
        ],
      },
      {
        heading: 'Medical pain relief options',
        points: [
          'Nitrous oxide ("laughing gas"): inhaled through a mask right as a contraction starts; softens anxiety and takes the edge off while keeping you mobile.',
          'IV / injected opioids: soften pain and help you rest briefly, though they may cause drowsiness and are usually avoided right before delivery.',
          'Epidural: a tiny flexible tube placed in the lower back delivering steady numbing medication. You stay awake, rested, and can even nap—and it can be topped up if a C-section is needed later.',
        ],
      },
    ],
    goodToKnow:
      'Ask your OB/GYN at a 3rd-trimester visit which pain relief options are stocked 24/7 at your specific hospital.',
    askCompanionPrompt:
      'Compare epidural, nitrous oxide, and natural comfort options for labor pain relief, including pros and cons to discuss with my doctor.',
  },
  {
    id: 'normal-interventions',
    tag: 'Just in Case',
    title: 'Possible Interventions Explained Calmly',
    summary:
      'Most births unfold smoothly, and sometimes your team suggests a helping tool to keep you and baby safe. Knowing the terms removes fear.',
    sections: [
      {
        heading: 'Helping labor start or progress',
        points: [
          'Membrane sweep or induction: gently encouraging labor to start (using softening gel/tablet, a small balloon catheter, or IV oxytocin) if medically recommended or past due.',
          'Amniotomy (breaking the water): using a tiny smooth hook to release amniotic fluid; feels like a warm gush and does not hurt you or baby.',
          'Continuous fetal monitoring: soft belts around your belly watching baby’s heart rate pattern alongside contractions.',
        ],
      },
      {
        heading: 'Helping baby out safely',
        points: [
          'Perineal tears & episiotomy: minor natural tears (1st or 2nd degree) are common and heal well with dissolvable stitches. An episiotomy (a small deliberate cut) is no longer routine and is reserved for specific situations like helping baby arrive faster.',
          'Vacuum or forceps (assisted vaginal birth): occasionally used late in pushing if baby needs a gentle nudge or you are exhausted.',
          'Switching to an unplanned C-section: if labor stalls safely after trying options or baby shows signs of stress, pivoting to a C-section keeps everyone safe.',
        ],
      },
    ],
    askCompanionPrompt:
      'What questions should I ask my doctor if they recommend labor induction or another intervention (using the BRAIN framework)?',
  },
  {
    id: 'normal-recovery',
    tag: 'Recovery',
    title: 'Vaginal Birth Recovery Timeline',
    timing: 'Hospital: ~24–48 hrs · Core healing: ~6 weeks',
    summary:
      'What typical healing feels like across the first day, first week, and first six weeks—plus when to call your doctor.',
    sections: [
      {
        heading: 'First 24–48 hours (Hospital)',
        points: [
          'Normal soreness, swelling, and heavy period-like bleeding (lochia), plus mild cramping ("afterpains") as the uterus shrinks back.',
          'Ice packs wrapped in cloth, a warm peri-bottle while peeing, witch hazel pads, and prescribed stool softeners bring big relief.',
          'Most parents walk slowly to the bathroom within a few hours (once any epidural wears off).',
        ],
      },
      {
        heading: 'Weeks 1 to 6 (At home)',
        points: [
          'Bleeding gradually shifts from bright red → pink/brown → pale yellow/white over 4–6 weeks. Use pads only (no tampons).',
          'Dissolvable stitches usually dissolve within 2–4 weeks; keep the area clean, dry, and gently patted.',
          'Rest when possible, hydrate well, ease into short walks, and wait for your doctor’s clearance (often ~6 weeks) for intense exercise or intercourse.',
        ],
      },
      {
        heading: 'Call your doctor if you notice',
        points: [
          'Soaking a heavy pad in an hour, passing clots larger than a golf ball, or foul-smelling discharge.',
          'Fever (38°C / 100.4°F+), worsening pain, painful swelling/redness in one calf, shortness of breath, or persistent sadness/anxiety.',
        ],
      },
    ],
    askCompanionPrompt:
      'Give me a practical checklist of postpartum recovery comfort items to keep at home after a normal vaginal delivery.',
  },
];

export const CSECTION_DELIVERY_CHAPTERS: readonly GuideChapter[] = [
  {
    id: 'csection-planned-vs-unplanned',
    tag: 'Overview',
    title: 'Planned vs. Unplanned & Emergency C-Sections',
    summary:
      'A Cesarean birth delivers your baby through a neat horizontal opening in the lower belly and uterus. Every C-section is real birth.',
    sections: [
      {
        heading: 'Common reasons for a planned (elective/scheduled) C-section',
        points: [
          'Baby is positioned feet- or bottom-first (breech) or sideways (transverse) near full term.',
          'Placenta covers the cervix (placenta previa) or certain fibroids/medical conditions make vaginal birth riskier.',
          'Expecting multiples in certain positions, a very large estimated baby with diabetes, or a prior complex uterine surgery.',
        ],
      },
      {
        heading: 'Why an unplanned or urgent C-section happens',
        points: [
          'Labor stops progressing safely despite time, position changes, and medications.',
          'Baby’s heart-rate monitor shows signs they would be happier born sooner rather than continuing labor.',
          'Not every "unplanned" C-section is a frantic emergency—many move at a calm, steady pace with you awake and your partner present.',
        ],
      },
    ],
    askCompanionPrompt:
      'What are the differences between a planned, unplanned, and emergency C-section, and what questions should I ask my OB/GYN ahead of time?',
  },
  {
    id: 'csection-prep',
    tag: 'Before OR',
    title: 'Pre-Op Preparation: Step by Step',
    timing: 'Typically 1.5–2 hours before a planned birth',
    summary:
      'Knowing every small prep step in advance keeps check-in calm and predictable.',
    sections: [
      {
        heading: 'The night before & morning of (scheduled)',
        points: [
          'Follow your hospital’s exact fasting rules for solid food and clear liquids (helps keep your stomach safe under anesthesia).',
          'Shower with plain or antiseptic soap as instructed, and avoid lotions, heavy perfumes, nail polish, or jewelry.',
          'Do not shave your lower belly right before surgery (tiny nicks increase infection risk; the nurse gently trims if needed).',
        ],
      },
      {
        heading: 'In the pre-op room',
        points: [
          'Check-in, signing consent, vital signs, blood work if needed, and a quick check of baby’s position and heartbeat.',
          'IV drip placed in your arm/hand for fluids and a single dose of preventive antibiotic; antacid liquid/tablet to protect your stomach.',
          'Meet your OB/GYN and anesthesiologist; your partner puts on clean scrubs and a cap.',
        ],
      },
    ],
    askCompanionPrompt:
      'Help me prepare a quick list of questions for my pre-op check-in before a scheduled C-section.',
  },
  {
    id: 'csection-anesthesia',
    tag: 'Comfort',
    title: 'Anesthesia, Numbing & Normal Sensations',
    summary:
      'Regional anesthesia keeps you comfortable from the chest down while staying awake to experience your baby’s arrival.',
    sections: [
      {
        heading: 'Types of anesthesia',
        points: [
          'Spinal block (most common for planned C-sections): a single gentle dose in the lower back that works rapidly and reliably for a few hours.',
          'Epidural top-up: if you already have an epidural in place from labor, stronger numbing medicine is given through the same tiny tube.',
          'General anesthesia (rare): you sleep deeply through the birth; reserved for urgent situations or when spinal/epidural isn’t safe.',
        ],
      },
      {
        heading: 'Normal feelings (so they don’t startle you)',
        points: [
          'Warmth and heavy numbness spreading down your legs within minutes, followed by a quick ice/touch test to verify total comfort.',
          'A urinary catheter is placed after numbing so your bladder stays empty comfortably (usually removed within 12–24 hours).',
          'Shivering, mild itching, ear popping, or brief nausea from blood-pressure shifts are very common—tell your anesthesiologist immediately and they can fix it fast.',
          'Sometimes your chest feels slightly "heavy" because lower rib muscles are numb, even though your oxygen and breathing are completely normal (checked continuously on the monitor).',
        ],
      },
    ],
    askCompanionPrompt:
      'What does a spinal block feel like during a C-section, and how does the anesthesiologist handle nausea or shivering?',
  },
  {
    id: 'csection-or',
    tag: 'Inside the OR · Baby & Placenta',
    title: 'What Happens Inside the Operating Room',
    timing: 'Baby: ~10–15 min · Placenta: +1–3 min · Total time: ~45–60 min',
    summary:
      'Both deliveries—baby first, then placenta—happen within minutes through the same low incision; most of the time in the room is spent calmly preparing and carefully closing.',
    sections: [
      {
        heading: 'Who is in the room',
        points: [
          'Your OB/GYN surgeon and an assisting surgeon/doctor.',
          'Anesthesiologist (or nurse anesthetist) seated right near your head monitoring your comfort continuously.',
          'Operating room nurses (sterile & circulating) and a pediatrician/neonatal nurse standing ready just for your baby.',
          'Your birth partner seated right next to your head (in most awake C-sections, per hospital policy).',
        ],
      },
      {
        heading: 'Opening & reaching your baby (~5–10 min)',
        points: [
          'Your belly is cleaned with warm antiseptic, draped with sterile sheets, and shielded by a neat chest-high screen.',
          'Before starting, your team double-checks numbness with a gentle cold or pinch test so you feel zero sharp pain.',
          'The surgeon makes a low horizontal "bikini-line" skin incision (~10–15 cm / 4–6 in) just above the pubic hairline, opens the underlying fascia, gently parts (stretches apart rather than cuts) the vertical abdominal muscles, shifts the bladder safely downward, and opens the lower uterus.',
          'Amniotic fluid is suctioned away—you’ll hear a loud whooshing or slurping sound, which is completely normal.',
        ],
      },
      {
        heading: 'Delivery Part 1: Delivering your baby (~1–3 min)',
        points: [
          'The surgeon cradles baby’s head (or bottom, if breech) inside the uterus while the assisting doctor presses firmly downward on the very top of your belly/ribcage ("fundal pressure").',
          'Expect strong pushing, rocking, or a brief heavy "washing-machine" pressure for ~15–60 seconds—but never sharp pain—followed by a sudden lightness and your baby’s first cry!',
          'When baby is doing well, delayed cord clamping (30–60 seconds) is often still done before clamping and cutting the umbilical cord and bringing baby to the warm crib or beside you.',
        ],
      },
      {
        heading: 'Delivery Part 2: Delivering the placenta (~1–3 min)',
        points: [
          'As soon as baby is born, your anesthesiologist starts IV oxytocin (Pitocin) to help your uterus shrink firmly and limit bleeding.',
          'Through the exact same uterine opening, the surgeon gently delivers the placenta—usually with gentle traction on the cord rather than forceful peeling.',
          'The surgeon wipes and inspects the inside of your uterus with sterile gauze to confirm zero placenta or membrane fragments remain.',
          'You may feel another brief wave of light tugging or pressure—and sometimes momentary nausea from the hormone/pressure shift. Tell your anesthesiologist immediately; quick IV medicine settles it in seconds.',
        ],
      },
      {
        heading: 'Careful closing (~25–40 min)',
        points: [
          'Most of your time in the OR happens after both baby and placenta are already out—this is often when your partner brings swaddled baby right beside your cheek!',
          'The surgeon checks nearby tissues, repairs the uterine opening with strong dissolvable stitches, confirms bleeding is minimal, and closes the abdominal layers.',
          'The outer skin is finished with dissolvable hidden stitches, surgical glue, Steri-Strips, or staples and covered with a sterile dressing.',
          'At the end, the doctor gives a brief, firm press on your lower belly to confirm the uterus is hard and clear initial blood—remember, normal vaginal bleeding (lochia) still happens for 4–6 weeks because of the internal site where the placenta was attached.',
        ],
      },
    ],
    goodToKnow:
      'Ask your hospital if they support "gentle / family-centered C-section" touches: soothing playlist, keeping one arm freer from monitoring wires, lowering the drape slightly at birth, or early skin-to-skin.',
    askCompanionPrompt:
      'Walk me through each phase inside the C-section OR—including how baby and then the placenta are delivered—and what "gentle C-section" options I can ask for.',
  },
  {
    id: 'csection-first-moments',
    tag: 'Bonding',
    title: 'First Moments, Skin-to-Skin & Feeding',
    summary:
      'You can still bond deeply and breastfeed or feed smoothly after a C-section—just with a couple of smart ergonomic adjustments.',
    sections: [
      {
        heading: 'Right after birth',
        points: [
          'Baby is dried, stimulated to cry, and checked briefly by the baby team; delayed cord clamping is often still possible when stable.',
          'Your partner can bring baby right beside your cheek in the OR, or skin-to-skin begins on your upper chest in recovery.',
          'It is completely normal if your hands feel shaky—let your partner or nurse safely support baby while you soak them in.',
        ],
      },
      {
        heading: 'Comfortable feeding positions',
        points: [
          'Football (clutch) hold: tuck baby along your side supported by a pillow so nothing presses on your incision.',
          'Side-lying hold: lie comfortably on your side facing baby with pillows behind your back and between your knees.',
          'Laid-back hold with a firm cushion across your lap. Milk production starts normally (full mature milk may occasionally take an extra day—frequent skin-to-skin and feeding helps!).',
        ],
      },
    ],
    askCompanionPrompt:
      'What are the most comfortable breastfeeding or bottle-feeding holds after a C-section to protect the incision?',
  },
  {
    id: 'csection-recovery',
    tag: 'Recovery',
    title: 'C-Section Recovery Timeline & Incision Care',
    timing: 'Hospital: ~2–4 days · Major healing: ~6–8 weeks',
    summary:
      'A C-section is both welcoming a newborn and healing from major abdominal surgery—give yourself grace, scheduled relief, and real help.',
    sections: [
      {
        heading: 'First 24 hours & hospital stay (Days 1–3)',
        points: [
          'Spinal numbness fades over 2–4 hours. Nurses check your vitals, dressing, and vaginal bleeding (yes—you still have lochia bleeding after a C-section!).',
          'Take prescribed pain relievers on schedule rather than waiting for pain to spike—comfort helps you breathe deeply, feed, and move sooner.',
          'Within 12–24 hours, nurses help you sit up, dangle your legs, and take a slow short walk (great for circulation and trapped gas pain!).',
          'Use the "log-roll" technique to get out of bed: bend knees, roll onto your side, drop legs off the edge, and push up with your arms.',
        ],
      },
      {
        heading: 'Weeks 1 to 6+ at home',
        points: [
          'Incision care: keep it clean and dry, let soapy shower water gently rinse over it (don’t scrub or soak in a bath), and pat dry with a clean towel. Wear loose, high-waisted cotton underwear.',
          'Hold a small folded pillow gently over your incision when coughing, sneezing, laughing, or standing up.',
          'Avoid lifting anything heavier than your baby, strenuous housework, or abdominal workouts until cleared at your 6-week checkup.',
          'Only drive once you are off strong sedating pain medicines and can twist comfortably and brake suddenly without pain (often 2–6 weeks; check with your doctor).',
          'Note: Mild numbness or tingling near the scar is normal as tiny surface nerves heal over months.',
        ],
      },
      {
        heading: 'Call your doctor right away if you notice',
        points: [
          'Increasing redness, warmth, swelling, pus, or separation along the incision line.',
          'Fever (38°C / 100.4°F+), worsening belly pain, heavy vaginal bleeding (soaking a pad in an hour), or foul-smelling discharge.',
          'Painful swelling/warmth in one leg, chest pain, shortness of breath, painful urination, or overwhelming sadness/anxiety.',
        ],
      },
    ],
    askCompanionPrompt:
      'Share a week-by-week C-section recovery plan and practical tips for setting up our home before surgery.',
  },
];

export const NORMAL_VS_CSECTION_COMPARISON: readonly ComparisonRow[] = [
  {
    aspect: 'Timing & predictability',
    normal: 'Usually starts spontaneously around 37–42 weeks (exact day unpredictable unless induced).',
    cSection: 'Planned C-sections have a scheduled date (typically ~39 weeks); unplanned ones happen during labor as needed.',
  },
  {
    aspect: 'Duration of birth',
    normal: 'Active labor + pushing often spans 6–18+ hours for a first baby (varies widely).',
    cSection: 'Total OR time is ~45–60 minutes; baby is typically born in the first 10–15 minutes.',
  },
  {
    aspect: 'Delivery Part 1: How baby arrives',
    normal: 'At 10 cm dilation, contractions and pushing guide baby down the birth canal—head crowns & emerges first, then shoulders rotate out, then the body slips right out.',
    cSection: 'Through a low horizontal incision, the surgeon cradles baby while an assistant applies brief firm downward pressure at the top of your belly to lift baby out (~1–3 min).',
  },
  {
    aspect: 'Delivery Part 2: How placenta arrives',
    normal: '5–30 min after baby (up to 60 min unmedicated): mild contractions detach it, delivered via active management (oxytocin + gentle cord traction) or a natural gentle push.',
    cSection: '1–3 min after baby: IV oxytocin is started and the surgeon gently removes the placenta through the exact same uterine opening, then wipes the uterus clear before closing.',
  },
  {
    aspect: 'Anesthesia & alertness',
    normal: 'Optional—ranges from unmedicated breathing or nitrous oxide to an epidural. Awake throughout.',
    cSection: 'Usually a spinal block or epidural top-up (awake and numb from chest down). General anesthesia is rare.',
  },
  {
    aspect: 'What you feel',
    normal: 'Rhythmic contractions, pelvic pressure, and stretching during pushing (softened significantly with an epidural).',
    cSection: 'No sharp pain; firm tugging, pulling, or gentle rocking sensations during delivery.',
  },
  {
    aspect: 'Partner’s role',
    normal: 'Active physical & emotional coach throughout labor—breathing, massage, hydration, advocating, catching/cord cutting.',
    cSection: 'Seated beside your head in the OR holding your hand, reassuring you, and welcoming baby close for cheek-to-cheek bonding.',
  },
  {
    aspect: 'Skin-to-skin & first feed',
    normal: 'Usually immediate on your chest during the Golden Hour when both are stable.',
    cSection: 'Often cheek-to-cheek in the OR and full skin-to-skin in recovery; pillow-supported holds protect the incision.',
  },
  {
    aspect: 'Typical hospital stay',
    normal: 'Usually 24–48 hours when uncomplicated.',
    cSection: 'Usually 2–4 days for incision monitoring and supported mobility.',
  },
  {
    aspect: 'Early mobility & soreness',
    normal: 'Usually up walking within hours; main soreness is perineal tenderness/swelling or minor stitches.',
    cSection: 'First slow supported walk within 12–24 hours; abdominal incision soreness and gas discomfort peak around days 2–3.',
  },
  {
    aspect: 'Postpartum bleeding (lochia)',
    normal: 'Yes—typically lasts 4–6 weeks as the uterus heals.',
    cSection: 'Yes—still occurs for 4–6 weeks (often slightly lighter initially, then tapers similarly).',
  },
  {
    aspect: 'Core recovery timeline',
    normal: 'Often feeling steadier in 2–3 weeks; routine checkup and clearance around 6 weeks.',
    cSection: 'Major abdominal healing takes 6–8 weeks; avoid lifting heavier than baby during early recovery.',
  },
  {
    aspect: 'Future pregnancies',
    normal: 'Generally uncomplicated spacing and lower surgical risk in future births.',
    cSection: 'Many parents can choose either a repeat C-section or VBAC (vaginal birth after cesarean)—discuss timing (often 18+ months) with your OB/GYN.',
  },
];

export const MYTHS_VS_FACTS: readonly MythFactItem[] = [
  {
    id: 'myth-water-movie',
    deliveryType: 'Normal',
    myth: 'Labor always begins with a dramatic gush of water like in the movies.',
    fact: 'Only a minority of labors begin with waters breaking before contractions—and even then, it is often a gentle trickle rather than a dramatic splash.',
  },
  {
    id: 'myth-csection-easy',
    deliveryType: 'C-Section',
    myth: 'A C-section is the "easy way out."',
    fact: 'A C-section is major abdominal surgery followed by weeks of incision healing while caring for a newborn 24/7. Both vaginal and Cesarean births require tremendous strength.',
  },
  {
    id: 'myth-csection-asleep',
    deliveryType: 'C-Section',
    myth: 'You are knocked out and miss your baby’s birth during a C-section.',
    fact: 'Most C-sections use spinal or epidural anesthesia so you remain awake, alert, and able to hear your baby’s first cry and see them immediately.',
  },
  {
    id: 'myth-csection-breastfeeding',
    deliveryType: 'C-Section',
    myth: 'You cannot breastfeed successfully after a C-section.',
    fact: 'The placenta leaving triggers milk hormones in both birth types. With early skin-to-skin, frequent feeds, and supportive pillows (like football hold), breastfeeding works well after a C-section.',
  },
  {
    id: 'myth-epidural-window',
    deliveryType: 'Normal',
    myth: 'Once you pass a certain dilation, it is always too late for an epidural.',
    fact: 'As long as an anesthesiologist is available and you can sit still safely for a few minutes before pushing begins, an epidural can often still be placed even later in labor.',
  },
  {
    id: 'myth-csection-no-bleeding',
    deliveryType: 'C-Section',
    myth: 'You don’t have vaginal bleeding after a C-section.',
    fact: 'Postpartum bleeding (lochia) comes from where the placenta detached inside the uterus, so it happens after BOTH normal and C-section births—pack maternity pads either way!',
  },
  {
    id: 'myth-once-csection',
    deliveryType: 'C-Section',
    myth: 'Once you have a C-section, you can never have a vaginal birth.',
    fact: 'Many parents with one prior low-transverse C-section are great candidates for a VBAC (vaginal birth after cesarean) in a future pregnancy, depending on individual history.',
  },
  {
    id: 'myth-birth-plan-rigid',
    deliveryType: 'Both',
    myth: 'Learning about both birth types means inviting a C-section.',
    fact: 'Knowing both pathways replaces fear of the unknown with calm confidence. Even when aiming for a normal birth, understanding C-sections helps you feel grounded if plans pivot.',
  },
];

export const PARTNER_PHASE_CARDS: readonly PartnerPhaseCard[] = [
  {
    id: 'partner-early',
    phase: 'Phase 1',
    title: 'Early Labor at Home',
    subtitle: 'Set a calm tone and save her energy',
    doList: [
      'Keep the vibe relaxed—dim lights, comforting show or music, no frantic pacing.',
      'Offer light snacks and water every hour so she stays fueled.',
      'Time a handful of contractions quietly once they feel rhythmic (watch for 5-1-1).',
      'Check fuel in the car, charge phones/power bank, and confirm the route & hospital entrance.',
    ],
    sayThis: [
      '"There’s no rush—let’s just rest and take it one wave at a time."',
      '"Can I bring you warm water, a snack, or run a warm shower?"',
    ],
    keepHandy: ['Doctor & maternity ward phone number', 'Medical reports folder & ID', 'Hospital bag & chargers'],
  },
  {
    id: 'partner-active',
    phase: 'Phase 2',
    title: 'Active Labor & Pushing',
    subtitle: 'Be her steady anchor, hands, and voice',
    doList: [
      'Apply firm counter-pressure with the heel of your palm on her lower back/sacrum during contractions (ask "harder or lighter?").',
      'Offer a straw for sips of water, lip balm, or a cool damp washcloth between contractions.',
      'Act as her calm buffer—answer routine questions from staff or family texts so she doesn’t have to think mid-wave.',
      'Remember to eat and sip water yourself so you don’t get dizzy in the room!',
    ],
    sayThis: [
      '"Drop your shoulders… soften your jaw… slow breath out with me."',
      '"That wave is already fading. You are doing amazingly."',
      '"We are right here together—I’ve got you."',
    ],
    keepHandy: ['Lip balm & hair tie', 'Warm socks & cool cloth', 'Snacks & water bottle for yourself'],
  },
  {
    id: 'partner-csection',
    phase: 'Phase 3',
    title: 'Inside the C-Section OR',
    subtitle: 'Stay right by her ear—you are her familiar world',
    doList: [
      'Stay seated right beside her pillow on the head side of the drape; avoid peeking over if squeamish.',
      'Hold her hand, speak calmly, and remind her that tugging/pressure and mild shivering are completely normal.',
      'Relay immediately to the anesthesiologist if she whispers that she feels nauseous, dizzy, cold, or uncomfortable.',
      'When baby arrives, follow the nurse’s cue to meet baby and narrate tiny joyful details back to her until baby is beside her cheek.',
    ],
    sayThis: [
      '"Look right at me—everyone here is calm and smiling. You’re safe."',
      '"Just a few more minutes and we hear that little voice!"',
      '"Our baby is here—so tiny and perfect, bringing them right to you."',
    ],
    keepHandy: ['Clean scrubs & cap (provided by hospital)', 'Her glasses so she can see baby clearly', 'Phone on silent (ask before photos)'],
  },
  {
    id: 'partner-postpartum',
    phase: 'Phase 4',
    title: 'First 48 Hours Postpartum',
    subtitle: 'Protect rest, nutrition, and the quiet bubble',
    doList: [
      'Take lead on diaper changes, burping, swaddling, lifting the baby, and handing baby to her for feeds.',
      'Track medication timings (especially scheduled pain relief & stool softeners) so she never falls behind.',
      'Keep her water bottle topped up every single time she sits down to feed.',
      'Manage eager family updates and gently enforce short visitor windows so she can truly sleep.',
    ],
    sayThis: [
      '"Don’t get up—I’ll pass you the baby, pillows, and water."',
      '"Let me handle the family messages today so you can nap."',
      '"How are YOU feeling—physically and emotionally?"',
    ],
    keepHandy: ['Medication timer note on phone', 'Large straw water tumbler', 'Extra pillows for feeding & incision support'],
  },
];

/**
 * Curated official written patient-education guides (live-verified NHS pages).
 * Playable, embed-verified clinician & 3D animation YouTube videos live in
 * `src/data/laborCuratedVideos.ts` and are embedded inline beside every topic.
 */
export const CURATED_RESOURCES: readonly CuratedResource[] = [
  {
    id: 'nhs-signs',
    tab: 'overview',
    kind: 'official-guide',
    title: 'Signs that labour has begun',
    source: 'NHS (UK)',
    description:
      'Clear clinical checklist covering early contractions, show, waters breaking, and when to ring the maternity unit.',
    url: 'https://www.nhs.uk/pregnancy/labour-and-birth/signs-of-labour/signs-that-labour-has-begun/',
    formatLabel: 'Verified Guide',
  },
  {
    id: 'nhs-stages',
    tab: 'normal',
    kind: 'official-guide',
    title: 'The stages of labour and birth',
    source: 'NHS (UK)',
    description:
      'Step-by-step medical overview of the 1st, 2nd, and 3rd stages of vaginal birth, including monitoring and pushing.',
    url: 'https://www.nhs.uk/pregnancy/labour-and-birth/what-happens/the-stages-of-labour-and-birth/',
    formatLabel: 'Verified Guide',
  },
  {
    id: 'nhs-pain-relief',
    tab: 'normal',
    kind: 'official-guide',
    title: 'Pain relief in labour',
    source: 'NHS (UK)',
    description:
      'Balanced breakdown of breathing, water, gas and air, TENS, opioids, and epidurals—how each works and side effects.',
    url: 'https://www.nhs.uk/pregnancy/labour-and-birth/what-happens/pain-relief-in-labour/',
    formatLabel: 'Verified Guide',
  },
  {
    id: 'nhs-csection',
    tab: 'c-section',
    kind: 'official-guide',
    title: 'Caesarean section: What happens',
    source: 'NHS (UK)',
    description:
      'Detailed hospital walkthrough of preparing for a C-section, spinal/epidural anesthesia, the operation, and recovery.',
    url: 'https://www.nhs.uk/conditions/caesarean-section/what-happens/',
    formatLabel: 'Verified Guide',
  },
];
