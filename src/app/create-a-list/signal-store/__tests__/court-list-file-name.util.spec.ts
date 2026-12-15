import { CourtListType, DownloadListRequest, ListSelection } from '../../models';
import { getCourtListFileName, getUpcomingHearingsFileName } from '../court-list-file-name.util';

const selection: ListSelection = {
  courtCentreName: 'Test Court Centre',
  courtroomId: 'courtroomId',
  courtroomName: 'Test Courtroom',
  dateText: '1 January 2020',
  isTomorrow: false
};

const request = (courtListType: CourtListType, extra?: Partial<DownloadListRequest>) => ({
  courtCentreId: 'organisationUnitId',
  courtRoomId: 'courtroomId',
  startDate: '2020-01-01',
  endDate: '2020-01-01',
  courtListType,
  ...extra
});

describe('getCourtListFileName', () => {
  it.each([
    [
      CourtListType.ALPHABETICAL,
      {},
      'Alphabetical list - Test Court Centre, Test Courtroom - 01-01-2020.pdf'
    ],
    [
      CourtListType.STANDARD,
      {},
      'Standard court list - Test Court Centre, Test Courtroom - 01-01-2020.pdf'
    ],
    [
      CourtListType.STANDARD,
      { restricted: true },
      'Standard court list - Test Court Centre, Test Courtroom - 01-01-2020.pdf'
    ],
    [CourtListType.BENCH, {}, 'Bench list - Test Court Centre, Test Courtroom - 01-01-2020.pdf'],
    [
      CourtListType.BENCH,
      { restricted: true },
      'Bench list (restricted) - Test Court Centre, Test Courtroom - 01-01-2020.pdf'
    ],
    [CourtListType.JUDGE, {}, 'Judge list - Test Court Centre, Test Courtroom - 01-01-2020.pdf'],
    [
      CourtListType.USHERS_MAGISTRATE,
      {},
      'Ushers list - Test Court Centre, Test Courtroom - 01-01-2020.docx'
    ],
    [
      CourtListType.USHERS_CROWN,
      {},
      'Ushers list - Test Court Centre, Test Courtroom - 01-01-2020.docx'
    ],
    [CourtListType.DRAFT, {}, 'Daily list - Test Court Centre, Test Courtroom - 01-01-2020.pdf'],
    [
      CourtListType.WARN,
      { endDate: '2020-01-05' },
      'Advance list - Test Court Centre, Test Courtroom - W/C 01-01-2020.pdf'
    ],
    [
      CourtListType.FIRM,
      { endDate: '2020-01-05' },
      'Firm list - Test Court Centre, Test Courtroom - W/C 01-01-2020.pdf'
    ],
    [CourtListType.PRISON, {}, 'Court list - Test Court Centre, Test Courtroom - 01-01-2020.pdf']
  ])('should name a %s download', (courtListType, extra, fileName) => {
    expect(getCourtListFileName(request(courtListType, extra), selection)).toBe(fileName);
  });

  it('should prefix a week commencing date range with W/C', () => {
    expect(
      getCourtListFileName(request(CourtListType.PUBLIC, { endDate: '2020-01-08' }), selection)
    ).toBe('Public court list - Test Court Centre, Test Courtroom - W/C 01-01-2020.pdf');
  });

  it('should name the download for all courtrooms when no courtroom is selected', () => {
    expect(
      getCourtListFileName(request(CourtListType.PUBLIC, { courtRoomId: undefined }), {
        courtCentreName: 'Test Court Centre',
        dateText: '1 January 2020',
        isTomorrow: false
      })
    ).toBe('Public court list - Test Court Centre, All courtrooms - 01-01-2020.pdf');
  });
});

describe('getUpcomingHearingsFileName', () => {
  it('should name the report after the court centre', () => {
    expect(getUpcomingHearingsFileName(selection)).toBe(
      'Upcoming Hearings - Test Court Centre.csv'
    );
  });
});
