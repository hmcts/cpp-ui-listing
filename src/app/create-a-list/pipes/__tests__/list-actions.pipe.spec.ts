import { getListActions } from '../../list-actions/list-actions';
import { ListActionsPipe } from '../list-actions.pipe';

describe('ListActionsPipe', () => {
  it('should return the list actions for the context', () => {
    const context = {
      isCrownCourt: true,
      isWeekCommencing: false,
      courtroomSelected: false,
      hasHearings: true,
      restrictionsExist: false,
      isHmctsUser: true,
      statuses: []
    };

    expect(new ListActionsPipe().transform(context)).toEqual(getListActions(context));
  });
});
