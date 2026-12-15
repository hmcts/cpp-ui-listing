import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import FileSaver from 'file-saver';
import { ListingService } from '../../../core/services';
import { CourtListSignalStore } from '../court-list.signalstore';
import { CourtListPublishService } from '../../../core/services/court-list-publish/court-list-publish.service';
import { CourtListType, PublishOutcome, PublishStatusDto } from '../../models/publish-list.dto';
import { ListSelection, PublishListRequest } from '../../models';
import { PublishListVM } from '../../models/publish-list.vm';

const mockPublishStatusDto: PublishStatusDto = {
  courtListId: 'court-1',
  courtCentreId: 'centre-1',
  publishStatus: PublishOutcome.REQUESTED,
  fileStatus: PublishOutcome.REQUESTED,
  lastUpdated: '2026-01-01T00:00:00Z',
  courtListType: CourtListType.STANDARD,
  fileId: '123e4567-e89b-12d3-a456-426614174000',
  publishDate: '2026-01-01'
};

const mockPublishStatusDtoSuccessful: PublishStatusDto = {
  ...mockPublishStatusDto,
  publishStatus: PublishOutcome.SUCCESSFUL,
  fileStatus: PublishOutcome.SUCCESSFUL
};

const expectedStatusFromRetrieve: PublishListVM = {
  publishRequestId: 'court-1',
  courtCentreId: 'centre-1',
  publishStatus: PublishOutcome.REQUESTED,
  downloadStatus: PublishOutcome.REQUESTED,
  lastUpdated: '2026-01-01T00:00:00Z',
  fileId: '123e4567-e89b-12d3-a456-426614174000',
  listType: CourtListType.STANDARD
};

const expectedStatusFromPublish: PublishListVM = {
  publishRequestId: 'court-1',
  courtCentreId: 'centre-1',
  publishStatus: PublishOutcome.SUCCESSFUL,
  downloadStatus: PublishOutcome.SUCCESSFUL,
  lastUpdated: '2026-01-01T00:00:00Z',
  fileId: '123e4567-e89b-12d3-a456-426614174000',
  listType: CourtListType.STANDARD,
  alert: true
};

const blob = new Blob(['pdf']);

const selection: ListSelection = {
  courtCentreName: 'Test Court Centre',
  courtroomId: 'room-1',
  courtroomName: 'Courtroom 01',
  dateText: '01 January 2020',
  isTomorrow: false
};

describe('CourtListSignalStore', () => {
  let store: InstanceType<typeof CourtListSignalStore>;
  let mockCourtListPublishService: jest.Mocked<
    Pick<
      CourtListPublishService,
      | 'retrieveCourtListPublishStatus'
      | 'publishCourtList'
      | 'downloadCourtListPdf'
      | 'downloadCourtList'
    >
  >;
  let mockListingService: jest.Mocked<Pick<ListingService, 'downloadUpcomingHearings'>>;
  let saveAsSpy: jest.SpyInstance;
  let dispatchSpy: jest.Mock;

  beforeEach(() => {
    dispatchSpy = jest.fn();
    mockCourtListPublishService = {
      retrieveCourtListPublishStatus: jest.fn().mockReturnValue(of([mockPublishStatusDto])),
      publishCourtList: jest.fn().mockReturnValue(of(mockPublishStatusDtoSuccessful)),
      downloadCourtListPdf: jest.fn().mockReturnValue(of(blob)),
      downloadCourtList: jest.fn().mockReturnValue(of(blob))
    };
    mockListingService = {
      downloadUpcomingHearings: jest.fn().mockReturnValue(of(blob))
    };
    saveAsSpy = jest.spyOn(FileSaver, 'saveAs').mockImplementation(() => undefined);

    TestBed.configureTestingModule({
      providers: [
        CourtListSignalStore,
        {
          provide: CourtListPublishService,
          useValue: mockCourtListPublishService
        },
        {
          provide: ListingService,
          useValue: mockListingService
        },
        {
          provide: Store,
          useValue: { dispatch: dispatchSpy }
        }
      ],
      teardown: { destroyAfterEach: false }
    });

    store = TestBed.inject(CourtListSignalStore);
  });

  afterEach(() => saveAsSpy.mockRestore());

  it('should have initial state', () => {
    expect(store.statuses()).toEqual([]);
  });

  it('should reset store', fakeAsync(() => {
    store.retrieveCourtListPublishStatus({
      courtCentreId: 'centre-1',
      publishDate: '2026-01-01',
      courtListType: CourtListType.ONLINE_PUBLIC
    });
    flush();
    expect(store.statuses()).toEqual([expectedStatusFromRetrieve]);
    store.resetStore();
    expect(store.statuses()).toEqual([]);
  }));

  it('should retrieve court list publish status and set statuses', fakeAsync(() => {
    store.retrieveCourtListPublishStatus({
      courtCentreId: 'centre-1',
      publishDate: '2026-01-01',
      courtListType: CourtListType.ONLINE_PUBLIC
    });
    flush();
    expect(mockCourtListPublishService.retrieveCourtListPublishStatus).toHaveBeenCalledWith({
      courtCentreId: 'centre-1',
      publishDate: '2026-01-01',
      courtListType: CourtListType.ONLINE_PUBLIC
    });
    expect(store.statuses()).toEqual([expectedStatusFromRetrieve]);
  }));

  it('should set statuses when retrieved status is SUCCESSFUL', fakeAsync(() => {
    mockCourtListPublishService.retrieveCourtListPublishStatus.mockReturnValue(
      of([mockPublishStatusDtoSuccessful])
    );

    store.retrieveCourtListPublishStatus({
      courtCentreId: 'centre-1',
      publishDate: '2026-01-01',
      courtListType: CourtListType.ONLINE_PUBLIC
    });
    flush();
    expect(store.statuses()).toEqual([
      {
        publishRequestId: 'court-1',
        courtCentreId: 'centre-1',
        publishStatus: PublishOutcome.SUCCESSFUL,
        downloadStatus: PublishOutcome.SUCCESSFUL,
        lastUpdated: '2026-01-01T00:00:00Z',
        fileId: '123e4567-e89b-12d3-a456-426614174000',
        listType: CourtListType.STANDARD
      }
    ]);
  }));

  it('should dispatch ApiError when retrieve fails', fakeAsync(() => {
    const err = new Error('retrieve failed');
    mockCourtListPublishService.retrieveCourtListPublishStatus.mockReturnValue(
      throwError(() => err)
    );

    store.retrieveCourtListPublishStatus({
      courtCentreId: 'centre-1',
      publishDate: '2026-01-01',
      courtListType: CourtListType.ONLINE_PUBLIC
    });
    flush();
    expect(dispatchSpy).toHaveBeenCalled();
  }));

  it('should publish court list and add status with alert true', fakeAsync(() => {
    const request: PublishListRequest = {
      courtCentreId: 'centre-1',
      startDate: '2026-01-01',
      endDate: '2026-01-01',
      courtListType: CourtListType.STANDARD
    };

    store.publishCourtList(request);
    flush();
    expect(mockCourtListPublishService.publishCourtList).toHaveBeenCalledWith(request);
    expect(store.statuses()).toEqual([expectedStatusFromPublish]);
  }));

  it('should remove existing status by list type when publishing same type', fakeAsync(() => {
    mockCourtListPublishService.retrieveCourtListPublishStatus.mockReturnValue(
      of([
        {
          ...mockPublishStatusDtoSuccessful,
          courtListId: 'old-1',
          courtListType: CourtListType.STANDARD
        }
      ])
    );

    store.retrieveCourtListPublishStatus({
      courtCentreId: 'centre-1',
      publishDate: '2026-01-01',
      courtListType: CourtListType.STANDARD
    });
    flush();
    const expectedAfterRetrieve: PublishListVM = {
      publishRequestId: 'old-1',
      courtCentreId: 'centre-1',
      publishStatus: PublishOutcome.SUCCESSFUL,
      downloadStatus: PublishOutcome.SUCCESSFUL,
      lastUpdated: '2026-01-01T00:00:00Z',
      fileId: '123e4567-e89b-12d3-a456-426614174000',
      listType: CourtListType.STANDARD
    };
    expect(store.statuses()).toEqual([expectedAfterRetrieve]);

    mockCourtListPublishService.publishCourtList.mockReturnValue(
      of({
        ...mockPublishStatusDtoSuccessful,
        courtListId: 'new-1',
        courtListType: CourtListType.STANDARD
      })
    );

    store.publishCourtList({
      courtCentreId: 'centre-1',
      startDate: '2026-01-01',
      endDate: '2026-01-01',
      courtListType: CourtListType.STANDARD
    });
    flush();
    const expectedAfterPublish: PublishListVM = {
      ...expectedStatusFromPublish,
      publishRequestId: 'new-1'
    };
    expect(store.statuses()).toEqual([expectedAfterPublish]);
  }));

  it('should dispatch ApiError when publish fails', fakeAsync(() => {
    const err = new Error('publish failed');
    mockCourtListPublishService.publishCourtList.mockReturnValue(throwError(() => err));

    store.publishCourtList({
      courtCentreId: 'centre-1',
      startDate: '2026-01-01',
      endDate: '2026-01-01',
      courtListType: CourtListType.STANDARD
    });
    flush();
    expect(dispatchSpy).toHaveBeenCalled();
  }));

  it.each([
    [CourtListType.ONLINE_PUBLIC, 'online_public_court_list.pdf'],
    [CourtListType.STANDARD, 'standard_court_list.pdf'],
    [CourtListType.DRAFT, 'draft_court_list.pdf'],
    [CourtListType.FINAL, 'final_court_list.pdf'],
    [CourtListType.WARN, 'advance_court_list.pdf'],
    [CourtListType.FIRM, 'firm_court_list.pdf']
  ])(
    'should save the published %s PDF as %s',
    fakeAsync((listType, fileName) => {
      store.downloadPublishedListPdf({ fileId: 'file-1', listType });
      flush();
      expect(mockCourtListPublishService.downloadCourtListPdf).toHaveBeenCalledWith('file-1');
      expect(saveAsSpy).toHaveBeenCalledWith(blob, fileName);
    })
  );

  it('should download a court list and save it with the selection in the file name', fakeAsync(() => {
    const request = {
      courtCentreId: 'centre-1',
      courtRoomId: 'room-1',
      startDate: '2020-01-01',
      endDate: '2020-01-01',
      courtListType: CourtListType.BENCH
    };

    store.downloadCourtList({ request, selection });
    flush();

    expect(mockCourtListPublishService.downloadCourtList).toHaveBeenCalledWith(request);
    expect(saveAsSpy).toHaveBeenCalledWith(
      blob,
      'Bench list - Test Court Centre, Courtroom 01 - 01-01-2020.pdf'
    );
  }));

  it('should dispatch ApiError when a court list download fails', fakeAsync(() => {
    mockCourtListPublishService.downloadCourtList.mockReturnValue(
      throwError(() => new Error('download failed'))
    );

    store.downloadCourtList({
      request: {
        courtCentreId: 'centre-1',
        startDate: '2020-01-01',
        endDate: '2020-01-01',
        courtListType: CourtListType.PUBLIC
      },
      selection
    });
    flush();

    expect(dispatchSpy).toHaveBeenCalled();
    expect(saveAsSpy).not.toHaveBeenCalled();
  }));

  it('should download the upcoming hearings report', fakeAsync(() => {
    const request = { courtCentreId: 'centre-1', startDate: '2020-01-01' };

    store.downloadUpcomingHearings({ request, selection });
    flush();

    expect(mockListingService.downloadUpcomingHearings).toHaveBeenCalledWith(request);
    expect(saveAsSpy).toHaveBeenCalledWith(blob, 'Upcoming Hearings - Test Court Centre.csv');
  }));

  it('should dispatch ApiError when the upcoming hearings download fails', fakeAsync(() => {
    mockListingService.downloadUpcomingHearings.mockReturnValue(
      throwError(() => new Error('download failed'))
    );

    store.downloadUpcomingHearings({
      request: { courtCentreId: 'centre-1', startDate: '2020-01-01' },
      selection
    });
    flush();

    expect(dispatchSpy).toHaveBeenCalled();
  }));
});
