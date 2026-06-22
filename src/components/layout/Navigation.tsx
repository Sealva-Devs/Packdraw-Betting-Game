"use client";

import { usePathname } from "next/navigation";
import { navigationItems } from "@/lib/constants/navigation";
import { NavTab } from "./NavTab";
import { cn } from "@/lib/utils/cn";

interface NavigationProps {
  className?: string;
}

export function Navigation({ className }: NavigationProps) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "absolute left-1/2 -translate-x-1/2 flex flex-row items-center gap-1 h-8",
        className
      )}
    >
      {navigationItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <NavTab
            key={item.href}
            label={item.label}
            href={item.href}
            isActive={isActive}
            icon={item.icon}
          />
        );
      })}
    </nav>
  );
}
