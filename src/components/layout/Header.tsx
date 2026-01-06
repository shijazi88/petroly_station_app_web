"use client";

import { ChevronDown, Bell } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuthStore } from "@/stores/auth";

interface HeaderProps {
  showPumpSelector?: boolean;
  selectedPump?: string;
  onPumpSelect?: () => void;
}

export function Header({
  showPumpSelector = true,
  selectedPump = "Pump 1",
  onPumpSelect,
}: HeaderProps) {
  const { station } = useAuthStore();

  return (
    <header className="bg-gradient-header p-4 pt-12 pb-6 safe-area-top">
      <div className="flex items-center justify-between">
        {showPumpSelector ? (
          <button
            onClick={onPumpSelect}
            className="flex items-center gap-2 text-white"
          >
            <span className="font-semibold text-lg">{selectedPump}</span>
            <ChevronDown className="h-5 w-5" />
          </button>
        ) : (
          <div className="text-white">
            <span className="font-semibold">{station?.name || "Station"}</span>
          </div>
        )}

        <Logo size="sm" variant="light" />

        <button className="p-2 rounded-full hover:bg-white/10 transition-colors">
          <Bell className="h-5 w-5 text-white" />
        </button>
      </div>
    </header>
  );
}
