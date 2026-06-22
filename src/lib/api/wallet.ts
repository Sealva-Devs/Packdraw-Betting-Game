import { apiClient } from "./client";

function unwrap<T>(res: any): T {
  if (res?.data?.success && "data" in res.data) return res.data.data as T;
  return res?.data as T;
}

export interface WalletBalanceResponse {
  accountId: string;
  balance: string; // decimal string
  currency?: string;
}

export async function getWalletBalance(): Promise<WalletBalanceResponse> {
  const res = await apiClient.get("/wallet/balance");
  return unwrap<WalletBalanceResponse>(res);
}

