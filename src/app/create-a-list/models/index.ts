import {
  DownloadListRequest,
  PublishStatusDto,
  PublishOutcome,
  PublishListRequest,
  CourtListType,
  PublishListStatusRequestParams
} from './publish-list.dto';
import { PublishListVM } from './publish-list.vm';
import { ListSelection } from './list-selection';

export function publishListStatusVmAdapter(dto: PublishStatusDto): PublishListVM {
  return {
    publishRequestId: dto.courtListId,
    courtCentreId: dto.courtCentreId,
    publishStatus: dto.publishStatus,
    downloadStatus: dto.fileStatus,
    lastUpdated: dto.lastUpdated,
    fileId: dto.fileId,
    version: dto.publishCount,
    listType: dto.courtListType
  };
}

export {
  DownloadListRequest,
  ListSelection,
  PublishStatusDto,
  PublishOutcome,
  PublishListVM,
  PublishListRequest,
  CourtListType,
  PublishListStatusRequestParams
};
