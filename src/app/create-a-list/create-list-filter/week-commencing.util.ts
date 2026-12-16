import { PublicHoliday } from '@cpp/reference-data';
import moment from 'moment';
import { getCPPDate } from '../../core/util';

const cppDate = getCPPDate();

export function isPublicHoliday(date: Date | string, publicHolidays: PublicHoliday[]): boolean {
  return publicHolidays.some(holiday => cppDate.isSame(holiday.date, date, 'day'));
}

export function getFuturePublicHolidays(
  publicHolidays: PublicHoliday[],
  today: Date
): PublicHoliday[] {
  return publicHolidays.reduce<PublicHoliday[]>((futureHolidays, publicHoliday) => {
    if (cppDate.isBefore(publicHoliday.date, today)) {
      return futureHolidays;
    }
    const previousHoliday = futureHolidays.at(-1);
    const isIncluded =
      !previousHoliday ||
      moment(publicHoliday.date).isoWeekday() === 1 ||
      cppDate.isSame(previousHoliday.date, cppDate.subtract(publicHoliday.date, 1), 'day');
    return isIncluded ? [...futureHolidays, publicHoliday] : futureHolidays;
  }, []);
}

export function getWeekCommencingRange(
  date: string,
  futurePublicHolidays: PublicHoliday[]
): { startDate: string; endDate: string } {
  const weekStart = cppDate.startOf(date, 'isoWeek');
  const weekDays = Array.from({ length: 7 }, (_, index) => cppDate.add(weekStart, index));
  const firstWorkingDay = weekDays.find(day => !isPublicHoliday(day, futurePublicHolidays));
  return {
    startDate: cppDate.format(firstWorkingDay ?? weekStart),
    endDate: cppDate.format(weekDays[6])
  };
}
