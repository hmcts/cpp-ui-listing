import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ReferenceDataService } from '@cpp/reference-data';
import { of, throwError } from 'rxjs';
import { extendHearingJudiciaryInterceptor } from '../extend-hearing-judiciary.interceptor';

const SLOTS = 'application/vnd.listing.search.hearing.slots+json';
const HEARING = 'application/vnd.listing.search.hearing+json';
const HEARINGS = 'application/vnd.listing.search.hearings.court.calendar+json';

describe('extendHearingJudiciaryInterceptor', () => {
  const judgeA = { id: 'judge-a', surname: 'Archer' };
  const fetchJudicialMembers = jest.fn();
  let http: HttpClient;
  let controller: HttpTestingController;

  const respondWith = (accept: string, body: object) => {
    const received = jest.fn();
    http.get('/search', { headers: { Accept: accept } }).subscribe(received);
    controller.expectOne('/search').flush(body);
    return received;
  };

  beforeEach(() => {
    fetchJudicialMembers.mockReset().mockReturnValue(of([judgeA]));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([extendHearingJudiciaryInterceptor])),
        provideHttpClientTesting(),
        { provide: ReferenceDataService, useValue: { fetchJudicialMembers } }
      ]
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('should add the judicial member to each session judiciary with one lookup', () => {
    const received = respondWith(SLOTS, {
      results: 2,
      hearingSlots: [
        { courtScheduleId: 'am', judiciaries: [{ judiciaryId: 'judge-a' }] },
        { courtScheduleId: 'pm', judiciaries: [{ judiciaryId: 'judge-a' }] }
      ]
    });

    const judiciaries = [{ judiciaryId: 'judge-a', judicialMember: judgeA }];
    expect(fetchJudicialMembers.mock.calls).toEqual([[{ ids: 'judge-a' }]]);
    expect(received).toHaveBeenCalledWith({
      results: 2,
      hearingSlots: [
        { courtScheduleId: 'am', judiciaries },
        { courtScheduleId: 'pm', judiciaries }
      ]
    });
  });

  it('should not look up judicial members when no session has a judiciary', () => {
    const received = respondWith(SLOTS, { hearingSlots: [{ courtScheduleId: 'am' }] });

    expect(fetchJudicialMembers).not.toHaveBeenCalled();
    expect(received).toHaveBeenCalledWith({
      hearingSlots: [{ courtScheduleId: 'am', judiciaries: [] }]
    });
  });

  it('should still return the sessions when the lookup fails', () => {
    fetchJudicialMembers.mockReturnValue(throwError(() => new Error('lookup failed')));
    const body = {
      hearingSlots: [{ courtScheduleId: 'am', judiciaries: [{ judiciaryId: 'judge-a' }] }]
    };

    expect(respondWith(SLOTS, body)).toHaveBeenCalledWith(body);
  });

  it('should add the judicial member to each hearing judiciary', () => {
    const received = respondWith(HEARINGS, {
      hearings: [{ id: '1', judiciary: [{ judicialId: 'judge-a' }] }, { id: '2' }]
    });

    expect(fetchJudicialMembers.mock.calls).toEqual([[{ ids: 'judge-a' }]]);
    expect(received).toHaveBeenCalledWith({
      hearings: [
        { id: '1', judiciary: [{ judicialId: 'judge-a', judicialMember: judgeA }] },
        { id: '2', judiciary: [] }
      ]
    });
  });

  it('should add the judicial member to a single hearing', () => {
    const received = respondWith(HEARING, { id: '1', judiciary: [{ judicialId: 'judge-a' }] });

    expect(received).toHaveBeenCalledWith({
      id: '1',
      judiciary: [{ judicialId: 'judge-a', judicialMember: judgeA }]
    });
  });

  it('should leave other responses unchanged', () => {
    const body = { hearings: [{ id: '1', judiciary: [{ judicialId: 'judge-a' }] }] };

    expect(respondWith('application/json', body)).toHaveBeenCalledWith(body);
    expect(fetchJudicialMembers).not.toHaveBeenCalled();
  });
});
