"use client";

import { useState, useEffect, useCallback } from "react";
import { type RewardsData, type RewardType, getRewards, claimPeriodReward } from "@/lib/api/rewards";
import { Image, Progress, Spinner } from "@heroui/react";
import { Icon } from "@/components/ui/Icon";
import RewardCardComponent from "./RewardCard";
import FreePackCard from "./FreePackCard";
import { useAuthStore } from "@/store/auth.store";
import { addToast } from "@/lib/toast";
import LiveOpensSidebar from "../home/LiveOpensSidebar";
import { formatPriceDisplay } from "@/lib/utils/format";
import { useMeasuredHeight } from "@/hooks/useMeasuredHeight";

const defaultRewardsData: RewardsData = {
  userProfile: {
    id: "",
    name: "User",
    avatar: "/assets/avatar/avatar (1).png",
    level: 1,
    levelProgress: 0,
    totalExperience: 0,
  },
  rewards: [],
  freePacks: [],
};

export default function RewardsPage() {
  const [rewardsData, setRewardsData] = useState<RewardsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((s) => s.user);
  const [mainRef, mainHeight] = useMeasuredHeight();

  useEffect(() => {
    getRewards()
      .then(setRewardsData)
      .catch((e) => {
        console.error("Error fetching rewards:", e);
        setError("Failed to load rewards");
        setRewardsData(defaultRewardsData);
      });
  }, []);

  const data = rewardsData ?? defaultRewardsData;
  const { userProfile: initialUserProfile, rewards, freePacks } = data;


  useEffect(() => {
    console.log("rewards", rewards)
  }, [rewards])
  // Prefer auth store for level/experience when logged in
  const userProfile = user
    ? {
      ...initialUserProfile,
      name: user.name ?? initialUserProfile.name,
      avatar: user.avatar ?? initialUserProfile.avatar,
      level: user.level ?? initialUserProfile.level,
      levelProgress: user.levelProgress ?? initialUserProfile.levelProgress,
      totalExperience: user.totalExperience ?? initialUserProfile.totalExperience ?? 0,
    }
    : initialUserProfile;

  const refreshRewards = useCallback(() => {
    getRewards().then(setRewardsData).catch((e) => {
      console.error("Error fetching rewards:", e);
      setError("Failed to load rewards");
    });
  }, []);

  const handleClaimReward = async (rewardId: string) => {
    const type = rewardId as RewardType;
    if (type !== "daily" && type !== "weekly" && type !== "monthly") return;
    try {
      const result = await claimPeriodReward(type);
      addToast({
        title: "Claimed!",
        description: `$${formatPriceDisplay(result.amount)} added to your balance.`,
        color: "success",
      });
      refreshRewards();
    } catch (e: any) {
      addToast({
        title: "Claim failed",
        description: e?.response?.data?.message ?? e?.message ?? "Please try again.",
        color: "danger",
      });
    }
  };

  const handleClaimFreePack = (packId: string) => {
    console.log("Claim free pack:", packId);
    // TODO: Implement claim logic
  };

  if (rewardsData === null) {
    return (
      <div className="flex flex-col items-center justify-center w-full min-h-[40vh] gap-4">
        <Spinner size="lg" color="primary" />
        <span className="text-sm text-[#555F71]">Loading rewards...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-row items-start gap-5 px-0 sm:py-[50px] w-full max-w-7xl mx-auto">
      <div ref={mainRef} className="flex flex-col items-center gap-5 py-4 sm:py-5 w-full flex-1 px-4">
        {error && (
          <div className="w-full max-w-4xl text-center py-2 px-3 rounded-lg bg-warning/10 text-warning text-sm">
            {error}
          </div>
        )}
        <div className="flex flex-col items-center gap-5 w-full">
          {/* User Profile Section */}
          <div className="flex flex-row items-start gap-3 w-full">
            {/* Avatar */}
            <div className="relative w-[50px] h-[50px] rounded-full overflow-hidden shrink-0">
              <Image
                src={userProfile.avatar}
                alt={userProfile.name}
                width={50}
                height={50}
                className="w-full h-full object-cover rounded-full"
              />
            </div>

            {/* User Info */}
            <div className="flex flex-col items-start gap-3 flex-1">
              {/* Welcome Message */}
              <h2 className="text-xl leading-[22px] tracking-[-0.02em] font-medium text-[#555F71]">
                Welcome, <span className="text-white">{userProfile.name}</span>
              </h2>

              {/* Level from total wagered (for reward tiers) */}
              <div className="flex flex-col gap-2 w-full">
                <div className="flex flex-row justify-between items-center w-full">
                  <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                    {userProfile.totalWagered != null ? "Total wagered" : "Experience"}
                  </span>
                  <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                    {userProfile.totalWagered != null
                      ? `$${formatPriceDisplay(userProfile.totalWagered ?? 0)}`
                      : `${(userProfile.totalExperience ?? 0).toLocaleString()} XP`}
                  </span>
                </div>
                <Progress
                  isStriped
                  className="w-full"
                  color="primary"
                  value={userProfile.levelProgress}
                  aria-label="Experience to next level"
                />
                <div className="flex flex-row justify-between items-center w-full">
                  <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-[#555F71]">
                    Level {userProfile.level}
                  </span>
                  <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-[#555F71]">
                    {userProfile.levelProgress}% to next level
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Rewards Section (Daily, Weekly, Monthly) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2 w-full overflow-x-auto scrollbar-hide">
            {rewards.map((reward) => (
              <RewardCardComponent
                key={reward.id}
                reward={reward}
                onClaim={handleClaimReward}
              />
            ))}
          </div>

          {/* Free Packs Section */}
          <div className="flex flex-col items-start gap-5 w-full">
            {/* Section Header */}
            <div className="flex flex-row items-center gap-1">
              <Icon name="cards" className="w-5 h-5 text-white" />
              <h3 className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                Free Packs
              </h3>
            </div>

            {/* Free Packs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 w-full">
              {freePacks.map((pack) => (
                <FreePackCard
                  key={pack.id}
                  freePack={pack}
                  onClaim={handleClaimFreePack}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <LiveOpensSidebar maxHeight={mainHeight > 0 ? mainHeight : undefined} />
    </div>

  );
}
