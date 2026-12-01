import { publishListStatusVmAdapter, PublishOutcome, CourtListType } from '../index';
import { PublishStatusDto } from '../publish-list.dto';

const mockDto: PublishStatusDto = {
  courtListId: 'court-1',
  courtCentreId: 'centre-1',
  publishStatus: PublishOutcome.REQUESTED,
  fileStatus: PublishOutcome.REQUESTED,
  lastUpdated: '2026-01-01T00:00:00Z',
  courtListType: CourtListType.STANDARD,
  fileId: '123e4567-e89b-12d3-a456-426614174000',
  publishDate: '2026-01-01'
};

describe('publishListStatusVmAdapter', () => {
  it('should map DTO to VM', () => {
    const result = publishListStatusVmAdapter(mockDto);

    expect(result).toEqual({
      publishRequestId: 'court-1',
      courtCentreId: 'centre-1',
      publishStatus: PublishOutcome.REQUESTED,
      downloadStatus: PublishOutcome.REQUESTED,
      lastUpdated: '2026-01-01T00:00:00Z',
      fileId: '123e4567-e89b-12d3-a456-426614174000',
      listType: CourtListType.STANDARD
    });
  });

  it('should map the publish count to the version', () => {
    expect(publishListStatusVmAdapter({ ...mockDto, publishCount: 2 }).version).toBe(2);
  });
});
