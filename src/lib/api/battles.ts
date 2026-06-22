import { apiClient } from "./client";
import { formatCurrency } from "@/lib/utils/numbers";
import { type PackItem } from "./packs";

export interface BattlePlayer {
  id: string;
  avatar: string;
  name?: string;
  betAmount?: string; // Player's bet amount (e.g., "$0", "$1250")
  // Backend participant info (present when seat is filled)
  participantId?: string;
  seatIndex?: number;
  teamIndex?: number | null;
  kind?: "HUMAN" | "BOT";
  eliminatedAtRound?: number | null;
}

export interface BattlePack {
  id: string;
  name: string;
  image: string;
  items?: PackItem[]; // Pack items for slot machine
}

// Helper function to generate sample pack items for battles
function generateSamplePackItems(): PackItem[] {
  const raw = [
    {
      image: "/assets/packs/cm1i9rzam0000doacmfzpn7zs_50195__KAiMKLj2r.webp",
      name: "2024 Rolls-Royce Phantom Base Sedan",
      price: "650000.00",
      probability: "0.002",
      description: "The 2024 Rolls-Royce Phantom Base Sedan in white is the epitome of luxury and sophistication.",
    },
    {
      image: "/assets/packs/cm1katjuu0000ycckqqx8njxh_7019720__SbmXzZlR2.webp",
      name: "2024 Rolls-Royce Cullinan AWD",
      price: "495000.00",
      probability: "0.005",
      description: "The 2024 Rolls-Royce Cullinan AWD is a pinnacle of luxury in the SUV market.",
    },
    {
      image: "/assets/packs/cm1iaq74i0000m0gzdkojelpz_3273620__IH8YMNjvg3.webp",
      name: "2021 Rolls Royce Black Badge Cullinan",
      price: "485000.00",
      probability: "0.005",
      description: "The 2021 Rolls-Royce Black Badge Cullinan is the ultimate expression of luxury and power.",
    },
    {
      image: "/assets/packs/cm1fbv1c30000hamsc7u15xrc_2672333__oi7zsv590j.webp",
      name: "Audemars Piguet Royal Oak Perpetual Calendar",
      price: "480000.00",
      probability: "0.002",
      description:
        "The Audemars Piguet Royal Oak Perpetual Calendar Blue Ceramic 41mm is an extraordinary timepiece.",
    },
    {
      image: "/assets/packs/cm1fexwix0000xxx58mbqr3j1_8522370__UM375YzhJ.webp",
      name: "Rolex Cosmograph Daytona Rainbow 40mm",
      price: "450000.00",
      probability: "0.002",
      description:
        "The Rolex Cosmograph Daytona 40mm in 18K Rose Gold features a striking black sapphire rainbow dial.",
    },
    {
      image: "/assets/packs/cm11p0xnf000rump5m321s5bi_4196214__efhvPil1j.webp",
      name: "Jaeger-LeCoultre AMVOX3 Tourbillon GMT",
      price: "100000.00",
      probability: "0.6",
      description: "The Jaeger-LeCoultre AMVOX3 Tourbillon GMT is part of the prestigious AMVOX series.",
    },
    {
      image: "/assets/packs/cm16wz6nn0000taqenw1ngvli_2268131__PVqR15bJs.webp",
      name: "Full Swing Golf Pro 2.0 Simulator",
      price: "68625.00",
      probability: "0.8",
      description: "The Full Swing Pro 2.0 Simulator offers a top-tier golf simulation experience.",
    },
    {
      image: "/assets/packs/clzc685ze01sn12jrm1dy9lui_3064082__Uf83_uc_i.webp",
      name: "Van Cleef & Arpels Pierre 18K Rose Gold Diamond",
      price: "42375.00",
      probability: "1",
      description: "The Pierre Arpels watch features a 38 mm 18K rose gold case adorned with diamonds.",
    },
    {
      image: "/assets/packs/cm1123ilt000180enqkz9g03k_2133196__umFhKgMKf.webp",
      name: "Rolex 1908 Platinum 39mm",
      price: "38000.00",
      probability: "1.5",
      description: "The Rolex 1908 is a sophisticated timepiece from the Perpetual collection.",
    },
    {
      image: "/assets/packs/clxvaik01017t14ixqgv0slw5_7901618__bfOvd0ose.webp",
      name: "WOLF 16 Piece Watch Winder Cabinet",
      price: "20000.00",
      probability: "3",
      description: "The WOLF 16 Piece Watch Winder Cabinet is a luxurious solution for watch enthusiasts.",
    },
    {
      image: "/assets/packs/cm111fqg60000h6q8ulryc4gh_186095__QIQz9Uzbc.webp",
      name: "Rolex Explorer II Stainless Steel 42mm",
      price: "12535.00",
      probability: "5",
      description: "The Rolex Explorer II Stainless Steel is a robust 42mm timepiece designed for adventure.",
    },
    {
      image: "/assets/packs/cm1l5iwov0000jvxa585ozrzj_4918386__nPnEFC59q.webp",
      name: "Goyard Alpin Backpack Goyardine Black",
      price: "11785.00",
      probability: "7",
      description: "The Goyard Alpin Backpack in Goyardine Black is a versatile luxury bag.",
    },
    {
      image: "/assets/packs/clxv9zscc02vay5rmfuw0wljb_1544724__d9qp4MeSw.webp",
      name: "WOLF The Den 4 Piece Watch Safe",
      price: "5000.00",
      probability: "10",
      description: "The WOLF The Den 4 Piece Safe is a sophisticated storage solution for watch collection.",
    },
    {
      image: "/assets/packs/clxv79obi00agp9cglpidaxvz_3887703__58GNTf3ys1.webp",
      name: "WOLF Heritage Jewelry Armoire Travel Case",
      price: "750.00",
      probability: "71.804",
      description: "The WOLF Heritage Jewelry Armoire in Black is a sophisticated storage solution.",
    },
  ];

  return raw.map((r, idx) => {
    const p = Number.parseFloat(r.probability);
    const probability = Number.isFinite(p) ? p : 0;
    return {
      id: `battle-sample-${idx}`,
      ...r,
      metadata: {
        probability,
        normalizedWeight: probability,
      },
    };
  });
}

export type BattleMode = "CLASSIC" | "SHARED" | "POINT_RUSH" | "JACKPOT" | "ELIMINATION";
export type BattleType = "solo" | "team";

export type JackpotTicketRange = { participantId: string; start: number; end: number };
export type JackpotMeta = {
  pot?: string;
  upsideDown?: boolean;
  ticket: number;
  ranges: JackpotTicketRange[];
  nonce?: number;
  clientSeeds?: string[];
  combinedClientSeed?: string;
};

// Solo mode battle configuration
export interface SoloBattleConfig {
  type: "solo";
  playerCount: 2 | 3 | 4 | 6; // Total number of players in solo mode
}

// Team mode battle configuration
export interface TeamBattleConfig {
  type: "team";
  teamCount: 2 | 3; // Number of teams (2 for 2vs2, 3 for 2vs2vs2)
  playersPerTeam: 2 | 3; // Players per team
  // playerCount is calculated as teamCount * playersPerTeam
}

export type BattleConfig = SoloBattleConfig | TeamBattleConfig;

export interface Battle {
  id: string;
  mode: BattleMode;
  battleType: BattleType; // "solo" or "team"
  packs: BattlePack[];
  packCount: number;
  cost: string;
  players: BattlePlayer[];
  createdByUserId?: string;
  winnerParticipantId?: string | null;
  winnerTeamIndex?: number | null;
  jackpotWinnerParticipantId?: string | null;
  fastBattle?: boolean;
  lastChance?: boolean;
  upsideDown?: boolean;
  countdownEndsAt?: string | null;
  roundsMeta?: Array<{ roundIndex: number; resolvedAt?: string | null }>;

  // For solo mode: playerCount is the total number of players (2, 3, 4, or 6)
  // For team mode: playerCount = teamCount * playersPerTeam
  playerCount: number;
  // Only present for team mode
  teamCount?: number; // Number of teams (2 for 2vs2, 3 for 2vs2vs2)
  playersPerTeam?: number; // Players per team (2 or 3)
  // Legacy field - kept for backward compatibility, equals playerCount
  maxPlayers: number;
  status: "waiting" | "in_progress" | "completed";
  unboxedValue?: string;
  createdAt: string;

  // Only present when fetched from battle detail endpoint
  resultsBySeat?: Record<number, Array<PackItem | null>>;
  jackpotMeta?: JackpotMeta | null;
}

export interface GetBattlesFilters {
  mode?: BattleMode | "All";
  sort?: "Price: Low to high" | "Price: High to low" | "Newest" | "Oldest";
  status?: "All" | "waiting" | "in_progress" | "completed";
  page?: number;
  limit?: number;
  offset?: number;
}

export interface BattlesPage {
  battles: Battle[];
  total: number;
  hasMore: boolean;
  limit: number;
  offset: number;
}

export interface BackendBattle {
  id: string;
  createdByUserId?: string;
  type: "SOLO" | "TEAM";
  mode: "CLASSIC" | "SHARED" | "POINT_RUSH" | "JACKPOT" | "ELIMINATION";
  status: "WAITING" | "IN_PROGRESS" | "COMPLETED" | "SETTLED" | "CANCELLED";
  maxPlayers: number;
  teamSize?: number | null;
  teamCount?: number | null;
  fastBattle?: boolean;
  lastChance?: boolean;
  upsideDown?: boolean;
  winnerParticipantId?: string | null;
  winnerTeamIndex?: number | null;
  jackpotWinnerParticipantId?: string | null;
  /** Winner total value (numeric string) for completed battles; set by backend. */
  unboxedValue?: string | null;
  metadata?: any;
  createdAt: string;
  participants: Array<{
    id: string;
    seatIndex: number;
    teamIndex?: number | null;
    kind: "HUMAN" | "BOT";
    botName?: string | null;
    eliminatedAtRound?: number | null;
    metadata?: any;
    user?: { id: string; username: string; avatar?: string | null } | null;
  }>;
  rounds: Array<{
    id: string;
    roundIndex: number;
    opensPerParticipant: number;
    resolvedAt?: string | null;
    pack: { id: string; name: string; imageUrl?: string | null; price: string };
  }>;
  rolls?: Array<{
    id: string;
    participantId: string;
    roundId: string;
    openIndex: number;
    value: string;
    packReward: {
      id: string;
      template?: { name?: string; value?: string; imageUrl?: string | null; description?: string | null } | null;
      metadata?: { probability?: number; normalizedWeight?: number };
    };
  }>;
};

function mapRollRewardToPackItem(packReward: any, valueFallback?: string): PackItem {
  const template = packReward?.template ?? {};
  const valueStr = template?.value?.toString?.() ?? valueFallback?.toString?.() ?? "0";
  const valueNum = Number.parseFloat(valueStr);
  const prob = packReward?.metadata?.probability ?? 0;
  const nw = packReward?.metadata?.normalizedWeight ?? prob;
  return {
    id: packReward?.id ?? "",
    image: template?.imageUrl ?? "",
    name: template?.name ?? "",
    price: Number.isFinite(valueNum) ? `$${formatCurrency(valueNum)}` : "$0.00",
    probability: "",
    description: template?.description ?? "",
    metadata: { probability: prob, normalizedWeight: nw },
    template: {
      imageUrl: template?.imageUrl ?? "",
      name: template?.name ?? "",
      value: valueStr,
      description: template?.description ?? "",
    },
  };
}

function mapBackendModeToFrontend(mode: BackendBattle["mode"]): BattleMode {
  if (mode === "SHARED") return "SHARED";
  if (mode === "JACKPOT") return "JACKPOT";
  if (mode === "ELIMINATION") return "ELIMINATION";
  return "CLASSIC";
}

function mapBackendStatusToFrontend(status: BackendBattle["status"]): Battle["status"] {
  if (status === "WAITING") return "waiting";
  if (status === "IN_PROGRESS") return "in_progress";
  return "completed";
}

export function mapBackendBattleToBattle(b: BackendBattle): Battle {
  const battleType: BattleType = b.type === "TEAM" ? "team" : "solo";

  const packs: BattlePack[] = (b.rounds || [])?.map((r) => ({
    id: r.pack.id,
    name: r.pack.name,
    image: r.pack.imageUrl || "/assets/images/pack1.webp",
    // Provide reel items so SlotMachine can render/spin; forced results will show real wins.
    items: generateSamplePackItems(),
  }));

  const perPlayerCost = (b.rounds || []).reduce((sum, r) => {
    const price = Number(r.pack.price);
    const opens = Number(r.opensPerParticipant ?? 1);
    return sum + (Number.isFinite(price) ? price * opens : 0);
  }, 0);

  const participantsBySeat = new Map((b.participants || []).map((p) => [p.seatIndex, p]));

  const players: BattlePlayer[] = Array.from({ length: b.maxPlayers }).map((_, seatIndex) => {
    const p = participantsBySeat.get(seatIndex);
    return {
      id: p?.user?.id || p?.id || `empty-${seatIndex}`,
      avatar: p?.user?.avatar || p?.metadata?.avatar || "/assets/avatar/dummy.png",
      name: p?.user?.username || p?.botName || (p?.kind === "BOT" ? "Bot" : undefined),
      betAmount: `$${Number.isFinite(perPlayerCost) ? formatCurrency(perPlayerCost) : "0.00"}`,
      participantId: p?.id,
      seatIndex,
      teamIndex: p?.teamIndex ?? null,
      kind: p?.kind,
      eliminatedAtRound: p?.eliminatedAtRound ?? null,
    };
  });

  // Build resultsBySeat when rolls are included (battle detail endpoint)
  const resultsBySeat: Record<number, PackItem[]> = {};
  if (Array.isArray(b.rolls) && b.rolls.length > 0) {
    const roundIndexById = new Map((b.rounds || []).map((r) => [r.id, r.roundIndex]));
    const seatByParticipantId = new Map((b.participants || []).map((p) => [p.id, p.seatIndex]));
    const roundCount = (b.rounds || []).length;

    for (let s = 0; s < b.maxPlayers; s += 1) resultsBySeat[s] = Array.from({ length: roundCount }).map(() => null as any);

    for (const roll of b.rolls) {
      const seatIndex = seatByParticipantId.get(roll.participantId);
      const roundIndex = roundIndexById.get(roll.roundId);
      if (seatIndex == null || roundIndex == null) continue;
      // For now assumes opensPerParticipant=1; if >1 we keep first openIndex.
      if (roll.openIndex !== 0) continue;
      resultsBySeat[seatIndex][roundIndex] = mapRollRewardToPackItem(roll.packReward, roll.value);
    }

    // Keep array positions aligned to rounds; BattleDetailPage indexes by round.
  }

  return {
    id: b.id,
    mode: mapBackendModeToFrontend(b.mode),
    battleType,
    packs,
    packCount: (b.rounds || []).length,
    cost: `$${Number.isFinite(perPlayerCost) ? formatCurrency(perPlayerCost) : "0.00"}`,
    players,
    createdByUserId: b.createdByUserId,
    fastBattle: Boolean(b.fastBattle),
    lastChance: Boolean(b.lastChance),
    upsideDown: Boolean(b.upsideDown),
    countdownEndsAt: typeof b.metadata?.countdownEndsAt === "string" ? b.metadata.countdownEndsAt : null,
    roundsMeta: (b.rounds || []).map((r) => ({ roundIndex: r.roundIndex, resolvedAt: (r as any).resolvedAt ?? null })),
    winnerParticipantId: b.winnerParticipantId ?? null,
    winnerTeamIndex: b.winnerTeamIndex ?? null,
    jackpotWinnerParticipantId: b.jackpotWinnerParticipantId ?? null,
    playerCount: b.maxPlayers,
    teamCount: battleType === "team" ? b.teamCount ?? undefined : undefined,
    playersPerTeam: battleType === "team" ? b.teamSize ?? undefined : undefined,
    maxPlayers: b.maxPlayers,
    status: mapBackendStatusToFrontend(b.status),
    createdAt: b.createdAt,
    unboxedValue: b.unboxedValue ?? undefined,
    resultsBySeat: Object.keys(resultsBySeat).length ? resultsBySeat : undefined,
    jackpotMeta: b?.metadata?.jackpot ?? null,
  };
}

/**
 * Get battle format string (e.g., "1vs1", "2vs2", "2vs2vs2", "1vs1vs1")
 */
export function getBattleFormat(battle: Battle): string {
  if (battle.battleType === "solo") {
    // Solo mode: just return player count format
    if (battle.playerCount === 2) return "1vs1";
    if (battle.playerCount === 3) return "1vs1vs1";
    if (battle.playerCount === 4) return "1vs1vs1vs1";
    if (battle.playerCount === 6) return "1vs1vs1vs1vs1vs1";
    return `${battle.playerCount} players`;
  } else {
    // Team mode: format as teamCount vs teamCount (vs teamCount)
    if (battle.teamCount === 2 && battle.playersPerTeam) {
      return `${battle.playersPerTeam}vs${battle.playersPerTeam}`;
    }
    if (battle.teamCount === 3 && battle.playersPerTeam) {
      return `${battle.playersPerTeam}vs${battle.playersPerTeam}vs${battle.playersPerTeam}`;
    }
    return `${battle.playerCount} players`;
  }
}

/**
 * Check if battle is team mode
 */
export function isTeamBattle(battle: Battle): boolean {
  return battle.battleType === "team";
}

/**
 * Check if battle is solo mode
 */
export function isSoloBattle(battle: Battle): boolean {
  return battle.battleType === "solo";
}

/**
 * Get battles with optional filters (returns array only; use getBattlesPage for pagination).
 */
export async function getBattles(filters?: GetBattlesFilters): Promise<Battle[]> {
  const page = await getBattlesPage({
    ...filters,
    limit: filters?.limit ?? 50,
    offset: filters?.offset ?? 0,
  });
  return page.battles;
}

/**
 * Get battles page with total/hasMore for pagination.
 */
export async function getBattlesPage(filters?: GetBattlesFilters): Promise<BattlesPage> {
  try {
    const params: Record<string, string | number> = {};
    if (filters?.limit != null) params.limit = filters.limit;
    if (filters?.offset != null) params.offset = filters.offset;
    if (filters?.status && filters.status !== "All") params.status = filters.status;

    const response = await apiClient.get<{
      battles: BackendBattle[];
      total?: number;
      hasMore?: boolean;
      limit?: number;
      offset?: number;
    }>("/battles", { params });

    const raw = response.data;
    const battles = (raw?.battles || []).map(mapBackendBattleToBattle);
    const total = typeof raw?.total === "number" ? raw.total : battles.length;
    const limit = typeof raw?.limit === "number" ? raw.limit : filters?.limit ?? 50;
    const offset = typeof raw?.offset === "number" ? raw.offset : filters?.offset ?? 0;
    const hasMore = typeof raw?.hasMore === "boolean" ? raw.hasMore : offset + battles.length < total;

    return { battles, total, hasMore, limit, offset };
  } catch (error: unknown) {
    console.error("Error fetching battles:", error);
    if (error instanceof AggregateError) {
      console.warn("Multiple errors occurred, returning empty battles list");
      return { battles: [], total: 0, hasMore: false, limit: filters?.limit ?? 50, offset: filters?.offset ?? 0 };
    }
    console.warn("Unknown error occurred, returning empty battles list");
    return { battles: [], total: 0, hasMore: false, limit: filters?.limit ?? 50, offset: filters?.offset ?? 0 };
  }
}

/**
 * Get a single battle by ID
 */
export async function getBattleById(id: string): Promise<Battle | null> {
  try {
    const response = await apiClient.get<{ battle: BackendBattle }>(`/battles/${id}`);
    if (!response.data.battle) return null;
    return mapBackendBattleToBattle(response.data.battle);
  } catch (error: unknown) {
    console.error("Error fetching battle:", error);
    return null;
  }
}

export type CreateBattleRequest = {
  type: "SOLO" | "TEAM";
  mode: "CLASSIC" | "SHARED" | "POINT_RUSH" | "JACKPOT" | "ELIMINATION";
  maxPlayers: number;
  teamSize?: number | null;
  teamCount?: number | null;
  fastBattle?: boolean;
  lastChance?: boolean;
  upsideDown?: boolean;
  rounds: Array<{ packId: string; opensPerParticipant?: number }>;
};

export async function createBattle(input: CreateBattleRequest): Promise<{ id: string }> {
  const response = await apiClient.post<{ battle: { id: string } }>(`/battles`, input);
  return response.data.battle;
}

export async function joinBattle(battleId: string): Promise<{
  participant: {
    id: string;
    battleId: string;
    kind: "HUMAN";
    userId: string;
    seatIndex: number;
    teamIndex?: number | null;
    clientSeed?: string | null;
    totalValue: string;
    points: number;
  };
}> {
  const response = await apiClient.post<{ participant: any }>(`/battles/${battleId}/join`);
  return response.data as any;
}

export async function inviteBot(battleId: string, seatIndex: number): Promise<{
  bot: {
    id: string;
    battleId: string;
    kind: "BOT";
    botName?: string | null;
    seatIndex: number;
    teamIndex?: number | null;
  };
}> {
  const response = await apiClient.post<{ bot: any }>(`/battles/${battleId}/invite-bot`, { seatIndex });
  return response.data as any;
}
