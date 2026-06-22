import { apiClient } from "./client";

export interface CartItem {
  id: string;
  name: string;
  price: string; // numeric string (no $)
  image: string;
  itemType?: "ITEM" | "VOUCHER";
  status?: "AVAILABLE" | "SOLD" | "PENDING_FULFILLMENT" | "SHIPPED" | "CANCELLED";
  isSelected?: boolean;
}

type BackendCartItem = {
  id: string;
  title: string;
  imageUrl?: string | null;
  value: string;
  status: string;
  itemType?: "ITEM" | "VOUCHER";
};

function unwrap<T>(res: any): T {
  if (res?.data?.success && "data" in res.data) return res.data.data as T;
  return res?.data as T;
}

function mapBackendCartItemToUi(item: BackendCartItem): CartItem {
  return {
    id: item.id,
    name: item.title,
    price: item.value, // keep numeric string
    image: item.imageUrl ?? "/assets/images/pack1.webp",
    itemType: item.itemType ?? "ITEM",
    status: item.status as any,
    isSelected: false,
  };
}

/**
 * Get cart items (defaults to AVAILABLE)
 */
export async function getCartItems(
  status: "AVAILABLE" | "SOLD" | "PENDING_FULFILLMENT" | "SHIPPED" | "CANCELLED" = "AVAILABLE"
): Promise<CartItem[]> {
  const res = await apiClient.get("/cart", { params: { status } });
  const items = unwrap<BackendCartItem[]>(res) ?? [];
  return items.map(mapBackendCartItemToUi);
}

/**
 * Sell selected cart items in one backend call.
 */
export async function sellCartItems(
  itemIds: string[]
): Promise<{ success: boolean; totalPrice: string }> {
  try {
    const intentId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `sell_${Date.now()}`;

    await apiClient.post(`/cart/sell`, { intentId, cartItemIds: itemIds });
    return { success: true, totalPrice: "0" };
  } catch (error: unknown) {
    console.error("Error selling cart items:", error);
    throw new Error("Failed to sell items. Please try again.");
  }
}
