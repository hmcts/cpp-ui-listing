import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PDK_MODAL_DATA_TOKEN } from '@cpp/pdk';
import {
  PublishConfirmationComponent,
  PublishConfirmationData
} from './publish-confirmation.component';

describe('PublishConfirmationComponent', () => {
  let fixture: ComponentFixture<PublishConfirmationComponent>;
  let modalData: PublishConfirmationData;

  const text = (selector: string) =>
    fixture.debugElement
      .queryAll(By.css(selector))
      .map(({ nativeElement }) => nativeElement.textContent.replace(/\s+/g, ' ').trim());

  beforeEach(() => {
    modalData = {
      label: 'Publish Draft list',
      listName: 'Draft list',
      courtCentreName: 'Blackfriars Crown Court',
      dateText: '10 December 2026',
      publish: jest.fn(),
      cancel: jest.fn()
    };
    TestBed.configureTestingModule({
      providers: [{ provide: PDK_MODAL_DATA_TOKEN, useValue: modalData }]
    });
    fixture = TestBed.createComponent(PublishConfirmationComponent);
    fixture.detectChanges();
  });

  it('should show the list, court, all courtrooms and date', () => {
    expect(text('h2')).toEqual(['Publish Draft list']);
    expect(text('p')).toEqual(['Are you sure you want to publish the draft list?']);
    expect(text('li')).toEqual(['Blackfriars Crown Court', 'All Courtrooms', '10 December 2026']);
  });

  it('should leave listing notifications unticked', () => {
    expect(fixture.debugElement.query(By.css('input[type="checkbox"]')).nativeElement.checked).toBe(
      false
    );
  });

  it('should publish without listing notifications', () => {
    fixture.debugElement.query(By.css('button')).nativeElement.click();

    expect(modalData.publish).toHaveBeenCalledWith(false);
  });

  it('should publish with listing notifications when ticked', fakeAsync(() => {
    fixture.debugElement.query(By.css('input[type="checkbox"]')).nativeElement.click();
    tick();

    fixture.debugElement.query(By.css('button')).nativeElement.click();

    expect(modalData.publish).toHaveBeenCalledWith(true);
  }));

  it('should cancel', () => {
    fixture.debugElement.query(By.css('a')).nativeElement.click();

    expect(modalData.cancel).toHaveBeenCalled();
    expect(modalData.publish).not.toHaveBeenCalled();
  });
});
