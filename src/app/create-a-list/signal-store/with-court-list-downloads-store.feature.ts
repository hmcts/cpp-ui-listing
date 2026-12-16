import { inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { signalStoreFeature, type, withMethods } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { mergeMap, pipe } from 'rxjs';
import FileSaver from 'file-saver';
import { ListingService } from '../../core/services';
import { CourtListPublishService } from '../../core/services/court-list-publish/court-list-publish.service';
import { DownloadListRequest, ListSelection } from '../models';
import { getCourtListFileName, getUpcomingHearingsFileName } from './court-list-file-name.util';

interface ErrorHandlerMethods extends Record<string, Function> {
  handleError: (error: HttpErrorResponse) => void;
}

export interface UpcomingHearingsRequest {
  courtCentreId: string;
  startDate: string;
}

export function withCourtListDownloadsStore<_>() {
  return signalStoreFeature(
    { methods: type<ErrorHandlerMethods>() },
    withMethods(
      (
        store,
        courtListPublishService = inject(CourtListPublishService),
        listingService = inject(ListingService)
      ) => ({
        downloadCourtList: rxMethod<{ request: DownloadListRequest; selection: ListSelection }>(
          pipe(
            mergeMap(({ request, selection }) =>
              courtListPublishService.downloadCourtList(request).pipe(
                tapResponse({
                  next: blob => FileSaver.saveAs(blob, getCourtListFileName(request, selection)),
                  error: (error: HttpErrorResponse) => store.handleError(error)
                })
              )
            )
          )
        ),
        downloadUpcomingHearings: rxMethod<{
          request: UpcomingHearingsRequest;
          selection: ListSelection;
        }>(
          pipe(
            mergeMap(({ request, selection }) =>
              listingService.downloadUpcomingHearings(request).pipe(
                tapResponse({
                  next: blob => FileSaver.saveAs(blob, getUpcomingHearingsFileName(selection)),
                  error: (error: HttpErrorResponse) => store.handleError(error)
                })
              )
            )
          )
        )
      })
    )
  );
}
