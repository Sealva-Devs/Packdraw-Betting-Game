"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Image, Skeleton } from "@heroui/react";
import { getPacks, type Pack } from "@/lib/api/packs";
import Link from "next/link";

/** Tailwind breakpoints: sm 640, lg 1024, 2xl 1536 */
function getPackLimitForWidth(width: number): number {
  console.log("width", width)
  if (width >= 1024) return 6;   // lg to 2xl
  if (width >= 768) return 5;   // sm to lg
  return 4;                       // below sm
}

interface PackCardProps {
  name: string;
  price: string;
  image: string;
}

function PackCard({ name, price, image }: PackCardProps) {
  return (
    <div className="flex flex-col items-start gap-2 w-full">
      <div className="w-full relative">
        <Image src={image} alt={name} className="w-full" />
        <p className="absolute w-[77px] h-[17px] left-1/2 top-[197px] -translate-x-1/2 text-base leading-[17px] tracking-[-0.02em] font-semibold text-white">
          {name}
        </p>
      </div>
      <div className="flex flex-row justify-center items-center gap-7 w-full">
        <span className="text-lg leading-[17px] tracking-[-0.02em] font-semibold text-white">
          {price}
        </span>
      </div>
    </div>
  );
}

export default function NewPacksSection() {
  const [packs, setPacks] = useState<Pack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [packLimit, setPackLimit] = useState(4);

  useEffect(() => {
    const updateLimit = () => setPackLimit(getPackLimitForWidth(window.innerWidth));
    updateLimit();
    window.addEventListener("resize", updateLimit);
    return () => window.removeEventListener("resize", updateLimit);
  }, []);

  useEffect(() => {
    async function fetchPacks() {
      try {
        setLoading(true);
        setError(null);
        // Fetch active packs, limit to 9 for the "New Packs" section
        const res = await getPacks({ limit: 6 });
        setPacks(res.packs);
      } catch (err: any) {
        console.error("Error fetching packs:", err);
        setError(err.message || "Failed to load packs");
        // Set empty array on error to prevent crashes
        setPacks([]);
      } finally {
        setLoading(false);
      }
    }

    fetchPacks();
  }, []);

  return (
    <div className="flex flex-col items-start gap-6 w-full">
      <div className="flex flex-row justify-between items-center w-full">
        <div className="flex flex-row items-center gap-1 rounded-full">
          <span className="text-lg leading-[17px] tracking-[-0.02em] font-medium text-white">
            New Packs
          </span>
          <Icon name="cards" className="w-5 h-5" isActive/>
        </div>
        <button className="flex flex-row justify-center items-center gap-1 px-3 py-2.5 rounded-full">
          <Link href="/packs" className="text-base leading-[15px] tracking-[-0.02em] font-medium text-white">
            See all
          </Link>
          <Icon name="chevron-right" className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:flex flex-row justify-between items-center gap-3 w-full">
        {loading ? (
          <>
            <Skeleton className="w-[150px] h-[240px] rounded-lg" />
            <Skeleton className="w-[150px] h-[240px] rounded-lg" />
            <Skeleton className="w-[150px] h-[240px] rounded-lg" />
            <Skeleton className="w-[150px] h-[240px] rounded-lg" />
            <Skeleton className="w-[150px] h-[240px] rounded-lg" />
            <Skeleton className="w-[150px] h-[240px] rounded-lg" />
          </>
        ) : error ? (
          <div className="flex items-center justify-center w-full py-20">
            <span className="text-sm text-gray-400">{error}</span>
          </div>
        ) : packs.length === 0 ? (
          <div className="flex items-center justify-center w-full py-20">
            <span className="text-sm text-gray-400">No packs available</span>
          </div>
        ) : (
          packs.slice(0, packLimit).map((pack) => (
            <Link href={`/packs/${pack.id}`} key={pack.id}>
              <PackCard name={pack.name} price={pack.price} image={pack.image} />
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
