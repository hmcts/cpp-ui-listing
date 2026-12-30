import { JudiciaryTypeGroup } from '@cpp/reference-data';
import { ExtendedHearingSlotJudiciary, ExtendedJudicialRole } from '../../core/model/hearing';
import { CourtRoomJudicialCalendar } from '../model';
import { judiciaryIsEqual } from './court-calendar-hearings-helper';

export const mapSlotJudiciariesToJudicialRoles = (
  judiciaries: ExtendedHearingSlotJudiciary[] = []
): ExtendedJudicialRole[] =>
  judiciaries.map(({ judiciaryId, judiciaryType, deputy, benchChairman, judicialMember }) => ({
    judicialId: judiciaryId,
    judicialRoleType: { judiciaryType: judiciaryType as JudiciaryTypeGroup },
    isDeputy: deputy,
    isBenchChairman: benchChairman,
    judicialMember
  }));

export const buildJudiciaryCalendarForSession = (
  sessionJudiciary: ExtendedJudicialRole[],
  hearingCalendars: CourtRoomJudicialCalendar[]
): CourtRoomJudicialCalendar[] => {
  const sessionJudiciaryCalendar = hearingCalendars.find(({ judiciary }) =>
    judiciaryIsEqual(judiciary, sessionJudiciary)
  ) ?? { judiciary: sessionJudiciary, hearingTimeCalendar: [] };
  const otherJudiciaryCalendars = hearingCalendars.filter(
    calendar => calendar !== sessionJudiciaryCalendar
  );

  if (otherJudiciaryCalendars.length === 0) {
    return [sessionJudiciaryCalendar];
  }

  return [
    { ...sessionJudiciaryCalendar, appliesTo: 'session' },
    ...otherJudiciaryCalendars.map((calendar): CourtRoomJudicialCalendar => ({
      ...calendar,
      appliesTo: 'hearings'
    }))
  ];
};
