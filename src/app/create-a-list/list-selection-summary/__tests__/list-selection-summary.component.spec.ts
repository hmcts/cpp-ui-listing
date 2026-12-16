import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListSelectionSummaryComponent } from '../list-selection-summary.component';

describe('ListSelectionSummaryComponent', () => {
  let fixture: ComponentFixture<ListSelectionSummaryComponent>;

  const text = () => fixture.nativeElement.textContent.replace(/\s+/g, ' ').trim();

  beforeEach(() => {
    fixture = TestBed.createComponent(ListSelectionSummaryComponent);
  });

  it('should show the date and all courtrooms', () => {
    fixture.componentRef.setInput('selection', {
      courtCentreName: 'Inner London',
      dateText: '19 January 2026',
      isTomorrow: false
    });
    fixture.detectChanges();

    expect(text()).toBe('19 January 2026 All Courtrooms');
  });

  it('should show the date and the selected courtroom', () => {
    fixture.componentRef.setInput('selection', {
      courtCentreName: 'Inner London',
      courtroomId: 'room-1',
      courtroomName: 'Courtroom 01',
      dateText: '19 January 2026',
      isTomorrow: false
    });
    fixture.detectChanges();

    expect(text()).toBe('19 January 2026 Courtroom 01');
  });

  it('should prefix tomorrow', () => {
    fixture.componentRef.setInput('selection', {
      courtCentreName: 'Inner London',
      dateText: '19 January 2026',
      isTomorrow: true
    });
    fixture.detectChanges();

    expect(text()).toBe('Tomorrow 19 January 2026 All Courtrooms');
  });
});
