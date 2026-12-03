import witchingHourImg from '../assets/parenting/01-witching-hour.jpg';
import sleepTransferImg from '../assets/parenting/02-sleep-transfer.jpg';
import spoonDropImg from '../assets/parenting/03-spoon-drop.jpg';
import throwingFoodImg from '../assets/parenting/04-throwing-food.jpg';
import hittingBitingImg from '../assets/parenting/05-hitting-biting.jpg';
import diaperWrestleImg from '../assets/parenting/06-diaper-wrestle.jpg';
import publicMeltdownImg from '../assets/parenting/07-public-meltdown.jpg';
import brushTeethImg from '../assets/parenting/08-brush-teeth.jpg';
import bedtimeStallingImg from '../assets/parenting/09-bedtime-stalling.jpg';
import goAwayWordsImg from '../assets/parenting/10-go-away-words.jpg';
import unsolicitedAdviceImg from '../assets/parenting/11-unsolicited-advice.jpg';
import partnerTagTeamImg from '../assets/parenting/12-partner-tag-team.jpg';
import carSeatCalmImg from '../assets/parenting/13-car-seat.jpg';

import witchingHourReflexImg from '../assets/parenting/01-witching-hour-reflex.jpg';
import sleepTransferReflexImg from '../assets/parenting/02-sleep-transfer-reflex.jpg';
import spoonDropReflexImg from '../assets/parenting/03-spoon-drop-reflex.jpg';
import throwingFoodReflexImg from '../assets/parenting/04-throwing-food-reflex.jpg';
import hittingBitingReflexImg from '../assets/parenting/05-hitting-biting-reflex.jpg';
import diaperWrestleReflexImg from '../assets/parenting/06-diaper-wrestle-reflex.jpg';
import publicMeltdownReflexImg from '../assets/parenting/07-public-meltdown-reflex.jpg';
import brushTeethReflexImg from '../assets/parenting/08-brush-teeth-reflex.jpg';
import bedtimeStallingReflexImg from '../assets/parenting/09-bedtime-stalling-reflex.jpg';
import goAwayWordsReflexImg from '../assets/parenting/10-go-away-words-reflex.jpg';
import unsolicitedAdviceReflexImg from '../assets/parenting/11-unsolicited-advice-reflex.jpg';
import partnerTagTeamReflexImg from '../assets/parenting/12-partner-tag-team-reflex.jpg';

import type { ParentingScenario } from '../models/parentingMoments';
import { PARENTING_VIDEOS } from './parentingVideos';

/**
 * 13 illustrated flagship stories:
 * - 12 dual-panel watercolor comic strips (24 matching reflex + calm frames)
 * - 1 illustrated proactive "Teach From Day One" card (car seat independence)
 */
export const ILLUSTRATED_PARENTING_STORIES: readonly ParentingScenario[] = [
  {
    id: 'throwing-food',
    kind: 'illustrated-comic',
    palette: 'sage',
    badgeLabel: 'Mealtime',
    title: 'Throwing Food Off the Plate',
    shortLabel: 'Throwing food',
    reflexImageSrc: throwingFoodReflexImg,
    reflexImageAlt:
      'Watercolor illustration of an exasperated mother gesturing toward spilled peas while her tearful toddler tips the bowl off the highchair tray.',
    imageSrc: throwingFoodImg,
    imageAlt:
      'Watercolor illustration of an expressive toddler tilting a bowl of peas off a highchair tray while a calm mother holds out a small empty all-done bowl.',
    slides: {
      hook: 'Half their dinner just hit the floor.',
      insteadOf: 'STOP throwing food! I worked so hard to cook that!',
      doInstead: 'Food stays on the tray. Put extras in this bowl—or all done?',
      whyShort: 'They’re usually full or overwhelmed—not being disrespectful.',
      oneMove: 'Stay boring. Serve smaller portions + an empty “no-thank-you” bowl.',
      theyLearn: 'I have a safe way to say I don’t want this.',
      repairShort: 'I got loud at lunch. I’m sorry. Next meal let’s use your helper bowl.',
      partnerLine: 'Team rule: one calm reminder, then end the meal neutrally.',
    },
    practicePrompt: 'Dinner is half eaten and peas just flew onto the floor. What do you say?',
    practiceChoices: [
      {
        id: 'tf-a',
        text: 'STOP wasting food! Sit there until you say sorry.',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Cries or flings the rest of the bowl to escape the tension.',
        why: 'Little ones can’t grasp food waste yet; big reactions fuel power struggles.',
      },
      {
        id: 'tf-b',
        text: 'Food stays on the tray. Put extras here—or are you all done?',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Drops two peas in the side bowl and signs or says “all done.”',
        why: 'Clear limit plus an easy action for full hands.',
      },
      {
        id: 'tf-c',
        text: 'Put the peas right back: “Just two more bites, please!”',
        outcome: 'closer',
        outcomeLabel: 'Gentle, misses the cue',
        childReaction: 'Swipes them straight back off to make their point louder.',
        why: 'Pressuring bites when they signal fullness triggers another throw.',
      },
    ],
    video: PARENTING_VIDEOS.throwingFood,
    askCompanionPrompt:
      'Give me short storyboard scripts for a toddler who throws food off the highchair tray.',
  },
  {
    id: 'public-meltdown',
    kind: 'illustrated-comic',
    palette: 'amber',
    badgeLabel: 'Big feelings',
    title: 'Meltdown in a Grocery Aisle',
    shortLabel: 'Public meltdown',
    reflexImageSrc: publicMeltdownReflexImg,
    reflexImageAlt:
      'Watercolor illustration of an embarrassed flushed mother standing over her wailing toddler in a grocery aisle with a shushing finger raised while shoppers pass.',
    imageSrc: publicMeltdownImg,
    imageAlt:
      'Watercolor illustration of a 3-year-old crying on a grocery store aisle floor hugging a plush bunny while a calm mother kneels nearby offering open reassuring presence.',
    slides: {
      hook: 'Floor tears at checkout while strangers stare.',
      insteadOf: 'Shhh! Everybody is looking at you—get up or I’m leaving!',
      doInstead: 'You really wanted that. It’s okay to be sad. I’m right here.',
      whyShort: 'Their thinking brain is offline—extra words pour fuel on the fire.',
      oneMove: 'Mute the audience. Kneel close, stop explaining, and breathe slowly.',
      theyLearn: 'My big feelings don’t scare my parent away.',
      repairShort: 'The store got loud and I snapped. I’m sorry—I love you.',
      partnerLine: 'One finishes checkout; the other calmly steps outside with baby.',
    },
    practicePrompt: 'Full-volume floor sobbing in the aisle while two shoppers stare:',
    practiceChoices: [
      {
        id: 'pm-a',
        text: 'Hand over the snack quickly so the crying stops right now.',
        outcome: 'closer',
        outcomeLabel: 'Fast peace, tougher next trip',
        childReaction: 'Quiet today—but louder meltdowns start faster next visit.',
        why: 'Caving teaches that huge volume changes a boundary.',
      },
      {
        id: 'pm-b',
        text: 'Everybody is staring! Stop acting like a baby or I’ll leave!',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Clings to your leg sobbing harder in pure panic.',
        why: 'Shame and threats flood an overwhelmed brain with fear.',
      },
      {
        id: 'pm-c',
        text: 'Step aside, kneel softly: “You’re really upset. I’m right here.” Wait quietly.',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Crying peaks in 2–3 minutes, then softens into a hug.',
        why: 'Fewer words + steady calm let the storm pass naturally.',
      },
    ],
    video: PARENTING_VIDEOS.meltdown,
    askCompanionPrompt:
      'Give me a short, memorable plan for handling a toddler meltdown in public.',
  },
  {
    id: 'witching-hour',
    kind: 'illustrated-comic',
    palette: 'sky',
    badgeLabel: 'Newborn',
    title: 'Nonstop Evening Crying',
    shortLabel: 'Witching hour',
    reflexImageSrc: witchingHourReflexImg,
    reflexImageAlt:
      'Watercolor illustration of a frazzled mother under a bright overhead nursery lamp frantically waving a colorful rattle while her overstimulated newborn cries harder.',
    imageSrc: witchingHourImg,
    imageAlt:
      'Watercolor illustration of a tender mother gently rocking a crying newborn in a dimly lit evening nursery while her partner places a reassuring hand on her back.',
    slides: {
      hook: 'Fed, dry, burped — still crying hard at sunset.',
      insteadOf: 'What is WRONG with you?! Please just stop crying!',
      doInstead: 'You’re safe. It was a big, bright day. I’m right here.',
      whyShort: 'Their tiny nervous system is overloaded from a full day of stimulation.',
      oneMove: 'Dim lights. Pick ONE rhythm (snug hold + shush + sway) for 5 minutes.',
      theyLearn: 'Your slow heartbeat means I’m warm and safe.',
      repairShort: 'That evening was so loud and hard. I took a breath—we’re okay.',
      partnerLine: 'Swap every 15 minutes before either parent hits a wall.',
    },
    practicePrompt: 'Baby is fed, clean, and burped—still wailing at 7 PM. Next move?',
    practiceChoices: [
      {
        id: 'wh-a',
        text: 'Dim lights, hold snug, add steady shushing, and sway slowly for 5 minutes.',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Gradually softens as extra sensory input drops away.',
        why: 'One steady rhythm calms an overstimulated newborn brain.',
      },
      {
        id: 'wh-b',
        text: 'Turn on bright musical toys and bounce faster to distract them.',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Turns away and cries even louder.',
        why: 'Evening crying is overload, not boredom—extra lights add stress.',
      },
      {
        id: 'wh-c',
        text: 'Place baby safely on their back in the crib for 5 minutes to catch my breath.',
        outcome: 'closer',
        outcomeLabel: 'Smart safety pause',
        childReaction: 'Stays completely safe while you return noticeably calmer.',
        why: 'Resetting yourself first is always safe and good parenting.',
      },
    ],
    video: PARENTING_VIDEOS.crying,
    askCompanionPrompt:
      'Give me a quick evening crying soothing checklist for a newborn.',
  },
  {
    id: 'hitting-biting',
    kind: 'illustrated-comic',
    palette: 'rose',
    badgeLabel: 'Boundaries',
    title: 'Hitting or Biting When Mad',
    shortLabel: 'Hitting & biting',
    reflexImageSrc: hittingBitingReflexImg,
    reflexImageAlt:
      'Watercolor illustration of a frustrated mother pointing a stern scolding finger while her upset toddler clutches their cheeks crying beside wooden blocks.',
    imageSrc: hittingBitingImg,
    imageAlt:
      'Watercolor illustration of a mother in a sage sweater kneeling at eye level, gently holding her tearful toddler’s wrist beside a fallen block tower.',
    slides: {
      hook: 'You said “no” — and a tiny hand swings at you.',
      insteadOf: 'HEY! No hitting!! Say sorry RIGHT NOW!',
      doInstead: 'I won’t let you hit. Mad is okay—hitting hurts.',
      whyShort: 'Impulse control isn’t built yet—their body reacts faster than words.',
      oneMove: 'Calmly block the hand with soft firmness. Keep it under 10 words.',
      theyLearn: 'You’re strong enough to keep us both safe.',
      repairShort: 'I got startled and yelled. Sorry for yelling—I still won’t let you hit.',
      partnerLine: 'If another kid was bumped, comfort the hurt child first.',
    },
    practicePrompt: 'You say “all done” and your toddler swings toward your face:',
    practiceChoices: [
      {
        id: 'hb-a',
        text: 'Gently catch their hand: “I won’t let you hit. You can stomp or hit this pillow.”',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Cries about stopping—without swinging again.',
        why: 'Immediate safety + short, low-drama words hold the limit cleanly.',
      },
      {
        id: 'hb-b',
        text: 'Give a 3-minute talk about empathy and how hitting hurts feelings.',
        outcome: 'closer',
        outcomeLabel: 'Too many words mid-storm',
        childReaction: 'Screams louder or swats again—can’t process lectures yet.',
        why: 'Save teaching for after everyone is completely calm.',
      },
      {
        id: 'hb-c',
        text: 'Yell “We NEVER hit! Sit in the corner until you say sorry!”',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Panics and hits harder out of fight-or-flight.',
        why: 'Yelling models the exact loss of control we want them to outgrow.',
      },
    ],
    video: PARENTING_VIDEOS.hitting,
    askCompanionPrompt:
      'Give me short boundary scripts for when a toddler hits or bites.',
  },
  {
    id: 'brush-teeth-no',
    kind: 'illustrated-comic',
    palette: 'teal',
    badgeLabel: 'Routines',
    title: '“NO!” to Brushing Teeth',
    shortLabel: 'Brushing teeth',
    reflexImageSrc: brushTeethReflexImg,
    reflexImageAlt:
      'Watercolor illustration of an impatient father holding out a toothbrush while his grumpy toddler stands with tightly crossed arms refusing to brush.',
    imageSrc: brushTeethImg,
    imageAlt:
      'Watercolor illustration of a playful 3-year-old on a bathroom step stool brushing a teddy bear’s teeth while a smiling father crouches holding a second toothbrush.',
    slides: {
      hook: 'Tight-shut lips and running away every single night.',
      insteadOf: 'Open your mouth RIGHT NOW or no bedtime story!',
      doInstead: 'Brushing happens! Blue brush or green—teddy first or you?',
      whyShort: 'Saying “NO” is how they feel a little control over their own day.',
      oneMove: 'Trade power for play: chase “sugar bugs” or brush teddy first.',
      theyLearn: 'I get a choice—and routines can even be silly!',
      repairShort: 'Sorry I got grumpy at the sink. Tomorrow you pick our brushing song!',
      partnerLine: 'Keep two toothbrush colors handy for an instant nightly choice.',
    },
    practicePrompt: 'Tight-shut lips yelling “NO brushing!” at 8:15 PM:',
    practiceChoices: [
      {
        id: 'bt-a',
        text: 'Grin: “Teeth get brushed! Yellow or green—want me to check for roaring lions?”',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Giggles, yells “LIONS!”, and opens wide with a roar.',
        why: 'Firm limit + tiny choice + 5 seconds of play beats power struggles.',
      },
      {
        id: 'bt-b',
        text: 'Sigh: “Okay fine, skip it tonight—I’m too tired to fight.”',
        outcome: 'closer',
        outcomeLabel: 'Easy tonight, harder habit',
        childReaction: 'Calm tonight, then tries running away every evening after.',
        why: 'Folding teaches that resisting skips important care routines.',
      },
      {
        id: 'bt-c',
        text: '“Open up in 3 seconds or no cartoons tomorrow!”',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Hides under the bed and starts dreading brushing.',
        why: 'Threats turn a 2-minute habit into a nightly tug-of-war.',
      },
    ],
    video: PARENTING_VIDEOS.brushTeeth,
    askCompanionPrompt:
      'Give me playful 2-choice scripts for a toddler who says NO to brushing teeth and getting dressed.',
  },
  {
    id: 'sleep-transfer',
    kind: 'illustrated-comic',
    palette: 'indigo',
    badgeLabel: 'Sleep',
    title: 'Wakes the Second You Put Them Down',
    shortLabel: 'Crib transfer',
    reflexImageSrc: sleepTransferReflexImg,
    reflexImageAlt:
      'Watercolor illustration of a startled mother pulling her hands back hastily from a wooden crib as her newborn flings both arms wide and wakes crying.',
    imageSrc: sleepTransferImg,
    imageAlt:
      'Watercolor illustration of a parent gently lowering a swaddled sleeping baby into a wooden crib under warm bedside nightlight while baby blinks one sleepy eye.',
    slides: {
      hook: 'Fast asleep on you — wide awake the instant they land.',
      insteadOf: 'Why won’t you sleep?! I just rocked you for 30 minutes!',
      doInstead: 'Slow and steady. Bottom first, head last. Warm hand stays.',
      whyShort: 'Dropping head-first in light sleep trips their falling (startle) reflex.',
      oneMove: 'Wait ~15 min for heavy floppy arms. Hold a warm hand on chest 60 sec.',
      theyLearn: 'Still warm, still held—I can stay asleep right here.',
      repairShort: 'Deep breath. They aren’t fighting me—they’re adjusting to a big world.',
      partnerLine: 'One feeds; the other handles the burp and slow crib transfer.',
    },
    practicePrompt: 'Baby fell asleep 5 minutes ago and eyelids are still fluttering:',
    practiceChoices: [
      {
        id: 'st-a',
        text: 'Lower quickly head-first right now and tiptoe out fast.',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Arms fling wide (startle reflex) and instant crying begins.',
        why: 'Head-first during light sleep feels like falling.',
      },
      {
        id: 'st-b',
        text: 'Lower slowly now, turning on the hall light to check their face.',
        outcome: 'closer',
        outcomeLabel: 'Getting closer',
        childReaction: 'Slower helps, though light sleep + brightness often still wakes them.',
        why: 'Keep lights dim and give deep sleep a few extra minutes.',
      },
      {
        id: 'st-c',
        text: 'Wait for deep breathing (~15 min), lower bottom-first, rest hand on chest 1 min.',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Squirms softly, feels your warm hand, and drifts right on.',
        why: 'Bridges warmth smoothly without triggering the startle reflex.',
      },
    ],
    video: PARENTING_VIDEOS.sleepTransfer,
    askCompanionPrompt:
      'Give me quick, simple tips for transferring a sleeping baby to the crib without waking them.',
  },
  {
    id: 'bedtime-stalling',
    kind: 'illustrated-comic',
    palette: 'indigo',
    badgeLabel: 'Bedtime',
    title: 'Endless Bedtime Stalling',
    shortLabel: 'Bedtime stalling',
    reflexImageSrc: bedtimeStallingReflexImg,
    reflexImageAlt:
      'Watercolor illustration of an exhausted mother pointing sternly at the pillow while her teary toddler clutches a sippy cup and bedtime book.',
    imageSrc: bedtimeStallingImg,
    imageAlt:
      'Watercolor illustration of a cozy star-lit bedroom where a sleepy 3-year-old holds out a picture book and cup while a calm mother smiles warmly from the edge of the bed with a gentle loving boundary.',
    slides: {
      hook: '“One more water… one more book… one more hug!”',
      insteadOf: 'ENOUGH! You already had water—don’t call me again!',
      doInstead: 'Books are sleeping now. Big squeeze—I’ll peek in on you in 5 minutes.',
      whyShort: 'Bedtime is their longest separation—they’re asking for connection.',
      oneMove: 'Promise a calm 5-minute check-in so they don’t have to summon you.',
      theyLearn: 'The boundary is steady, and you always come back.',
      repairShort: 'I got snappy when I was tired. I love you—sweet dreams.',
      partnerLine: 'Keep the exact same bedtime order no matter which parent puts them down.',
    },
    practicePrompt: 'Two minutes after lights out: “Can we read just ONE more book?!”',
    practiceChoices: [
      {
        id: 'bs-a',
        text: '“Books are sleeping—first thing tomorrow! Hop in, I’ll peek back in 5 minutes.”',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Tiny pout, then settles cozy waiting for your quiet check-in.',
        why: 'Warm limit + predictable check-in calms separation worry.',
      },
      {
        id: 'bs-b',
        text: '“Fine, ONE tiny book—promise you’ll sleep right after!”',
        outcome: 'closer',
        outcomeLabel: 'Fuels the loop',
        childReaction: 'Immediately asks for water, a snack, and a song right after.',
        why: 'Giving in teaches that asking one more time works.',
      },
      {
        id: 'bs-c',
        text: '“NO! Get up again and I’m taking your teddy bear!”',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Full sobbing over teddy—awake 30 more minutes.',
        why: 'Threatening comfort items spikes anxiety right before sleep.',
      },
    ],
    video: PARENTING_VIDEOS.bedtime,
    askCompanionPrompt: 'Give me short, warm scripts for stopping toddler bedtime stalling.',
  },
  {
    id: 'go-away-words',
    kind: 'illustrated-comic',
    palette: 'rose',
    badgeLabel: 'Connection',
    title: '“Go Away! I Don’t Like You!”',
    shortLabel: 'Hurtful words',
    reflexImageSrc: goAwayWordsReflexImg,
    reflexImageAlt:
      'Watercolor illustration of a visibly hurt mother standing up to walk away from the hallway bench while her worried toddler looks after her.',
    imageSrc: goAwayWordsImg,
    imageAlt:
      'Watercolor illustration of a flushed 3-year-old standing with crossed arms in a sunlit hallway while a calm mother sits patiently a few feet away on a wooden bench.',
    slides: {
      hook: 'Stinging angry words right after you hold a boundary.',
      insteadOf: 'That’s SO mean! Fine—I’ll go away then!',
      doInstead: 'Whoa, you’re really mad at me! I love you—I’m right over here.',
      whyShort: '“I hate you” is toddler-speak for “I have HUGE anger about this rule!”',
      oneMove: 'Don’t take the bait. Stay sturdy and close without forcing a hug.',
      theyLearn: 'Even my angriest words can’t break your love.',
      repairShort: 'I got hurt and snapped back. I’m not going anywhere—I always love you.',
      partnerLine: 'Hear “I only want Mommy!”? Smile and stay steady together.',
    },
    practicePrompt: 'You said no to candy and they yell “I don’t like you! Go away!”:',
    practiceChoices: [
      {
        id: 'ga-a',
        text: '“You hurt my feelings—Mommy is going to cry in the other room.”',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Freezes in guilt and panics trying to fix your emotions.',
        why: 'Small kids shouldn’t feel responsible for holding up an adult’s heart.',
      },
      {
        id: 'ga-b',
        text: '“You are SO mad I said no! I’ll sit right here—I love you even when you’re mad.”',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Crosses arms briefly, sighs, then wanders over for a hug.',
        why: 'Unshakable love + firm boundary teaches true emotional safety.',
      },
      {
        id: 'ga-c',
        text: '“We don’t say that! Tell me three nice things about me now.”',
        outcome: 'closer',
        outcomeLabel: 'Right goal, wrong moment',
        childReaction: 'Digs in and shouts it even louder.',
        why: 'Coach healthier anger words once the wave finishes passing.',
      },
    ],
    video: PARENTING_VIDEOS.hateYou,
    askCompanionPrompt:
      'Give me short calm scripts for when my child yells "go away" or "I hate you."',
  },
  {
    id: 'diaper-wrestle',
    kind: 'illustrated-comic',
    palette: 'teal',
    badgeLabel: 'Routines',
    title: 'Wrestling During Diaper Changes',
    shortLabel: 'Diaper battles',
    reflexImageSrc: diaperWrestleReflexImg,
    reflexImageAlt:
      'Watercolor illustration of a frustrated father hovering over a changing table while his crying toddler twists and kicks trying to roll off.',
    imageSrc: diaperWrestleImg,
    imageAlt:
      'Watercolor illustration of a smiling father beside a wooden changing table handing a wooden rattle to his wiggly happy toddler.',
    slides: {
      hook: 'Rolling, kicking, and screaming every single change.',
      insteadOf: 'STOP moving!! Hold still for two seconds!',
      doInstead: 'One more block, then diaper! Hold the wipes or the silly brush?',
      whyShort: 'Being pulled mid-play with zero warning triggers an instant protest.',
      oneMove: 'Give a 10-second heads-up + a changing-table-only toy or job.',
      theyLearn: 'I know what’s coming and I get to help!',
      repairShort: 'You really hated lying down! All clean and comfy now—big hug.',
      partnerLine: 'For wet-only diapers on walkers, try standing changes next to a sofa.',
    },
    practicePrompt: 'Happily stacking cups—and definitely needs a fresh diaper:',
    practiceChoices: [
      {
        id: 'dw-a',
        text: 'Scoop silently from behind so they don’t see it coming.',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Arches backward and screams before reaching the pad.',
        why: 'Surprise grabs mid-play trigger immediate resistance.',
      },
      {
        id: 'dw-b',
        text: 'Wait 15 more minutes hoping they’ll feel ready later.',
        outcome: 'closer',
        outcomeLabel: 'Kind, risks leaks/rash',
        childReaction: 'Gets busy with a new toy and resists just as hard.',
        why: 'Lead the care routine kindly instead of delaying it.',
      },
      {
        id: 'dw-c',
        text: '“One more cup, then diaper! Want to carry the wipes or the rattle?”',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Proudly grabs the rattle and stays busy the whole minute.',
        why: 'Tiny warning + helper role flips resistance into teamwork.',
      },
    ],
    video: PARENTING_VIDEOS.diaper,
    askCompanionPrompt:
      'Give me quick, playful tricks for a toddler who fights diaper and outfit changes.',
  },
  {
    id: 'spoon-drop',
    kind: 'illustrated-comic',
    palette: 'amber',
    badgeLabel: 'Curiosity',
    title: 'Dropping the Spoon Over & Over',
    shortLabel: 'Dropping the spoon',
    reflexImageSrc: spoonDropReflexImg,
    reflexImageAlt:
      'Watercolor illustration of an exasperated mother throwing both hands up dramatically over a falling spoon while her startled baby tears up.',
    imageSrc: spoonDropImg,
    imageAlt:
      'Watercolor illustration of a grinning 9-month-old baby in a wooden highchair watching a silicone spoon tumble to the floor while a calm amused parent crouches beside them.',
    slides: {
      hook: 'Big grin. Eye contact. Clatter… for the tenth time.',
      insteadOf: 'WHOA UH-OH!! (or) NO! Stop dropping that!',
      doInstead: 'Spoon went down. We’ll get it after—try this bite.',
      whyShort: 'Your tiny scientist is studying gravity and cause-and-effect!',
      oneMove: 'Zero big reaction. Leave it down briefly and swap in a backup spoon.',
      theyLearn: 'Hmm, no funny show—back to exploring my food.',
      repairShort: 'Phew, my back got tired! You’re just learning how things fall.',
      partnerLine: 'Save gravity play for the floor with soft balls and a muffin tin.',
    },
    practicePrompt: 'Big smile, locks eyes with you, drops spoon #4 onto the tile:',
    practiceChoices: [
      {
        id: 'sd-a',
        text: 'Gasp “UH-OH!!” and dive down to hand it right back immediately.',
        outcome: 'closer',
        outcomeLabel: 'Cute, reinforces the game',
        childReaction: 'Giggles wildly and drops it five more times.',
        why: 'Big theatrical reactions turn mealtime into endless fetch.',
      },
      {
        id: 'sd-b',
        text: 'Stay neutral: “Spoon went down. We’ll pick it up after.” Offer a bite.',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Glances down, sees no big show, goes back to eating.',
        why: 'Calm, boring reactions let the novelty fade fast.',
      },
      {
        id: 'sd-c',
        text: 'Scold firmly: “Bad! No throwing!”',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Startles, tears up, and stops eating.',
        why: 'Babies aren’t being naughty—they’re purely testing gravity.',
      },
    ],
    video: PARENTING_VIDEOS.spoonDrop,
    askCompanionPrompt:
      'Give me quick highchair tips for a baby who keeps dropping their spoon.',
  },
  {
    id: 'unsolicited-advice',
    kind: 'illustrated-comic',
    palette: 'amber',
    badgeLabel: 'Family',
    title: '“You’re Spoiling That Baby!”',
    shortLabel: 'Family advice',
    reflexImageSrc: unsolicitedAdviceReflexImg,
    reflexImageAlt:
      'Watercolor illustration of a tense defensive mother gesturing over the tea table while cradling her baby as a surprised grandmother leans back.',
    imageSrc: unsolicitedAdviceImg,
    imageAlt:
      'Watercolor illustration of a serene mother cradling her sleeping baby on a sage couch with a polite poised smile while a grandmother chats warmly over tea.',
    slides: {
      hook: 'Well-meaning relatives giving outdated advice over tea.',
      insteadOf: 'That’s outdated—nobody does that anymore! Stop telling me!',
      doInstead: 'Thanks for caring! Our pediatrician loves this for us. More tea?',
      whyShort: 'You can’t spoil a newborn with comfort—and elders advise out of love.',
      oneMove: 'Smile, skip the debate, use the “doctor shield,” and change the topic.',
      theyLearn: 'Calm boundaries keep love warm and drama low.',
      repairShort: 'I know you only want the best for us—thanks for letting us find our rhythm.',
      partnerLine: 'Each partner gently handles boundaries with their own side of the family.',
    },
    practicePrompt: 'A loving relative says “Put baby down or you’ll spoil them!”:',
    practiceChoices: [
      {
        id: 'ua-a',
        text: 'Pull up three articles to prove their generation was wrong.',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Sparks a defensive 30-minute debate over tea.',
        why: 'Elders hear criticism of their own parenting—debates drain you.',
      },
      {
        id: 'ua-b',
        text: '“So sweet of you to care! Our doctor loves this rhythm. Try the cake?”',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Feels respected, drops the topic, and smiles over cake.',
        why: 'Warmth + short boundary + topic pivot protects everyone’s peace.',
      },
      {
        id: 'ua-c',
        text: 'Say nothing, put baby down crying, and simmer quietly later.',
        outcome: 'closer',
        outcomeLabel: 'Keeps peace, drains you',
        childReaction: 'Baby cries harder and resentment quietly builds.',
        why: 'Kind, brief boundaries actually protect family closeness.',
      },
    ],
    video: PARENTING_VIDEOS.advice,
    askCompanionPrompt:
      'Give me 5 short, polite one-liners for handling unsolicited parenting advice from relatives.',
  },
  {
    id: 'partner-tag-team',
    kind: 'illustrated-comic',
    palette: 'sage',
    badgeLabel: 'Teamwork',
    title: 'When One Parent Loses Their Cool',
    shortLabel: 'Partner tag-team',
    reflexImageSrc: partnerTagTeamReflexImg,
    reflexImageAlt:
      'Watercolor illustration of a tense living room where a frustrated husband gestures critically across the room toward his tired wife holding their crying toddler.',
    imageSrc: partnerTagTeamImg,
    imageAlt:
      'Watercolor illustration of a tired mother stepping back with one hand on her heart taking a calm breath while her supportive husband cradles their teary toddler across the room with a reassuring smile.',
    slides: {
      hook: 'Voices are rising — and you’re tempted to jump in annoyed.',
      insteadOf: 'Why are you yelling?! Move over, I’ll do it myself!',
      doInstead: 'Fresh battery here—want me to tap in while you grab water?',
      whyShort: 'Kids don’t need perfect parents—they thrive on teamwork and repair.',
      oneMove: 'Use a guilt-free code word now; discuss different styles privately later.',
      theyLearn: 'Even grown-ups take calm breaks and help each other!',
      repairShort: 'I yelled because my cup was full—that wasn’t okay. Redo hug?',
      partnerLine: 'Agree on your “tap in” code word before a hard day hits.',
    },
    practicePrompt: 'Your exhausted partner just yelled mid-meltdown. Best move?',
    practiceChoices: [
      {
        id: 'pt-a',
        text: '“I’ve got fresh patience—want to grab water while I tap in for 5 min?”',
        outcome: 'reset',
        outcomeLabel: 'Calm reset',
        childReaction: 'Partner exhales in relief; toddler settles against calm energy.',
        why: 'Zero shame lets your partner accept help immediately.',
      },
      {
        id: 'pt-b',
        text: '“Don’t use that tone—you’re supposed to validate their feelings!”',
        outcome: 'reflex',
        outcomeLabel: 'Quick reflex',
        childReaction: 'Partner gets defensive—now toddler AND parents are upset.',
        why: 'Save feedback for private calm moments, never mid-storm.',
      },
      {
        id: 'pt-c',
        text: 'Stay silent in the next room so you don’t interfere.',
        outcome: 'closer',
        outcomeLabel: 'Respectful, misses support',
        childReaction: 'Exhausted partner stays stuck spiraling alone.',
        why: 'A warm tap-in isn’t undermining—it’s having each other’s back.',
      },
    ],
    video: PARENTING_VIDEOS.repair,
    askCompanionPrompt:
      'Help my partner and me pick a simple tag-team signal and a 10-second repair script after yelling.',
  },
  {
    id: 'car-seat-climb-early',
    kind: 'teach-early',
    palette: 'sage',
    badgeLabel: 'Independence',
    title: 'Invite Them to Climb In Themselves',
    shortLabel: 'Car seat pride',
    imageSrc: carSeatCalmImg,
    imageAlt:
      'Watercolor illustration of a calm smiling mother crouching beside an open car door offering a tiny toy truck as her happy toddler climbs into the rear-facing car seat independently.',
    slides: {
      hook: 'Turn car seat buckles into a proud “I did it!” moment.',
      doInstead: 'Want to climb in like a big explorer—or race my truck to the seat?',
      startHabit: 'Add 2 extra minutes when leaving and keep 1 car-only toy nearby.',
      superpower: 'Pride, motor confidence, and calmer errands.',
      whyShort: 'Toddlers resist being strapped in suddenly—inviting mastery removes the fight.',
      oneMove: 'Let them snap the top chest clip (then you always double-check tightness!).',
      theyLearn: 'I can do big things with my own hands.',
      repairShort: 'Running super late? Gentle swift buckle now, silly song right after.',
      partnerLine: 'Keep a tiny cloth book or fidget clipped in the back seat exclusively for rides.',
    },
    practicePrompt: 'You’re heading to the store and want car seat buckling to stay joyful:',
    practiceChoices: [
      {
        id: 'cs-a',
        text: 'Give a tiny job: “Climb up and hold the red truck—can you push the clicky button?”',
        outcome: 'reset',
        outcomeLabel: 'Builds pride',
        childReaction: 'Climbs eagerly and beams when the chest clip clicks.',
        why: 'Micro-autonomy turns a restraint into a game they own.',
      },
      {
        id: 'cs-b',
        text: 'Always lift and buckle fast without warning even when you have spare time.',
        outcome: 'closer',
        outcomeLabel: 'Fast, misses skill',
        childReaction: 'Works early on, often triggers arching back later.',
        why: 'Practicing independence on unhurried days pays off on rushed ones.',
      },
      {
        id: 'cs-c',
        text: 'Skip the chest clip just down the street so they stop complaining.',
        outcome: 'reflex',
        outcomeLabel: 'Never safe',
        childReaction: 'Unsafe—car seat tightness is always a loving non-negotiable.',
        why: 'Keep warmth high and safety rules 100% firm every single ride.',
      },
    ],
    video: PARENTING_VIDEOS.listening,
    askCompanionPrompt:
      'Give me playful tricks for smooth, tear-free car seat buckling as my child grows.',
  },
];
