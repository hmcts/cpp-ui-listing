import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { getUserRolePermissions, RequiredPermission } from '@cpp/users-groups';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { userPermissions } from '../../config';
import { PublishAction } from '../list-actions/list-actions';
import { CourtListType, PublishListVM, PublishOutcome } from '../models';
import { PublishListComponent } from './publish-list.component';

const publishCourtListPermission: RequiredPermission = userPermissions.publicCourtList;

const actions: PublishAction[] = [
  { listType: CourtListType.DRAFT, label: 'Publish Draft list', name: 'Draft list' },
  { listType: CourtListType.FINAL, label: 'Publish Final list', name: 'Final list' }
];

const draftPublished: PublishListVM = {
  publishRequestId: 'req-draft',
  courtCentreId: 'cc-1',
  publishStatus: PublishOutcome.SUCCESSFUL,
  downloadStatus: PublishOutcome.SUCCESSFUL,
  lastUpdated: '2024-01-15T12:00:00Z',
  fileId: '123e4567-e89b-12d3-a456-426614174002',
  listType: CourtListType.DRAFT
};

const finalRequested: PublishListVM = {
  publishRequestId: 'req-final',
  courtCentreId: 'cc-1',
  publishStatus: PublishOutcome.REQUESTED,
  downloadStatus: PublishOutcome.REQUESTED,
  lastUpdated: '2024-01-15T10:00:00Z',
  listType: CourtListType.FINAL
};

@Component({
  selector: 'test-host',
  template: `
    <publish-list
      [actions]="actions()"
      [statuses]="statuses()"
      [permission]="permission"
      (publish)="onPublish($event)"
      (downloadPublished)="onDownloadPublished($event)"
    ></publish-list>
  `,
  imports: [PublishListComponent]
})
class TestHostComponent {
  readonly actions = signal(actions);
  readonly statuses = signal<PublishListVM[]>([]);
  readonly permission = publishCourtListPermission;
  onPublish = jest.fn();
  onDownloadPublished = jest.fn();
}

describe('PublishListComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let mockStore: MockStore;

  const items = () => fixture.debugElement.queryAll(By.css('[publish-list-item]'));

  const grantPublishPermission = (granted: boolean) => {
    mockStore.overrideSelector(
      getUserRolePermissions,
      granted ? [{ ...publishCourtListPermission, description: '' }] : []
    );
    mockStore.refreshState();
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [provideMockStore()],
      teardown: { destroyAfterEach: false }
    }).compileComponents();
  }));

  beforeEach(() => {
    mockStore = TestBed.inject(MockStore);
    grantPublishPermission(true);
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
  });

  it('should render a publish item for each action under a Publish a list heading', () => {
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('h2')).nativeElement.textContent).toBe(
      'Publish a list'
    );
    expect(items().map(item => item.componentInstance.label())).toEqual([
      'Publish Draft list',
      'Publish Final list'
    ]);
  });

  it('should give each publish item the status for its list type', () => {
    host.statuses.set([finalRequested, draftPublished]);
    fixture.detectChanges();

    expect(items().map(item => item.componentInstance.status())).toEqual([
      draftPublished,
      finalRequested
    ]);
  });

  it('should emit the list type when a list is published', () => {
    fixture.detectChanges();

    items()[1].query(By.css('button')).nativeElement.click();

    expect(host.onPublish).toHaveBeenCalledWith(CourtListType.FINAL);
  });

  it('should emit the list type and file when a published list is downloaded', () => {
    host.statuses.set([draftPublished]);
    fixture.detectChanges();

    fixture.debugElement.query(By.css('.link-btn')).nativeElement.click();

    expect(host.onDownloadPublished).toHaveBeenCalledWith({
      listType: CourtListType.DRAFT,
      fileId: draftPublished.fileId
    });
  });

  it('should name the published list in its download link', () => {
    host.statuses.set([draftPublished]);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.link-btn')).nativeElement.textContent.trim()).toBe(
      'Download draft list'
    );
  });

  describe('without publish permission', () => {
    beforeEach(() => grantPublishPermission(false));

    it('should not offer publishing', () => {
      fixture.detectChanges();

      expect(items().length).toBe(0);
    });

    it('should say nothing has been published when there is nothing to download', () => {
      host.statuses.set([finalRequested]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('p')).nativeElement.textContent.trim()).toBe(
        'No lists have been published for this date yet'
      );
    });

    it('should offer downloads of published lists only', () => {
      host.statuses.set([draftPublished, finalRequested]);
      fixture.detectChanges();

      const links = fixture.debugElement.queryAll(By.css('[publish-download-link] .link-btn'));
      expect(links.map(link => link.nativeElement.textContent.trim())).toEqual([
        'Download draft list'
      ]);
    });
  });
});
