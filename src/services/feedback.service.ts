import api from '../api/axios';

export type FeedbackCategory = 'BUG' | 'SUGGESTION' | 'OTHER';

export interface SubmitFeedbackPayload {
  category: FeedbackCategory;
  message: string;
  pageUrl?: string;
  userAgent?: string;
}

export interface FeedbackItem {
  id: number;
  userId: number;
  tenantId: number | null;
  category: FeedbackCategory;
  message: string;
  pageUrl: string | null;
  userAgent: string | null;
  createdAt: string;
  user?: { id: number; username: string; email: string } | null;
  tenant?: { id: number; displayName: string } | null;
}

export interface FeedbackListResult {
  data: FeedbackItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const FeedbackService = {
  submit: async (payload: SubmitFeedbackPayload): Promise<void> => {
    await api.post('/feedback', payload);
  },

  list: async (params: {
    page?: number;
    limit?: number;
    category?: FeedbackCategory;
  } = {}): Promise<FeedbackListResult> => {
    const response = await api.get('/feedback', { params });
    return {
      data: response.data.data ?? [],
      pagination: response.data.pagination ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 50,
        total: 0,
        pages: 0,
      },
    };
  },
};

export default FeedbackService;
