export type IntegrityIssue = {
  clientId?: number;
  account: string;
  dbStatus?: string;
  routerState?: string;
  package?: string;
  subscription?: { status: string };
};

export type PhantomIssue = {
  account: string;
  routerState?: string;
};

export type IntegritySummary = {
  integrityScore: number;
  phantomAccounts: number;
  revenueLeaks: number;
  serviceDisruptions: number;
  totalDbAccounts: number;
  totalRouterAccounts: number;
  syncPending: number;
  automationRate: number;
  notOnRouter: number;
};

export type IntegrityReport = {
  checkedAt: string;
  summary: IntegritySummary;
  revenueLeaks: IntegrityIssue[];
  serviceDisruptions: IntegrityIssue[];
  notOnRouter: IntegrityIssue[];
  phantomAccounts: PhantomIssue[];
};

export type RouterHealth = {
  cpuLoad: string;
  freeMemory: string;
  totalMemory: string;
  uptime: string;
  boardName: string;
  version: string;
  status: string;
  lastUpdate: string | null;
};
