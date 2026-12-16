import { LowerCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PDK_MODAL_DATA_TOKEN, PdkButton, PdkCheckBox, PdkCore } from '@cpp/pdk';

export interface PublishConfirmationData extends Record<string, unknown> {
  label: string;
  listName: string;
  courtCentreName: string;
  dateText: string;
  publish: (sendNotificationToParties: boolean) => void;
  cancel: () => void;
}

@Component({
  selector: 'publish-confirmation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PdkCore, PdkCheckBox, PdkButton, FormsModule, LowerCasePipe],
  template: `
    <pdk-focus-trap>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="publish-confirmation-heading"
        pdk-fill-colour="white"
        pdk-padding="6"
      >
        <h2 id="publish-confirmation-heading" pdk-typography="heading-large">
          {{ modalData.label }}
        </h2>
        <p pdk-typography="body-medium">
          Are you sure you want to publish the {{ modalData.listName | lowercase }}?
        </p>
        <ul pdk-list="bullet">
          <li>
            <b>{{ modalData.courtCentreName }}</b>
          </li>
          <li><b>All Courtrooms</b></li>
          <li>
            <b>{{ modalData.dateText }}</b>
          </li>
        </ul>
        <pdk-checkbox
          name="sendNotificationToParties"
          checkboxType="small"
          [(ngModel)]="sendNotificationToParties"
        >
          Check to send listing notifications
        </pdk-checkbox>
        <pdk-button-group pdk-margin-top="6">
          <button
            type="button"
            pdk-button
            data-role="publish-modal-submit-btn"
            (click)="modalData.publish(sendNotificationToParties())"
          >
            {{ modalData.label }}
          </button>
          <a pdk-link href="javascript:void(0);" (click)="modalData.cancel()">Cancel</a>
        </pdk-button-group>
      </div>
    </pdk-focus-trap>
  `
})
export class PublishConfirmationComponent {
  readonly modalData = inject<PublishConfirmationData>(PDK_MODAL_DATA_TOKEN);
  readonly sendNotificationToParties = signal(false);
}
