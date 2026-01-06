import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "SAR"): string {
  return `${amount.toFixed(2)} ${currency}`;
}

export function formatVolume(liters: number): string {
  return `${liters.toFixed(2)}L`;
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function formatTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function calculateProgress(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(Math.round((current / target) * 100), 100);
}

export function getTankLevelColor(percentage: number): string {
  if (percentage >= 60) return "bg-green-500";
  if (percentage >= 30) return "bg-yellow-500";
  return "bg-red-500";
}

export function getPumpStatusColor(status: number): string {
  switch (status) {
    case 0: return "bg-gray-400"; // Idle
    case 1: return "bg-blue-500"; // Nozzle Up
    case 2: return "bg-yellow-500"; // Authorized
    case 3: return "bg-green-500"; // Filling
    case 4: return "bg-red-500"; // Offline
    default: return "bg-gray-400";
  }
}

export function getOrderStatusColor(status: string): string {
  switch (status) {
    case "pending": return "bg-yellow-100 text-yellow-800";
    case "authorized": return "bg-blue-100 text-blue-800";
    case "fueling": return "bg-green-100 text-green-800";
    case "completed": return "bg-green-100 text-green-800";
    case "cancelled": return "bg-gray-100 text-gray-800";
    case "failed": return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
}
