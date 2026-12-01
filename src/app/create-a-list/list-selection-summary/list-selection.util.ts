import { CourtCentre, CreateListFilterOptions } from '../../core/model';
import { getCPPDate } from '../../core/util';
import { ListSelection } from '../models';

const cppDate = getCPPDate();

const getDateText = ({ startDate, endDate }: CreateListFilterOptions, today: Date) => {
  const date = cppDate.format(startDate, 'D MMMM YYYY');
  if (startDate !== endDate) {
    return `Week commencing ${date}`;
  }
  return cppDate.isSame(startDate, cppDate.add(today, 1), 'day') ? `Tomorrow ${date}` : date;
};

export function getListSelection(
  options: CreateListFilterOptions,
  courtCentre: CourtCentre,
  today: Date
): ListSelection {
  const courtroom = courtCentre.courtRooms.find(({ id }) => id === options.courtRoomId);
  return {
    courtCentreName: options.courtCentre,
    courtroomId: courtroom?.id,
    courtroomName: courtroom?.name,
    dateText: getDateText(options, today)
  };
}
