import { useQuery } from '@tanstack/react-query';
import SMSService, { type SmsCapabilityState } from '@/services/admin/sms.service';
import BulkSMSService from '@/services/admin/bulkSms.service';
import { queryKeys } from './queryKeys';

export type SmsHistoryRow = {
  id: number;
  recipient: string;
  message: string;
  status: string;
  createdAt: string;
};

export type SmsCampaignProgress = {
  id: number;
  name: string;
  status: string;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  estimatedCost?: number;
  progress?: number;
};

export function useSmsCapabilityQuery() {
  return useQuery({
    queryKey: queryKeys.sms.capability,
    queryFn: async (): Promise<SmsCapabilityState> => {
      const response = await SMSService.getCapability();
      return response.state;
    },
  });
}

export function useSmsHistoryQuery() {
  return useQuery({
    queryKey: queryKeys.sms.history,
    queryFn: async (): Promise<SmsHistoryRow[]> => {
      const response = await SMSService.getHistory();
      const smsData = response?.data ?? response?.sms ?? response;
      return Array.isArray(smsData) ? (smsData as SmsHistoryRow[]) : [];
    },
  });
}

export function useSmsCampaignQuery(campaignId: number | null) {
  return useQuery({
    queryKey: campaignId ? queryKeys.sms.campaign(campaignId) : ['sms', 'campaign', 'none'],
    enabled: campaignId !== null && campaignId > 0,
    queryFn: async (): Promise<SmsCampaignProgress> => {
      const response = await BulkSMSService.getCampaign(campaignId!);
      const data = (response?.data ?? response) as SmsCampaignProgress;
      return data;
    },
    // Fallback while SSE is down or mid-campaign — stop once terminal.
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === 'COMPLETED' || status === 'FAILED') return false;
      return 5_000;
    },
  });
}
