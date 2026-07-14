export const queryKeys = {
  clients: {
    all: ['clients'] as const,
    detail: (id: number) => ['clients', id] as const,
  },
  packages: {
    all: ['packages'] as const,
    detail: (id: number) => ['packages', id] as const,
  },
  transactions: {
    all: ['transactions'] as const,
  },
  subscriptions: {
    list: (filters: Record<string, string | number | null | undefined>) => ['subscriptions', filters] as const,
  },
  creditLedger: {
    all: ['creditLedger'] as const,
    withBalance: ['creditLedger', 'withBalance'] as const,
    balance: (id: number) => ['creditLedger', 'balance', id] as const,
  },
};
