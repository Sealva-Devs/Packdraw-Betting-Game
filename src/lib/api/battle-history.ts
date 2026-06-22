import { type BattlesPage, getBattlesPage } from "./battles";

/**
 * Get user battle history (completed battles) with server-side pagination.
 */
export async function getBattleHistory(params?: {
  limit?: number;
  offset?: number;
}): Promise<BattlesPage> {
  try {
    const page = await getBattlesPage({
      status: "completed",
      limit: params?.limit ?? 10,
      offset: params?.offset ?? 0,
    });
    return page;
  } catch (error: unknown) {
    console.error("Error fetching battle history:", error);
    return {
      battles: [],
      total: 0,
      hasMore: false,
      limit: params?.limit ?? 10,
      offset: params?.offset ?? 0,
    };
  }
}
