import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { PdkButton, PdkRelatedComponent, PdkTypographyDirective } from '@cpp/pdk';

@Component({
  selector: 'report-list',
  templateUrl: './report-list.component.html',
  styles: `
    .download-file {
      width: 245px;
      text-align: left;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PdkRelatedComponent, PdkTypographyDirective, PdkButton]
})
export class ReportListComponent {
  readonly downloadUpcomingHearings = output<void>();
}
