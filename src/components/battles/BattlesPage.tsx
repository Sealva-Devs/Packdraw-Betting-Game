"use client";

import { useMemo, useState, useEffect } from "react";
import FilterButton from "@/components/packs/FilterButton";
import BattleCard from "./BattleCard";
import { Icon } from "@/components/ui/Icon";
import { getBattles, getBattleById, type Battle } from "@/lib/api/battles";
// NOTE: Use router.push instead of nesting <button> inside <a> (Link),
// which can trigger hard navigations / hydration glitches in some browsers.
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { useModalStore } from "@/store/modal.store";
import { useWebSocket } from "@/lib/websocket";
import { cleanNumber } from "@/lib/utils/numbers";
import { Button } from "@heroui/react";
import ActionButton from "../ui/ActionButton";


const TEN_MIN_MS = 10 * 60 * 1000;

function parseMoney(value?: string): number {
  if (!value) return 0;
  const n = Number.parseFloat(String(value).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? cleanNumber(n, 2) : 0;
}

function getBattleCompletionTimeMs(battle: Battle): number | null {
  const resolved = (battle.roundsMeta || [])
    .map((r) => (typeof r.resolvedAt === "string" ? Date.parse(r.resolvedAt) : Number.NaN))
    .filter((x) => Number.isFinite(x));
  if (resolved.length > 0) return Math.max(...resolved);
  const created = Date.parse(battle.createdAt);
  return Number.isFinite(created) ? created : null;
}

function mapUiFilterToMode(filterBy: string): Battle["mode"] | "All" {
  if (filterBy === "All") return "All";
  if (filterBy === "SHARE MODE") return "SHARED";
  if (filterBy === "NORMAL MODE") return "CLASSIC";
  if (filterBy === "JACKPOT") return "JACKPOT";
  if (filterBy === "ELIMINATION") return "ELIMINATION";
  return "All";
}

export default function BattlesPage() {
  const [battles, setBattles] = useState<Battle[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("Newest");
  const [filterBy, setFilterBy] = useState("All");
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { open } = useModalStore();

  // Always fetch on the client (same pattern as home page Battle Highlights).
  // Server-side fetch fails in production when the Node server can't reach the API.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getBattles()
      .then((data) => {
        if (!cancelled) setBattles(data);
      })
      .catch(() => { })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Real-time: when any user creates a battle, backend emits battle:new to all clients; add it to the list.
  useWebSocket({
    onBattleNew: (data) => {
      const id = (data?.battle as { id?: string } | null)?.id;
      if (!id) return;
      getBattleById(id)
        .then((battle) => {
          if (!battle) return;
          setBattles((prev) => (prev.some((b) => b.id === battle.id) ? prev : [battle, ...prev]));
        })
        .catch(() => {});
    },
  });

  const visibleBattles = useMemo(() => {
    const now = Date.now();
    const modeFilter = mapUiFilterToMode(filterBy);

    // Base visibility:
    // - Always show waiting/in_progress
    // - Show completed only if completed within last 10 minutes
    const base = (battles || []).filter((b) => {
      if (b.status === "waiting" || b.status === "in_progress") return true;
      if (b.status !== "completed") return false;
      const completedAtMs = getBattleCompletionTimeMs(b);
      if (completedAtMs == null) return false;
      return now - completedAtMs <= TEN_MIN_MS;
    });

    const filtered = base.filter((b) => (modeFilter === "All" ? true : b.mode === modeFilter));

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      const aPrice = parseMoney(a.cost);
      const bPrice = parseMoney(b.cost);
      const aTime = a.status === "completed" ? (getBattleCompletionTimeMs(a) ?? 0) : Date.parse(a.createdAt) || 0;
      const bTime = b.status === "completed" ? (getBattleCompletionTimeMs(b) ?? 0) : Date.parse(b.createdAt) || 0;

      if (sortBy === "Price: Low to high") return aPrice - bPrice;
      if (sortBy === "Price: High to low") return bPrice - aPrice;
      if (sortBy === "Oldest") return aTime - bTime;
      if (sortBy === "Mode: A to Z") return String(a.mode).localeCompare(String(b.mode));
      if (sortBy === "Mode: Z to A") return String(b.mode).localeCompare(String(a.mode));
      // Newest (default)
      return bTime - aTime;
    });

    return sorted;
  }, [battles, filterBy, sortBy]);

  return (
    <div className="flex flex-col items-center gap-5 w-full px-4 py-4 sm:py-5">
      <div className="flex flex-col items-center gap-5 w-full max-w-4xl ">
        {/* Filters and Create Battle */}
        <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-2 w-full">
          {/* Filters */}
          <div className="flex flex-row items-center gap-2 w-full sm:w-auto">
            <FilterButton
              icon="sort"
              label={sortBy}
              defaultOption="Newest"
              options={[
                "Newest",
                "Oldest",
                "Price: Low to high",
                "Price: High to low",
                "Mode: A to Z",
                "Mode: Z to A",
              ]}
              value={sortBy}
              onChange={setSortBy}
            />
            <FilterButton
              icon="filter-horizontal"
              label={filterBy}
              defaultOption="All"
              options={["All", "SHARE MODE", "NORMAL MODE", "JACKPOT", "ELIMINATION"]}
              value={filterBy}
              onChange={setFilterBy}
            />
          </div>

          {/* Create Battle Button */}
          {isAuthenticated ? (
            <ActionButton onClick={() => router.push("/create-battle")}>
              <Icon name="adventure" className="w-4 h-4 mr-1" isActive />
              <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium">
                Create Battle
              </span>
            </ActionButton>
          ) : (
            <ActionButton onClick={() => open("login")}>
              <Icon name="adventure" className="w-4 h-4 mr-1" isActive />
              <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium">
                Create Battle
              </span>
            </ActionButton>
          )}
        </div>

        {/* Battles List */}
        <div className="flex flex-col items-center gap-5 w-full">
          {loading ? (
            <div className="text-white text-center py-10">
              <p className="text-lg">Loading battles…</p>
              <p className="text-sm text-[#555F71] mt-2">Please wait</p>
            </div>
          ) : visibleBattles && visibleBattles.length > 0 ? (
            visibleBattles.map((battle) => (
              <BattleCard key={battle.id} battle={battle} />
            ))
          ) : (
            <div className="text-white text-center py-10">
              <p className="text-lg">No battles available</p>
              <p className="text-sm text-[#555F71] mt-2">Check back later for new battles</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
