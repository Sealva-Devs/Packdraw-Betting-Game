"use client";

import { useState, useEffect, useCallback } from "react";
import { Image, Modal, ModalContent, ModalBody, ModalHeader, ModalFooter, Button } from "@heroui/react";
import { Icon } from "@/components/ui/Icon";
import SearchBar from "./SearchBar";
import FilterButton from "./FilterButton";
import PriceRangeFilter from "./PriceRangeFilter";
import { cn } from "@/lib/utils/cn";
import { getPacks, getPackDetails, type Pack as APIPack, PackDetails, type GetPacksFilters } from "@/lib/api/packs";
import { cleanNumber, formatCurrency } from "@/lib/utils/numbers";

const PACKS_FETCH_DEBOUNCE_MS = 300;

/** packId -> count (local selection, no fetch until Apply) */
function selectionFromPacks(packs: PackDetails[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of packs) {
    out[p.id] = (out[p.id] ?? 0) + 1;
  }
  return out;
}

function PackPriceButton({
  pack,
  canAddMore,
  isOutOfStock,
  onClick,
}: {
  pack: APIPack;
  canAddMore: boolean;
  isOutOfStock: boolean;
  onClick: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      disabled={!canAddMore || isOutOfStock}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "flex flex-row justify-center items-center gap-1 px-3 py-0.5 h-8 w-full rounded-full text-sm leading-[15px] tracking-[-0.02em] font-medium transition-colors",
        canAddMore && !isOutOfStock
          ? "bg-[rgba(63,71,84,0.24)] hover:bg-[rgba(63,71,84,0.4)] text-white"
          : "bg-[rgba(63,71,84,0.12)] text-text-muted cursor-not-allowed"
      )}
    >
      {isOutOfStock ? "Out of stock" : isHovered && canAddMore ? "Add Pack" : pack.price}
    </button>
  );
}



interface PackSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPacks: PackDetails[];
  updateSelectedPacks: (packs: PackDetails[]) => void;
  maxPacks?: number;
}

export default function PackSelectorModal({
  isOpen,
  onClose,
  selectedPacks,
  updateSelectedPacks,
  maxPacks = 6,
}: PackSelectorModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [packs, setPacks] = useState<APIPack[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  /** Local selection (packId -> count). No fetch until user clicks Apply. */
  const [localSelection, setLocalSelection] = useState<Record<string, number>>({});
  const [filters, setFilters] = useState<GetPacksFilters>({
    source: "Official",
    sort: "Newest",
    volatility: "All",
  });

  // Memoize price range onChange to prevent infinite loop
  const handlePriceRangeChange = useCallback((value: [number, number]) => {
    setFilters((prev) => ({ ...prev, minPrice: value[0], maxPrice: value[1] }));
  }, []);

  // Fetch packs when modal opens or when user changes filters/search — debounced to avoid
  // multiple requests when modal opens (e.g. PriceRangeFilter sync) or rapid filter changes
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const timeoutId = window.setTimeout(() => {
      setIsLoading(true);
      getPacks({
        ...filters,
        search: searchQuery || undefined,
      })
        .then((response) => {
          if (!cancelled) setPacks(response.packs);
        })
        .catch((error) => {
          console.error("Error fetching packs:", error);
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, PACKS_FETCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [isOpen, filters, searchQuery]);

  // Sync local selection from parent when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocalSelection(selectionFromPacks(selectedPacks));
    }
  }, [isOpen]); // intentionally only when isOpen; selectedPacks is the initial snapshot when opening

  const getSelectedCount = (packId: string) => localSelection[packId] ?? 0;

  const totalSelectedCount = Object.values(localSelection).reduce((a, b) => a + b, 0);
  const totalPrice = Object.entries(localSelection).reduce((sum, [packId, count]) => {
    const pack = packs.find((p) => p.id === packId);
    const price = pack ? cleanNumber(parseFloat(String(pack.price).replace(/[^0-9.]/g, "")), 2) : 0;
    return sum + price * count;
  }, 0);

  /** Update local count only; no fetch until Apply */
  const handlePackClick = (pack: APIPack) => {
    const currentCount = getSelectedCount(pack.id);
    const stockCount = pack.stockCount ?? null;
    const outOfStock = stockCount !== null && currentCount >= stockCount;
    if (outOfStock || totalSelectedCount >= maxPacks) return;
    setLocalSelection((prev) => ({
      ...prev,
      [pack.id]: (prev[pack.id] ?? 0) + 1,
    }));
  };

  const handleCountChange = (packId: string, delta: number) => {
    const current = getSelectedCount(packId);
    if (delta === 1) {
      const pack = packs.find((p) => p.id === packId);
      if (!pack || totalSelectedCount >= maxPacks) return;
      const stockCount = pack.stockCount ?? null;
      if (stockCount !== null && current >= stockCount) return;
      setLocalSelection((prev) => ({
        ...prev,
        [packId]: (prev[packId] ?? 0) + 1,
      }));
    } else if (delta === -1 && current > 0) {
      setLocalSelection((prev) => {
        const next = { ...prev };
        const nextCount = (next[packId] ?? 1) - 1;
        if (nextCount <= 0) delete next[packId];
        else next[packId] = nextCount;
        return next;
      });
    }
  };

  const handleApply = useCallback(async () => {
    const entries = Object.entries(localSelection).filter(([, c]) => c > 0);
    if (entries.length === 0) {
      updateSelectedPacks([]);
      onClose();
      return;
    }
    setIsApplying(true);
    try {
      const packIds = entries.map(([id]) => id);
      const detailsList = await Promise.all(packIds.map((id) => getPackDetails(id)));
      const result: PackDetails[] = [];
      for (let i = 0; i < packIds.length; i++) {
        const count = entries[i][1];
        const details = detailsList[i];
        if (details) for (let j = 0; j < count; j++) result.push(details);
      }
      updateSelectedPacks(result.slice(0, maxPacks));
      onClose();
    } catch (error) {
      console.error("Error loading pack details:", error);
    } finally {
      setIsApplying(false);
    }
  }, [localSelection, maxPacks, updateSelectedPacks, onClose]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        // Only close when modal requests close (open=false)
        if (!open) onClose();
      }}
      size="4xl"
      className="bg-background-elevated border border-[rgba(63,71,84,0.24)] rounded-[20px] p-5 overflow-y-auto"
    >
      <ModalContent>
        <ModalHeader>
          <h2 className="text-lg leading-[20px] tracking-[-0.02em] font-medium text-white">
            Select Packs
          </h2>
        </ModalHeader>
        <ModalBody>
          <div className="flex flex-col gap-5">
            {/* Header */}
            <div className="flex flex-col gap-3">
              <SearchBar 
                value={searchQuery}
                onChange={setSearchQuery}
                showCreateButton={false}
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 items-center gap-2 w-full max-w-4xl sm:justify-start">
                <FilterButton
                  icon="apps"
                  label="Source"
                  defaultOption="Official"
                  value={filters.source ?? "Official"}
                  options={["Official", "Community", "All"]}
                  onChange={(value) => setFilters((prev) => ({ ...prev, source: value as "Official" | "Community" | "All" }))}
                />
                <FilterButton
                  icon="sort"
                  label="Sort"
                  defaultOption="Newest"
                  value={filters.sort ?? "Newest"}
                  options={["Newest", "Oldest", "Price: Low to High", "Price: High to Low", "Name: A-Z", "Name: Z-A"]}
                  onChange={(value) => setFilters((prev) => ({ ...prev, sort: value as GetPacksFilters["sort"] }))}
                />
                <FilterButton
                  icon="fire"
                  label="Volatility"
                  defaultOption="All"
                  value={filters.volatility ?? "All"}
                  options={["Low", "Medium", "High", "All"]}
                  onChange={(value) => setFilters((prev) => ({ ...prev, volatility: value as "Low" | "Medium" | "High" | "All" }))}
                />
                <PriceRangeFilter
                  min={filters.minPrice ?? 0}
                  max={filters.maxPrice ?? 500}
                  onChange={handlePriceRangeChange}
                />
              </div>
            </div>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <span className="text-text-muted">Loading packs...</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 pb-4 max-h-[400px] items-center justify-center overflow-y-auto scrollbar-hide">
                {packs.map((pack) => {
                const count = getSelectedCount(pack.id);
                const isSelected = count > 0;
                const canAddMore = totalSelectedCount < maxPacks;
                const stockCount = pack.stockCount ?? null;
                const isOutOfStock = stockCount !== null && count >= stockCount;
                const canAddByStock = stockCount === null || count < stockCount;

                return (
                  <div key={pack.id} className="flex flex-col items-center justify-center gap-2 w-[150px] shrink-0">
                    <div className="w-[150px] h-[240px] relative">
                      <Image
                        src={pack.image}
                        alt={pack.name}
                        width={150}
                        height={240}
                        className="w-full h-full object-cover"
                      />
                      <p className="absolute left-1/2 top-[197px] -translate-x-1/2 text-base leading-[17px] tracking-[-0.02em] font-semibold text-white whitespace-nowrap">
                        {pack.name}
                      </p>
                    </div>

                    {/* Action Button */}
                    {isSelected ? (
                      <div className="flex flex-row items-center justify-between gap-5 px-0.5 py-2 border border-dashed border-[rgba(63,71,84,0.24)] rounded-lg h-8 w-full">
                        <button
                          onClick={() => handleCountChange(pack.id, -1)}
                          className="flex items-center justify-center w-7 h-7 bg-[rgba(63,71,84,0.24)] rounded-md shrink-0"
                        >
                          <Icon name="minus" className="w-4 h-4" />
                        </button>
                        <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white text-center">
                          {count}
                        </span>
                        <button
                          onClick={() => handleCountChange(pack.id, 1)}
                          disabled={!canAddMore || !canAddByStock}
                          className="flex items-center justify-center w-7 h-7 bg-[rgba(63,71,84,0.24)] rounded-md shrink-0 disabled:opacity-50"
                        >
                          <Icon name="plus" className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <PackPriceButton
                        pack={pack}
                        canAddMore={canAddMore}
                        isOutOfStock={isOutOfStock}
                        onClick={() => handlePackClick(pack)}
                      />
                    )}
                  </div>
                );
                })}
              </div>
            )}
          </div>
        </ModalBody>
        <ModalFooter className="flex flex-row justify-between items-center gap-3">
          <div className="flex flex-row items-center gap-4">
            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
              {totalSelectedCount} pack{totalSelectedCount !== 1 ? "s" : ""}
            </span>
            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
              ${formatCurrency(totalPrice)}
            </span>
          </div>
          <Button
            color="primary"
            onPress={handleApply}
            isLoading={isApplying}
            isDisabled={totalSelectedCount === 0}
            className="min-w-[100px]"
          >
            Apply
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
