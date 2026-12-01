import { Pipe, PipeTransform } from '@angular/core';
import { CourtListType, PublishOutcome } from '../models/publish-list.dto';

const LIST_TYPE_DISPLAY_MAP: Partial<Record<CourtListType, string>> = {
  [CourtListType.STANDARD]: 'Standard list',
  [CourtListType.ONLINE_PUBLIC]: 'Online public list',
  [CourtListType.DRAFT]: 'Draft list',
  [CourtListType.FINAL]: 'Final list',
  [CourtListType.WARN]: 'Advance list',
  [CourtListType.FIRM]: 'Firm list'
};

interface PublishStatusMessageInput {
  listType: CourtListType;
  publishStatus: PublishOutcome;
  downloadStatus: PublishOutcome;
  requestTimedOut?: boolean;
}

@Pipe({ name: 'publishStatusMessage' })
export class PublishStatusMessagePipe implements PipeTransform {
  transform(value: PublishStatusMessageInput | null | undefined): string {
    if (!value) {
      return '';
    }
    const { listType, publishStatus, downloadStatus, requestTimedOut } = value;
    const listTypeDisplay = LIST_TYPE_DISPLAY_MAP[listType] ?? listType;

    if (
      publishStatus === PublishOutcome.REQUESTED &&
      downloadStatus === PublishOutcome.REQUESTED &&
      !requestTimedOut
    ) {
      return `Request to publish ${listTypeDisplay} has been sent. Check back or wait to view status.`;
    }
    if (
      publishStatus === PublishOutcome.SUCCESSFUL &&
      downloadStatus === PublishOutcome.SUCCESSFUL
    ) {
      return `${listTypeDisplay} has been published and ready for download.`;
    }
    if (publishStatus === PublishOutcome.FAILED && downloadStatus === PublishOutcome.SUCCESSFUL) {
      return `${listTypeDisplay} has not been published. PDF has been generated and available for download.`;
    }
    if (publishStatus === PublishOutcome.SUCCESSFUL && downloadStatus === PublishOutcome.FAILED) {
      return `${listTypeDisplay} has been published. PDF has not been generated.`;
    }
    if (publishStatus === PublishOutcome.FAILED && downloadStatus === PublishOutcome.FAILED) {
      return `${listTypeDisplay} has not been published. PDF has not been generated.`;
    }
    if (
      requestTimedOut &&
      publishStatus === PublishOutcome.REQUESTED &&
      downloadStatus !== PublishOutcome.REQUESTED
    ) {
      return `Check back to view ${listTypeDisplay}'s publish status`;
    }
    if (
      requestTimedOut &&
      downloadStatus === PublishOutcome.REQUESTED &&
      publishStatus !== PublishOutcome.REQUESTED
    ) {
      return `Check back to view ${listTypeDisplay}'s PDF generation status`;
    }
    return `Check back to view ${listTypeDisplay}'s status`;
  }
}
