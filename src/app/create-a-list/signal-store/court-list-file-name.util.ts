import { getCPPDate } from '../../core/util';
import { CourtListType, DownloadListRequest, ListSelection } from '../models';

const cppDate = getCPPDate();

const LIST_NAMES: Partial<Record<CourtListType, string>> = {
  [CourtListType.ALPHABETICAL]: 'Alphabetical list',
  [CourtListType.PUBLIC]: 'Public court list',
  [CourtListType.JUDGE]: 'Judge list',
  [CourtListType.STANDARD]: 'Standard court list',
  [CourtListType.USHERS_MAGISTRATE]: 'Ushers list',
  [CourtListType.USHERS_CROWN]: 'Ushers list',
  [CourtListType.DRAFT]: 'Daily list',
  [CourtListType.WARN]: 'Advance list',
  [CourtListType.FIRM]: 'Firm list'
};

const WORD_LIST_TYPES = [CourtListType.USHERS_MAGISTRATE, CourtListType.USHERS_CROWN];

const getListName = ({ courtListType, restricted }: DownloadListRequest) =>
  courtListType === CourtListType.BENCH
    ? `Bench list${restricted ? ' (restricted)' : ''}`
    : (LIST_NAMES[courtListType] ?? 'Court list');

export function getCourtListFileName(
  request: DownloadListRequest,
  { courtCentreName, courtroomName }: ListSelection
): string {
  const weekCommencing = request.startDate === request.endDate ? '' : 'W/C ';
  const date = cppDate.format(request.startDate, 'DD-MM-YYYY');
  const extension = WORD_LIST_TYPES.includes(request.courtListType) ? '.docx' : '.pdf';
  return `${getListName(request)} - ${courtCentreName}, ${courtroomName ?? 'All courtrooms'} - ${weekCommencing}${date}${extension}`;
}

export function getUpcomingHearingsFileName({ courtCentreName }: ListSelection): string {
  return `Upcoming Hearings - ${courtCentreName}.csv`;
}
