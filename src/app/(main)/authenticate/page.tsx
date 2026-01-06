"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Nfc, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type AuthStatus = "idle" | "scanning" | "success" | "error";

function AuthenticatePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pumpNo = searchParams.get("pump");
  const nozzleNo = searchParams.get("nozzle");

  const [status, setStatus] = useState<AuthStatus>("idle");
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Hardcoded NFC card ID for now
  const HARDCODED_NFC_CARD_ID = "NFC_CARD_ID_123456789";

  const handleNfcScan = async () => {
    setStatus("scanning");
    setError(null);

    try {
      // Simulate NFC scan delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const response = await api.authenticateNfc(HARDCODED_NFC_CARD_ID);

      if (response.code === 200 && response.data) {
        setEmployeeId(response.data.station_employee_id);
        setStatus("success");

        // Navigate to order page after short delay
        setTimeout(() => {
          router.push(
            `/order?pump=${pumpNo}&nozzle=${nozzleNo}&employee=${response.data.station_employee_id}`
          );
        }, 1000);
      } else {
        throw new Error(response.message || "Authentication failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
      setStatus("error");
    }
  };

  // Auto-start scanning on mount
  useEffect(() => {
    if (pumpNo && nozzleNo) {
      handleNfcScan();
    }
  }, [pumpNo, nozzleNo]);

  const getStatusIcon = () => {
    switch (status) {
      case "scanning":
        return (
          <div className="relative">
            <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
              <Nfc className="h-16 w-16 text-primary" />
            </div>
            <div className="absolute inset-0 rounded-full border-4 border-primary/30 animate-ping" />
          </div>
        );
      case "success":
        return (
          <div className="w-32 h-32 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </div>
        );
      case "error":
        return (
          <div className="w-32 h-32 rounded-full bg-red-100 flex items-center justify-center">
            <XCircle className="h-16 w-16 text-red-500" />
          </div>
        );
      default:
        return (
          <div className="w-32 h-32 rounded-full bg-gray-100 flex items-center justify-center">
            <Nfc className="h-16 w-16 text-gray-400" />
          </div>
        );
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "scanning":
        return "Scanning NFC Card...";
      case "success":
        return "Authentication Successful";
      case "error":
        return "Authentication Failed";
      default:
        return "Tap your NFC card";
    }
  };

  const getStatusSubtext = () => {
    switch (status) {
      case "scanning":
        return "Please hold your card near the reader";
      case "success":
        return `Employee: ${employeeId}`;
      case "error":
        return error || "Please try again";
      default:
        return "Place your employee card on the reader to continue";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-header p-4 pt-12 pb-6 safe-area-top">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-white" />
          </button>
          <h1 className="text-xl font-semibold text-white">Employee Authentication</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 -mt-4">
        <div className="bg-white rounded-t-3xl min-h-[calc(100vh-120px)] p-6">
          <div className="flex flex-col items-center justify-center py-12">
            {/* NFC Icon with Animation */}
            <div className="mb-8">{getStatusIcon()}</div>

            {/* Status Text */}
            <h2
              className={cn(
                "text-xl font-semibold mb-2",
                status === "success" && "text-green-600",
                status === "error" && "text-red-600",
                (status === "idle" || status === "scanning") && "text-gray-900"
              )}
            >
              {getStatusText()}
            </h2>

            <p className="text-gray-500 text-center max-w-xs">{getStatusSubtext()}</p>

            {/* Pump/Nozzle Info */}
            <div className="mt-8 p-4 bg-gray-50 rounded-xl w-full max-w-xs">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Pump</span>
                <span className="font-semibold text-gray-900">{pumpNo}</span>
              </div>
              <div className="flex justify-between items-center text-sm mt-2">
                <span className="text-gray-500">Nozzle</span>
                <span className="font-semibold text-gray-900">{nozzleNo}</span>
              </div>
            </div>

            {/* Retry Button (only show on error) */}
            {status === "error" && (
              <Button onClick={handleNfcScan} className="mt-8" size="lg">
                Try Again
              </Button>
            )}

            {/* Loading indicator for success redirect */}
            {status === "success" && (
              <div className="mt-8 flex items-center gap-2 text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Redirecting...</span>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AuthenticatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      }
    >
      <AuthenticatePageContent />
    </Suspense>
  );
}
