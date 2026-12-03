import { differenceInDays } from 'date-fns';

export interface PregnancyAge {
  weeks: number;
  days: number;
  currentWeek: number;
  totalDays: number;
  isFuture: boolean;
}

export const getPregnancyAge = (
  lastMenstrualPeriod?: string | null,
  ultrasoundLastMenstrualPeriod?: string | null,
  targetDate: Date = new Date()
): PregnancyAge | null => {
  const activeLmp = ultrasoundLastMenstrualPeriod || lastMenstrualPeriod;
  if (!activeLmp) return null;

  try {
    const lmpDate = new Date(`${activeLmp}T00:00:00`);
    if (isNaN(lmpDate.getTime())) return null;

    const totalDays = differenceInDays(targetDate, lmpDate);

    if (totalDays < 0) {
      return { weeks: 0, days: 0, currentWeek: 0, totalDays, isFuture: true };
    }

    const weeks = Math.floor(totalDays / 7);
    const days = totalDays % 7;
    const currentWeek = days > 0 ? weeks + 1 : weeks;

    return { weeks, days, currentWeek, totalDays, isFuture: false };
  } catch {
    return null;
  }
};

export const THIRD_TRIMESTER_START_WEEK = 28;
export const TIME_TO_PACK_START_WEEK = 34;
export const CLOSE_TO_DELIVERY_START_WEEK = 36;

export const isThirdTrimester = (age: PregnancyAge | null): boolean =>
  Boolean(age && !age.isFuture && age.currentWeek >= THIRD_TRIMESTER_START_WEEK);

export const isTimeToPackBag = (age: PregnancyAge | null): boolean =>
  Boolean(age && !age.isFuture && age.currentWeek >= TIME_TO_PACK_START_WEEK);

export const isCloseToDelivery = (age: PregnancyAge | null): boolean =>
  Boolean(age && !age.isFuture && age.currentWeek >= CLOSE_TO_DELIVERY_START_WEEK);