"use client";

import { Image, Skeleton } from "@heroui/react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { getLiveOpens, getTopOpens } from "@/lib/api/live-opens";
import { useWebSocket, type LiveOpenItem, type LiveOpenNewEvent } from "@/lib/websocket";
import { formatPriceDisplay } from "@/lib/utils/format";

interface LiveOpenCardProps {
    name: string;
    price: string;
    image: string;
    user: { avatar: string, name: string };
}

function LiveOpenCard({ name, price, image, user }: LiveOpenCardProps) {
    return (
        <div className="w-56 h-56 bg-[rgba(63,71,84,0.12)] rounded-lg relative p-2">

            <Image src={user.avatar} alt={user.name} width={20} height={20} className="absolute left-2 top-2 w-5 h-5 rounded-full" />

            <div className="absolute w-32 h-32 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -mt-2">
                <Image src={image} alt={name}  />
            </div>

            <div className="absolute h-8 left-1/2 bottom-3 -translate-x-1/2 flex flex-col items-center gap-0.5 w-full">
                <span className="whitespace-nowrap truncate w-10/12 text-sm leading-[15px] tracking-[-0.02em] font-medium text-text-muted text-center">
                    {name}
                </span>
                <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white text-center">
                    {formatPriceDisplay(price)}
                </span>
            </div>
        </div>
    );
}

const TOP_OPENS_LIMIT = 3;

/** Parse numeric value from price string (e.g. "$1,234.56" or "1234.56") for sorting. */
function itemValue(item: LiveOpenItem): number {
    const s = String(item?.price ?? "").replace(/[^0-9.]/g, "");
    return parseFloat(s) || 0;
}

/** Merge new item into list, sort by value desc, take top N. */
function mergeIntoTopByValue(current: LiveOpenItem[], newItem: LiveOpenItem, n: number): LiveOpenItem[] {
    const combined = [newItem, ...current.filter((x) => x.id !== newItem.id)];
    combined.sort((a, b) => itemValue(b) - itemValue(a));
    return combined.slice(0, n);
}

/** When set, sidebar max-height matches the main column; Live Opens section fills remaining space and scrolls. */
interface LiveOpensSidebarProps {
    maxHeight?: number;
}

export default function LiveOpensSidebar({ maxHeight }: LiveOpensSidebarProps = {}) {
    const [topItems, setTopItems] = useState<LiveOpenItem[]>([]);
    const [items, setItems] = useState<LiveOpenItem[]>([]);
    const latestIdRef = useRef<string | null>(null);

    const limit = 16;

    // Top opens (top 3 by value, history)
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const data = await getTopOpens(TOP_OPENS_LIMIT);
                if (cancelled) return;
                setTopItems(data);
            } catch {
                // ignore
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    // Initial load live opens (public)
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const data = await getLiveOpens(limit);
                if (cancelled) return;
                setItems(data);
            } catch {
                // ignore (home should still render)
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const pushNew = (newItem: LiveOpenItem) => {
        latestIdRef.current = newItem.id;
        setItems((prev) => {
            const next = [newItem, ...prev.filter((x) => x.id !== newItem.id)];
            return next.slice(0, limit);
        });
        // Keep Top Opens in sync: merge new open into top 3 by value
        setTopItems((prev) => mergeIntoTopByValue(prev, newItem, TOP_OPENS_LIMIT));
    };

    useWebSocket({
        onLiveOpenNew: (data: LiveOpenNewEvent) => {
            if (!data?.item?.id) return;
            pushNew(data.item);
        },
    });

    const topOpensHeader = useMemo(() => (
        <div className="flex flex-row items-center gap-1.5 w-full">
            <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                Top Opens
            </span>
        </div>
    ), []);

    const liveOpensHeader = useMemo(() => (
        <div className="flex flex-row items-center gap-1  rounded-full">
            <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
                Live Opens
            </span>
            <div className="w-5 h-5 relative">
                <div className="animate-ping absolute w-5 h-5 rounded-full bg-[rgba(40,199,111,0.12)]" />
                <div className=" absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-success-blue" />
            </div>
        </div>
    ), []);

    const style = maxHeight != null && maxHeight > 0 ? { height: maxHeight, minHeight: 0 } : undefined;

    return (
        <div
            className="hidden shrink-0 xl:flex flex-col gap-6 w-56 sticky top-0 self-start min-h-0 overflow-hidden"
            style={style}
        >
            {/* Top Opens - top 3 by value (fixed height) */}
            <div className="flex flex-col items-start gap-6 w-56 shrink-0">
                {topOpensHeader}
                {topItems.length > 0 ? (
                    <div className="flex flex-col items-start gap-2 w-56">
                        {topItems.map((item) => (
                            <LiveOpenCard key={item.id} {...item} />
                        ))}
                    </div>
                ) : (
                    Array.from({ length: TOP_OPENS_LIMIT }).map((_, index) => (
                        <Skeleton className="w-56 h-[160px] rounded-lg" key={`top-${index}`} />
                    ))
                )}
            </div>

            {/* Live Opens - fills remaining height, scrolls when constrained */}
            <div className="flex flex-col items-start gap-6 w-56 min-h-0 flex-1 overflow-hidden">
                {liveOpensHeader}
                <div className="flex flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex-col gap-2 gb-blur-large-empty-element">
                    {items.length > 0 ? (
                        <AnimatePresence initial={false}>
                            {items.map((item) => (
                                <motion.div
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0, y: -10, scale: 0.98 }}
                                    animate={{
                                        opacity: 1,
                                        y: 0,
                                        scale: 1,
                                        boxShadow: latestIdRef.current === item.id ? "0 0 0 1px rgba(40,199,111,0.35)" : "none",
                                    }}
                                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                >
                                    <LiveOpenCard {...item} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    ) : (
                        Array.from({ length: 8 }).map((_, index) => (
                            <Skeleton className="w-56 h-[160px] rounded-lg shrink-0" key={index} />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
