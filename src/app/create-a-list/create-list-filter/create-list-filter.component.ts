import { formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ValidationError,
  PdkGridComponent,
  PdkGridDirective,
  PdkFillColorDirective,
  PdkMarginDirective,
  PdkFormComponent,
  PdkFormFieldComponent,
  PdkInsetTextComponent,
  PdkPaddingDirective,
  PdkRadioGroupComponent,
  PdkRadioButtonComponent,
  PdkDatePickerInputComponent,
  PdkDateInputComponent,
  PdkFutureDateValidatorDirective,
  PdkSelectComponent,
  PdkButtonComponent,
  PdkButtonDirective,
  PdkDateInput
} from '@cpp/pdk';
import {
  PublicHoliday,
  OrganisationUnit,
  OrganisationUnitAutosuggestComponent
} from '@cpp/reference-data';
import moment from 'moment';
import { CreateListFilterOptions, FilterOption } from '../../core';
import { CPPDate } from '../../core/util';
import {
  getFuturePublicHolidays,
  getWeekCommencingRange,
  isPublicHoliday
} from './week-commencing.util';

type DateType = 'FIXED' | 'WEEK_COMMENCING';

interface CreateListFilterValues {
  organisationUnit: OrganisationUnit;
  dateType?: DateType;
  date: string;
  courtroomId?: string;
}

@Component({
  selector: 'create-list-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './create-list-filter.html',
  styleUrls: ['./create-list-filter.scss'],
  imports: [
    PdkGridComponent,
    PdkGridDirective,
    PdkFillColorDirective,
    PdkMarginDirective,
    FormsModule,
    PdkFormComponent,
    PdkFormFieldComponent,
    OrganisationUnitAutosuggestComponent,
    PdkInsetTextComponent,
    PdkPaddingDirective,
    PdkRadioGroupComponent,
    PdkRadioButtonComponent,
    PdkDatePickerInputComponent,
    PdkDateInputComponent,
    PdkFutureDateValidatorDirective,
    PdkSelectComponent,
    PdkButtonComponent,
    PdkButtonDirective,
    PdkDateInput
  ]
})
export class CreateListFilterComponent {
  private readonly cppDate = inject(CPPDate);

  readonly hasCpsAccessOnly = input(false);
  readonly futurePublicHolidays = input<PublicHoliday[], PublicHoliday[]>([], {
    alias: 'publicHolidays',
    transform: publicHolidays =>
      getFuturePublicHolidays(publicHolidays ?? [], this.cppDate.getCurrentDate())
  });
  readonly formErrors = output<ValidationError[]>();
  readonly onSubmit = output<CreateListFilterOptions>();
  readonly selectCourtCentre = output<FilterOption>();

  readonly organisationUnit = signal<OrganisationUnit>(undefined);
  readonly dateType = signal<DateType>(undefined);
  readonly courtroomId = signal('');

  readonly isCrownCourt = computed(() => this.organisationUnit()?.oucodeL1Code === 'C');
  readonly isFixedDate = computed(() => !this.isCrownCourt() || this.dateType() === 'FIXED');
  readonly isWeekCommencing = computed(
    () => this.isCrownCourt() && this.dateType() === 'WEEK_COMMENCING'
  );
  readonly courtroomOptions = computed<FilterOption[]>(() => [
    { label: 'All Courtrooms', value: '' },
    ...(this.organisationUnit()?.courtrooms ?? []).map(({ courtroomName, id }) => ({
      label: courtroomName,
      value: id
    }))
  ]);

  filterOrganisationUnit = (organisationUnit: OrganisationUnit) =>
    !this.hasCpsAccessOnly() || organisationUnit.oucodeL1Code === 'B';

  formatWeekCommencingDisplayText = (date: string) => {
    const { startDate } = getWeekCommencingRange(date, this.futurePublicHolidays());
    return `Week commencing ${formatDate(startDate, 'd MMM yyyy', 'en-GB')}`;
  };

  isWeekCommencingDateDisabled = (date: Date) =>
    isPublicHoliday(date, this.futurePublicHolidays()) ||
    moment(date).isSame(this.cppDate.getCurrentDate(), 'isoWeek');

  isWeekCommencingDateHighlighted = (date: Date, hoveredDate: Date) =>
    moment(date).isSame(hoveredDate, 'isoWeek');

  isWeekCommencingDateSelected = (date: Date, selectedDate?: string) =>
    selectedDate ? moment(date).isSame(selectedDate, 'isoWeek') : false;

  handleOrganisationUnitChange(organisationUnit?: OrganisationUnit) {
    this.organisationUnit.set(organisationUnit);
    this.courtroomId.set('');
    this.selectCourtCentre.emit(
      organisationUnit ? { label: organisationUnit.oucodeL3Name, value: organisationUnit.id } : null
    );
  }

  handleFormSubmit({ organisationUnit, dateType, date, courtroomId }: CreateListFilterValues) {
    const { startDate, endDate } =
      dateType === 'WEEK_COMMENCING'
        ? getWeekCommencingRange(date, this.futurePublicHolidays())
        : { startDate: date, endDate: date };
    this.formErrors.emit(null);
    this.onSubmit.emit({
      courtCentre: organisationUnit.oucodeL3Name,
      courtCentreId: organisationUnit.id,
      courtRoomId: courtroomId,
      startDate,
      endDate,
      isCrownCourt: organisationUnit.oucodeL1Code === 'C'
    });
  }
}
