import { CourtCentre } from '../../../core/model';
import { getListSelection } from '../list-selection.util';

const courtCentre = {
  courtRooms: [
    { id: 'room-1', name: 'Courtroom 01' },
    { id: 'room-2', name: 'Courtroom 02' }
  ]
} as CourtCentre;

const today = new Date(2026, 0, 18);

describe('getListSelection', () => {
  it('should describe all courtrooms when no courtroom is selected', () => {
    expect(
      getListSelection(
        {
          courtCentre: 'Inner London',
          courtRoomId: '',
          startDate: '2026-01-21',
          endDate: '2026-01-21'
        },
        courtCentre,
        today
      )
    ).toEqual({
      courtCentreName: 'Inner London',
      courtroomId: undefined,
      courtroomName: undefined,
      dateText: '21 January 2026'
    });
  });

  it('should describe the selected courtroom', () => {
    expect(
      getListSelection(
        {
          courtCentre: 'Inner London',
          courtRoomId: 'room-2',
          startDate: '2026-01-21',
          endDate: '2026-01-21'
        },
        courtCentre,
        today
      )
    ).toEqual({
      courtCentreName: 'Inner London',
      courtroomId: 'room-2',
      courtroomName: 'Courtroom 02',
      dateText: '21 January 2026'
    });
  });

  it('should describe tomorrow', () => {
    expect(
      getListSelection(
        { courtCentre: 'Inner London', startDate: '2026-01-19', endDate: '2026-01-19' },
        courtCentre,
        today
      ).dateText
    ).toBe('Tomorrow 19 January 2026');
  });

  it('should describe a week commencing', () => {
    expect(
      getListSelection(
        { courtCentre: 'Inner London', startDate: '2026-01-19', endDate: '2026-01-25' },
        courtCentre,
        today
      ).dateText
    ).toBe('Week commencing 19 January 2026');
  });
});
