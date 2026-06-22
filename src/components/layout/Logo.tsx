import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import Image from "next/image";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <Link href="/" className={cn("flex items-center", className)}>
      <Image src="/assets/logo/hypepack.svg" alt="HypePack" width={120} height={30} />
    </Link>
  );
}
