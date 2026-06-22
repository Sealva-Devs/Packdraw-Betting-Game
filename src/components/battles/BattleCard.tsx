"use client";

import { type Battle } from "@/lib/api/battles";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { Image } from "@heroui/react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import ActionButton from "../ui/ActionButton";
import { formatPriceDisplay } from "@/lib/utils/format";
import type { PackItem } from "@/lib/api/packs";

interface BattleCardProps {
  battle: Battle;
}

const getModeColor = (mode: Battle["mode"]) => {
  switch (mode) {
    case "SHARED":
      return "#3C8DFF";
    case "CLASSIC":
      return "#555F71";
    case "JACKPOT":
      return "#7A4FFF";
    case "ELIMINATION":
      return "#F5C542";
    default:
      return "#555F71";
  }
};

const getModeTextColor = (mode: Battle["mode"]) => {
  switch (mode) {
    case "SHARED":
      return "text-[#3C8DFF]";
    case "CLASSIC":
      return "text-[#555F71]";
    case "JACKPOT":
      return "text-[#7A4FFF]";
    case "ELIMINATION":
      return "text-[#F5C542]";
    default:
      return "text-[#555F71]";
  }
};

function parsePriceToNumber(priceStr: string): number {
  const n = parseFloat(String(priceStr).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

/** Total unboxed value for winner(s); null if not completed or no data. */
function getUnboxedDisplay(battle: Battle): string | null {
  if (battle.status !== "completed") return null;
  if (battle.unboxedValue != null && battle.unboxedValue !== "") {
    const val = battle.unboxedValue.startsWith("$")
      ? battle.unboxedValue
      : `$${formatPriceDisplay(battle.unboxedValue)}`;
    return `Unboxed: ${val}`;
  }
  const resultsBySeat = battle.resultsBySeat;
  if (!resultsBySeat || Object.keys(resultsBySeat).length === 0) return null;

  let winnerSeats: number[] = [];
  if (battle.winnerTeamIndex != null) {
    winnerSeats = (battle.players ?? [])
      .map((p) => p.teamIndex === battle.winnerTeamIndex ? p.seatIndex : undefined)
      .filter((s): s is number => typeof s === "number");
  } else {
    const winnerId = battle.jackpotWinnerParticipantId ?? battle.winnerParticipantId;
    if (winnerId == null) return null;
    const idx = battle.players?.findIndex((p) => p.participantId === winnerId) ?? -1;
    if (idx >= 0 && battle.players?.[idx]?.seatIndex != null) winnerSeats = [battle.players[idx].seatIndex!];
    else if (idx >= 0) winnerSeats = [idx];
  }
  if (winnerSeats.length === 0) return null;

  let total = 0;
  for (const seat of winnerSeats) {
    const items = resultsBySeat[seat];
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      if (item && typeof (item as PackItem).price === "string")
        total += parsePriceToNumber((item as PackItem).price);
    }
  }
  return `Unboxed: $${formatPriceDisplay(total)}`;
}

export default function BattleCard({ battle }: BattleCardProps) {

  const { user } = useAuthStore();
  const modeColor = getModeColor(battle.mode);
  const modeTextColor = getModeTextColor(battle.mode);
  const isCompleted = battle.status === "completed";
  const isWaiting = battle.status === "waiting";
  const isPlayerInBattle = !!user?.id && battle.players.some((p) => p.id === user.id);
  const statusText = battle.status;
  const displayText = getUnboxedDisplay(battle) ?? statusText;

  const actionLabel = isCompleted ? "View Battle" : isPlayerInBattle ? "Open Battle" : "Join Battle";

  return (
    <>
      {/* Mobile Version */}
      <div
        className="w-full rounded-[10px] relative overflow-hidden p-2 md:hidden flex flex-col items-center justify-center py-4 gap-3"
        style={{
          background: `linear-gradient(to right, ${modeColor}5A 0%, ${modeColor}5A 20%, var(--background-elevated) 50%, var(--background-elevated) 100%)`
        }}
      >
        <span
          className="text-xs leading-[13px] tracking-[-0.02em] font-semibold"
          style={{ color: modeColor }}
        >
          {battle.mode}
        </span>
        
        {/* Players */}
        <div className="flex flex-row items-center gap-1">
          {battle.players?.map((player, i) => (
            <Image
              key={player.id}
              src={player.avatar || "/assets/avatar/avatar (1).png"}
              alt={player.name || `Player ${i + 1}`}
              width={24}
              height={24}
              className="shrink-0 rounded-full"
            />
          ))}
          {battle.players?.length < battle.playerCount && (
            <>
              <span className="text-xs leading-[13px] tracking-[-0.02em] font-semibold text-[#555F71] mx-1">
                VS
              </span>
              {battle.players?.map(
                (player, index) => (
                  <div
                    key={player.id}
                    className="w-6 h-6 bg-[#06080B] border border-[rgba(63,71,84,0.24)] rounded-full flex items-center justify-center"
                  >
                    <Image src={player.avatar || "/assets/avatar/dummy.png"} alt={player.name || `Player ${index + 1}`} width={24} height={24} className="shrink-0 rounded-full" />
                  </div>
                )
              )}
            </>
          )}
        </div>

        {/* Cost */}
        <div className="flex flex-col items-start gap-2">
          <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
            Cost: {battle.cost}
          </span>
        </div>

        {/* Packs Container */}
        <div className="bg-background-sunken border border-[rgba(63,71,84,0.24)] rounded-md relative flex px-2 max-w-full py-1">
          <div className="flex flex-row items-center gap-2 overflow-x-auto scrollbar-hide">
            {battle.packs?.map((pack, i) => (
              <div key={i} className="w-[60px] relative shrink-0">
                <Image src={pack.image} alt={pack.name} width={60} height={96} />
              </div>
            ))}
          </div>
        </div>

        {/* Status / Unboxed value */}
        <div>
          <span className="uppercase leading-[15px] tracking-[-0.02em] font-medium text-white">
            {displayText}
          </span>
        </div>

        {/* Action Button */}
        <div>
          <Link href={`/battles/${battle.id}`}>
              <ActionButton
                color={isCompleted ? "secondary" : "primary"}
                onClick={() => {}}
                noShadow
              >
                {!isCompleted && <Icon name="adventure" className="w-4 h-4" isActive />}
                {actionLabel}
              </ActionButton>
            </Link>
        </div>
      </div>

      {/* Desktop Version */}
      <div
        className={cn(
          "grid-cols-12 w-full h-[160px] rounded-[10px] relative overflow-hidden p-2 hidden md:grid"
        )}
        style={{
          background: `linear-gradient(to right, ${modeColor} 0%, ${modeColor} 20%, var(--background-elevated) 50%, var(--background-elevated) 100%)`
        }}
      >
        {/* Packs Section */}
        <div className="col-span-7 h-[144px] bg-background-sunken border border-[rgba(63,71,84,0.24)] rounded-md relative items-center flex px-2 mr-3">
          <div className="h-[128px] flex flex-row items-center gap-2 overflow-x-auto scrollbar-hide">
            {battle.packs?.map((pack, i) => (
              <div key={i} className="w-[80px] h-[128px] relative shrink-0">
                <Image src={pack.image} alt={pack.name} width={80} height={128} />
              </div>
            ))}
          </div>
          
          {/* Pack Count Badge */}
          <div className="absolute z-10 w-9 h-6 right-2 top-1 flex flex-row justify-center items-center gap-1 px-1.5 py-1 bg-background-elevated border border-[rgba(63,71,84,0.24)] rounded-full">
            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
              {battle.packCount}
            </span>
            <Icon name="cards" className="w-4 h-4" />
          </div>
        </div>

        {/* Info Section */}
        <div className="col-span-5 h-full flex flex-col items-start justify-end gap-4 relative p-2">
          {/* Mode Label */}
          <span
            className="text-xs leading-[13px] tracking-[-0.02em] font-semibold"
            style={{ color: modeColor }}
          >
            {battle.mode}
          </span>

          {/* Players */}
          <div className="flex flex-row items-center gap-1">
            {battle.players?.map((player, i) => (
              <Image
                key={player.id}
                src={player.avatar || "/assets/avatar/avatar (1).png"}
                alt={player.name || `Player ${i + 1}`}
                width={24}
                height={24}
                className="shrink-0 rounded-full"
              />
            ))}
            {battle.players?.length < battle.playerCount && (
              <>
                <span className="text-xs leading-[13px] tracking-[-0.02em] font-semibold text-text-muted mx-1">
                  VS
                </span>
                {Array.from({ length: battle.playerCount - battle.players.length }).map(
                  (_, index) => (
                    <div
                      key={`placeholder-${index}`}
                      className="w-6 h-6 bg-[#06080B] border border-[rgba(63,71,84,0.24)] rounded-full flex items-center justify-center"
                    >
                      <span className="text-xs leading-[13px] tracking-[-0.02em] font-semibold text-[#555F71]">
                        ?
                      </span>
                    </div>
                  )
                )}
              </>
            )}
          </div>

          {/* Cost */}
          <div className="flex flex-col items-start gap-2">
            <div className="flex flex-col items-start gap-2 w-[70px]">
              <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white whitespace-nowrap">
                Cost: {battle.cost}
              </span>
            </div>
          </div>

          {/* Status / Unboxed value - Absolute positioned */}
          <div className="absolute uppercase right-0 top-0 leading-[15px] tracking-[-0.02em] font-medium text-text-muted">
            {displayText}
          </div>

          {/* Action Button - Absolute positioned */}
          <div className="absolute right-0 bottom-0">
            <Link href={`/battles/${battle.id}`}>
              <ActionButton
                color={isCompleted ? "secondary" : "primary"}
                onClick={() => {}}
                noShadow
              >
                {!isCompleted && <Icon name="adventure" className="w-4 h-4" isActive />}
                {actionLabel}
              </ActionButton>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
