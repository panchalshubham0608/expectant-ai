import { Link, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import CustomMessageCard from '../components/home/CustomMessageCard';
import DailyMomentCard from '../components/home/DailyMomentCard';
import EmergencyCareCard from '../components/labor/EmergencyCareCard';
import { Calendar, Baby, Clock, Sparkles, ChevronRight, Luggage } from 'lucide-react';
import {
  getPregnancyAge,
  isCloseToDelivery,
  isThirdTrimester,
  isTimeToPackBag,
} from '../utils/pregnancyUtils';

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).format(
    new Date(`${date}T00:00:00`),
  );

const SUBTITLES = [
  "Another beautiful day in your journey. 💛",
  "One little day closer to meeting your little one. 👶",
  "Growing, glowing, and taking it one day at a time. ✨",
  "A little more love, a little more wonder, every day. 💕",
  "Your journey is unfolding one beautiful day at a time. 🌸",
  "Here's to another little chapter in your journey. 📖",
  "So much is happening, one day at a time. ✨",
  "Your little one is growing right alongside you. 💛",
  "A tiny journey inside a beautiful one. 👶",
  "Your little one has another day of growing ahead. 🌱",
  "Every day brings you a little closer to your hello. 💕",
  "Tiny beginnings, beautiful milestones. ✨",
  "One day, one moment, one little milestone at a time.",
  "Be kind to yourself today. You’re doing something amazing. 🌸",
  "Pause, breathe, and enjoy this little chapter. 🌿",
  "Today is another day worth remembering. ✨",
  "Make a little room for joy today. 💕",
  "You've got another beautiful day ahead. ☀️",
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const getDailySubtitle = () => {
  const today = new Date();
  // Get the number of days since the epoch in local time so it changes exactly at midnight
  const dayIndex = Math.floor((today.getTime() - today.getTimezoneOffset() * 60000) / 86400000);
  return SUBTITLES[dayIndex % SUBTITLES.length];
};

function ProfileDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { error, isLoading, profile } = useProfile(user?.uid, id);

  useEffect(() => {
    if (id) {
      localStorage.setItem('lastProfileId', id);
    }
  }, [id]);

  if (isLoading)
    return (
      <div className="rounded-3xl bg-white p-6 text-sm text-gray-500 shadow-sm">
        Loading profile…
      </div>
    );
  if (!profile)
    return (
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-lg font-semibold text-gray-900">Profile not found</p>
        <p className="mt-2 text-sm text-gray-500">
          {error || 'This profile may have been removed or is unavailable.'}
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex rounded-full bg-green-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to profiles
        </Link>
      </div>
    );

  const age = getPregnancyAge(profile.lastMenstrualPeriod, profile.ultrasoundLastMenstrualPeriod);
  const currentWeek = age?.currentWeek || 0;
  const stage = currentWeek < 14 ? 'First trimester' : currentWeek < 28 ? 'Second trimester' : 'Third trimester';

  let gestationalAgeText = 'Not available';
  if (age) {
    if (age.isFuture) {
      gestationalAgeText = 'LMP is in the future';
    } else {
      gestationalAgeText = age.days > 0 ? `${age.weeks} wk, ${age.days} d` : `${age.weeks} wk`;
    }
  } else if (profile.lastMenstrualPeriod) {
    gestationalAgeText = 'Invalid date';
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-emerald-50/60 via-white to-amber-50/50 p-8 shadow-sm ring-1 ring-emerald-100/50">
        <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-amber-200/30 blur-3xl"></div>
        <div className="absolute -left-8 top-16 h-40 w-40 rounded-full bg-emerald-200/30 blur-3xl"></div>
        
        <div className="absolute -right-4 -top-4 rotate-12 text-emerald-900 opacity-5">
          <Sparkles size={140} />
        </div>

        <div className="relative z-10">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            {getGreeting()}, <span className="bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">{profile.fullName.split(' ')[0]}</span> 💛
          </h1>
          <p className="mt-2.5 text-sm font-medium text-gray-500 sm:text-base">
            {getDailySubtitle()}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-50 to-indigo-100 p-5 shadow-sm ring-1 ring-blue-100">
          <div className="absolute -right-4 -top-4 opacity-10">
            <Clock size={80} />
          </div>
          <div className="relative z-10 mb-2 flex items-center gap-3">
            <div className="rounded-2xl bg-white p-2.5 text-blue-600 shadow-sm">
              <Baby size={20} />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-800">Current Week</p>
          </div>
          <p className="relative z-10 mt-2 text-xl font-bold text-gray-900">Week {currentWeek}</p>
          <p className="relative z-10 font-medium text-blue-800">{stage}</p>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-orange-50 to-amber-100 p-5 shadow-sm ring-1 ring-orange-100">
          <div className="absolute -right-4 -top-4 opacity-10">
            <Calendar size={80} />
          </div>
          <div className="relative z-10 mb-2 flex items-center gap-3">
            <div className="rounded-2xl bg-white p-2.5 text-orange-600 shadow-sm">
              <Calendar size={20} />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-800">Due Date</p>
          </div>
          <p className="relative z-10 mt-2 text-xl font-bold text-gray-900">{formatDate(profile.expectedDueDate)}</p>
          <p className="relative z-10 font-medium text-orange-800">{gestationalAgeText}</p>
        </div>
      </div>

      {user?.uid && id && (
        <div className="flex flex-col gap-4">
          <CustomMessageCard
            userId={user.uid}
            profileId={id}
            message={profile.customMessage}
            updatedAt={profile.customMessageUpdatedAt}
            dismissed={profile.customMessageDismissed}
          />

          {isCloseToDelivery(age) && (
            <EmergencyCareCard
              profile={profile}
              eyebrow="Close to Delivery · Quick Access"
              subtitle="You’re getting close to meeting your little one—here are your handy hospital, care team, and emergency details whenever you need them."
            />
          )}

          <DailyMomentCard userId={user.uid} profileId={id} />

          {isThirdTrimester(age) && (
            <Link
              to={`/profile/${id}/labor-delivery`}
              className="group relative flex items-center justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky-600 via-teal-700 to-emerald-700 p-6 shadow-sm transition-all hover:shadow-md"
            >
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white opacity-10 blur-2xl transition-transform duration-500 group-hover:scale-125"></div>
              <div className="relative z-10 flex items-center gap-4">
                <div>
                  <span className="mb-1 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    3rd Trimester Guide
                  </span>
                  <h3 className="text-lg font-bold text-white">Labor &amp; delivery prep</h3>
                  <p className="text-sm font-medium text-sky-50/90">
                    Watch normal vs. C-section walkthroughs, early signs, and partner tips.
                  </p>
                </div>
              </div>
              <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors group-hover:bg-white group-hover:text-teal-700">
                <ChevronRight size={20} />
              </div>
            </Link>
          )}

          {isTimeToPackBag(age) && (
            <Link
              to={`/profile/${encodeURIComponent(id.trim())}/checklist`}
              className="group relative block overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-50/95 via-white to-amber-50/95 p-6 shadow-sm ring-1 ring-teal-200/70 transition-all hover:shadow-md hover:ring-teal-300"
            >
            {/* Soft sunlit glow blobs */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-200/40 blur-3xl transition-transform duration-500 group-hover:scale-125" />
            <div className="pointer-events-none absolute -bottom-10 left-6 h-28 w-28 rounded-full bg-teal-200/30 blur-2xl" />

            {/* Decorative pastel suitcase & heart-tag corner illustration */}
            <svg
              aria-hidden="true"
              viewBox="0 0 130 110"
              className="pointer-events-none absolute -bottom-2 -right-2 h-28 w-32 opacity-85 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:rotate-[-2deg] sm:right-2 sm:h-32 sm:w-36"
            >
              {/* Soft sparkles */}
              <path
                d="M28 22 L30 27 L35 29 L30 31 L28 36 L26 31 L21 29 L26 27 Z"
                fill="#F59E0B"
                fillOpacity="0.45"
              />
              <path
                d="M108 18 L109.5 22 L113.5 23.5 L109.5 25 L108 29 L106.5 25 L102.5 23.5 L106.5 22 Z"
                fill="#0D9488"
                fillOpacity="0.4"
              />
              <circle cx="94" cy="14" r="2.2" fill="#F59E0B" fillOpacity="0.4" />

              {/* Suitcase group slightly tilted */}
              <g transform="rotate(-7 70 68)">
                {/* Handle */}
                <path
                  d="M52 38 V31 C52 27.5 55 25 58.5 25 H79.5 C83 25 86 27.5 86 31 V38"
                  fill="none"
                  stroke="#0F766E"
                  strokeOpacity="0.4"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Body */}
                <rect
                  x="28"
                  y="38"
                  width="82"
                  height="56"
                  rx="13"
                  fill="#CCFBF1"
                  stroke="#14B8A6"
                  strokeOpacity="0.4"
                  strokeWidth="2"
                />
                {/* Vintage warm straps */}
                <rect x="44" y="38" width="9" height="56" fill="#FDE68A" fillOpacity="0.85" />
                <rect x="85" y="38" width="9" height="56" fill="#FDE68A" fillOpacity="0.85" />
                {/* Cute buckle dots */}
                <rect x="45.5" y="59" width="6" height="6" rx="1.5" fill="#D97706" fillOpacity="0.45" />
                <rect x="86.5" y="59" width="6" height="6" rx="1.5" fill="#D97706" fillOpacity="0.45" />
                {/* Little heart sticker badge */}
                <circle cx="69" cy="66" r="11" fill="#FFFFFF" fillOpacity="0.9" />
                <path
                  d="M69 72 C69 72 62 67.5 62 63.4 C62 61.3 63.6 59.8 65.5 59.8 C66.9 59.8 68.2 60.6 69 61.8 C69.8 60.6 71.1 59.8 72.5 59.8 C74.4 59.8 76 61.3 76 63.4 C76 67.5 69 72 69 72 Z"
                  fill="#0D9488"
                  fillOpacity="0.6"
                />
                {/* Hanging luggage tag */}
                <line x1="86" y1="36" x2="104" y2="48" stroke="#D97706" strokeOpacity="0.45" strokeWidth="1.5" />
                <rect
                  x="99"
                  y="45"
                  width="13"
                  height="18"
                  rx="3"
                  transform="rotate(14 105 54)"
                  fill="#FEF3C7"
                  stroke="#F59E0B"
                  strokeOpacity="0.45"
                  strokeWidth="1.4"
                />
              </g>
            </svg>

            <div className="relative z-10 pr-16 sm:pr-28">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-100/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-800">
                  <Luggage size={11} />
                  <span>{currentWeek >= 37 ? 'Almost Go-Time' : 'Time to Pack'}</span>
                </span>
                <span className="text-[11px] font-semibold text-amber-700">✨ Nesting mode</span>
              </div>

              <h3 className="mt-2 text-lg font-extrabold tracking-tight text-slate-900">
                Packing for the big hello
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                {currentWeek >= 37
                  ? 'Your little one could arrive any day now! Do a calm final check before the big trip.'
                  : 'Tiny onesies, cozy socks, and baby’s very first ride home—all tucked into one joyful checklist.'}
              </p>

              {/* Playful mini preview chips */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {['For Mom', 'Partner', 'Baby’s 1st outfit', 'Home nest'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-teal-900 shadow-2xs ring-1 ring-teal-200/70"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="mt-3.5 inline-flex items-center gap-1 text-xs font-bold text-teal-700 transition group-hover:text-teal-900">
                <span>Open hospital bag &amp; prep list</span>
                <ChevronRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </div>
            </div>
            </Link>
          )}

          <Link
            to={`/profile/${id}/weekly-updates`}
            className="group relative flex items-center justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-purple-600 to-fuchsia-800 p-6 shadow-sm transition-all hover:shadow-md"
          >
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white opacity-10 blur-2xl transition-transform duration-500 group-hover:scale-125"></div>
            <div className="relative z-10 flex items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">This week with your little one 💛</h3>
                <p className="text-sm font-medium text-purple-100/90">See what's happening, what's changing, and what's coming next.</p>
              </div>
            </div>
            <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors group-hover:bg-white group-hover:text-purple-700">
              <ChevronRight size={20} />
            </div>
          </Link>

          <Link
            to={`/profile/${id}/daily`}
            className="group relative flex items-center justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-600 to-teal-800 p-6 shadow-sm transition-all hover:shadow-md"
          >
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white opacity-10 blur-2xl transition-transform duration-500 group-hover:scale-125"></div>
            <div className="relative z-10 flex items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Today&apos;s daily digest ✨</h3>
                <p className="text-sm font-medium text-emerald-50/90">
                  {isThirdTrimester(age)
                    ? 'Discover today’s pregnancy moment, spiritual sloka, womb bonding, parenting tip, and baby names.'
                    : 'Discover today’s pregnancy moment, spiritual sloka, womb bonding, and baby names.'}
                </p>
              </div>
            </div>
            <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors group-hover:bg-white group-hover:text-emerald-700">
              <ChevronRight size={20} />
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}

export default ProfileDetail;
