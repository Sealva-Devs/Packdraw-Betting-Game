"use client";

import { useState, useEffect, useCallback } from "react";
import SearchBar from "./SearchBar";
import FilterButton from "./FilterButton";
import PriceRangeFilter from "./PriceRangeFilter";
import PackCard from "./PackCard";
import { getPacks, type Pack, type GetPacksFilters } from "@/lib/api/packs";
import { Icon } from "@/components/ui/Icon";

const PAGE_SIZE = 24;
const PRICE_MAX = 500;

const SOURCE_OPTIONS = ["Official", "Community", "All"] as const;
const SORT_OPTIONS = [
  "Newest",
  "Oldest",
  "Price: Low to High",
  "Price: High to Low",
  "Name: A-Z",
  "Name: Z-A",
] as const;
const VOLATILITY_OPTIONS = ["Low", "Medium", "High", "All"] as const;

type SourceOption = (typeof SOURCE_OPTIONS)[number];
type SortOption = (typeof SORT_OPTIONS)[number];
type VolatilityOption = (typeof VOLATILITY_OPTIONS)[number];

export default function PacksPage() {
  const [search, setSearch] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [source, setSource] = useState<SourceOption>("All");
  const [sort, setSort] = useState<SortOption>("Newest");
  const [volatility, setVolatility] = useState<VolatilityOption>("All");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, PRICE_MAX]);
  const [priceRangeApplied, setPriceRangeApplied] = useState<[number, number]>([0, PRICE_MAX]);
  const [page, setPage] = useState(1);

  // Debounce price range so slider doesn't trigger a fetch on every tick
  useEffect(() => {
    const t = setTimeout(() => setPriceRangeApplied(priceRange), 400);
    return () => clearTimeout(t);
  }, [priceRange]);

  const [packs, setPacks] = useState<Pack[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchPacks = useCallback(async () => {
    setLoading(true);
    const filters: GetPacksFilters = {
      search: searchDebounced || undefined,
      source: source === "All" ? undefined : source,
      sort,
      volatility: volatility === "All" ? undefined : volatility,
      minPrice: priceRangeApplied[0] > 0 ? priceRangeApplied[0] : undefined,
      maxPrice: priceRangeApplied[1] < PRICE_MAX ? priceRangeApplied[1] : undefined,
      page,
      limit: PAGE_SIZE,
    };
    try {
      const res = await getPacks(filters);
      setPacks(res.packs);
      setTotal(res.total);
      setHasMore(res.hasMore);
    } catch {
      setPacks([]);
      setTotal(0);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [searchDebounced, source, sort, volatility, priceRangeApplied[0], priceRangeApplied[1], page]);

  useEffect(() => {
    fetchPacks();
  }, [fetchPacks]);

  // Reset to page 1 when filters change (except page)
  const handleSourceChange = (value: string) => {
    setSource(value as SourceOption);
    setPage(1);
  };
  const handleSortChange = (value: string) => {
    setSort(value as SortOption);
    setPage(1);
  };
  const handleVolatilityChange = (value: string) => {
    setVolatility(value as VolatilityOption);
    setPage(1);
  };
  const handlePriceRangeChange = (value: [number, number]) => {
    setPriceRange(value);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const canPrev = page > 1;
  const canNext = hasMore || page < totalPages;

  return (
    <div className="flex flex-col items-start gap-6 w-full px-4 py-4 sm:py-5">
      <div className="flex flex-col items-start gap-4 w-full max-w-4xl mx-auto">
        <SearchBar value={search} onChange={setSearch} placeholder="Search Packs" />

        <div className="grid grid-cols-2 sm:grid-cols-4 items-center gap-2 w-full max-w-4xl sm:justify-start">
          <FilterButton
            icon="apps"
            label="Source"
            defaultOption="All"
            options={[...SOURCE_OPTIONS]}
            value={source}
            onChange={handleSourceChange}
          />
          <FilterButton
            icon="sort"
            label="Sort"
            defaultOption="Newest"
            options={[...SORT_OPTIONS]}
            value={sort}
            onChange={handleSortChange}
          />
          <FilterButton
            icon="fire"
            label="Volatility"
            defaultOption="All"
            options={[...VOLATILITY_OPTIONS]}
            value={volatility}
            onChange={handleVolatilityChange}
          />
          <PriceRangeFilter min={0} max={PRICE_MAX} onChange={handlePriceRangeChange} />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 w-full">
            <span className="text-text-muted">Loading packs...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 w-full">
              {packs.map((pack) => (
                <PackCard
                  key={pack.id}
                  id={pack.id}
                  name={pack.name}
                  price={pack.price}
                  image={pack.image}
                  isOfficial={pack.isOfficial}
                />
              ))}
            </div>

            {packs.length === 0 && (
              <div className="flex items-center justify-center py-12 w-full">
                <span className="text-text-muted">No packs found. Try adjusting filters.</span>
              </div>
            )}

            {(total > 0 || page > 1) && (
              <div className="flex flex-row items-center justify-between w-full max-w-4xl pt-2">
                <span className="text-sm text-text-muted">
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
                </span>
                <div className="flex flex-row items-center gap-2">
                  <button
                    type="button"
                    disabled={!canPrev}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="flex items-center justify-center w-8 h-8 rounded-full bg-[rgba(63,71,84,0.24)] text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[rgba(63,71,84,0.4)] transition-colors"
                    aria-label="Previous page"
                  >
                    <Icon name="chevron-right" className="w-4 h-4 rotate-180" />
                  </button>
                  <span className="text-sm font-medium text-white min-w-16 text-center">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={!canNext}
                    onClick={() => setPage((p) => p + 1)}
                    className="flex items-center justify-center w-8 h-8 rounded-full bg-[rgba(63,71,84,0.24)] text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[rgba(63,71,84,0.4)] transition-colors"
                    aria-label="Next page"
                  >
                    <Icon name="chevron-right" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
