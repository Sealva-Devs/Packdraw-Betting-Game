import { apiClient } from "./client";
import type { LiveOpenItem } from "@/lib/websocket";

export async function getLiveOpens(limit = 8): Promise<LiveOpenItem[]> {
  const safe = Math.min(20, Math.max(1, Math.floor(limit)));
  const res = await apiClient.get<{ success: boolean; data: LiveOpenItem[] }>(`/live-opens?limit=${safe}`);
  if (!res.data?.success || !Array.isArray(res.data.data)) {
    throw new Error("Invalid live-opens response");
  }
  return res.data.data;
}

export async function getTopOpens(limit = 3): Promise<LiveOpenItem[]> {
  const safe = Math.min(10, Math.max(1, Math.floor(limit)));
  const res = await apiClient.get<{ success: boolean; data: LiveOpenItem[] }>(`/live-opens/top?limit=${safe}`);
  if (!res.data?.success || !Array.isArray(res.data.data)) {
    throw new Error("Invalid top-opens response");
  }
  return res.data.data;
}