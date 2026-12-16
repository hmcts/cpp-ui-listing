import { Pipe, PipeTransform } from '@angular/core';
import { getListActions, ListActions, ListActionsContext } from '../list-actions/list-actions';

@Pipe({ name: 'listActions' })
export class ListActionsPipe implements PipeTransform {
  transform(context: ListActionsContext): ListActions {
    return getListActions(context);
  }
}
