import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { OrganisationUnit, PublicHoliday } from '@cpp/reference-data';
import { provideStore } from '@ngrx/store';
import { reducers } from '../../core/reducers';
import { CreateListFilterComponent } from './create-list-filter.component';

@Component({
  template: `
    <create-list-filter
      [hasCpsAccessOnly]="hasCpsAccessOnly"
      [publicHolidays]="publicHolidays"
      (formErrors)="formErrors($event)"
      (onSubmit)="onSubmit($event)"
      (selectCourtCentre)="onSelectCourtCentre($event)"
    >
    </create-list-filter>
  `,
  imports: [CreateListFilterComponent]
})
class TestHostComponent {
  formErrors = jest.fn();
  hasCpsAccessOnly = false;
  publicHolidays: PublicHoliday[] = [];
  onSelectCourtCentre = jest.fn();
  onSubmit = jest.fn();
}

const crownCourt = {
  id: 'A',
  oucodeL1Name: 'Crown Courts',
  oucodeL3Name: 'Court centre',
  oucodeL1Code: 'C',
  courtrooms: [
    { id: 'courtroomId1', courtroomName: 'A' },
    { id: 'courtroomId2', courtroomName: 'B' }
  ]
} as OrganisationUnit;

const magistratesCourt = {
  id: 'A',
  oucodeL1Name: "Magistrates' Courts",
  oucodeL3Name: 'Court centre',
  oucodeL1Code: 'B',
  courtrooms: [{ id: 'courtroomId3', courtroomName: 'C' }]
} as OrganisationUnit;

describe('CreateListFilterComponent', () => {
  let component: CreateListFilterComponent;
  let fixture: ComponentFixture<TestHostComponent>;

  const courtroomSelect = () =>
    fixture.debugElement.query(By.css('pdk-select[name="courtroomId"]'));
  const formValue = () =>
    fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm).value;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideStore(reducers)],
      teardown: { destroyAfterEach: false }
    }).configureCompiler({ preserveWhitespaces: false } as any);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.debugElement.children[0].componentInstance;
    fixture.detectChanges();
  });

  it('should render', () => {
    expect(fixture).toMatchSnapshot();
  });

  it('should format week commencing values', () => {
    expect(component.formatWeekCommencingDisplayText('2020-01-01')).toEqual(
      'Week commencing 30 Dec 2019'
    );
  });

  it('should set the courtroomOptions when an organisation unit is selected', () => {
    component.handleOrganisationUnitChange(crownCourt);

    expect(component.courtroomOptions()).toEqual([
      { label: 'All Courtrooms', value: '' },
      { label: 'A', value: 'courtroomId1' },
      { label: 'B', value: 'courtroomId2' }
    ]);
  });

  it('should reset the courtroom when the organisation unit changes', () => {
    component.handleOrganisationUnitChange(crownCourt);
    component.courtroomId.set('courtroomId1');

    component.handleOrganisationUnitChange(magistratesCourt);

    expect(component.courtroomId()).toBe('');
  });

  it('should show the courtroom select for a Magistrates court', async () => {
    component.handleOrganisationUnitChange(magistratesCourt);
    await render();

    expect(courtroomSelect()).toBeTruthy();
  });

  it('should not show the courtroom select for a Crown court until a date type is chosen', async () => {
    component.handleOrganisationUnitChange(crownCourt);
    await render();

    expect(courtroomSelect()).toBeNull();
  });

  it('should allow a courtroom to be selected for a Crown court fixed date', async () => {
    component.handleOrganisationUnitChange(crownCourt);
    component.dateType.set('FIXED');
    component.courtroomId.set('courtroomId2');
    await render();

    expect(courtroomSelect()).toBeTruthy();
    expect(formValue().courtroomId).toBe('courtroomId2');
  });

  it('should not allow a courtroom to be selected for a Crown court week commencing', async () => {
    component.handleOrganisationUnitChange(crownCourt);
    component.dateType.set('FIXED');
    component.courtroomId.set('courtroomId2');
    await render();

    component.dateType.set('WEEK_COMMENCING');
    await render();

    expect(courtroomSelect()).toBeNull();
    expect(formValue().courtroomId).toBeUndefined();
  });

  it('should submit a Magistrates search', () => {
    component.handleFormSubmit({
      organisationUnit: magistratesCourt,
      courtroomId: 'B',
      date: '2020-01-01'
    });

    expect(fixture.componentInstance.formErrors).toHaveBeenCalledWith(null);
    expect(fixture.componentInstance.onSubmit).toHaveBeenCalledWith({
      courtCentreId: 'A',
      courtCentre: 'Court centre',
      courtRoomId: 'B',
      startDate: '2020-01-01',
      endDate: '2020-01-01',
      isCrownCourt: false
    });
  });

  it('should submit a Crown Court search with fixed date values', () => {
    component.handleFormSubmit({
      organisationUnit: crownCourt,
      dateType: 'FIXED',
      date: '2020-01-10'
    });

    expect(fixture.componentInstance.formErrors).toHaveBeenCalledWith(null);
    expect(fixture.componentInstance.onSubmit).toHaveBeenCalledWith({
      courtCentreId: 'A',
      courtCentre: 'Court centre',
      courtRoomId: undefined,
      startDate: '2020-01-10',
      endDate: '2020-01-10',
      isCrownCourt: true
    });
  });

  it('should submit a Crown Court search with fixed date and courtroom values', () => {
    component.handleFormSubmit({
      organisationUnit: crownCourt,
      dateType: 'FIXED',
      date: '2020-01-10',
      courtroomId: 'courtroomId1'
    });

    expect(fixture.componentInstance.onSubmit).toHaveBeenCalledWith({
      courtCentreId: 'A',
      courtCentre: 'Court centre',
      courtRoomId: 'courtroomId1',
      startDate: '2020-01-10',
      endDate: '2020-01-10',
      isCrownCourt: true
    });
  });

  it('should submit a Crown Court search with week commencing date values', () => {
    component.handleFormSubmit({
      organisationUnit: crownCourt,
      dateType: 'WEEK_COMMENCING',
      date: '2020-01-10'
    });

    expect(fixture.componentInstance.formErrors).toHaveBeenCalledWith(null);
    expect(fixture.componentInstance.onSubmit).toHaveBeenCalledWith({
      courtCentreId: 'A',
      courtCentre: 'Court centre',
      courtRoomId: undefined,
      startDate: '2020-01-06',
      endDate: '2020-01-12',
      isCrownCourt: true
    });
  });

  it('should submit a Crown Court search with week commencing date falling on bank holidays', () => {
    fixture.componentInstance.publicHolidays = [
      { date: '2098-12-29' },
      { date: '2098-12-30' }
    ] as PublicHoliday[];
    fixture.detectChanges();

    component.handleFormSubmit({
      organisationUnit: crownCourt,
      dateType: 'WEEK_COMMENCING',
      date: '2098-12-30'
    });

    expect(fixture.componentInstance.onSubmit).toHaveBeenCalledWith({
      courtCentreId: 'A',
      courtCentre: 'Court centre',
      courtRoomId: undefined,
      startDate: '2098-12-31',
      endDate: '2099-01-04',
      isCrownCourt: true
    });
  });

  it('should emit an event when an organisation unit is selected', () => {
    const organisationUnit = {
      oucodeL3Name: 'Lavander',
      id: '9b583616-049b-30f9-a14f-028a53b7cfe8',
      courtrooms: []
    } as OrganisationUnit;

    component.handleOrganisationUnitChange(organisationUnit);

    expect(fixture.componentInstance.onSelectCourtCentre).toHaveBeenCalledWith({
      label: organisationUnit.oucodeL3Name,
      value: organisationUnit.id
    });

    component.handleOrganisationUnitChange(null);

    expect(fixture.componentInstance.onSelectCourtCentre).toHaveBeenCalledWith(null);
  });

  it('should restrict organistion units to magistrate courts when `hasCpsAccessOnly` input is applied', () => {
    const ouForCrownCourt = { oucodeL1Code: 'C' } as OrganisationUnit;
    const ouForMagistratesCourt = { oucodeL1Code: 'B' } as OrganisationUnit;

    expect(component.filterOrganisationUnit(ouForCrownCourt)).toBe(true);
    expect(component.filterOrganisationUnit(ouForMagistratesCourt)).toBe(true);
    fixture.componentInstance.hasCpsAccessOnly = true;
    fixture.detectChanges();
    expect(component.filterOrganisationUnit(ouForCrownCourt)).toBe(false);
    expect(component.filterOrganisationUnit(ouForMagistratesCourt)).toBe(true);
  });
});
