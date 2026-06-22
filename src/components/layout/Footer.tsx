import Link from "next/link";
import { Logo } from "./Logo";
import { navigationItems } from "@/lib/constants/navigation";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { cn } from "@/lib/utils/cn";

const footerLinks = [
  { label: "Fairness", href: "/fairness" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

const socialLinksDesktop = [
  { name: "twitter", href: "#", icon: "twitter" },
  { name: "instagram", href: "#", icon: "instagram" },
  { name: "youtube", href: "#", icon: "youtube" },
];

const socialLinksMobile = [
  { name: "twitter", href: "#", icon: "twitter" },
  { name: "instagram", href: "#", icon: "instagram" },
  { name: "youtube", href: "#", icon: "youtube" },
  { name: "mail", href: "mailto:support@hypepack.com", icon: "mail" },
];

export function Footer() {
  return (
    <footer className="w-full bg-background-sunken">
      <div className="w-full max-w-[1440px] mx-auto">
        {/* Main Footer Content */}
        <div className="flex flex-col items-center pt-8 gap-8 px-4 md:px-0">
          {/* Logo */}
          <div className="flex items-center">
            <span className="text-[18px] font-medium text-white leading-[18px]">
              HYPEPACK
            </span>
          </div>

          {/* Navigation Links */}
          {/* Mobile: justify-between, Desktop: centered with gap */}
          <nav className="flex flex-row items-center justify-between w-full max-w-[361px] md:max-w-none md:justify-center gap-0 md:gap-10">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-base font-medium leading-[17px] tracking-[-0.02em]",
                  "text-white hover:text-text-muted transition-colors",
                  "mx-auto md:mx-0"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Legal Links & Social Icons Section */}
          {/* Mobile: separate rows, Desktop: same row with divider */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-10 w-full max-w-[361px] md:max-w-none">
            {/* Legal Links */}
            {/* Mobile: justify-between, 16px font, Desktop: centered, 14px font */}
            <div className="flex flex-row items-center justify-between w-full md:w-auto md:justify-center gap-0 md:gap-10">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "font-medium leading-[17px] tracking-[-0.02em]",
                    "text-text-muted hover:text-white transition-colors",
                    "text-base md:text-sm md:leading-[15px]",
                    "mx-auto md:mx-0"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Desktop: Divider between legal links and social icons */}
            <div className="hidden md:block w-px h-7 bg-divider" />

            {/* Social Icons */}
            {/* Mobile: 40x40px, gap 20px, includes mail, Desktop: 28x28px, gap 16px, no mail */}
            <div className="flex flex-row items-center gap-5 md:gap-4">
              {/* Desktop Social Icons */}
              <div className="hidden md:flex flex-row items-center gap-4">
                {socialLinksDesktop.map((social) => (
                  <SocialIcon
                    key={social.name}
                    name={social.name}
                    href={social.href}
                    icon={social.icon}
                    size="desktop"
                  />
                ))}
              </div>

              {/* Mobile Social Icons */}
              <div className="flex md:hidden flex-row items-center gap-5">
                {socialLinksMobile.map((social) => (
                  <SocialIcon
                    key={social.name}
                    name={social.name}
                    href={social.href}
                    icon={social.icon}
                    size="mobile"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Copyright Section */}
        {/* Mobile: padding 16px, Desktop: padding 16px 20px */}
        <div className="flex flex-row justify-between items-center px-4 py-4 md:px-5 border-t border-divider mt-8">
          <p className="text-xs font-medium leading-[13px] tracking-[-0.02em] text-text-muted">
            Copyright ©️ HYPEPACK 2025.
          </p>
          <a
            href="mailto:support@hypepack.com"
            className={cn(
              "text-sm font-medium leading-[15px] tracking-[-0.02em]",
              "text-text-muted hover:text-white transition-colors"
            )}
          >
            support@hypepack.com
          </a>
        </div>
      </div>
    </footer>
  );
}
