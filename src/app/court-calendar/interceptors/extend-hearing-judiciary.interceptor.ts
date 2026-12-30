import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import {
  JudicialMember,
  JudiciaryTypeGroup,
  JudiciaryTypesGroups,
  mapRefDataJudiciaryToJudiciaryType,
  RefDataJudiciaryType,
  ReferenceDataService
} from '@cpp/reference-data';
import { HearingSlot } from '@cpp/scheduling';
import { uniq } from 'lodash-es';
import { Observable, of } from 'rxjs';
import { catchError, filter, map, switchMap } from 'rxjs/operators';
import { Hearing, PaginatedHearingResponse } from '../../core';

interface HearingSlotsResponse {
  hearingSlots: HearingSlot[];
}

interface JudiciaryResponseByAcceptType {
  'application/vnd.listing.search.hearing+json': Hearing;
  'application/vnd.listing.search.hearings+json': PaginatedHearingResponse;
  'application/vnd.listing.search.hearings.court.calendar+json': PaginatedHearingResponse;
  'application/vnd.listing.search.hearing.slots+json': HearingSlotsResponse;
}

type ExtendJudiciaryByAcceptType = {
  [AcceptType in keyof JudiciaryResponseByAcceptType]: (
    refDataService: ReferenceDataService,
    response: JudiciaryResponseByAcceptType[AcceptType]
  ) => Observable<JudiciaryResponseByAcceptType[AcceptType]>;
};

const fetchJudicialMembers$ = (
  refDataService: ReferenceDataService,
  judicialIds: string[]
): Observable<JudicialMember[]> =>
  judicialIds.length === 0
    ? of([])
    : refDataService.fetchJudicialMembers({ ids: uniq(judicialIds).join(',') });

const extendHearingSlotsJudiciary$ = (
  refDataService: ReferenceDataService,
  hearingSlots: HearingSlot[]
): Observable<HearingSlot[]> =>
  fetchJudicialMembers$(
    refDataService,
    hearingSlots.flatMap(({ judiciaries }) =>
      (judiciaries ?? []).map(({ judiciaryId }) => judiciaryId)
    )
  ).pipe(
    map(judicialMembers =>
      hearingSlots.map(slot => ({
        ...slot,
        judiciaries: (slot.judiciaries ?? []).map(judiciary => ({
          ...judiciary,
          judicialMember: judicialMembers.find(({ id }) => id === judiciary.judiciaryId)
        }))
      }))
    )
  );

const extendHearingsJudiciary$ = (
  refDataService: ReferenceDataService,
  hearings: Hearing[]
): Observable<Hearing[]> => {
  return fetchJudicialMembers$(
    refDataService,
    hearings.flatMap(({ judiciary }) => (judiciary || []).map(({ judicialId }) => judicialId))
  ).pipe(
    map((judicialMembers: JudicialMember[]) =>
      hearings.map(hearing => ({
        ...hearing,
        judiciary: (hearing.judiciary || []).map(judicialRole => {
          const judicialMember = judicialMembers.find(({ id }) => id === judicialRole.judicialId);

          if (
            judicialRole.judicialRoleType &&
            judicialRole.judicialRoleType.judiciaryType &&
            !(Object.values(JudiciaryTypesGroups) as string[]).includes(
              judicialRole.judicialRoleType.judiciaryType
            )
          ) {
            judicialRole.judicialRoleType.judiciaryType =
              mapRefDataJudiciaryToJudiciaryType(
                judicialRole.judicialRoleType.judiciaryType as RefDataJudiciaryType
              ) ?? (judicialRole.judicialRoleType.judiciaryType as JudiciaryTypeGroup);
          }
          return {
            ...judicialRole,
            judicialMember
          };
        })
      }))
    )
  );
};

const extendHearingResponse$ = (
  refDataService: ReferenceDataService,
  hearing: Hearing
): Observable<Hearing> =>
  extendHearingsJudiciary$(refDataService, [hearing]).pipe(map(([extended]) => extended));

const extendHearingListResponse$ = (
  refDataService: ReferenceDataService,
  response: PaginatedHearingResponse
): Observable<PaginatedHearingResponse> =>
  extendHearingsJudiciary$(refDataService, response.hearings).pipe(
    map(hearings => ({ ...response, hearings }))
  );

const extendHearingSlotsResponse$ = (
  refDataService: ReferenceDataService,
  response: HearingSlotsResponse
): Observable<HearingSlotsResponse> =>
  extendHearingSlotsJudiciary$(refDataService, response.hearingSlots).pipe(
    map(hearingSlots => ({ ...response, hearingSlots })),
    catchError(() => of(response))
  );

const extendJudiciaryByAcceptType: ExtendJudiciaryByAcceptType = {
  'application/vnd.listing.search.hearing+json': extendHearingResponse$,
  'application/vnd.listing.search.hearings+json': extendHearingListResponse$,
  'application/vnd.listing.search.hearings.court.calendar+json': extendHearingListResponse$,
  'application/vnd.listing.search.hearing.slots+json': extendHearingSlotsResponse$
};

export const extendHearingJudiciaryInterceptor: HttpInterceptorFn = (req, next) => {
  const extendJudiciary$ = extendJudiciaryByAcceptType[req.headers.get('Accept')];
  if (!extendJudiciary$) {
    return next(req);
  }
  const refDataService = inject(ReferenceDataService);
  return next(req).pipe(
    filter(event => event instanceof HttpResponse),
    switchMap(response =>
      extendJudiciary$(refDataService, response.body).pipe(map(body => response.clone({ body })))
    )
  );
};
