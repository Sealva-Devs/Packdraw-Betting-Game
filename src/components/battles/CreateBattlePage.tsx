"use client";

import { useState, useMemo, useEffect } from "react";
import { Button, Button as HerouiButton, Switch, Tooltip } from "@heroui/react";
import { addToast } from "@/lib/toast";
import { Icon } from "@/components/ui/Icon";
import { Image } from "@heroui/react";
import PackSelectorModal from "@/components/packs/PackSelectorModal";
import { type PackDetails } from "@/lib/api/packs";
import { createBattle } from "@/lib/api/battles";
import { getWalletBalance } from "@/lib/api/wallet";
import { cleanNumber, formatCurrency } from "@/lib/utils/numbers";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { useModalStore } from "@/store/modal.store";

type BattleType = "solo" | "team";
type PlayerCount = "2v2" | "3v3" | "2v2v2" | "2" | "3" | "4" | "6";
type GameMode = "classic" | "share" | "jackpot" | "elimination";

interface GameModeOption {
  id: GameMode;
  name: string;
  icon: string;
  color: string;
  description: string;
}

const gameModes: GameModeOption[] = [
  {
    id: "classic",
    name: "Classic",
    icon: "classic",
    color: "#555F71",
    description: "",
  },
  {
    id: "share",
    name: "Share",
    icon: "share",
    color: "#3C8DFF",
    description: "",
  },
  {
    id: "jackpot",
    name: "Jackpot",
    icon: "jackpot",
    color: "#7A4FFF",
    description: "",
  },
  {
    id: "elimination",
    name: "Elimination",
    icon: "elimination",
    color: "#F5C542",
    description: "",
  },
];

export function CreateBattlePage() {
  const router = useRouter();
  const MAX_PACKS = 20;
  const { isAuthenticated, hasHydrated } = useAuthStore();
  const { open } = useModalStore();
  const [battleType, setBattleType] = useState<BattleType>("solo");
  const [playerCount, setPlayerCount] = useState<PlayerCount>("2v2");
  const [gameMode, setGameMode] = useState<GameMode>("classic");
  const [fastBattle, setFastBattle] = useState(false);
  const [lastChance, setLastChance] = useState(false);
  const [upsideDown, setUpsideDown] = useState(false);
  const [selectedPacks, setSelectedPacks] = useState<PackDetails[]>([]);
  const [isPackModalOpen, setIsPackModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Prefill battle creation from BattleDetailPage "Recreate" action
  useEffect(() => {
    const stored = localStorage.getItem("recreateBattleConfig");
    if (!stored) return;

    try {
      const config = JSON.parse(stored);

      if (config?.battleType === "solo" || config?.battleType === "team") {
        setBattleType(config.battleType);
      }

      if (["classic", "share", "jackpot", "elimination"].includes(config?.gameMode)) {
        setGameMode(config.gameMode);
      }

      if (["2", "3", "4", "6", "2v2", "3v3", "2v2v2"].includes(config?.playerCount)) {
        setPlayerCount(config.playerCount);
      }

      setFastBattle(Boolean(config?.fastBattle));
      setLastChance(Boolean(config?.lastChance));
      setUpsideDown(Boolean(config?.upsideDown));

      if (Array.isArray(config?.packs) && config.packs.length > 0) {
        setSelectedPacks(config.packs.slice(0, MAX_PACKS));
      }

      localStorage.removeItem("recreateBattleConfig");
    } catch (e) {
      console.error("Failed to parse recreateBattleConfig:", e);
      localStorage.removeItem("recreateBattleConfig");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calculatePlayers = () => {
    if (playerCount === "2v2") return 4;
    if (playerCount === "3v3") return 6;
    if (playerCount === "2v2v2") return 6;
    return Number(playerCount);
  };

  const selectedGameMode = gameModes.find((mode) => mode.id === gameMode);

  // Calculate total cost from selected packs
  const totalCost = useMemo(() => {
    return selectedPacks.reduce((sum, pack) => {
      const price = cleanNumber(parseFloat(pack.price.replace("$", "").replace(",", "")), 2);
      return sum + (Number.isFinite(price) ? price : 0);
    }, 0);
  }, [selectedPacks]);

  const handlePackModalClose = () => {
    setIsPackModalOpen(false);
  };

  const handleUpdateSelectedPacks = (packs: PackDetails[]) => {
    // Enforce max pack limit even if the modal races async updates.
    setSelectedPacks(packs.slice(0, MAX_PACKS));
  };

  useEffect(() => {
    const soloCounts: PlayerCount[] = ["2", "3", "4", "6"];
    const teamCounts: PlayerCount[] = ["2v2", "3v3", "2v2v2"];

    if (battleType === "solo") {
      if (!soloCounts.includes(playerCount)) setPlayerCount("2");
    } else {
      if (!teamCounts.includes(playerCount)) setPlayerCount("2v2");
    }
  }, [battleType, playerCount]);

  // Auth gate: redirect unauthenticated users to battles (don't open modal so returning doesn't pop it)
  useEffect(() => {
    if (!hasHydrated) return;
    if (isAuthenticated) return;
    router.push("/battles");
  }, [hasHydrated, isAuthenticated, router]);

  // Share mode is only available for solo battles
  useEffect(() => {
    if (battleType === "team" && gameMode === "share") {
      setGameMode("classic");
    }
    if (gameMode === "elimination" || gameMode === "share") {
      setLastChance(false)
    }
    if (gameMode === "share") {
      setUpsideDown(false)
    }
  }, [battleType, gameMode]);

  const availableGameModes = useMemo(() => {
    if (battleType === "team") return gameModes.filter((m) => m.id !== "share");
    return gameModes;
  }, [battleType]);

  useEffect(() => {
    if (gameMode === "elimination") {
      setLastChance(false);
    }
  }, [totalCost, lastChance])

  const handleCreateBattle = async () => {
    if (isCreating) return;
    if (!isAuthenticated) {
      open("login");
      return;
    }

    if (selectedPacks.length === 0) {
      addToast({
        title: "Please select at least one pack.",
        color: "danger",
      })
      return;
    }

    if (selectedPacks.length > MAX_PACKS) {
      addToast({
        title: `You can select a maximum of ${MAX_PACKS} packs.`,
        color: "danger",
      })
      return;
    }

    if (battleType === "team" && gameMode === "share") {
      addToast({
        title: "Share mode is only available for solo battles.",
        color: "danger",
      })
      return;
    }

    if (lastChance && gameMode !== "classic") {
      addToast({
        title: "Last Chance is only supported with Classic mode.",
        color: "danger",
      })
      return;
    }

    // Validate user has sufficient balance
    try {
      const { balance } = await getWalletBalance();
      const balanceNum = cleanNumber(parseFloat(balance ?? "0"), 2);
      if (!Number.isFinite(balanceNum) || balanceNum < totalCost) {
        addToast({
          title: "Insufficient balance",
          description: `Your balance ($${formatCurrency(balanceNum)}) is less than the battle cost ($${formatCurrency(totalCost)}). Please add funds and try again.`,
          color: "danger",
        });
        return;
      }
    } catch (e) {
      addToast({
        title: "Could not verify balance",
        description: "Please try again.",
        color: "danger",
      });
      return;
    }

    const maxPlayers = calculatePlayers();

    let type: "SOLO" | "TEAM" = battleType === "team" ? "TEAM" : "SOLO";
    let mode: "CLASSIC" | "SHARED" | "POINT_RUSH" | "JACKPOT" | "ELIMINATION" = "CLASSIC";
    if (gameMode === "classic") mode = "CLASSIC";
    if (gameMode === "share") mode = "SHARED";
    if (gameMode === "jackpot") mode = "JACKPOT";
    if (gameMode === "elimination") mode = "ELIMINATION";

    let teamSize: number | null = null;
    let teamCount: number | null = null;
    if (type === "TEAM") {
      if (playerCount === "2v2") {
        teamSize = 2;
        teamCount = 2;
      } else if (playerCount === "3v3") {
        teamSize = 3;
        teamCount = 2;
      } else if (playerCount === "2v2v2") {
        teamSize = 2;
        teamCount = 3;
      }
    }

    const rounds = selectedPacks.map((p) => ({ packId: p.id, opensPerParticipant: 1 }));

    setIsCreating(true);
    try {
      const created = await createBattle({
        type,
        mode,
        maxPlayers,
        teamSize,
        teamCount,
        fastBattle,
        lastChance,
        upsideDown,
        rounds,
      });
      router.push(`/battles/${created.id}`);
    } catch (e: any) {
      const message =
        e?.response?.data?.error?.message ||
        e?.response?.data?.message ||
        e?.message ||
        "Failed to create battle. Please try again.";
      addToast({
        title: "Error creating battle",
        description: message,
        color: "danger",
      })
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center w-full pt-20 pb-10 min-h-screen px-4 md:px-0 max-w-4xl mx-auto">
      {/* Loading overlay while creating battle */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-[rgba(30,35,42,0.95)] border border-[rgba(63,71,84,0.24)] px-8 py-6 shadow-xl">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#003E82] border-t-transparent" />
            <p className="text-sm font-medium text-white">Creating battle...</p>
            <p className="text-xs text-[#555F71]">Please wait</p>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-row justify-between items-center w-full h-8 mb-8">
        <h1 className="text-xl leading-[22px] tracking-[-0.02em] font-medium text-white">
          Create a battle
        </h1>
        <HerouiButton
          className="bg-[#003E82] rounded-full px-3 py-0.5 h-8"
          isDisabled={isCreating}
          isLoading={isCreating}
          onPress={handleCreateBattle}
        >
          <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
            Create Battle for ${formatCurrency(totalCost)}
          </span>
        </HerouiButton>
      </div>

      {/* Battle Type Selection */}
      <div className="flex flex-row items-center gap-2 mb-8">
        <HerouiButton
          onPress={() => setBattleType("solo")}
          className={`flex flex-row items-center px-3 py-0.5 gap-1 h-8 rounded-full ${battleType === "solo"
            ? "bg-[#003E82]"
            : "bg-transparent"
            }`}
        >
          <Icon name="user" className="w-5 h-5 shrink-0" isActive={battleType === "solo"} />
          <span className={`text-sm leading-[15px] tracking-[-0.02em] font-medium ${battleType === "solo" ? "text-white" : "text-[#555F71]"
            }`}>
            Solo battle
          </span>
        </HerouiButton>
        <HerouiButton
          onPress={() => setBattleType("team")}
          className={`flex flex-row items-center px-3 py-0.5 gap-1 h-8 rounded-full ${battleType === "team"
            ? "bg-[rgba(63,71,84,0.24)] border border-[rgba(63,71,84,0.24)]"
            : "bg-transparent"
            }`}
        >
          <Icon name="user-group" className="w-5 h-5 shrink-0" isActive={battleType === "team"} />
          <span className={`text-sm leading-[15px] tracking-[-0.02em] font-medium ${battleType === "team" ? "text-white" : "text-[#555F71]"
            }`}>
            Team Battles
          </span>
        </HerouiButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-16 gap-6 w-full">
        <div className="flex flex-col gap-5 md:col-span-12">
          {/* Main Form Card */}
          <div className="flex-1 bg-[#10151D] rounded-[10px] p-5">
            <div className="flex flex-col gap-10">
              {/* Players Number Section */}
              <div className="flex flex-col gap-6">
                <label className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                  Players number
                </label>
                {battleType === "solo" ?
                  <div className="flex flex-row items-center gap-2">
                    {(["2", "3", "4", "6"] as PlayerCount[]).map((count) => (
                      <HerouiButton
                        key={count}
                        onPress={() => setPlayerCount(count)}
                        className={`flex flex-col justify-center items-center p-2.5 w-[60px] h-[60px] rounded-full ${playerCount === count
                          ? "bg-[rgba(63,71,84,0.24)] border border-[rgba(63,71,84,0.24)]"
                          : "bg-transparent"
                          }`}
                      >
                        <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                          {count}
                        </span>
                      </HerouiButton>
                    ))}
                  </div>
                  :
                  <div className="flex flex-row items-center gap-2">
                    {(["2v2", "3v3", "2v2v2"] as PlayerCount[]).map((count) => (
                      <HerouiButton
                        key={count}
                        onPress={() => setPlayerCount(count)}
                        className={`flex flex-col justify-center items-center p-2.5 gap-2.5 w-[60px] h-[60px] rounded-full ${playerCount === count
                          ? "bg-[rgba(63,71,84,0.24)] border border-[rgba(63,71,84,0.24)]"
                          : "bg-transparent"
                          }`}
                      >
                        <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                          {count}
                        </span>
                      </HerouiButton>
                    ))}
                  </div>
                }
              </div>

              {/* Game Mode Section */}
              <div className="flex flex-col gap-6">
                <label className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                  Game mode
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 flex-wrap">
                  {availableGameModes.map((mode) => {
                    const isSelected = gameMode === mode.id;
                    const getBgColor = () => {
                      if (!isSelected) return "rgba(63,71,84,0.24)";
                      if (mode.color === "#555F71") return "rgba(63,71,84,0.08)";
                      if (mode.color === "#3C8DFF") return "rgba(60,141,255,0.08)";
                      if (mode.color === "#7A4FFF") return "rgba(122,79,255,0.08)";
                      return "rgba(245,197,66,0.08)";
                    };

                    return (
                      <button
                        key={mode.id}
                        onClick={() => setGameMode(mode.id)}
                        className={`flex flex-col justify-between items-start p-3 gap-6 aspect-square rounded-[10px] transition-all ${!isSelected ? "opacity-80" : ""
                          }`}
                        style={{
                          backgroundColor: getBgColor(),
                          border: isSelected ? `2px solid ${mode.color}` : "1px solid #555F71",
                        }}
                      >
                        <div className="w-1/2 aspect-square mx-auto">
                          <Icon name={mode.icon} className="w-full h-full" isActive={isSelected} />
                        </div>
                        <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white mx-auto">
                          {mode.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {selectedGameMode?.description && (
                  <p className="text-sm leading-[140%] tracking-[-0.02em] font-medium text-[#555F71]">
                    {selectedGameMode.description}
                  </p>
                )}
              </div>

              {/* Options Section */}
              <div className="flex flex-col gap-6">
                <label className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                  Options
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-wrap">
                  {/* Fast Battle */}
                  <div className="flex flex-col justify-between items-start p-3 gap-6  h-[129px] bg-[rgba(63,71,84,0.12)] rounded-[10px]">
                    <div className="flex flex-row justify-between items-center w-full">
                      <Icon name="zap" className="w-7 h-7" isActive={fastBattle} />
                      <Switch
                        isSelected={fastBattle}
                        onValueChange={setFastBattle}
                        classNames={{
                          base: "w-[45px] h-6",
                          wrapper: "bg-[#06080B] border border-[rgba(63,71,84,0.24)] rounded-[75px]",
                          thumb: "w-[21px] h-[21px] ",
                        }}
                      />
                    </div>
                    <div className="flex flex-row items-end gap-2 mx-auto">
                      <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                        Fast Battle
                      </span>
                      <Tooltip placement="bottom" offset={8} className="capitalize" color={`default`} content=
                        {`When enabled, the battle progresses more quickly with reduced animation delays`}>
                        <Icon name="information-circle" className="w-4 h-4 cursor-pointer" />
                      </Tooltip>
                    </div>
                  </div>

                  {/* Last Chance */}
                  <div className="flex flex-col justify-between items-start p-3 gap-6  h-[129px] bg-[rgba(63,71,84,0.12)] rounded-[10px]">
                    <div className="flex flex-row justify-between items-center w-full">
                      <Icon name="danger" className="w-7 h-7" isActive={lastChance} />
                      <Switch
                        isDisabled={gameMode === "elimination" || gameMode === "share"}
                        isSelected={lastChance}
                        onValueChange={setLastChance}
                        classNames={{
                          base: "w-[45px] h-6",
                          wrapper: "bg-[#06080B] border border-[rgba(63,71,84,0.24)] rounded-[75px]",
                          thumb: "w-[21px] h-[21px] ",
                        }}
                      />
                    </div>
                    <div className="flex flex-row items-end gap-2 mx-auto">
                      <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                        Last Chance
                      </span>
                      <Tooltip placement="bottom" offset={8} className="capitalize" color={`default`} content=
                        {`When enabled, only the final round matters, The player who pulls the most valuale item in the last round wins everything.`}
                      >
                        <Icon name="information-circle" className="w-4 h-4 cursor-pointer" />
                      </Tooltip>
                    </div>
                  </div>

                  {/* Upside Down */}
                  <div className="flex flex-col justify-between items-start p-3 gap-6  h-[129px] bg-[rgba(63,71,84,0.12)] rounded-[10px]">
                    <div className="flex flex-row justify-between items-center w-full">
                      <Icon name="champion" className="w-7 h-7" isActive={upsideDown} />
                      <Switch
                        isSelected={upsideDown}
                        isDisabled={gameMode === "share"}
                        onValueChange={setUpsideDown}
                        classNames={{
                          base: "w-[45px] h-6",
                          wrapper: "bg-[#06080B] border border-[rgba(63,71,84,0.24)] rounded-[75px]",
                          thumb: "w-[21px] h-[21px] ",
                        }}
                      />
                    </div>
                    <div className="flex flex-row items-end gap-2 mx-auto">
                      <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                        Upside Down
                      </span>
                      <Tooltip placement="bottom" offset={8} className="capitalize" color={`default`} content=
                        {`When enabled, the player with the lowest total item value wins and takes all items.`}
                      >
                        <Icon name="information-circle" className="w-4 h-4 cursor-pointer" />
                      </Tooltip>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Selected Packs Section */}
          <div className="w-full bg-[#10151D] rounded-[10px] p-5">
            <div className="flex flex-row justify-between items-center mb-5">
              <h2 className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                Selected Pack
              </h2>
              <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                ({selectedPacks.length})
              </span>
            </div>
            <div className="gap-2 flex-wrap grid grid-cols-4">
              <button
                onClick={() => {
                  if (selectedPacks.length >= MAX_PACKS) return;
                  setIsPackModalOpen(true);
                }}
                disabled={selectedPacks.length >= MAX_PACKS}
                className="w-[129px] h-[200px] border border-dashed border-[rgba(63,71,84,0.24)] rounded-lg flex items-center justify-center hover:border-[rgba(63,71,84,0.4)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[rgba(63,71,84,0.24)]"
              >
                <Icon name="plus" className="w-5 h-5 text-[#555F71]" />
              </button>
              {selectedPacks.length > 0 ? (
                selectedPacks.map((pack, index) => (
                  <div key={`${pack.id}-${index}`} className="relative group space-y-1">
                    <Image
                      src={pack.image}
                      alt={pack.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <Button
                      onClick={() => {
                        const updatedPacks = [...selectedPacks];
                        updatedPacks.splice(index, 1);
                        setSelectedPacks(updatedPacks);
                      }}
                      className="w-full bg-[rgba(0,0,0,0.6)] rounded-md flex items-center justify-center hover:bg-[rgba(0,0,0,0.8)] transition-colors"
                    >
                      <span className="group-hover:flex hidden">Remove</span>
                      <span className="flex group-hover:hidden">{pack.price}</span>
                    </Button>
                    <div className="absolute z-10 pt-6 top-0 left-0 right-0 bg-linear-to-b from-black/80 to-transparent p-2 rounded-b-lg">
                      <p className="text-base leading-[13px] tracking-[-0.02em] font-medium text-white text-center truncate">
                        {pack.name}
                      </p>
                    </div>
                  </div>
                ))
              ) : null}
            </div>
          </div>
          {/* Create Battle Button */}
          <HerouiButton
            className="w-full h-9 bg-[#003E82] rounded-full"
            onPress={handleCreateBattle}
            isDisabled={isCreating}
          >
            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
              {isCreating ? "Creating..." : `Create Battle for $${formatCurrency(totalCost)}`}
            </span>
          </HerouiButton>
        </div>
        {/* Summary Card */}
        <div className="md:col-span-4 bg-[#10151D] rounded-[10px] p-5 flex flex-col gap-5 h-fit">
          <h2 className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
            Battle summary
          </h2>
          <div className="flex flex-col gap-5">
            <div className="flex flex-row justify-between items-center">
              <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-[#555F71]">
                Players
              </span>
              <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                {calculatePlayers()}
              </span>
            </div>
            <div className="flex flex-row justify-between items-center">
              <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-[#555F71]">
                Game Mode
              </span>
              <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-[#555F71]">
                {selectedGameMode?.name || "Classic"}
              </span>
            </div>
            <div className="flex flex-row justify-between items-center">
              <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-[#555F71]">
                Packs/Rounds
              </span>
              <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                {selectedPacks.length}
              </span>
            </div>
            <div className="flex flex-row justify-between items-center">
              <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-[#555F71]">
                Total cost
              </span>
              <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                ${formatCurrency(totalCost)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pack Selector Modal */}
      <PackSelectorModal
        isOpen={isPackModalOpen}
        onClose={handlePackModalClose}
        selectedPacks={selectedPacks}
        updateSelectedPacks={handleUpdateSelectedPacks}
        maxPacks={MAX_PACKS}
      />
    </div>
  );
}
