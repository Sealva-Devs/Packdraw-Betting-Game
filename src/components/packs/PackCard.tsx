"use client";

import { useRouter } from "next/navigation";
import { Image } from "@heroui/react";
import { cn } from "@/lib/utils/cn";
import { formatPriceDisplay } from "@/lib/utils/format";

interface PackCardProps {
  id?: string;
  name: string;
  price: string;
  image: string;
  /** Official = admin-created, Community = user-created */
  isOfficial?: boolean;
}

export default function PackCard({ id, name, price, image, isOfficial }: PackCardProps) {
  const router = useRouter();

  const handleClick = () => {
    if (id) {
      router.push(`/packs/${id}`);
    }
  };

  return (
    <div
      className="group/button  flex flex-col items-center justify-center gap-2 w-full shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
      onClick={handleClick}
    >
      {/* Pack Image */}
      <div className="w-[150px] h-[240px] relative overflow-hidden rounded-xl">
        <Image src={image} alt={name}  height={240} className="w-full h-full object-cover" classNames={{
          img: "w-full h-full object-cover"
        }} />
        {/* Official / Community badge */}
        {isOfficial !== undefined && (
          <span
            className={cn(
              "absolute left-1.5 top-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide",
              isOfficial
                ? "bg-amber-500/90 text-black"
                : "bg-[rgba(63,71,84,0.9)] text-white"
            )}
          >
            {isOfficial ? "Official" : "Community"}
          </span>
        )}
        {/* Pack Name Overlay */}
        <p className="absolute left-1/2 top-[197px] -translate-x-1/2 text-base leading-[17px] tracking-[-0.02em] font-semibold text-white whitespace-nowrap">
          {name}
        </p>
        <div className="absolute z-10 inset-0 flex h-full w-full justify-center transform-[skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:transform-[skew(-13deg)_translateX(100%)]">
          <div className="relative h-full w-10 bg-white/30" />
        </div>
      </div>

      {/* Price Details */}
      <div className="flex flex-row justify-between items-center w-full">
        <span className="text-base leading-[17px] tracking-[-0.02em] font-semibold text-white text-center w-full">
          ${formatPriceDisplay(price)}
        </span>
      </div>


    </div>
  );
}
