import { signalStore } from '@ngrx/signals';
import { withErrorHandlerAdapter } from '../../shared/signal-store/with-error-handler-adapter.feature';
import { withCourtListPublishStore } from './with-court-list-publish-store.feature';
import { withCourtListDownloadsStore } from './with-court-list-downloads-store.feature';

export const CourtListSignalStore = signalStore(
  withErrorHandlerAdapter(),
  withCourtListPublishStore(),
  withCourtListDownloadsStore()
);
