import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PdkInsetTextComponent } from '@cpp/pdk';
import { ListSelection } from '../models';

@Component({
  selector: 'list-selection-summary',
  templateUrl: './list-selection-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PdkInsetTextComponent]
})
export class ListSelectionSummaryComponent {
  readonly selection = input.required<ListSelection>();
}
