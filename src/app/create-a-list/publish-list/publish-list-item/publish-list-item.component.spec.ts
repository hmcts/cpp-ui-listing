import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PublishListItemComponent } from './publish-list-item.component';
import { PublishListVM } from '../../models/publish-list.vm';
import { CourtListType, PublishOutcome } from '../../models/publish-list.dto';

const statusRequested: PublishListVM = {
  publishRequestId: 'req-1',
  courtCentreId: 'cc-1',
  publishStatus: PublishOutcome.REQUESTED,
  downloadStatus: PublishOutcome.REQUESTED,
  lastUpdated: '2024-01-15T10:00:00Z',
  listType: CourtListType.STANDARD
};

const statusSuccessfulWithDownload: PublishListVM = {
  publishRequestId: 'req-2',
  courtCentreId: 'cc-1',
  publishStatus: PublishOutcome.SUCCESSFUL,
  downloadStatus: PublishOutcome.SUCCESSFUL,
  lastUpdated: '2024-01-15T12:00:00Z',
  fileId: '123e4567-e89b-12d3-a456-426614174001',
  listType: CourtListType.STANDARD
};

const statusSuccessfulDownloadFailed: PublishListVM = {
  publishRequestId: 'req-3',
  courtCentreId: 'cc-1',
  publishStatus: PublishOutcome.SUCCESSFUL,
  downloadStatus: PublishOutcome.FAILED,
  lastUpdated: '2024-01-15T12:00:00Z',
  listType: CourtListType.ONLINE_PUBLIC
};

const statusPublishFailed: PublishListVM = {
  publishRequestId: 'req-4',
  courtCentreId: 'cc-1',
  publishStatus: PublishOutcome.FAILED,
  downloadStatus: PublishOutcome.FAILED,
  lastUpdated: '2024-01-15T12:00:00Z',
  listType: CourtListType.STANDARD
};

const statusPublishFailedDownloadSuccess: PublishListVM = {
  publishRequestId: 'req-5',
  courtCentreId: 'cc-1',
  publishStatus: PublishOutcome.FAILED,
  downloadStatus: PublishOutcome.SUCCESSFUL,
  lastUpdated: '2024-01-15T12:00:00Z',
  listType: CourtListType.STANDARD
};

@Component({
  selector: 'app-test-host',
  template: `
    <publish-list-item
      [label]="label()"
      [name]="name()"
      [status]="status()"
      (publish)="onPublish()"
      (download)="onDownload($event)"
    ></publish-list-item>
  `,
  imports: [PublishListItemComponent]
})
class TestHostComponent {
  label = signal('');
  name = signal('');
  status = signal<PublishListVM | null>(null);

  onPublish(): void {}
  onDownload(_fileId: string): void {}
}

describe('PublishListItemComponent', () => {
  let component: PublishListItemComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      teardown: { destroyAfterEach: false }
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    component = fixture.debugElement.query(
      By.directive(PublishListItemComponent)
    ).componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display Standard court list label', () => {
    host.label.set('Standard court list');
    fixture.detectChanges();
    const btn = fixture.debugElement.query(By.css('button'));
    expect(btn?.nativeElement.textContent.trim()).toBe('Standard court list');
  });

  it('should display Online public court list label', () => {
    host.label.set('Online public court list');
    fixture.detectChanges();
    const btn = fixture.debugElement.query(By.css('button'));
    expect(btn?.nativeElement.textContent.trim()).toBe('Online public court list');
  });

  it('should show no tags, no download link, no timestamp when status is null', () => {
    host.status.set(null);
    host.label.set('Test list');
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('pdk-tag'))).toBeFalsy();
    expect(fixture.debugElement.query(By.css('.link-btn'))).toBeFalsy();
    expect(fixture.debugElement.query(By.css('[pdk-text-colour="dark-grey"]'))).toBeFalsy();
  });

  it('should show Requested tag when status is REQUESTED', () => {
    host.status.set(statusRequested);
    host.label.set('Standard court list');
    fixture.detectChanges();

    const tags = fixture.debugElement.queryAll(By.css('pdk-tag'));
    expect(tags.length).toBe(1);
    expect(tags[0].nativeElement.textContent.trim()).toBe('Requested');
  });

  it('should not show download link when status is REQUESTED', () => {
    host.status.set(statusRequested);
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.link-btn'))).toBeFalsy();
  });

  it('should show Published and PDF generated tags when publish and download are SUCCESSFUL', () => {
    host.status.set(statusSuccessfulWithDownload);
    host.label.set('Standard court list');
    fixture.detectChanges();

    const tags = fixture.debugElement.queryAll(By.css('pdk-tag'));
    expect(tags.length).toBe(2);
    expect(tags[0].nativeElement.textContent.trim()).toBe('Published');
    expect(tags[1].nativeElement.textContent.trim()).toBe('PDF generated');
  });

  it('should show download link when publish and download are SUCCESSFUL (Standard court list)', () => {
    host.status.set(statusSuccessfulWithDownload);
    host.name.set('Standard court list');
    fixture.detectChanges();

    const link = fixture.debugElement.query(By.css('.link-btn'));
    expect(link).toBeTruthy();
    expect(link.nativeElement.textContent.trim()).toBe('Download standard court list');
  });

  it('should show download link when publish and download are SUCCESSFUL (Online public court list)', () => {
    host.status.set(statusSuccessfulWithDownload);
    host.name.set('Online public court list');
    fixture.detectChanges();

    const link = fixture.debugElement.query(By.css('.link-btn'));
    expect(link).toBeTruthy();
    expect(link.nativeElement.textContent.trim()).toBe('Download online public court list');
  });

  it('should label the publish button and name the list in the download link', () => {
    host.status.set(statusSuccessfulWithDownload);
    host.label.set('Publish Draft list');
    host.name.set('Draft list');
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('button')).nativeElement.textContent.trim()).toBe(
      'Publish Draft list'
    );
    expect(fixture.debugElement.query(By.css('.link-btn')).nativeElement.textContent.trim()).toBe(
      'Download draft list'
    );
  });

  it('should show Published on when publish status is SUCCESSFUL', () => {
    host.status.set(statusSuccessfulWithDownload);
    host.label.set('Standard court list');
    fixture.detectChanges();

    const timestampEl = fixture.debugElement.query(By.css('[pdk-text-colour="dark-grey"]'));
    expect(timestampEl?.nativeElement.textContent).toContain('Published on');
  });

  it('should show Published and PDF not generated tags when publish SUCCESSFUL and download FAILED', () => {
    host.status.set(statusSuccessfulDownloadFailed);
    fixture.detectChanges();

    const tags = fixture.debugElement.queryAll(By.css('pdk-tag'));
    expect(tags.length).toBe(2);
    expect(tags[0].nativeElement.textContent.trim()).toBe('Published');
    expect(tags[1].nativeElement.textContent.trim()).toBe('PDF not generated');
  });

  it('should not show download link when download status is FAILED', () => {
    host.status.set(statusSuccessfulDownloadFailed);
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.link-btn'))).toBeFalsy();
  });

  it('should show Publish failed and PDF not generated tags when publish status is FAILED and download FAILED', () => {
    host.status.set(statusPublishFailed);
    fixture.detectChanges();

    const tags = fixture.debugElement.queryAll(By.css('pdk-tag'));
    expect(tags.length).toBe(2);
    expect(tags[0].nativeElement.textContent.trim()).toBe('Publish failed');
    expect(tags[1].nativeElement.textContent.trim()).toBe('PDF not generated');
  });

  it('should show Generated on when publish status is not SUCCESSFUL but download SUCCESSFUL', () => {
    host.status.set(statusPublishFailedDownloadSuccess);
    fixture.detectChanges();

    const timestampEl = fixture.debugElement.query(By.css('[pdk-text-colour="dark-grey"]'));
    expect(timestampEl?.nativeElement.textContent).toContain('Generated on');
  });

  it('should emit publish when the button is clicked', () => {
    const publishSpy = jest.spyOn(host, 'onPublish');
    host.label.set('Test list');
    fixture.detectChanges();

    const btn = fixture.debugElement.query(By.css('button'));
    btn.nativeElement.click();
    fixture.detectChanges();

    expect(publishSpy).toHaveBeenCalled();
  });

  it('should emit download with fileId when download link is clicked', () => {
    const downloadSpy = jest.spyOn(host, 'onDownload');
    host.status.set(statusSuccessfulWithDownload);
    host.label.set('Standard court list');
    fixture.detectChanges();

    const link = fixture.debugElement.query(By.css('.link-btn'));
    link.nativeElement.click();
    fixture.detectChanges();

    expect(downloadSpy).toHaveBeenCalledWith('123e4567-e89b-12d3-a456-426614174001');
  });

  it('should not show timestamp when status is REQUESTED', () => {
    host.status.set(statusRequested);
    fixture.detectChanges();
    const timestampEl = fixture.debugElement.query(By.css('[pdk-text-colour="dark-grey"]'));
    expect(timestampEl).toBeFalsy();
  });
});
