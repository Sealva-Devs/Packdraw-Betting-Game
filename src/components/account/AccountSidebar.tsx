"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@heroui/react";
import { Drawer, DrawerBody, DrawerContent, DrawerFooter, DrawerHeader } from "@heroui/react";
import { useState } from "react";

interface SidebarItem {
  label: string;
  href: string;
  icon?: string;
}

interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

const sidebarSections: SidebarSection[] = [
  {
    title: "ACCOUNTS",
    items: [
      { label: "Profile", href: "/account/profile", icon: "user" },
      { label: "Deposits", href: "/account/deposits", icon: "wallet" },
      { label: "Withdrawals", href: "/account/withdrawals", icon: "arrow-down-left" },
      { label: "Sales", href: "/account/sales", icon: "cart" },
      { label: "Commission", href: "/account/commission", icon: "dollar-sign" },
      { label: "Battle history", href: "/account/battle-history", icon: "adventure" },
      { label: "Pack history", href: "/account/pack-history", icon: "cards" },
      { label: "Upgrader history", href: "/account/upgrader-history", icon: "rocket" },
      { label: "Affiliates", href: "/account/affiliates", icon: "user-group" },
    ],
  },
  {
    title: "SETTINGS",
    items: [
      { label: "Fairness", href: "/account/settings/fairness", icon: "dice-faces-05" },
      { label: "Security", href: "/account/settings/security", icon: "danger" },
    ],
  },
];

export function AccountSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Get current page label from pathname
  const getCurrentPageLabel = () => {
    for (const section of sidebarSections) {
      const item = section.items.find((item) => pathname === item.href);
      if (item) return item.label;
    }
    return "Account";
  };

  const currentPageLabel = getCurrentPageLabel();

  return (
    <>
      <div className="flex-col items-start gap-4 w-[140px] hidden md:flex">
        {sidebarSections.map((section, sectionIndex) => (
          <div key={section.title} className="flex flex-col items-start gap-1 w-full">
            <h3 className="text-[10px] leading-[11px] tracking-[-0.02em] font-medium text-[#555F71] uppercase">
              {section.title}
            </h3>
            <div className="flex flex-col items-start gap-1 w-full">
              {section.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex flex-row items-center px-2.5 py-2 gap-2 w-full h-8 rounded-md transition-colors ${isActive
                      ? "bg-[rgba(63,71,84,0.24)]"
                      : "hover:bg-[rgba(63,71,84,0.12)]"
                      }`}
                  >
                    <span
                      className={`text-sm leading-[15px] tracking-[-0.02em] font-medium ${isActive ? "text-white" : "text-[#555F71]"
                        }`}
                    >
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <Button onPress={() => setIsOpen(true)} className="md:hidden bg-background-elevated">
        <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium">{currentPageLabel}</span>
        <Icon name="chevron-right" />
      </Button>
      <Drawer isOpen={isOpen} placement="left" onOpenChange={(open) => setIsOpen(open)} size="sm" className="md:hidden">
        <DrawerContent className="bg-background-base">
          {(onClose) => (
            <>
              <DrawerHeader>

              </DrawerHeader>
              <DrawerBody>
                {sidebarSections.map((section, sectionIndex) => (
                  <div key={section.title} className="flex flex-col items-start gap-1 w-full ">
                    <h3 className="text-[10px] leading-[11px] tracking-[-0.02em] font-medium text-[#555F71] uppercase">
                      {section.title}
                    </h3>
                    <div className="flex flex-col items-start gap-1 w-full">
                      {section.items.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsOpen(false)}
                            className={`flex flex-row items-center px-2.5 py-2 gap-2 w-full h-8 rounded-md transition-colors ${isActive
                              ? "bg-[rgba(63,71,84,0.24)]"
                              : "hover:bg-[rgba(63,71,84,0.12)]"
                              }`}
                          >
                            <span
                              className={`text-sm leading-[15px] tracking-[-0.02em] font-medium ${isActive ? "text-white" : "text-[#555F71]"
                                }`}
                            >
                              {item.label}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </DrawerBody>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
