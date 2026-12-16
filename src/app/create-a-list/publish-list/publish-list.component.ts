import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { PdkListDirective, PdkTypographyDirective } from '@cpp/pdk';
import { CppUserHasPermissionDirective, RequiredPermission } from '@cpp/users-groups';
import { PublishAction } from '../list-actions/list-actions';
import { CourtListType, PublishListVM } from '../models';
import { PublishDownloadLinkComponent } from './publish-download-link/publish-download-link.component';
import { PublishListItemComponent } from './publish-list-item/publish-list-item.component';
import { getTimestampText } from './publish-list-item/publish-list-item.util';

@Component({
  selector: 'publish-list',
  templateUrl: './publish-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PdkTypographyDirective,
    PdkListDirective,
    PublishListItemComponent,
    CppUserHasPermissionDirective,
    PublishDownloadLinkComponent
  ]
})
export class PublishListComponent {
  readonly actions = input.required<PublishAction[]>();
  readonly statuses = input.required<PublishListVM[]>();
  readonly permission = input.required<RequiredPermission>();

  readonly publish = output<PublishAction>();
  readonly downloadPublished = output<{ listType: CourtListType; fileId: string }>();

  readonly items = computed(() =>
    this.actions().map(action => {
      const status = this.statuses().find(({ listType }) => listType === action.listType);
      return { action, status, timestamp: getTimestampText(status) };
    })
  );

  readonly hasDownload = computed(() => this.items().some(({ status }) => !!status?.fileId));
}
