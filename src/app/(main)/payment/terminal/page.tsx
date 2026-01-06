"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOrderStore } from "@/stores/order";
import { formatCurrency } from "@/lib/utils";

function TerminalPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const { currentOrder, authorizeOrder, cancelOrder, isLoading } = useOrderStore();
  const [status, setStatus] = useState<"waiting" | "success" | "failed">("waiting");

  const handleSuccess = async () => {
    if (!orderId) return;

    try {
      setStatus("success");
      await authorizeOrder(parseInt(orderId));
      // Navigate to fueling
      setTimeout(() => {
        router.push(`/fueling?orderId=${orderId}`);
      }, 1000);
    } catch (error) {
      console.error("Failed to authorize:", error);
      setStatus("failed");
    }
  };

  const handleFailure = () => {
    setStatus("failed");
  };

  const handleCancel = async () => {
    if (!orderId) return;

    try {
      await cancelOrder(parseInt(orderId));
      router.push("/home");
    } catch (error) {
      console.error("Failed to cancel:", error);
      router.push("/home");
    }
  };

  const totalAmount = currentOrder?.amount_with_vat || currentOrder?.amount || 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white p-4 pt-12 border-b border-gray-100 safe-area-top">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Authentication</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 flex flex-col">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Visa Payment</h2>
        <p className="text-gray-500 text-sm mb-6">
          Follow the instructions on the terminal
        </p>

        {/* Terminal Display */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-sm aspect-[4/3] rounded-2xl border-4 border-dashed border-primary/30 bg-primary/5 flex flex-col items-center justify-center p-6">
            <p className="text-primary/60 text-sm mb-4">Secure Payment</p>
            <p className="text-gray-500 text-sm mb-4">
              Please Tap or Insert Card
            </p>

            {/* WiFi Animation */}
            <div className="relative w-20 h-20 flex items-center justify-center my-4">
              <div className="absolute inset-0 animate-pulse-ring">
                <Wifi className="w-20 h-20 text-primary/30" />
              </div>
              <Wifi className="w-12 h-12 text-primary" />
            </div>

            <p className="text-2xl font-bold text-primary mt-4">
              {formatCurrency(totalAmount)}
            </p>
          </div>
        </div>

        {/* Simulation Buttons (for development) */}
        <div className="flex gap-3 mb-4">
          <Button
            variant="destructive"
            className="flex-1"
            onClick={handleFailure}
            disabled={isLoading || status !== "waiting"}
          >
            Simulate Failure
          </Button>
          <Button
            variant="success"
            className="flex-1"
            onClick={handleSuccess}
            disabled={isLoading || status !== "waiting"}
            isLoading={isLoading}
          >
            Simulate Success
          </Button>
        </div>
      </main>

      {/* Footer */}
      <div className="p-4 safe-area-bottom">
        <Button
          fullWidth
          size="lg"
          variant="outline"
          onClick={handleCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default function TerminalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      }
    >
      <TerminalPageContent />
    </Suspense>
  );
}
