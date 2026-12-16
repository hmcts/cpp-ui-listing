import { Pipe, PipeTransform } from '@angular/core';
import { PublishOutcome } from '../models/publish-list.dto';

interface PublishStatusTitleInput {
  publishStatus: PublishOutcome;
  downloadStatus: PublishOutcome;
  requestTimedOut?: boolean;
}

@Pipe({ name: 'publishStatusTitle' })
export class PublishStatusTitlePipe implements PipeTransform {
  transform(value: PublishStatusTitleInput | null | undefined): string {
    if (!value) {
      return '';
    }
    const { publishStatus, downloadStatus, requestTimedOut } = value;
    if (
      publishStatus === PublishOutcome.REQUESTED &&
      downloadStatus === PublishOutcome.REQUESTED &&
      !requestTimedOut
    ) {
      return 'Request sent successfully';
    }
    if (
      publishStatus === PublishOutcome.SUCCESSFUL &&
      downloadStatus === PublishOutcome.SUCCESSFUL
    ) {
      return 'Publish successful';
    }
    if (publishStatus === PublishOutcome.FAILED && downloadStatus === PublishOutcome.SUCCESSFUL) {
      return 'Publish failed and PDF generated';
    }
    if (publishStatus === PublishOutcome.SUCCESSFUL && downloadStatus === PublishOutcome.FAILED) {
      return 'Publish successful and PDF not generated';
    }
    if (publishStatus === PublishOutcome.FAILED && downloadStatus === PublishOutcome.FAILED) {
      return 'Publish unsuccessful and PDF not generated';
    }
    if (
      requestTimedOut &&
      publishStatus === PublishOutcome.REQUESTED &&
      downloadStatus !== PublishOutcome.REQUESTED
    ) {
      return 'Publish request is still being processed';
    }
    if (
      requestTimedOut &&
      downloadStatus === PublishOutcome.REQUESTED &&
      publishStatus !== PublishOutcome.REQUESTED
    ) {
      return 'PDF generation is still being processed';
    }
    return 'Your request is being processed';
  }
}
