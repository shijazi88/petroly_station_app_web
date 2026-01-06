"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  className?: string;
  showText?: boolean;
}

export function Logo({ size = "md", variant = "light", className, showText = true }: LogoProps) {
  const sizes = {
    sm: { container: "w-8 h-8", image: 32 },
    md: { container: "w-12 h-12", image: 48 },
    lg: { container: "w-24 h-24", image: 96 },
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn(
          "rounded-xl overflow-hidden flex items-center justify-center",
          sizes[size].container
        )}
      >
        <Image
          src="/petroly.svg"
          alt="Petroly Logo"
          width={sizes[size].image}
          height={sizes[size].image}
          className="object-contain"
          priority
        />
      </div>
      {showText && size !== "sm" && (
        <span
          className={cn(
            "font-bold tracking-tight",
            size === "lg" ? "text-2xl" : "text-lg",
            variant === "light" ? "text-white" : "text-gray-900"
          )}
        >
          PETROLYAPP
        </span>
      )}
    </div>
  );
}
