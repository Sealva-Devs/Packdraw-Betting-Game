import { apiClient } from "./client";

function unwrap<T>(res: any): T {
  if (res?.data?.success && "data" in res.data) return res.data.data as T;
  return res?.data as T;
}

export type WithdrawalStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

export interface WithdrawalRequest {
  id: string;
  intentId: string;
  amount: string;
  destinationAddress: string;
  status: WithdrawalStatus;
  requestedAt?: string;
  confirmedAt?: string | null;
  processedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  metadata?: Record<string, any> | null;
  error?: string | null;
}

export async function createCartWithdrawal(input: {
  intentId: string;
  token: string; // one of usdt|btc|usdc|eth|sol|trx|ltc
  address: string;
  cartItemIds: string[];
}): Promise<{ alreadyProcessed: boolean; withdrawalRequest: WithdrawalRequest }> {
  const res = await apiClient.post(`/withdrawals/cart`, input);
  return unwrap(res);
}

export interface WithdrawalRequestsPage {
  items: WithdrawalRequest[];
  total: number;
  hasMore: boolean;
}

export async function getWithdrawalRequests(params?: {
  limit?: number;
  offset?: number;
}): Promise<WithdrawalRequestsPage> {
  const res = await apiClient.get(`/withdrawals`, { params });
  return unwrap(res);
}
