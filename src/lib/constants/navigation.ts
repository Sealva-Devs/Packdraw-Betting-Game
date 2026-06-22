export interface NavItem {
  label: string;
  href: string;
  icon?: string; // Icon name for future icon implementation
  external?: boolean;
}

export const navigationItems: NavItem[] = [
  { label: "Packs", href: "/packs", icon: "cards" },
  { label: "Battles", href: "/battles", icon: "adventure" },
  { label: "Upgrader", href: "/upgrader", icon: "rocket" },
  { label: "Events", href: "/events", icon: "party" },
  { label: "Rewards", href: "/rewards", icon: "gift" },
];
