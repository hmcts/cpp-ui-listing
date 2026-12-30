import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JudicialMember, JudicialMemberNamePipe, OrganisationUnit } from '@cpp/reference-data';
import { HearingSlot } from '@cpp/scheduling';
import { WofdWarningService } from '@cpp/application';
import { AppConfigService } from '../../../../config';
import { ExtendedJudicialRole, Hearing, PaginatedHearings } from '../../../../core';
import { getAllocatedWidgetCalendarViewModel } from '../../../utils/court-calendar-hearings-helper';
import { hearingsMock } from '../../../utils/mocks';
import { AllocatedHearingsWidgetFilterComponent } from '../allocated-hearings-widget-filter/allocated-hearings-widget-filter.component';
import { AllocatedHearingsWidgetComponent } from '../allocated-hearings-widget/allocated-hearings-widget.component';

const DATE = '2026-08-04';
const COURT_ROOM_ID = 'court-room-1';

const judge = (id: string, surname: string): JudicialMember =>
  ({
    id,
    titlePrefix: 'Judge',
    forenames: 'Alex',
    surname,
    judiciaryType: 'Circuit Judge'
  }) as JudicialMember;

const judgeA = judge('judge-a', 'Archer');
const judgeB = judge('judge-b', 'Baker');
const judgeC = judge('judge-c', 'Carter');

const createSlot = (
  courtScheduleId: string,
  sessionJudge?: JudicialMember,
  courtSession = 'AM'
): HearingSlot =>
  ({
    courtScheduleId,
    courtSession,
    courtRoomId: COURT_ROOM_ID,
    businessType: 'TRIAL',
    sessionStartTime: `${DATE}T09:00:00.000Z`,
    sessionEndTime: `${DATE}T12:00:00.000Z`,
    judiciaries: sessionJudge && [
      { judiciaryId: sessionJudge.id, judiciaryType: 'Circuit Judge', judicialMember: sessionJudge }
    ]
  }) as unknown as HearingSlot;

const createHearing = (id: string, courtScheduleId: string, hearingJudge: JudicialMember) =>
  ({
    ...hearingsMock.hearings[0],
    id,
    startDate: DATE,
    endDate: DATE,
    judiciary: [
      {
        judicialId: hearingJudge.id,
        judicialRoleType: { judiciaryType: 'CIRCUIT_JUDGE' },
        judicialMember: hearingJudge
      } as ExtendedJudicialRole
    ],
    hearingDays: [
      {
        ...hearingsMock.hearings[0].hearingDays[0],
        hearingDate: DATE,
        startTime: `${DATE}T09:00:00.000Z`,
        courtRoomId: COURT_ROOM_ID,
        courtScheduleId
      }
    ]
  }) as unknown as Hearing;

describe('AllocatedHearingsWidgetComponent', () => {
  let fixture: ComponentFixture<AllocatedHearingsWidgetComponent>;

  const textOf = (testId: string): string[] =>
    Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll(`[data-test-id="${testId}"]`)
    ).map(({ textContent }) => textContent.trim());

  const renderWidget = (hearingSlots: HearingSlot[], hearings: Hearing[] = []) => {
    const courtCentre = {
      courtrooms: [{ id: COURT_ROOM_ID, courtroomName: 'Courtroom 01' }]
    } as OrganisationUnit;
    fixture.componentRef.setInput(
      'sections',
      getAllocatedWidgetCalendarViewModel(
        { hearings } as PaginatedHearings,
        courtCentre,
        { [DATE]: [COURT_ROOM_ID] },
        hearingSlots
      )
    );
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        JudicialMemberNamePipe,
        { provide: AppConfigService, useValue: { getBaseUrl: () => '', getConfig: () => ({}) } },
        {
          provide: WofdWarningService,
          useValue: { isWofdApplication: () => false, showModal: () => {} }
        }
      ]
    }).overrideComponent(AllocatedHearingsWidgetComponent, {
      remove: { imports: [AllocatedHearingsWidgetFilterComponent] },
      add: { schemas: [NO_ERRORS_SCHEMA] }
    });
    fixture = TestBed.createComponent(AllocatedHearingsWidgetComponent);
  });

  it('should show the session judiciary when the session has no hearings', () => {
    renderWidget([createSlot('am', judgeA)]);

    expect(textOf('judiciaryName')).toEqual(['Judge ARCHER']);
    expect(textOf('judiciary-tag')).toEqual([]);
    expect(textOf('no-hearings-for-judiciary')).toEqual([]);
  });

  it('should show each session with its own judiciary', () => {
    renderWidget([createSlot('am', judgeA), createSlot('pm', judgeB, 'PM')]);

    expect(textOf('judiciaryName')).toEqual(['Judge ARCHER', 'Judge BAKER']);
  });

  it('should show that no judiciary is allocated when the session has none', () => {
    renderWidget([createSlot('am')]);

    expect(textOf('judiciaryName')).toEqual(['No judiciary allocated']);
    expect(textOf('judiciary-tag')).toEqual([]);
  });

  it('should show the judiciary once when the hearings share the session judiciary', () => {
    renderWidget(
      [createSlot('am', judgeA)],
      [createHearing('1', 'am', judgeA), createHearing('2', 'am', judgeA)]
    );

    expect(textOf('judiciaryName')).toEqual(['Judge ARCHER']);
    expect(textOf('judiciary-tag')).toEqual([]);
    expect(textOf('no-hearings-for-judiciary')).toEqual([]);
  });

  it('should list the session judiciary first and tag both when some hearings differ', () => {
    renderWidget(
      [createSlot('am', judgeA)],
      [createHearing('1', 'am', judgeB), createHearing('2', 'am', judgeA)]
    );

    expect(textOf('judiciaryName')).toEqual(['Judge ARCHER', 'Judge BAKER']);
    expect(textOf('judiciary-tag')).toEqual(['For this session', 'For this hearing only']);
    expect(textOf('no-hearings-for-judiciary')).toEqual([]);
  });

  it('should keep the session judiciary with a message when every hearing differs', () => {
    renderWidget(
      [createSlot('am', judgeA)],
      [createHearing('1', 'am', judgeB), createHearing('2', 'am', judgeB)]
    );

    expect(textOf('judiciaryName')).toEqual(['Judge ARCHER', 'Judge BAKER']);
    expect(textOf('judiciary-tag')).toEqual(['For this session', 'For these hearings only']);
    expect(textOf('no-hearings-for-judiciary')).toEqual(['No hearings assigned to this judiciary']);
  });

  it('should group hearings by each different judiciary', () => {
    renderWidget(
      [createSlot('am', judgeA)],
      [createHearing('1', 'am', judgeB), createHearing('2', 'am', judgeC)]
    );

    expect(textOf('judiciary-tag')).toEqual([
      'For this session',
      'For this hearing only',
      'For this hearing only'
    ]);
  });

  it('should tag the empty session when only its hearings have a judiciary', () => {
    renderWidget([createSlot('am')], [createHearing('1', 'am', judgeC)]);

    expect(textOf('judiciaryName')).toEqual(['No judiciary allocated', 'Judge CARTER']);
    expect(textOf('judiciary-tag')).toEqual(['For this session', 'For this hearing only']);
    expect(textOf('no-hearings-for-judiciary')).toEqual([]);
  });
});
