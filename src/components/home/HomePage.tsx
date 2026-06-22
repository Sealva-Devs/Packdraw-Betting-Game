"use client";

import WelcomeSection from "./WelcomeSection";
import NewPacksSection from "./NewPacksSection";
import BattleHighlightsSection from "./BattleHighlightsSection";
import UpgraderHighlightsSection from "./UpgraderHighlightsSection";
import HowItWorksSection from "./HowItWorksSection";
import FAQsSection from "./FAQsSection";
import LiveOpensSidebar from "./LiveOpensSidebar";
import { useMeasuredHeight } from "@/hooks/useMeasuredHeight";

export default function HomePage() {
  const [mainRef, mainHeight] = useMeasuredHeight();

  return (
    <div className="flex flex-row items-start gap-1 px-0 py-8 sm:pt-10 sm:pb-[60px] w-full max-w-7xl mx-auto">
      {/* Main Content */}
      <div ref={mainRef} className="flex flex-col flex-1 items-start gap-[50px] px-4 w-0">
        <WelcomeSection />
        <NewPacksSection />
        <BattleHighlightsSection />
        <UpgraderHighlightsSection />
        <HowItWorksSection />
        <FAQsSection />
      </div>

      {/* Sidebar - max height matches main content; Live Opens section fills remainder and scrolls */}
      <LiveOpensSidebar maxHeight={mainHeight > 0 ? mainHeight : undefined} />
    </div>
  );
}
