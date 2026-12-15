import { CourtListType, PublishListVM } from '../models';

export interface ListActionsContext {
  isCrownCourt: boolean;
  isWeekCommencing: boolean;
  courtroomSelected: boolean;
  hasHearings: boolean;
  restrictionsExist: boolean;
  isHmctsUser: boolean;
  statuses: PublishListVM[];
}

export interface PublishAction {
  listType: CourtListType;
  label: string;
  name: string;
  confirm?: boolean;
}

export interface DownloadAction {
  listType: CourtListType;
  label: string;
  restricted?: boolean;
}

export interface ListActions {
  publish: PublishAction[];
  downloads: DownloadAction[];
  upcomingHearingsReport: boolean;
}

interface Rule<T> {
  when: (context: ListActionsContext) => boolean;
  action: T;
}

interface CourtRules {
  publish: Rule<PublishAction>[];
  downloads: Rule<DownloadAction>[];
}

const always = () => true;
const allCourtrooms = ({ courtroomSelected }: ListActionsContext) => !courtroomSelected;
const courtroom = ({ courtroomSelected }: ListActionsContext) => courtroomSelected;
const fixedDate = ({ isWeekCommencing }: ListActionsContext) => !isWeekCommencing;
const weekCommencing = ({ isWeekCommencing }: ListActionsContext) => isWeekCommencing;
const fixedDateAllCourtrooms = (context: ListActionsContext) =>
  fixedDate(context) && allCourtrooms(context);
const fixedDateCourtroom = (context: ListActionsContext) =>
  fixedDate(context) && courtroom(context);
const hasStatus = (listType: CourtListType, { statuses }: ListActionsContext) =>
  statuses.some(status => status.listType === listType);
const hasPublishedFile = (listType: CourtListType, { statuses }: ListActionsContext) =>
  statuses.some(status => status.listType === listType && !!status.fileId);

const MAGISTRATES_RULES: CourtRules = {
  publish: [
    {
      when: context => allCourtrooms(context) && context.isHmctsUser,
      action: {
        listType: CourtListType.ONLINE_PUBLIC,
        label: 'Online public court list',
        name: 'Online public court list'
      }
    },
    {
      when: allCourtrooms,
      action: {
        listType: CourtListType.STANDARD,
        label: 'Standard court list',
        name: 'Standard court list'
      }
    }
  ],
  downloads: [
    { when: always, action: { listType: CourtListType.PUBLIC, label: 'Public court list' } },
    {
      when: allCourtrooms,
      action: { listType: CourtListType.ALPHABETICAL, label: 'Alphabetical list' }
    },
    { when: always, action: { listType: CourtListType.USHERS_MAGISTRATE, label: "Ushers' list" } },
    { when: courtroom, action: { listType: CourtListType.STANDARD, label: 'Standard court list' } },
    { when: courtroom, action: { listType: CourtListType.BENCH, label: 'Bench list' } },
    {
      when: context => courtroom(context) && context.restrictionsExist,
      action: { listType: CourtListType.BENCH, label: 'Bench list Restricted', restricted: true }
    }
  ]
};

const CROWN_RULES: CourtRules = {
  publish: [
    {
      when: context => fixedDateAllCourtrooms(context) && !hasStatus(CourtListType.FINAL, context),
      action: {
        listType: CourtListType.DRAFT,
        label: 'Publish Draft list',
        name: 'Draft list',
        confirm: true
      }
    },
    {
      when: fixedDateAllCourtrooms,
      action: {
        listType: CourtListType.FINAL,
        label: 'Publish Final list',
        name: 'Final list',
        confirm: true
      }
    },
    {
      when: context => fixedDateAllCourtrooms(context) && context.isHmctsUser,
      action: {
        listType: CourtListType.ONLINE_PUBLIC,
        label: 'Publish Online list',
        name: 'Online public court list'
      }
    },
    {
      when: context => weekCommencing(context) && !hasStatus(CourtListType.FIRM, context),
      action: {
        listType: CourtListType.WARN,
        label: 'Publish advance list',
        name: 'Advance list',
        confirm: true
      }
    },
    {
      when: weekCommencing,
      action: {
        listType: CourtListType.FIRM,
        label: 'Publish firm list',
        name: 'Firm list',
        confirm: true
      }
    }
  ],
  downloads: [
    { when: fixedDate, action: { listType: CourtListType.DRAFT, label: 'Daily list' } },
    {
      when: fixedDate,
      action: { listType: CourtListType.ALPHABETICAL, label: 'Alphabetical list' }
    },
    {
      when: fixedDateCourtroom,
      action: { listType: CourtListType.USHERS_CROWN, label: "Ushers' list" }
    },
    { when: fixedDateCourtroom, action: { listType: CourtListType.JUDGE, label: "Judge's list" } },
    {
      when: context => weekCommencing(context) && !hasPublishedFile(CourtListType.WARN, context),
      action: { listType: CourtListType.WARN, label: 'Advance list' }
    },
    {
      when: context => weekCommencing(context) && !hasPublishedFile(CourtListType.FIRM, context),
      action: { listType: CourtListType.FIRM, label: 'Firm list' }
    }
  ]
};

const applyRules = <T>(rules: Rule<T>[], context: ListActionsContext): T[] =>
  rules.filter(({ when }) => when(context)).map(({ action }) => action);

export function getListActions(context: ListActionsContext): ListActions {
  const rules = context.isCrownCourt ? CROWN_RULES : MAGISTRATES_RULES;
  return {
    publish: context.hasHearings ? applyRules(rules.publish, context) : [],
    downloads: context.hasHearings ? applyRules(rules.downloads, context) : [],
    upcomingHearingsReport: context.isCrownCourt && fixedDate(context)
  };
}
