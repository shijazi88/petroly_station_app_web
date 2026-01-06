"use client";

import { Fuel } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Nozzle, Tank, PumpStatus } from "@/types";
import { PUMP_STATUS_MAP } from "@/types";
import { cn } from "@/lib/utils";

interface NozzleCardProps {
  nozzle: Nozzle;
  pumpNo: number;
  tank?: Tank;
  isSelected?: boolean;
  onClick?: () => void;
  compact?: boolean;
  pumpStatus?: PumpStatus;
  pumpStatusName?: string;
  disabled?: boolean;
}

export function NozzleCard({
  nozzle,
  pumpNo,
  tank,
  isSelected,
  onClick,
  compact = false,
  pumpStatus,
  pumpStatusName,
  disabled = false
}: NozzleCardProps) {
  const tankLevel = tank
    ? Math.round((tank.net_volume / tank.capacity) * 100)
    : 80;

  // Get status display text
  const getStatusText = () => {
    if (pumpStatusName) return pumpStatusName;
    if (pumpStatus !== undefined) return PUMP_STATUS_MAP[pumpStatus] || "Unknown";
    return "Active";
  };

  // Get badge variant based on pump status
  const getBadgeVariant = (): "success" | "warning" | "danger" | "default" => {
    if (pumpStatus === undefined) return "success";
    switch (pumpStatus) {
      case 0: return "success"; // Idle
      case 1: return "warning"; // Nozzle Up
      case 2: return "warning"; // Authorized
      case 3: return "warning"; // Filling
      case 4: return "danger";  // Offline
      default: return "default";
    }
  };

  // Get product name from nozzle or derive from product code
  const getProductName = () => {
    if (nozzle.productName) return nozzle.productName;
    switch (nozzle.productCode) {
      case 1: return "P91";
      case 2: return "P95";
      case 3: return "Diesel";
      default: return `P${nozzle.productCode}`;
    }
  };

  // Get tank level color
  const getTankLevelColor = () => {
    if (tankLevel >= 60) return "bg-green-500";
    if (tankLevel >= 30) return "bg-yellow-500";
    return "bg-red-500";
  };

  // Compact card for grid view (like the mockup)
  if (compact) {
    return (
      <Card
        variant={isSelected ? "selected" : "default"}
        className={cn(
          "p-3 transition-all",
          disabled
            ? "opacity-60 cursor-not-allowed"
            : "cursor-pointer hover:shadow-md",
          isSelected && "bg-blue-50/50"
        )}
        onClick={disabled ? undefined : onClick}
      >
        {/* Header with icon and badge */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center",
              disabled ? "bg-gray-100" : "bg-pink-100"
            )}>
              <Fuel className={cn(
                "h-4 w-4",
                disabled ? "text-gray-400" : "text-pink-500"
              )} />
            </div>
            <div>
              <span className={cn(
                "font-semibold text-sm",
                disabled ? "text-gray-400" : "text-gray-900"
              )}>
                {pumpNo}-{nozzle.nozzleNo}
              </span>
              <p className={cn(
                "text-xs font-medium",
                disabled ? "text-gray-400" : "text-primary"
              )}>
                {getProductName()}
              </p>
            </div>
          </div>
          <Badge variant={getBadgeVariant()} className="text-[10px] px-1.5 py-0.5">
            {getStatusText()}
          </Badge>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-gray-500">Price per Liter:</span>
          <span className={cn(
            "font-semibold",
            disabled ? "text-gray-400" : "text-primary"
          )}>
            {nozzle.unitPrice} SR/L
          </span>
        </div>

        {/* Tank Level */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Tank Level:</span>
          <div className="flex items-center gap-1.5">
            <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={cn("h-full rounded-full", disabled ? "bg-gray-300" : getTankLevelColor())}
                style={{ width: `${tankLevel}%` }}
              />
            </div>
          </div>
        </div>
      </Card>
    );
  }

  // Full card (original design)
  return (
    <Card
      variant={isSelected ? "selected" : "default"}
      className={cn(
        "p-4 transition-all",
        disabled
          ? "opacity-60 cursor-not-allowed"
          : "cursor-pointer hover:shadow-md",
        isSelected && "bg-blue-50/50"
      )}
      onClick={disabled ? undefined : onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center",
            disabled ? "bg-gray-100" : "bg-pink-100"
          )}>
            <Fuel className={cn(
              "h-5 w-5",
              disabled ? "text-gray-400" : "text-pink-500"
            )} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={cn(
                "font-semibold",
                disabled ? "text-gray-400" : "text-gray-900"
              )}>
                {pumpNo}-{nozzle.nozzleNo}
              </span>
            </div>
            <span className={cn(
              "text-sm font-medium",
              disabled ? "text-gray-400" : "text-primary"
            )}>
              {getProductName()}
            </span>
          </div>
        </div>
        <Badge variant={getBadgeVariant()}>{getStatusText()}</Badge>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Price per Liter:</span>
          <span className={cn(
            "font-semibold",
            disabled ? "text-gray-400" : "text-primary"
          )}>
            {nozzle.unitPrice} SR/L
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Tank Level:</span>
          <div className="flex items-center gap-2">
            <Progress
              value={tankLevel}
              className="w-20"
              variant={disabled ? "default" : (tankLevel > 30 ? "success" : "warning")}
              size="sm"
            />
            <span className={cn(
              "font-medium",
              disabled ? "text-gray-400" : "text-gray-700"
            )}>{tankLevel}%</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
