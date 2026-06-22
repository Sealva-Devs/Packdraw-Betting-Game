import { apiClient } from "./client";
import { type User } from "@/store/auth.store";

export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  username?: string;
  avatar?: string;
  birthday?: string; // ISO date string
  address?: string;
  addressAlt?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
}

function unwrap<T>(res: any): T {
  // Backend shape: { success: true, data: ... }
  if (res?.data?.success && "data" in res.data) return res.data.data as T;
  // Fallback: direct payload
  return res?.data as T;
}

function mapBackendUserToFrontendUser(u: any): User {
  const name =
    u?.username ??
    [u?.firstName, u?.lastName].filter(Boolean).join(" ") ??
    u?.email ??
    "User";

  return {
    id: u.id,
    email: u.email,
    username: u.username,
    firstName: u.firstName ?? null,
    lastName: u.lastName ?? null,
    referralCode: u.referralCode,
    referredBy: u.referredBy ?? null,
    avatar: u.avatar ?? "/assets/avatar/avatar (1).png",
    birthday: u.birthday ?? null,
    address: u.address ?? null,
    addressAlt: u.addressAlt ?? null,
    city: u.city ?? null,
    state: u.state ?? null,
    country: u.country ?? null,
    phone: u.phone ?? null,
    name,
    balance: 0,
    totalExperience: u.totalExperience ?? 0,
    level: u.level ?? 1,
    levelProgress: u.levelProgress ?? 0,
  };
}

/**
 * Get current user profile
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await apiClient.get("/users/me");
    const user = unwrap<any>(response);
    return mapBackendUserToFrontendUser(user);
  } catch (error: unknown) {
    console.error("Error fetching current user:", error);
    return null;
  }
}

/**
 * Update user profile
 */
export async function updateProfile(input: UpdateProfileInput): Promise<User> {
  try {
    const response = await apiClient.patch("/users/me", input);
    const user = unwrap<any>(response);
    return mapBackendUserToFrontendUser(user);
  } catch (error: any) {
    console.error("Error updating profile:", error);
    const message = error.response?.data?.message || error.message || "Failed to update profile";
    throw new Error(message);
  }
}
