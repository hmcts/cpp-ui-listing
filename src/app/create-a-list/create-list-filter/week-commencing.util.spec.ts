import { PublicHoliday } from '@cpp/reference-data';
import {
  getFuturePublicHolidays,
  getWeekCommencingRange,
  isPublicHoliday
} from './week-commencing.util';

const holidays = (...dates: string[]) => dates.map(date => ({ date }) as PublicHoliday);

describe('isPublicHoliday', () => {
  it('should match a date falling on a public holiday', () => {
    expect(isPublicHoliday(new Date(2023, 11, 25, 14, 30), holidays('2023-12-25'))).toBe(true);
  });

  it('should not match a date that is not a public holiday', () => {
    expect(isPublicHoliday(new Date(2023, 11, 27), holidays('2023-12-25'))).toBe(false);
  });
});

describe('getFuturePublicHolidays', () => {
  const today = new Date('2023-08-01');

  it('should exclude public holidays before today', () => {
    expect(getFuturePublicHolidays(holidays('2023-05-29', '2023-08-28'), today)).toEqual(
      holidays('2023-08-28')
    );
  });

  it('should include consecutive public holidays following a Monday', () => {
    expect(
      getFuturePublicHolidays(holidays('2023-08-28', '2023-12-25', '2023-12-26'), today)
    ).toEqual(holidays('2023-08-28', '2023-12-25', '2023-12-26'));
  });

  it('should exclude public holidays not starting or continuing a week', () => {
    expect(getFuturePublicHolidays(holidays('2023-08-28', '2023-12-27'), today)).toEqual(
      holidays('2023-08-28')
    );
  });
});

describe('getWeekCommencingRange', () => {
  it('should return Monday to Sunday of the week', () => {
    expect(getWeekCommencingRange('2020-01-10', [])).toEqual({
      startDate: '2020-01-06',
      endDate: '2020-01-12'
    });
  });

  it('should start on the next working day when Monday is a public holiday', () => {
    expect(getWeekCommencingRange('2023-08-28', holidays('2023-08-28'))).toEqual({
      startDate: '2023-08-29',
      endDate: '2023-09-03'
    });
  });

  it('should start after consecutive public holidays', () => {
    expect(
      getWeekCommencingRange('2023-12-26', holidays('2023-12-25', '2023-12-26', '2023-12-27'))
    ).toEqual({
      startDate: '2023-12-28',
      endDate: '2023-12-31'
    });
  });
});
