"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Fuel, Circle, DollarSign, Droplets } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal, ModalBody, ModalFooter } from "@/components/ui/modal";
import { usePumpStore } from "@/stores/pump";
import { useOrderStore } from "@/stores/order";
import { useAuthStore } from "@/stores/auth";
import { api } from "@/lib/api";
import type { FuelingType, Nozzle } from "@/types";
import { cn } from "@/lib/utils";

function OrderPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pumpNo = searchParams.get("pump");
  const nozzleNo = searchParams.get("nozzle");
  const employeeIdFromNfc = searchParams.get("employee");

  const { pumps, prices, fetchStationPumps, fetchPrices } = usePumpStore();
  const { createOrder, isLoading } = useOrderStore();
  const { station } = useAuthStore();

  const [selectedType, setSelectedType] = useState<FuelingType>("full_tank");
  const [presetValue, setPresetValue] = useState<string>("");
  const [showModal, setShowModal] = useState(true);
  const [nozzle, setNozzle] = useState<Nozzle | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Fetch pump data if not already loaded
  useEffect(() => {
    const loadData = async () => {
      if (station?.id && pumps.length === 0) {
        setIsLoadingData(true);
        api.loadToken();
        await Promise.all([
          fetchStationPumps(station.id),
          fetchPrices()
        ]);
        setIsLoadingData(false);
      }
    };
    loadData();
  }, [station?.id, pumps.length, fetchStationPumps, fetchPrices]);

  useEffect(() => {
    if (pumpNo && nozzleNo && pumps.length > 0) {
      const pump = pumps.find((p) => p.pumpNo === parseInt(pumpNo));
      if (pump?.nozzles) {
        const foundNozzle = pump.nozzles.find(
          (n) => n.nozzleNo === parseInt(nozzleNo)
        );
        setNozzle(foundNozzle || null);
      }
    }
  }, [pumpNo, nozzleNo, pumps]);

  const fuelingTypes = [
    {
      type: "full_tank" as FuelingType,
      label: "Full Tank",
      icon: Fuel,
      description: "Fill until the tank is full",
    },
    {
      type: "specific_volume" as FuelingType,
      label: "Liters",
      icon: Droplets,
      description: "Specify amount in liters",
    },
    {
      type: "specific_amount" as FuelingType,
      label: "Money",
      icon: DollarSign,
      description: "Specify amount in SAR",
    },
  ];

  const handleConfirm = async () => {
    if (!nozzle || !pumpNo || !nozzleNo || !station || !employeeIdFromNfc) return;

    try {
      const orderResponse = await createOrder({
        station_id: station.id,
        pump_no: pumpNo,
        nozzle_no: nozzleNo,
        fueling_type: selectedType,
        preset_value: selectedType !== "full_tank" ? presetValue : undefined,
        employee_id: employeeIdFromNfc,
        unit_price: price,
        auto_authorize: true,
      });

      // Navigate to fueling page with order details
      router.push(`/fueling?orderId=${orderResponse.order_id}`);
    } catch (error) {
      console.error("Failed to create order:", error);
    }
  };

  // Get product name from nozzle or derive from product code
  const getProductName = () => {
    if (nozzle?.productName) return nozzle.productName;
    if (!nozzle) return "";
    switch (nozzle.productCode) {
      case 1: return "P91";
      case 2: return "P95";
      case 3: return "Diesel";
      default: return `Product ${nozzle.productCode}`;
    }
  };

  const price = nozzle?.unitPrice || prices.find((p) => p.product_code === nozzle?.productCode)?.unit_price || 0;

  // Show loading while fetching pump data
  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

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
          <h1 className="text-xl font-semibold text-white">Select Type</h1>
        </div>
      </header>

      {/* Nozzle Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <ModalBody className="pt-6">
          {/* Nozzle Info */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-pink-100 flex items-center justify-center mx-auto mb-3">
              <Fuel className="h-8 w-8 text-pink-500" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">
              Nozzle {nozzleNo}
            </h2>
            <p className="text-primary font-medium">
              {getProductName()}, {price} SR/L
            </p>
          </div>

          {/* Fueling Type Selection */}
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Select Type
          </h3>
          <div className="space-y-3">
            {fuelingTypes.map((item) => (
              <Card
                key={item.type}
                variant={selectedType === item.type ? "selected" : "default"}
                className={cn(
                  "p-4 cursor-pointer transition-all flex items-center gap-4",
                  selectedType === item.type && "bg-blue-50/50"
                )}
                onClick={() => setSelectedType(item.type)}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    selectedType === item.type
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-500"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{item.label}</h4>
                </div>
                <Circle
                  className={cn(
                    "h-5 w-5",
                    selectedType === item.type
                      ? "text-primary fill-primary"
                      : "text-gray-300"
                  )}
                />
              </Card>
            ))}
          </div>

          {/* Preset Value Input */}
          {selectedType !== "full_tank" && (
            <div className="mt-4">
              <Input
                type="number"
                label={
                  selectedType === "specific_volume"
                    ? "Enter Liters"
                    : "Enter Amount (SAR)"
                }
                placeholder={
                  selectedType === "specific_volume" ? "e.g., 50" : "e.g., 100"
                }
                value={presetValue}
                onChange={(e) => setPresetValue(e.target.value)}
              />
            </div>
          )}
        </ModalBody>

        <ModalFooter>
          <Button
            fullWidth
            size="lg"
            onClick={handleConfirm}
            isLoading={isLoading}
            disabled={
              selectedType !== "full_tank" && (!presetValue || parseFloat(presetValue) <= 0)
            }
          >
            Confirm
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      }
    >
      <OrderPageContent />
    </Suspense>
  );
}
