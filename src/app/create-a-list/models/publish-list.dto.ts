export interface PublishStatusDto {
  courtListId: string;
  courtCentreId: string;
  publishStatus: PublishOutcome;
  fileStatus: PublishOutcome;
  courtListType: CourtListType;
  lastUpdated: string;
  fileId?: string;
  publishCount?: number;
  fileErrorMessage?: string;
  publishErrorMessage?: string;
  publishDate: string;
}

export enum PublishOutcome {
  REQUESTED = 'REQUESTED',
  SUCCESSFUL = 'SUCCESSFUL',
  FAILED = 'FAILED'
}

export enum CourtListType {
  STANDARD = 'STANDARD',
  ALPHABETICAL = 'ALPHABETICAL',
  PUBLIC = 'PUBLIC',
  BENCH = 'BENCH',
  JUDGE = 'JUDGE',
  USHERS_CROWN = 'USHERS_CROWN',
  USHERS_MAGISTRATE = 'USHERS_MAGISTRATE',
  ONLINE_PUBLIC = 'ONLINE_PUBLIC',
  PRISON = 'PRISON',
  WARN = 'WARN',
  DRAFT = 'DRAFT',
  FINAL = 'FINAL',
  FIRM = 'FIRM'
}

interface CourtListRequest {
  courtCentreId: string;
  startDate: string;
  endDate: string;
  courtListType: CourtListType;
}

export interface PublishListRequest extends CourtListRequest {
  sendNotificationToParties?: boolean;
}

export interface DownloadListRequest extends CourtListRequest {
  courtRoomId?: string;
  restricted?: boolean;
}

export type PublishListStatusRequestParams =
  | { courtListId: string }
  | { courtCentreId: string; publishDate: string; courtListType?: CourtListType };
