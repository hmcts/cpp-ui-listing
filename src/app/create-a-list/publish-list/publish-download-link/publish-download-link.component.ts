import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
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
  imports: [PdkLinkDirective, PdkMarginDirective, PdkTypographyDirective, PdkTextColorDirective]
})
export class PublishDownloadLinkComponent {
  readonly fileId = input<string | undefined>(undefined);
  readonly timestamp = input<string | undefined>(undefined);
  readonly label = input<string>('');
  readonly version = input<number | undefined>(undefined);

  readonly download = output<string>();

  readonly linkText = computed(() => {
    const version = this.version();
    return `Download ${this.label().toLowerCase()}${version ? ` version ${version}` : ''}`;
  });
}
