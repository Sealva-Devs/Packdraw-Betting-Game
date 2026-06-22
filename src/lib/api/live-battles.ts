import { BackendBattle, Battle, mapBackendBattleToBattle } from "./battles";
import { apiClient } from "./client";

export async function getLiveBattles(limit = 3): Promise<Battle[]> {
  const safe = Math.min(10, Math.max(1, Math.floor(limit)));
  const res = await apiClient.get<{ success: boolean; data: BackendBattle[] }>(`/live-battles?limit=${safe}`);
  if (!res.data?.success || !Array.isArray(res.data.data)) {
    throw new Error("Invalid live-battles response");
  }
  return (res.data.data || []).map(mapBackendBattleToBattle);
}

