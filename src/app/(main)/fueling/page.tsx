"use client";

import { useState, useEffect, Suspense, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Fuel, Droplets, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useOrderStore } from "@/stores/order";
import { usePumpStore } from "@/stores/pump";
import { useAuthStore } from "@/stores/auth";
import { formatCurrency, formatVolume, calculateProgress } from "@/lib/utils";

function FuelingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const {
    currentOrder,
    fetchOrder,
    endFueling,
    isLoading,
  } = useOrderStore();

  const { pumps, fetchStationPumps } = usePumpStore();
  const { station } = useAuthStore();
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const [volume, setVolume] = useState(0);
  const [amount, setAmount] = useState(0);

  // Get unit price safely (handles both number and string from API)
  const getUnitPrice = useCallback(() => {
    if (currentOrder?.unit_price) {
      return typeof currentOrder.unit_price === 'string'
        ? parseFloat(currentOrder.unit_price)
        : currentOrder.unit_price;
    }
    return 0;
  }, [currentOrder?.unit_price]);

  // Get the pump for this order to get real-time data
  // Handle type coercion since pump_no from order might be string or number
  const orderPumpNo = currentOrder?.pump_no ? Number(currentOrder.pump_no) : null;
  const currentPump = orderPumpNo ? pumps.find(p => p.pumpNo === orderPumpNo) : null;

  // Poll both pump status and order data for real-time fueling data
  useEffect(() => {
    if (!station?.id || !orderId) return;

    // Start polling pump status and order data
    const pollData = async () => {
      try {
        await Promise.all([
          fetchStationPumps(station.id),
          fetchOrder(parseInt(orderId))
        ]);
      } catch (error) {
        console.error("Failed to fetch fueling data:", error);
      }
    };

    // Initial fetch
    pollData();

    // Poll every 2 seconds for real-time updates during fueling
    pollingRef.current = setInterval(pollData, 2000);

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [station?.id, orderId, fetchStationPumps, fetchOrder]);

  // Update volume and amount - prioritize order data, fallback to pump data
  useEffect(() => {
    // Order data is the source of truth (updated by backend during fueling)
    const orderVolume = typeof currentOrder?.volume === 'string'
      ? parseFloat(currentOrder.volume)
      : (currentOrder?.volume || 0);
    const orderAmount = typeof currentOrder?.amount === 'string'
      ? parseFloat(currentOrder.amount)
      : (currentOrder?.amount || 0);

    // Use order data if available, otherwise fallback to pump real-time data
    if (orderVolume > 0 || orderAmount > 0) {
      setVolume(orderVolume);
      setAmount(orderAmount);
    } else if (currentPump && currentPump.status === 3) { // Status 3 = Filling
      setVolume(currentPump.volume || 0);
      setAmount(currentPump.amount || 0);
    }
  }, [currentOrder?.volume, currentOrder?.amount, currentPump]);

  // Calculate amount from volume if not provided (fallback calculation)
  useEffect(() => {
    const unitPrice = getUnitPrice();
    if (unitPrice > 0 && volume > 0 && amount === 0) {
      setAmount(volume * unitPrice);
    }
  }, [volume, amount, getUnitPrice]);

  const fetchOrderData = useCallback(async () => {
    if (orderId) {
      await fetchOrder(parseInt(orderId));
    }
  }, [orderId, fetchOrder]);

  useEffect(() => {
    fetchOrderData();
  }, [fetchOrderData]);

  const handleEndFueling = async () => {
    if (!orderId) return;

    try {
      await endFueling(parseInt(orderId));
      router.push(`/summary?orderId=${orderId}`);
    } catch (error) {
      console.error("Failed to end fueling:", error);
    }
  };

  // Calculate progress based on fueling type
  // Handle preset_value being string or number from API
  const getPresetValue = () => {
    if (!currentOrder?.preset_value) return 0;
    return typeof currentOrder.preset_value === 'string'
      ? parseFloat(currentOrder.preset_value)
      : currentOrder.preset_value;
  };

  const progress = (() => {
    if (currentOrder?.fueling_type === "full_tank") {
      // Assume 60L full tank for progress display
      return Math.min((volume / 60) * 100, 100);
    }

    const presetValue = getPresetValue();
    if (presetValue <= 0) return 0;

    if (currentOrder?.fueling_type === "specific_volume") {
      return calculateProgress(volume, presetValue);
    } else if (currentOrder?.fueling_type === "specific_amount") {
      return calculateProgress(amount, presetValue);
    }

    return 0;
  })();

  // Determine pump status for display
  const pumpStatus = currentPump?.status;
  const isFilling = pumpStatus === 3; // Status 3 = Filling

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
          <h1 className="text-xl font-semibold text-gray-900">
            {isFilling ? "Fueling in progress" : "Waiting for fueling"}
          </h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4">
        {/* Nozzle Info */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-pink-100 flex items-center justify-center mx-auto mb-3">
            <Fuel className="h-8 w-8 text-pink-500" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">
            {isFilling ? "Fueling in progress" : "Pump Authorized"}
          </h2>
          <p className="text-gray-500 text-sm">
            {currentOrder?.pump_no}-{currentOrder?.nozzle_no},{" "}
            {volume.toFixed(0)}L
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4 bg-blue-50 text-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-2">
              <Droplets className="h-5 w-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-primary">
              {formatVolume(volume)}
            </p>
            <p className="text-sm text-gray-500">Liters</p>
          </Card>

          <Card className="p-4 bg-green-50 text-center">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
              <DollarSign className="h-5 w-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(amount, "SAR")}
            </p>
            <p className="text-sm text-gray-500">Amount</p>
          </Card>
        </div>

        {/* Progress Section */}
        <Card className="p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Progress</span>
            <span className="text-sm font-semibold text-primary">
              {Math.round(progress)}%
            </span>
          </div>
          <Progress value={progress} variant="success" size="md" />

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Customer:</span>
              <span className="font-medium text-primary">
                {currentOrder?.employee_id || "Guest"}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Fueling Type:</span>
              <span className="font-medium">
                {currentOrder?.fueling_type === 'full_tank' ? 'Full Tank' :
                 currentOrder?.fueling_type === 'specific_volume' ? 'Specific Volume' :
                 currentOrder?.fueling_type === 'specific_amount' ? 'Specific Amount' : '-'}
              </span>
            </div>
            {currentOrder?.fueling_type !== 'full_tank' && getPresetValue() > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Target:</span>
                <span className="font-medium text-primary">
                  {currentOrder?.fueling_type === 'specific_volume'
                    ? `${getPresetValue().toFixed(1)} L`
                    : `${getPresetValue().toFixed(2)} SR`}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Price Per Liter:</span>
              <span className="font-medium">
                {getUnitPrice().toFixed(2)} SR
              </span>
            </div>
          </div>
        </Card>
      </main>

      {/* Footer */}
      <div className="p-4 safe-area-bottom">
        <Button
          fullWidth
          size="lg"
          variant="destructive"
          onClick={handleEndFueling}
          isLoading={isLoading}
        >
          End Fueling
        </Button>
      </div>
    </div>
  );
}

export default function FuelingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      }
    >
      <FuelingPageContent />
    </Suspense>
  );
}
