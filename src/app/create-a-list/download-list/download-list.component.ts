import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  PdkButton,
  PdkInsetTextComponent,
  PdkRelatedComponent,
  PdkTypographyDirective
} from '@cpp/pdk';
import { DownloadAction } from '../list-actions/list-actions';

@Component({
  selector: 'download-list',
  templateUrl: './download-list.component.html',
  styleUrls: ['./download-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PdkRelatedComponent, PdkTypographyDirective, PdkButton, PdkInsetTextComponent]
})
export class DownloadListComponent {
  readonly actions = input.required<DownloadAction[]>();
  readonly download = output<DownloadAction>();
}
