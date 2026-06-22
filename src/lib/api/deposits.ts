import { apiClient } from "./client";

function unwrap<T>(res: any): T {
  if (res?.data?.success && "data" in res.data) return res.data.data as T;
  return res?.data as T;
}

export type DepositStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

export interface DepositRequest {
  id: string;
  userId: string;
  amount: string;
  intentId: string;
  transactionHash: string;
  blockchain: string;
  status: DepositStatus;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface StartNowPaymentsDepositInput {
  pay_currency: string; // e.g., "sol", "btc", "usdt"
  affiliateCode?: string; // Optional, only if user doesn't have referralCode in profile
}

export interface StartNowPaymentsDepositResponse {
  depositRequestId: string;
  paymentId: string;
  intentId: string;
  status: DepositStatus;
  payAddress: string;
  payCurrency: string;
  payAmount: string;
  amountReceived?: string | null;
  minDepositUSD: number;
  minDepositAmount: string;
}

export async function startNowPaymentsDeposit(
  input: StartNowPaymentsDepositInput
): Promise<StartNowPaymentsDepositResponse> {
  const res = await apiClient.post("/deposits/nowpayments/start", input);
  return unwrap<StartNowPaymentsDepositResponse>(res);
}

export async function getDeposits(): Promise<DepositRequest[]> {
  const res = await apiClient.get("/deposits");
  return unwrap<DepositRequest[]>(res);
}

export async function getDepositByIntent(intentId: string): Promise<DepositRequest> {
  const res = await apiClient.get(`/deposits/by-intent/${intentId}`);
  return unwrap<DepositRequest>(res);
}

/**
 * Refresh deposit payment status from NowPayments
 */
export async function refreshDepositStatus(depositId: string): Promise<DepositRequest> {
  const res = await apiClient.post(`/deposits/${depositId}/refresh`);
  return unwrap<DepositRequest>(res);
}
