import { CourtCentre, CreateListFilterOptions } from '../../core/model';
import { getCPPDate } from '../../core/util';
import { ListSelection } from '../models';

const cppDate = getCPPDate();

const getDateText = ({ startDate, endDate }: CreateListFilterOptions) => {
  const date = cppDate.format(startDate, 'D MMMM YYYY');
  return startDate === endDate ? date : `Week commencing ${date}`;
};

const isTomorrow = ({ startDate, endDate }: CreateListFilterOptions, today: Date) =>
  startDate === endDate && cppDate.isSame(startDate, cppDate.add(today, 1), 'day');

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
    dateText: getDateText(options),
    isTomorrow: isTomorrow(options, today)
  };
}
