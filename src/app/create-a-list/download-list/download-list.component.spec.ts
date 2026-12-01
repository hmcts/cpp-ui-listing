import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CourtListType } from '../models';
import { DownloadAction } from '../list-actions/list-actions';
import { DownloadListComponent } from './download-list.component';

const actions: DownloadAction[] = [
  { listType: CourtListType.PUBLIC, label: 'Public court list' },
  { listType: CourtListType.BENCH, label: 'Bench list' },
  { listType: CourtListType.BENCH, label: 'Bench list Restricted', restricted: true }
];

describe('DownloadListComponent', () => {
  let fixture: ComponentFixture<DownloadListComponent>;

  const buttons = () => fixture.debugElement.queryAll(By.css('button'));

  beforeEach(() => {
    fixture = TestBed.createComponent(DownloadListComponent);
    fixture.componentRef.setInput('actions', actions);
    fixture.detectChanges();
  });

  it('should render a download button for each action under a Downloads heading', () => {
    expect(fixture.debugElement.query(By.css('h2')).nativeElement.textContent).toBe('Downloads');
    expect(buttons().map(button => button.nativeElement.textContent.trim())).toEqual([
      'Public court list',
      'Bench list',
      'Bench list Restricted'
    ]);
  });

  it('should render each download as a secondary button', () => {
    expect(
      buttons().every(({ nativeElement }) =>
        nativeElement.classList.contains('govuk-button--secondary')
      )
    ).toBe(true);
  });

  it('should set a restricted download apart in an inset', () => {
    const insetButtons = fixture.debugElement.queryAll(By.css('pdk-inset-text button'));

    expect(insetButtons.map(button => button.nativeElement.textContent.trim())).toEqual([
      'Bench list Restricted'
    ]);
  });

  it('should emit the action when a download is clicked', () => {
    const download = jest.fn();
    fixture.componentInstance.download.subscribe(download);

    buttons()[2].nativeElement.click();

    expect(download).toHaveBeenCalledWith(actions[2]);
  });
});
