import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { PdkButton, PdkButtonDirective, PdkMarginDirective, PdkTagComponent } from '@cpp/pdk';
import { PublishDownloadLinkComponent } from '../publish-download-link/publish-download-link.component';
import { PublishListVM } from '../../models/publish-list.vm';
import {
  getPublishTag,
  getDownloadTag,
  getTimestampText,
  type PublishListItemDisplay
} from './publish-list-item.util';

@Component({
  selector: 'publish-list-item, [publish-list-item]',
  templateUrl: './publish-list-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PdkButton,
    PdkButtonDirective,
    PdkMarginDirective,
    PdkTagComponent,
    PublishDownloadLinkComponent
  ],
  styles: [
    `
      .download-file {
        width: 245px;
        text-align: left;
      }
    `
  ]
})
export class PublishListItemComponent {
  readonly label = input<string>('');
  readonly name = input<string>('');
  readonly status = input<PublishListVM | undefined>(undefined);

  readonly publish = output<void>();
  readonly download = output<string>();

  readonly statusRecord = computed((): PublishListItemDisplay => {
    const status = this.status();
    return {
      publishTag: getPublishTag(status),
      downloadTag: getDownloadTag(status),
      timestampText: getTimestampText(status),
      fileId: status?.fileId,
      version: status?.version
    };
  });
}
