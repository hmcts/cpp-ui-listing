import { formatDate } from '@angular/common';
import { PublishListVM } from '../../models/publish-list.vm';
import { PublishOutcome } from '../../models/publish-list.dto';

export interface StatusTag {
  label: string;
  color: string;
}

export interface PublishListItemDisplay {
  publishTag?: StatusTag;
  downloadTag?: StatusTag;
  timestampText?: string;
  fileId?: string;
  version?: number;
}

const PUBLISH_STATUS_TAGS: Partial<Record<PublishOutcome, StatusTag>> = {
  [PublishOutcome.REQUESTED]: { label: 'Requested', color: 'blue' },
  [PublishOutcome.SUCCESSFUL]: { label: 'Published', color: 'green' },
  [PublishOutcome.FAILED]: { label: 'Publish failed', color: 'red' }
};

const DOWNLOAD_STATUS_TAGS: Partial<Record<PublishOutcome, StatusTag>> = {
  [PublishOutcome.SUCCESSFUL]: { label: 'PDF generated', color: 'green' },
  [PublishOutcome.FAILED]: { label: 'PDF not generated', color: 'red' }
};

export function getPublishTag(status: PublishListVM | null): StatusTag | undefined {
  return status ? PUBLISH_STATUS_TAGS[status.publishStatus] : undefined;
}

export function getDownloadTag(status: PublishListVM | null): StatusTag | undefined {
  if (!status || status.downloadStatus === PublishOutcome.REQUESTED) {
    return undefined;
  }
  return DOWNLOAD_STATUS_TAGS[status.downloadStatus];
}

export function getTimestampText(status: PublishListVM | null): string | undefined {
  if (!status?.lastUpdated) return undefined;
  const { publishStatus, downloadStatus } = status;
  if (
    publishStatus === PublishOutcome.REQUESTED ||
    (publishStatus === PublishOutcome.FAILED && downloadStatus === PublishOutcome.FAILED)
  ) {
    return undefined;
  }
  const date = formatDate(status.lastUpdated, 'd MMMM y, h:mm a', 'en-GB');
  if (publishStatus === PublishOutcome.SUCCESSFUL) {
    return `Published on ${date}`;
  }
  if (downloadStatus === PublishOutcome.SUCCESSFUL) {
    return `Generated on ${date}`;
  }
  return undefined;
}
