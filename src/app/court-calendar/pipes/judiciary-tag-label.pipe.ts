import { Pipe, PipeTransform } from '@angular/core';
import { CourtRoomJudicialCalendar } from '../model';

@Pipe({ name: 'judiciaryTagLabel' })
export class JudiciaryTagLabelPipe implements PipeTransform {
  transform({ appliesTo, hearingTimeCalendar }: CourtRoomJudicialCalendar): string | undefined {
    if (!appliesTo) {
      return undefined;
    }
    if (appliesTo === 'session') {
      return 'For this session';
    }
    const hearingCount = hearingTimeCalendar
      .flatMap(({ hearings }) => hearings)
      .filter(({ isMaster }) => isMaster).length;
    return hearingCount === 1 ? 'For this hearing only' : 'For these hearings only';
  }
}
