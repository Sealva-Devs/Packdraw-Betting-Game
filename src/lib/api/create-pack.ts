import { apiClient } from "./client";

export interface PackImage {
  id: string;
  image: string;
}

export interface PackItemOption {
  id: string;
  image: string;
  name: string;
  price: string;
}

export interface CreatePackData {
  name: string;
  commission: number; // 0.5 to 3
  imageUrl: string;
  computedPackPrice: number;
  items: Array<{
    itemId: string;
    dropChance: number; // percentage
  }>;
}

/**
 * Get available pack images
 */
export async function getPackImages(): Promise<PackImage[]> {
  try {
    const res = await apiClient.get("/pack-thumbnails", {
      params: { limit: 200, offset: 0 },
    });

    const thumbnails: Array<{ id: string; imageUrl: string | null }> =
      res.data?.data?.thumbnails ?? [];

    return thumbnails
      .filter((t) => typeof t?.id === "string" && typeof t?.imageUrl === "string" && t.imageUrl)
      .map((t) => ({ id: t.id, image: t.imageUrl! }));
  } catch (error: unknown) {
    console.error("Error fetching pack images:", error);
    return [];
  }
}

/**
 * Get available pack items for selection
 */
export async function getPackItemOptions(filters?: {
  search?: string;
  maxPrice?: number;
}): Promise<PackItemOption[]> {
  try {
    const res = await apiClient.get("/rewards/templates", {
      params: {
        limit: 200,
        offset: 0,
        search: filters?.search || undefined,
        maxValue: filters?.maxPrice,
      },
    });

    const templates: Array<{
      id: string;
      name: string;
      imageUrl: string | null;
      value: string | number;
    }> = res.data?.data?.templates ?? [];

    return templates.map((t) => ({
      id: t.id,
      name: t.name,
      image: t.imageUrl ?? "/assets/images/placeholder.png",
      price: typeof t.value === "string" ? t.value : String(t.value),
    }));
  } catch (error: unknown) {
    console.error("Error fetching pack item options:", error);
    return [];
  }
}

/**
 * Create a new pack
 */
export async function createPack(data: CreatePackData): Promise<{ id: string }> {
  try {
    const res = await apiClient.post("/packs/create", {
      name: data.name,
      imageUrl: data.imageUrl,
      commission: data.commission,
      computedPackPrice: data.computedPackPrice,
      items: data.items,
    });

    const packId: string | undefined = res.data?.data?.pack?.id;
    if (!packId) throw new Error("Pack created but response missing pack.id");
    return { id: packId };
  } catch (error: unknown) {
    console.error("Error creating pack:", error);
    throw error;
  }
}
