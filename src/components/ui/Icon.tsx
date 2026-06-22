"use client";

import React, { forwardRef, useEffect, useState } from "react";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

type IconProps = {
  name: string;
  isActive?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
} & Omit<ComponentPropsWithoutRef<"div">, "children">;

export const Icon = forwardRef<HTMLDivElement, IconProps>(function Icon(
  { name, className, isActive = false, size = "sm", ...divProps },
  ref,
) {
  const [svgContent, setSvgContent] = useState<string>("");

  const sizeClasses = {
    sm: "w-4 h-4", // 16px - desktop nav
    md: "w-5 h-5", // 20px - mobile nav
    lg: "w-6 h-6", // 24px
    xl: "w-32 h-32", // 28px
  };

  useEffect(() => {
    fetch(`/assets/icons/${name}.svg`)
      .then((res) => res.text())
      .then((text) => {
        // Replace stroke colors in the SVG
        let modifiedSvg = text;
        // Replace white strokes with active color when active, or keep muted when inactive
        if (isActive) {
          modifiedSvg = modifiedSvg.replace(/stroke="#555F71"/g, 'stroke="#FFFFFF"');
          modifiedSvg = modifiedSvg.replace(/stroke="white"/g, 'stroke="#FFFFFF"');
        } else {
          modifiedSvg = modifiedSvg.replace(/stroke="#FFFFFF"/g, 'stroke="#555F71"');
          modifiedSvg = modifiedSvg.replace(/stroke="white"/g, 'stroke="#555F71"');
        }
        setSvgContent(modifiedSvg);
      })
      .catch((err) => {
        console.error(`Failed to load icon ${name}:`, err);
      });
  }, [name, isActive]);

  if (!svgContent) {
    return (
      <div
        ref={ref}
        {...divProps}
        className={cn(sizeClasses[size], "flex items-center justify-center", className)}
      />
    );
  }

  return (
    <div
      ref={ref}
      {...divProps}
      className={cn(sizeClasses[size], "flex items-center justify-center", className)}
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
});
