import { apiClient } from "./client";

function unwrap<T>(res: any): T {
  if (res?.data?.success && "data" in res.data) return res.data.data as T;
  return res?.data as T;
}

export interface AffiliateStats {
  referralCode: string | null;
  referredByCode: string | null;
  referredByUserId?: string | null;
  referralsCount: number;
  totalEarned: string;
  unclaimedAmount: string;
  claimedAmount: string;
  /** Active deposit code (24h window); set when user has entered a deposit code and it has not expired */
  activeDepositAffiliateCode?: string | null;
  /** ISO date string; expiry of the deposit affiliate window */
  depositAffiliateExpiry?: string | null;
}

/**
 * Get affiliate stats (GET /affiliates/me)
 */
export async function getAffiliateStats(): Promise<AffiliateStats> {
  const res = await apiClient.get("/affiliates/me");
  return unwrap<AffiliateStats>(res);
}

/**
 * Claim all unclaimed referral earnings (POST /affiliates/claim)
 */
export async function claimAllReferralEarnings(): Promise<{
  claimedAmount: string;
  count: number;
}> {
  const res = await apiClient.post("/affiliates/claim");
  return unwrap<{ claimedAmount: string; count: number }>(res);
}
