"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Button, Image } from "@heroui/react";
import { useModalStore } from "@/store/modal.store";
import { type PackItem } from "@/lib/api/packs";
import { formatPrice } from "@/lib/utils/format";
import { formatPercent } from "@/lib/utils/numbers";
import { Icon } from "./Icon";

interface PackItemCardProps {
  item: PackItem; // Full item data for modal
  size?: number;
  showOdds?: boolean;
  showPrice?: boolean;
  showName?: boolean;
  handleClick?: () => void;
  showViewIcon?: boolean;
}

export default function PackItemCard({
  item,
  size = 100,
  showOdds = true,
  showPrice = true,
  showName = true,
  handleClick: handleClickProp,
  showViewIcon = false,
}: PackItemCardProps) {
  const { open } = useModalStore();
  const [imageError, setImageError] = useState(false);

  const handleClick =
    handleClickProp ?? (() => open("pack-item", { item }));

  const showViewIconHandler = () => {
    open("pack-item", { item });
  };
  const formattedPrice = formatPrice(item?.template?.value || item?.price);

  // Calculate probability percentage with proper rounding to avoid floating-point precision issues
  let probabilityPercentage: number;
  if (item?.metadata?.probability !== undefined) {
    // metadata.probability is a decimal (0-1), convert to percentage
    // Use Math.round to avoid floating-point precision issues
    probabilityPercentage = Math.round(item.metadata.probability * 10000) / 100;
  } else {
    // probability is already a percentage string, parse and round
    const parsed = parseFloat(item?.probability);
    probabilityPercentage = Math.round(parsed * 100) / 100;
  }

  // Format probability for display (show up to 4 decimal places, remove trailing zeros)
  const formattedProbability = formatPercent(probabilityPercentage, 4, false);
  return (
    <div
      className={cn(
        "relative w-full aspect-square bg-background-elevated rounded-lg flex items-center justify-center shrink-0",
        item && "cursor-pointer hover:bg-[rgba(63,71,84,0.24)] transition-colors flex-col gap-2"
      )}
      onClick={handleClick}
    >
      {showViewIcon && <Button onPress={showViewIconHandler} className="min-w-0 w-8 h-8 p-0 absolute top-2 right-2 z-50 backdrop-blur-xs bg-transparent" ><svg className="w-4 h-4" viewBox="0 0 21 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M10.2015 15.9999C8.17738 16.0075 6.19172 15.4472 4.47046 14.3825C2.74883 13.3179 1.36052 11.7915 0.463115 9.97718C-0.15429 8.73041 -0.15429 7.26686 0.463115 6.02009C1.67464 3.59605 3.74642 1.71115 6.27399 0.733299C8.80128 -0.244433 11.6026 -0.244433 14.1295 0.733299C16.657 1.71103 18.7288 3.59601 19.9404 6.02009C20.5578 7.26686 20.5578 8.73041 19.9404 9.97718C19.043 11.7915 17.6547 13.3179 15.9331 14.3825C14.2116 15.4471 12.2259 16.0075 10.202 15.9999H10.2015ZM2.19045 6.87906C1.83288 7.58259 1.83288 8.41472 2.19045 9.11825C2.91884 10.6182 4.0588 11.8802 5.47715 12.7569C6.89566 13.6336 8.53407 14.0888 10.2014 14.0695C11.8687 14.0888 13.5072 13.6336 14.9256 12.7569C16.344 11.8802 17.4839 10.6182 18.2123 9.11825C18.5699 8.41472 18.5699 7.58259 18.2123 6.87906C17.4839 5.37911 16.344 4.11716 14.9256 3.24044C13.5071 2.36372 11.8687 1.90855 10.2014 1.92778C8.53403 1.90855 6.89562 2.36372 5.47715 3.24044C4.0588 4.11716 2.91884 5.37911 2.19045 6.87906ZM10.2005 11.859C9.1766 11.859 8.19469 11.4523 7.47064 10.7283C6.7466 10.0042 6.3399 9.02232 6.3399 7.99838C6.3399 6.97445 6.7466 5.99254 7.47064 5.2685C8.19469 4.54445 9.1766 4.13776 10.2005 4.13776C11.2245 4.13776 12.2064 4.54445 12.9304 5.2685C13.6545 5.99254 14.0612 6.97445 14.0612 7.99838C14.0612 9.02232 13.6545 10.0042 12.9304 10.7283C12.2064 11.4523 11.2245 11.859 10.2005 11.859Z" fill="currentColor"></path>
      </svg></Button>}
      <div>
        {/* Probability Badge */}
        {showOdds && <span className={`absolute top-2 left-1/2 -translate-x-1/2 text-[12px] leading-[11px] tracking-[-0.02em] font-medium text-text-muted`}>
          {formattedProbability}
        </span>}

        {/* Item Image */}
        <div className={cn(`flex items-center justify-center h-[130px] w-[130px]
            absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 aspect-square transition-opacity duration-200
             rounded-full opacity-40 md:group-hover:opacity-90 filter blur-[25px] ${probabilityPercentage < 0.5 ? 'bg-pack-gold' : probabilityPercentage < 1 ? 'bg-pack-red' : probabilityPercentage < 2 ? 'bg-pack-pink' : probabilityPercentage < 4 ? 'bg-pack-purple' : probabilityPercentage <= 5 ? 'bg-pack-blue' : 'bg-pack-common'}
          `)}>
        </div>
        {imageError ? (
          <div
            className="bg-background-elevated rounded-lg flex items-center justify-center text-text-muted text-lg"
            style={{ width: size, height: size }}
          >
            ?
          </div>
        ) : (
          <Image
            src={item?.template?.imageUrl || item?.image}
            alt={item?.template?.name || item?.name}
            width={size}
            className="object-contain"
            onError={() => setImageError(true)}
          />
        )}
        {/* Item Details */}
      </div>
      <div className="z-50 flex flex-col items-center gap-1 w-full px-4">
        {showName && <p className="text-sm leading-[13px] tracking-[-0.02em] font-medium text-text-muted text-center truncate w-full max-w-full">
          {item?.template?.name || item?.name}
        </p>}
        {showPrice && <p className="text-xs  leading-[13px] tracking-[-0.02em] font-medium text-white text-center truncate w-full max-w-full">
          ${formattedPrice}
        </p>}
      </div>
    </div>
  );
}
