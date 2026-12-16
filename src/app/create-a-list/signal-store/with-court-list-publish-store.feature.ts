import { inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { repeatUntil } from '@cpp/core';
import {
  patchState,
  signalStoreFeature,
  type,
  withHooks,
  withMethods,
  withProps,
  withState,
  WritableStateSource
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import {
  catchError,
  delay,
  EMPTY,
  from,
  map,
  mergeMap,
  of,
  pipe,
  switchMap,
  tap,
  TimeoutError
} from 'rxjs';
import FileSaver from 'file-saver';
import { CourtListPublishService } from '../../core/services/court-list-publish/court-list-publish.service';
import { publishListStatusVmAdapter, PublishListVM } from '../models';
import {
  CourtListType,
  PublishListRequest,
  PublishListStatusRequestParams,
  PublishOutcome,
  PublishStatusDto
} from '../models/publish-list.dto';

interface CourtListPublishState {
  _publishRequestIds: string[] | undefined;
  statuses: PublishListVM[];
}

interface ErrorHandlerMethods extends Record<string, Function> {
  handleError: (error: HttpErrorResponse) => void;
}

const initialState: CourtListPublishState = {
  _publishRequestIds: undefined,
  statuses: []
};

const PUBLISHED_FILE_NAMES: Partial<Record<CourtListType, string>> = {
  [CourtListType.ONLINE_PUBLIC]: 'online_public_court_list.pdf',
  [CourtListType.STANDARD]: 'standard_court_list.pdf',
  [CourtListType.DRAFT]: 'draft_court_list.pdf',
  [CourtListType.FINAL]: 'final_court_list.pdf',
  [CourtListType.WARN]: 'advance_court_list.pdf',
  [CourtListType.FIRM]: 'firm_court_list.pdf'
};

const upsertPublishStatus = (state: CourtListPublishState, newStatus: PublishListVM) => ({
  statuses: [
    ...state.statuses.filter(s => s.publishRequestId !== newStatus.publishRequestId),
    newStatus
  ]
});

const pollPredicate = (
  data: PublishStatusDto[],
  store: WritableStateSource<CourtListPublishState>
) => {
  const dto = data[0];
  if (
    dto.publishStatus !== PublishOutcome.REQUESTED &&
    dto.fileStatus !== PublishOutcome.REQUESTED
  ) {
    return true;
  }
  // Keep the UI in step with interim status changes without alerting until the timeout is reached
  const viewModel = publishListStatusVmAdapter(dto);
  patchState(store, state => upsertPublishStatus(state, { ...viewModel, alert: false }));
  return false;
};

const statusNeedsToBePolled = ({ publishStatus, downloadStatus }: PublishListVM) =>
  publishStatus === PublishOutcome.REQUESTED || downloadStatus === PublishOutcome.REQUESTED;

const statusIsTerminal = (status: PublishListVM) => status.finalised || status.requestTimedOut;

export function withCourtListPublishStore<_>() {
  return signalStoreFeature(
    { methods: type<ErrorHandlerMethods>() },
    withState(initialState),
    withProps((_, service = inject(CourtListPublishService)) => ({
      _getPublishStatus: (payload: PublishListStatusRequestParams) =>
        service.retrieveCourtListPublishStatus(payload),
      _publishCourtList: (request: PublishListRequest) => service.publishCourtList(request),
      _downloadCourtListPdf: (fileId: string) => service.downloadCourtListPdf(fileId)
    })),
    withMethods(store => ({
      _removeStatusByListType: (listType: CourtListType) => {
        const status = store.statuses().find(s => s.listType === listType);
        if (status) {
          patchState(store, state => ({
            statuses: state.statuses.filter(s => s.publishRequestId !== status.publishRequestId),
            _publishRequestIds: (state._publishRequestIds ?? []).filter(
              id => id !== status.publishRequestId
            )
          }));
        }
      },
      _hideTerminalStatusAlerts: () =>
        patchState(store, state => ({
          statuses: state.statuses.map(status =>
            status.alert && statusIsTerminal(status) ? { ...status, alert: false } : status
          )
        })),
      resetStore(): void {
        patchState(store, { statuses: [], _publishRequestIds: undefined });
      }
    })),
    withMethods(store => ({
      pollPublishStatuses: rxMethod<string[]>(
        pipe(
          switchMap(requestIds => {
            if (!requestIds || requestIds.length === 0) {
              return EMPTY;
            }
            return from(requestIds).pipe(
              delay(10000),
              tap(requestId => {
                const initialStatus = store
                  .statuses()
                  .find(status => status.publishRequestId === requestId);
                if (initialStatus) {
                  patchState(store, state =>
                    upsertPublishStatus(state, { ...initialStatus, alert: false })
                  );
                }
              }),
              mergeMap(courtListId =>
                store._getPublishStatus({ courtListId }).pipe(
                  repeatUntil(data => pollPredicate(data, store), { period: 10000, due: 30000 }),
                  tap(([data]) => {
                    const viewModel = publishListStatusVmAdapter(data);
                    patchState(store, state =>
                      upsertPublishStatus(state, { ...viewModel, alert: true, finalised: true })
                    );
                  }),
                  catchError(err => {
                    if (err instanceof TimeoutError) {
                      const currentStatus = store
                        .statuses()
                        .find(status => status.publishRequestId === courtListId);
                      patchState(store, state =>
                        upsertPublishStatus(state, {
                          ...currentStatus,
                          alert: true,
                          requestTimedOut: true
                        })
                      );
                      return EMPTY;
                    }
                    store.handleError(err);
                    return EMPTY;
                  })
                )
              )
            );
          })
        )
      ),
      retrieveCourtListPublishStatus: rxMethod<PublishListStatusRequestParams>(
        pipe(
          switchMap(request =>
            store._getPublishStatus(request).pipe(
              map(data => data.map(dto => publishListStatusVmAdapter(dto))),
              tapResponse({
                next: statuses => {
                  const statusesToPoll = statuses.filter(statusNeedsToBePolled);
                  patchState(store, { statuses });
                  if (statusesToPoll.length > 0) {
                    patchState(store, {
                      _publishRequestIds: statusesToPoll.map(
                        ({ publishRequestId }) => publishRequestId
                      )
                    });
                  }
                },
                error: (error: HttpErrorResponse) => store.handleError(error)
              }),
              catchError(() => of([]))
            )
          )
        )
      ),
      publishCourtList: rxMethod<PublishListRequest>(
        pipe(
          switchMap(request => {
            store._removeStatusByListType(request.courtListType);
            store._hideTerminalStatusAlerts();
            return store._publishCourtList(request).pipe(
              tapResponse({
                next: data => {
                  const viewModel = publishListStatusVmAdapter(data);
                  patchState(store, state => ({
                    statuses: [...state.statuses, { ...viewModel, alert: true }],
                    _publishRequestIds: (state._publishRequestIds ?? []).reduce(
                      (acc, id) => {
                        if (
                          !state.statuses.some(
                            status => status.publishRequestId === id && statusIsTerminal(status)
                          )
                        ) {
                          acc.push(id);
                        }
                        return acc;
                      },
                      [viewModel.publishRequestId]
                    )
                  }));
                },
                error: (error: HttpErrorResponse) => store.handleError(error)
              })
            );
          })
        )
      ),
      downloadPublishedListPdf: rxMethod<{ fileId: string; listType: CourtListType }>(
        pipe(
          switchMap(({ fileId, listType }) =>
            store._downloadCourtListPdf(fileId).pipe(
              tapResponse({
                next: data => FileSaver.saveAs(data, PUBLISHED_FILE_NAMES[listType]),
                error: (error: HttpErrorResponse) => store.handleError(error)
              })
            )
          )
        )
      )
    })),
    withHooks(store => ({
      onInit: () => {
        store.pollPublishStatuses(store._publishRequestIds);
      }
    }))
  );
}
