import { CourtListType, PublishOutcome } from './publish-list.dto';

export interface PublishListVM {
  publishRequestId: string;
  courtCentreId: string;
  publishStatus: PublishOutcome;
  downloadStatus: PublishOutcome;
  lastUpdated: string;
  fileId?: string;
  listType: CourtListType;
  alert?: boolean;
  requestTimedOut?: boolean;
  finalised?: boolean;
}
