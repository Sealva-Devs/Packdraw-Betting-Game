"use client";

import { useAuthStore } from "@/store/auth.store";
import { useModalStore } from "@/store/modal.store";
import { AccountSidebar } from "./AccountSidebar";
import { Image, Progress } from "@heroui/react";
import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/lib/utils/format";

interface AccountLayoutProps {
  children: React.ReactNode;
}

export function AccountLayout({ children }: AccountLayoutProps) {
  const { user, hasHydrated } = useAuthStore();
  const { open } = useModalStore();

  if (!hasHydrated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-white">Please log in to view your account.</p>
        <button
          type="button"
          onClick={() => open("login")}
          className="px-4 py-2 rounded-full bg-[#003E82] text-white text-sm font-medium"
        >
          Log in
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full pt-20 pb-10 min-h-screen px-4">
      {/* Header Section */}
      <div className="flex flex-row justify-between items-center px-5 py-2 gap-3 w-full max-w-4xl bg-[rgba(63,71,84,0.12)] rounded-lg mb-8">
        {/* Avatar */}
        <div className="flex flex-col gap-1">
          <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
            <Image
              src={user.avatar || "/assets/avatar/avatar (1).png"}
              alt={user.name || "User"}
              width={40}
              height={40}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-xs whitespace-nowrap">Level {user?.level ?? 1}</span>
        </div>

        <div className="flex flex-col gap-1 w-full">
          {/* User Name and Wallet */}
          <div className="flex flex-row justify-between items-start gap-3 flex-1">
            <div className="flex flex-col gap-1">
              <h1 className="text-[30px] leading-[33px] tracking-[-0.02em] font-medium text-white">
                {user.name || "User"}
              </h1>
            </div>
            <div className="flex flex-row items-center gap-1 px-3 py-0.5 rounded-full">
              <Icon name="wallet" className="w-8 h-8" isActive={true} />
              <span className="text-[30px] leading-[33px] tracking-[-0.02em] font-medium text-white">
                ${formatPrice(user.walletBalance?.toString() || "0")}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Main Content with Sidebar */}
      <div className="flex flex-col md:flex-row items-start gap-10 w-full max-w-4xl">
        {/* Sidebar */}
        <AccountSidebar />

        {/* Content */}
        <div className="flex-1 w-full">{children}</div>
      </div>
    </div>
  );
}
