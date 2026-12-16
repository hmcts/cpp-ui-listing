import { CourtListType, PublishListVM, PublishOutcome } from '../../models';
import { getListActions, ListActionsContext } from '../list-actions';

const context = (overrides: Partial<ListActionsContext> = {}): ListActionsContext => ({
  isCrownCourt: false,
  isWeekCommencing: false,
  courtroomSelected: false,
  hasHearings: true,
  restrictionsExist: false,
  isHmctsUser: true,
  statuses: [],
  ...overrides
});

const labels = (overrides: Partial<ListActionsContext>) => {
  const { publish, downloads, upcomingHearingsReport } = getListActions(context(overrides));
  return {
    publish: publish.map(({ label }) => label),
    downloads: downloads.map(({ label }) => label),
    upcomingHearingsReport
  };
};

describe('getListActions', () => {
  describe('Magistrates', () => {
    it('should offer publishing and all courtroom downloads for all courtrooms', () => {
      expect(labels({})).toEqual({
        publish: ['Online public court list', 'Standard court list'],
        downloads: ['Public court list', 'Alphabetical list', "Ushers' list"],
        upcomingHearingsReport: false
      });
    });

    it('should only offer the online public list to HMCTS users', () => {
      expect(labels({ isHmctsUser: false }).publish).toEqual(['Standard court list']);
    });

    it('should publish without confirming', () => {
      expect(getListActions(context()).publish.some(({ confirm }) => confirm)).toBe(false);
    });

    it('should offer courtroom downloads and no publishing for a selected courtroom', () => {
      expect(labels({ courtroomSelected: true })).toEqual({
        publish: [],
        downloads: ['Public court list', "Ushers' list", 'Standard court list', 'Bench list'],
        upcomingHearingsReport: false
      });
    });

    it('should offer the restricted bench list when restrictions exist', () => {
      const { downloads } = getListActions(
        context({ courtroomSelected: true, restrictionsExist: true })
      );

      expect(downloads.at(-1)).toEqual({
        listType: CourtListType.BENCH,
        label: 'Bench list Restricted',
        restricted: true
      });
    });
  });

  describe('Crown', () => {
    it('should offer draft, final and online publishing for a fixed date and all courtrooms', () => {
      expect(labels({ isCrownCourt: true })).toEqual({
        publish: ['Publish Draft list', 'Publish Final list', 'Publish Online list'],
        downloads: ['Daily list', 'Alphabetical list'],
        upcomingHearingsReport: true
      });
    });

    it('should only offer online publishing to HMCTS users', () => {
      expect(labels({ isCrownCourt: true, isHmctsUser: false }).publish).toEqual([
        'Publish Draft list',
        'Publish Final list'
      ]);
    });

    it('should not offer publishing when a courtroom is selected', () => {
      expect(labels({ isCrownCourt: true, courtroomSelected: true }).publish).toEqual([]);
    });

    it('should add the ushers and judge lists for a selected courtroom', () => {
      expect(labels({ isCrownCourt: true, courtroomSelected: true }).downloads).toEqual([
        'Daily list',
        'Alphabetical list',
        "Ushers' list",
        "Judge's list"
      ]);
    });

    it('should download the ushers and judge lists for the selected courtroom only', () => {
      const { publish, downloads } = getListActions(
        context({ isCrownCourt: true, courtroomSelected: true })
      );

      expect(publish).toEqual([]);
      expect(downloads.slice(2).map(({ listType }) => listType)).toEqual([
        CourtListType.USHERS_CROWN,
        CourtListType.JUDGE
      ]);
    });

    it('should download the Crown list types', () => {
      const types = (overrides: Partial<ListActionsContext>) =>
        getListActions(context({ isCrownCourt: true, ...overrides })).downloads.map(
          ({ listType }) => listType
        );

      expect(types({})).toEqual([CourtListType.DRAFT, CourtListType.ALPHABETICAL]);
      expect(types({ isWeekCommencing: true })).toEqual([CourtListType.WARN, CourtListType.FIRM]);
    });

    it('should offer advance and firm publishing for week commencing', () => {
      expect(labels({ isCrownCourt: true, isWeekCommencing: true })).toEqual({
        publish: ['Publish advance list', 'Publish firm list'],
        downloads: ['Advance list', 'Firm list'],
        upcomingHearingsReport: false
      });
    });

    it('should stop offering the draft list once the final list has any status', () => {
      const statuses = [{ listType: CourtListType.FINAL } as PublishListVM];

      expect(labels({ isCrownCourt: true, statuses }).publish).toEqual([
        'Publish Final list',
        'Publish Online list'
      ]);
    });

    it('should keep offering the draft list while only drafts have been published', () => {
      const statuses = [{ listType: CourtListType.DRAFT } as PublishListVM];

      expect(labels({ isCrownCourt: true, statuses }).publish).toContain('Publish Draft list');
    });

    it('should stop offering the advance list once the firm list has any status', () => {
      const statuses = [{ listType: CourtListType.FIRM } as PublishListVM];

      expect(labels({ isCrownCourt: true, isWeekCommencing: true, statuses }).publish).toEqual([
        'Publish firm list'
      ]);
    });

    describe('week commencing downloads by publish state', () => {
      const status = (
        listType: CourtListType,
        publishStatus?: PublishOutcome,
        downloadStatus?: PublishOutcome,
        fileId?: string
      ) => ({ listType, publishStatus, downloadStatus, fileId }) as PublishListVM;

      const downloads = (statuses: PublishListVM[]) =>
        labels({ isCrownCourt: true, isWeekCommencing: true, statuses }).downloads;

      describe.each([
        [CourtListType.WARN, 'Advance list'],
        [CourtListType.FIRM, 'Firm list']
      ])('%s', (listType, label) => {
        it.each([
          ['not published', []],
          ['requested', [status(listType, PublishOutcome.REQUESTED, PublishOutcome.REQUESTED)]],
          [
            'publish failed and no PDF',
            [status(listType, PublishOutcome.FAILED, PublishOutcome.FAILED)]
          ],
          [
            'published and no PDF',
            [status(listType, PublishOutcome.SUCCESSFUL, PublishOutcome.FAILED)]
          ]
        ])('should show the download when %s', (_, statuses) => {
          expect(downloads(statuses)).toContain(label);
        });

        it.each([
          ['published', PublishOutcome.SUCCESSFUL],
          ['publish failed', PublishOutcome.FAILED]
        ])('should remove the download when %s and the PDF was generated', (_, publishStatus) => {
          const statuses = [status(listType, publishStatus, PublishOutcome.SUCCESSFUL, 'file-id')];

          expect(downloads(statuses)).not.toContain(label);
        });
      });

      it('should remove each download on its own', () => {
        const statuses = [
          status(
            CourtListType.WARN,
            PublishOutcome.SUCCESSFUL,
            PublishOutcome.SUCCESSFUL,
            'file-id'
          )
        ];

        expect(downloads(statuses)).toEqual(['Firm list']);
      });
    });

    it.each([
      [{}, [CourtListType.DRAFT, CourtListType.FINAL]],
      [{ isWeekCommencing: true }, [CourtListType.WARN, CourtListType.FIRM]]
    ])('should confirm every publish except the online list (%o)', (overrides, confirmed) => {
      const { publish } = getListActions(context({ isCrownCourt: true, ...overrides }));

      expect(publish.filter(({ confirm }) => confirm).map(({ listType }) => listType)).toEqual(
        confirmed
      );
    });

    it('should name each published list', () => {
      const { publish } = getListActions(context({ isCrownCourt: true }));

      expect(publish.map(({ listType, name }) => [listType, name])).toEqual([
        [CourtListType.DRAFT, 'Draft list'],
        [CourtListType.FINAL, 'Final list'],
        [CourtListType.ONLINE_PUBLIC, 'Online public court list']
      ]);
    });
  });

  it.each([false, true])(
    'should offer no publishing or downloads without hearings (Crown: %s)',
    isCrownCourt => {
      const { publish, downloads } = getListActions(context({ isCrownCourt, hasHearings: false }));

      expect(publish).toEqual([]);
      expect(downloads).toEqual([]);
    }
  );

  it('should keep the upcoming hearings report for a Crown fixed date without hearings', () => {
    expect(
      getListActions(context({ isCrownCourt: true, hasHearings: false })).upcomingHearingsReport
    ).toBe(true);
  });
});
