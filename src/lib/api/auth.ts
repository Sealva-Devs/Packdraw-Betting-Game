import { apiClient } from "./client";
import { type User } from "@/store/auth.store";

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignupCredentials {
  email: string;
  password: string;
  agreeToTerms: boolean;
  username?: string;
  firstName?: string;
  lastName?: string;
  referredByCode?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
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
    // Defaults for existing UI
    balance: 0,
    totalExperience: u.totalExperience ?? 0,
    level: u.level ?? 1,
    levelProgress: u.levelProgress ?? 0,
  };
}

function unwrap<T>(res: any): T {
  // Backend shape: { success: true, data: ... }
  if (res?.data?.success && "data" in res.data) return res.data.data as T;
  // Fallback: direct payload
  return res?.data as T;
}

/**
 * Login user
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    const response = await apiClient.post("/auth/login", {
      email: credentials.email,
      password: credentials.password,
    });

    const result = unwrap<{ user: any; token: string }>(response);
    return { user: mapBackendUserToFrontendUser(result.user), token: result.token };
  } catch (error: unknown) {
    console.error("Error logging in:", error);
    throw new Error("Failed to login. Please try again.");
  }
}

/**
 * Sign up new user
 */
export async function signup(credentials: SignupCredentials): Promise<AuthResponse> {
  try {
    // Backend requires username; derive if missing
    const derivedUsername = credentials.username ?? credentials.email.split("@")[0];

    const response = await apiClient.post("/auth/register", {
      email: credentials.email,
      username: derivedUsername,
      password: credentials.password,
      firstName: credentials.firstName,
      lastName: credentials.lastName,
      referredByCode: credentials.referredByCode,
    });

    const result = unwrap<{ user: any; token: string }>(response);
    return { user: mapBackendUserToFrontendUser(result.user), token: result.token };
  } catch (error: unknown) {
    console.error("Error signing up:", error);
    throw new Error("Failed to create account. Please try again.");
  }
}

/**
 * Logout user
 */
export async function logout(): Promise<void> {
  try {
    // Backend does not currently have logout; token is stateless JWT.
  } catch (error: unknown) {
    console.error("Error logging out:", error);
  }
}

/**
 * Login or sign up with Google ID token
 */
export async function googleLogin(idToken: string): Promise<AuthResponse> {
  try {
    const response = await apiClient.post("/auth/google", { token: idToken });
    console.log("response", response.data);
    const result = unwrap<{ user: any; token: string }>(response);
    return {
      user: mapBackendUserToFrontendUser(result.user),
      token: result.token,
    };
  } catch (error: unknown) {
    const msg =
      error && typeof (error as any)?.response?.data?.message === "string"
        ? (error as any).response.data.message
        : "Google sign-in failed. Try again.";
    throw new Error(msg);
  }
}

/**
 * Get current user (verify token/session)
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await apiClient.get("/auth/me");
    const user = unwrap<any>(response);
    return mapBackendUserToFrontendUser(user);
  } catch (error: unknown) {
    console.error("Error fetching current user:", error);
    return null;
  }
}
