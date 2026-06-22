import { apiClient } from "./client";
import { formatCurrency } from "@/lib/utils/numbers";

export interface Pack {
  id: string;
  name: string;
  price: string;
  itemCount: number;
  openPrice?: string;
  image: string;
  stockCount?: number | null;
  /** True = Official (admin-created), false = Community (user-created) */
  isOfficial?: boolean;
}

export interface Template {
  imageUrl: string;
  name: string;
  value: string;
  description: string;
}

export interface PackItem {
  id: string;
  image: string;
  name: string;
  price: string;
  probability: string;
  description?: string;
  startTicket?: number;
  endTicket?: number;
  metadata: { probability: number; normalizedWeight: number };
  template?: Template;
  rarity?: string;
  weight?: number;
}

export interface PackDetails extends Pack {
  id: string;
  name: string;
  price: string;
  itemCount: number;
  image: string;
  items: PackItem[];
  template?: Template;
  stockCount?: number | null;
}

export interface GetPacksFilters {
  search?: string;
  source?: "Official" | "Community" | "All";
  sort?: "Newest" | "Oldest" | "Price: Low to High" | "Price: High to Low" | "Name: A-Z" | "Name: Z-A";
  volatility?: "Low" | "Medium" | "High" | "All";
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export interface GetPacksResponse {
  packs: Pack[];
  total: number;
  hasMore: boolean;
  limit: number;
  offset: number;
}

function mapBackendPackToPackDetails(pack: any): PackDetails {
  const items: PackItem[] = (pack.packRewards || []).map((reward: any) => {
    const template = reward.template ?? {};
    const valueStr = template.value?.toString?.() ?? reward.value?.toString?.() ?? "0";
    const valueNum = Number.parseFloat(valueStr);

    return {
      id: reward.id,
      image: template.imageUrl || reward.imageUrl || "",
      name: template.name || reward.name || "",
      price: Number.isFinite(valueNum) ? `$${formatCurrency(valueNum)}` : "$0.00",
      probability: "",
      description: template.description || reward.description || "",
      startTicket: reward.startTicket ?? undefined,
      endTicket: reward.endTicket ?? undefined,
      metadata: {
        probability: reward.metadata?.probability ?? 0,
        normalizedWeight: reward.metadata?.normalizedWeight ?? 0,
      },
      template: {
        imageUrl: template.imageUrl || "",
        name: template.name || "",
        value: valueStr,
        description: template.description || "",
      },
      rarity: reward.rarity,
      weight: reward.weight,
    };
  });

  return {
    id: pack.id,
    name: pack.name,
    price: `$${formatCurrency(pack?.price ?? "0")}`,
    openPrice: pack.price,
    image: pack.imageUrl || "/assets/images/pack1.webp",
    itemCount: items.length,
    items,
    stockCount: pack.stockCount ?? null,
  };
}

export interface DrawerSlot {
  slotIndex: number;
  packInstanceId: string;
  serverSeedHash: string;
  pack: PackDetails;
}

export interface DrawerInitOrSyncResponse {
  drawerSessionId: string;
  instances: DrawerSlot[];
}

export interface DrawerOpenResult {
  slotIndex: number;
  packInstanceId: string;
  packId: string;
  serverSeedHash: string;
  selectedPackRewardId: string;
  ticketNumber: number;
  reward: {
    id: string;
    name: string;
    type: string;
    value: string;
    rarity: string;
    imageUrl: string | null;
    description: string | null;
  };
}

export interface DrawerOpenResponse {
  drawerSessionId: string;
  openedAt: string;
  results: DrawerOpenResult[];
  nextRound?: DrawerInitOrSyncResponse;
}

export interface PackHistoryItem {
  id: string;
  packId: string;
  packName: string | null;
  packImageUrl: string | null;
  packPrice: string | null;
  openedAt: string | null;
  purchasedAt: string | null;
}

export interface PackHistoryPage {
  items: PackHistoryItem[];
  total: number;
  hasMore: boolean;
  limit: number;
  offset: number;
}

function unwrap<T>(res: any): T {
  if (res?.data?.success && "data" in res.data) return res.data.data as T;
  return res?.data as T;
}

/**
 * Get user's opened pack history (pack instances with status OPENED).
 */
export async function getPackHistory(params?: {
  limit?: number;
  offset?: number;
}): Promise<PackHistoryPage> {
  const res = await apiClient.get("/packs/history", { params });
  const data = unwrap<PackHistoryPage>(res);
  return (
    data ?? {
      items: [],
      total: 0,
      hasMore: false,
      limit: params?.limit ?? 10,
      offset: params?.offset ?? 0,
    }
  );
}

/** Map UI sort label to backend sort value */
const SORT_TO_BACKEND: Record<string, string> = {
  "Newest": "newest",
  "Oldest": "oldest",
  "Price: Low to High": "price_asc",
  "Price: High to Low": "price_desc",
  "Name: A-Z": "name_asc",
  "Name: Z-A": "name_desc",
};

/**
 * Get packs with optional filters (GET /packs with query params).
 * Returns paginated result with total and hasMore.
 */
export async function getPacks(filters?: GetPacksFilters): Promise<GetPacksResponse> {
  const limit = filters?.limit ?? 24;
  const page = filters?.page ?? 1;
  const offset = (page - 1) * limit;

  const params: Record<string, string | number> = {
    limit,
    offset,
  };
  if (filters?.search?.trim()) params.search = filters.search.trim();
  if (filters?.source && filters.source !== "All") params.source = filters.source.toLowerCase();
  if (filters?.volatility && filters.volatility !== "All") params.volatility = filters.volatility.toLowerCase();
  if (filters?.minPrice != null && Number.isFinite(filters.minPrice)) params.minPrice = filters.minPrice;
  if (filters?.maxPrice != null && Number.isFinite(filters.maxPrice)) params.maxPrice = filters.maxPrice;
  if (filters?.sort) {
    const backendSort = SORT_TO_BACKEND[filters.sort] ?? "newest";
    params.sort = backendSort;
  }

  try {
    const response = await apiClient.get("/packs", { params });
    const raw = response?.data?.data ?? response?.data;
    const list: any[] = Array.isArray(raw) ? raw : (raw?.packs && Array.isArray(raw.packs) ? raw.packs : []);

    const packs: Pack[] = list.map((pack: any) => ({
      id: pack.id,
      name: pack.name,
      price: `$${formatCurrency(pack.price ?? "0")}`,
      image: pack.imageUrl || "/assets/images/pack1.webp",
      itemCount: 0,
      openPrice: pack.price,
      stockCount: pack.stockCount ?? null,
      isOfficial: pack.creator?.isAdmin ?? false,
    }));

    const totalVal = !Array.isArray(raw) && raw?.total != null ? Number(raw.total) : packs.length;
    const hasMoreVal = !Array.isArray(raw) && raw?.hasMore != null ? Boolean(raw.hasMore) : false;

    return {
      packs,
      total: totalVal,
      hasMore: hasMoreVal,
      limit,
      offset,
    };
  } catch (error: unknown) {
    console.error("Error fetching packs:", error);
    if (error instanceof AggregateError) {
      console.warn("Multiple errors occurred, returning empty packs list");
    }
    return {
      packs: [],
      total: 0,
      hasMore: false,
      limit,
      offset,
    };
  }
}

/**
 * Get pack details by ID
 */
export async function getPackDetails(packId: string): Promise<PackDetails> {
  try {
    const response = await apiClient.get<{ success: boolean; data: any }>(`/packs/${packId}`);

    if (!response.data.success || !response.data.data) {
      throw new Error(`Pack with ID ${packId} not found`);
    }

    const pack = response.data.data;

    // Map backend pack format to frontend PackDetails format
    const packDetails = mapBackendPackToPackDetails(pack);
    return packDetails;
  } catch (error: any) {
    console.error(`Error fetching pack details for ${packId}:`, error);

    // Handle AggregateError
    if (error instanceof AggregateError) {
      throw new Error(`Pack with ID ${packId} not found or API unavailable`);
    }

    // If it's a network error or the API doesn't exist, throw a more descriptive error
    if (
      error.code === "ECONNREFUSED" ||
      error.code === "ERR_NETWORK" ||
      error.code === "ENOTFOUND" ||
      error.response?.status === 404 ||
      !error.response
    ) {
      throw new Error(`Pack with ID ${packId} not found or API unavailable`);
    }

    throw error;
  }
}

export async function drawerInit(
  drawerSessionId: string,
  packs: string[]
): Promise<DrawerInitOrSyncResponse> {
  const response = await apiClient.post<{ success: boolean; data: any }>(`/packs/drawer/init`, {
    drawerSessionId,
    packs,
  });

  const data = response.data.data;
  return {
    drawerSessionId: data.drawerSessionId,
    instances: (data.instances || []).map((inst: any) => ({
      slotIndex: inst.slotIndex,
      packInstanceId: inst.packInstanceId,
      serverSeedHash: inst.serverSeedHash,
      pack: mapBackendPackToPackDetails(inst.pack),
    })),
  };
}

export async function drawerSync(
  drawerSessionId: string,
  packs: string[]
): Promise<DrawerInitOrSyncResponse> {
  const response = await apiClient.put<{ success: boolean; data: any }>(
    `/packs/drawer/${drawerSessionId}/sync`,
    { packs }
  );

  const data = response.data.data;
  return {
    drawerSessionId: data.drawerSessionId,
    instances: (data.instances || []).map((inst: any) => ({
      slotIndex: inst.slotIndex,
      packInstanceId: inst.packInstanceId,
      serverSeedHash: inst.serverSeedHash,
      pack: mapBackendPackToPackDetails(inst.pack),
    })),
  };
}

export async function drawerCancel(drawerSessionId: string): Promise<void> {
  await apiClient.post(`/packs/drawer/${drawerSessionId}/cancel`, {});
}

export async function drawerOpen(
  drawerSessionId: string,
  intentId: string,
  packs: string[],
  clientSeed?: string
): Promise<DrawerOpenResponse> {
  const response = await apiClient.post<{ success: boolean; data: any }>(
    `/packs/drawer/${drawerSessionId}/open`,
    { intentId, packs, clientSeed }
  );

  const data = response.data.data;
  return {
    drawerSessionId: data.drawerSessionId,
    openedAt: data.openedAt,
    results: data.results || [],
    nextRound: data.nextRound
      ? {
          drawerSessionId: data.nextRound.drawerSessionId,
          instances: (data.nextRound.instances || []).map((inst: any) => ({
            slotIndex: inst.slotIndex,
            packInstanceId: inst.packInstanceId,
            serverSeedHash: inst.serverSeedHash,
            pack: mapBackendPackToPackDetails(inst.pack),
          })),
        }
      : undefined,
  };
}

