import { LowerCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  PdkLinkDirective,
  PdkMarginDirective,
  PdkTypographyDirective,
  PdkTextColorDirective
} from '@cpp/pdk';

@Component({
  selector: 'publish-download-link, [publish-download-link]',
  templateUrl: './publish-download-link.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PdkLinkDirective,
    PdkMarginDirective,
    PdkTypographyDirective,
    PdkTextColorDirective,
    LowerCasePipe
  ]
})
export class PublishDownloadLinkComponent {
  readonly fileId = input<string | undefined>(undefined);
  readonly timestamp = input<string | undefined>(undefined);
  readonly label = input<string>('');

  readonly download = output<string>();
}
