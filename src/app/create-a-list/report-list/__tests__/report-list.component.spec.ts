import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ReportListComponent } from '../report-list.component';

describe('ReportListComponent', () => {
  let fixture: ComponentFixture<ReportListComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportListComponent);
    fixture.detectChanges();
  });

  it('should render the upcoming hearing report under a Reports heading', () => {
    expect(fixture.debugElement.query(By.css('h2')).nativeElement.textContent).toBe('Reports');
    expect(fixture.debugElement.query(By.css('button')).nativeElement.textContent.trim()).toBe(
      'Upcoming hearing report'
    );
  });

  it('should render the report as a secondary button', () => {
    expect(fixture.debugElement.query(By.css('button')).nativeElement.classList).toContain(
      'govuk-button--secondary'
    );
  });

  it('should emit when the upcoming hearing report is clicked', () => {
    const downloadUpcomingHearings = jest.fn();
    fixture.componentInstance.downloadUpcomingHearings.subscribe(downloadUpcomingHearings);

    fixture.debugElement.query(By.css('button')).nativeElement.click();

    expect(downloadUpcomingHearings).toHaveBeenCalled();
  });
});
