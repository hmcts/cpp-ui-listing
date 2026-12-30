import { TestBed } from '@angular/core/testing';
import { OrganisationUnit } from '@cpp/reference-data';
import { ExtendedJudicialRole, Hearing } from '../../../core';
import { AllocateHearingFactory } from '../allocate-hearing.factory';
import { hearingsMock } from '../mocks';

describe('AllocateHearingFactory', () => {
  it('should allocate to the session without sending the existing judiciary', () => {
    const hearing = {
      ...hearingsMock.hearings[0],
      judiciary: [{ judicialId: 'judge-b' } as ExtendedJudicialRole]
    } as unknown as Hearing;

    const payload = TestBed.inject(AllocateHearingFactory).computeAllocatedHearing(
      hearing,
      { id: 'court-centre-1', oucode: 'B01LY' } as OrganisationUnit,
      'court-room-1',
      '2026-08-04',
      '2026-08-04T09:00:00.000Z',
      'schedule-1',
      'AM'
    );

    expect(payload.judiciary).toEqual([]);
    expect(payload.nonDefaultDays[0]).toEqual(
      expect.objectContaining({ courtScheduleId: 'schedule-1', session: 'AM', oucode: 'B01LY' })
    );
  });
});
