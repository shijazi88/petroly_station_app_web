"use client";

import { useEffect, Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Fuel, Droplets, DollarSign, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useOrderStore } from "@/stores/order";
import { formatCurrency, formatVolume, formatDate, formatTime } from "@/lib/utils";

function SummaryPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const { currentOrder, fetchOrder } = useOrderStore();

  const fetchOrderData = useCallback(async () => {
    if (orderId) {
      await fetchOrder(parseInt(orderId));
    }
  }, [orderId, fetchOrder]);

  useEffect(() => {
    fetchOrderData();
  }, [fetchOrderData]);

  const handlePrintReceipt = () => {
    // In production, this would trigger receipt printing
    window.print();
  };

  const handleNewTransaction = () => {
    router.push("/home");
  };

  // Get unit price safely (handles both number and string from API)
  const getUnitPrice = () => {
    if (currentOrder?.unit_price) {
      const price = typeof currentOrder.unit_price === 'string'
        ? parseFloat(currentOrder.unit_price)
        : currentOrder.unit_price;
      return price.toFixed(2);
    }
    return "0.00";
  };

  const summaryItems = [
    { label: "Pump:", value: `#${currentOrder?.pump_no}` },
    { label: "Fuel Type:", value: currentOrder?.fuel_type || "P95", highlight: true },
    {
      label: "Price Per Liter:",
      value: `${getUnitPrice()} SR`,
      highlight: true,
    },
    { label: "Payment Method:", value: currentOrder?.payment_type || "Cash" },
    { label: "Customer:", value: currentOrder?.employee_id || "Guest", highlight: true },
    { label: "Card ID:", value: currentOrder?.rfid || "N/A" },
    {
      label: "Date:",
      value: currentOrder?.createdAt
        ? formatDate(currentOrder.createdAt)
        : formatDate(new Date()),
    },
    {
      label: "Time:",
      value: currentOrder?.createdAt
        ? formatTime(currentOrder.createdAt)
        : formatTime(new Date()),
    },
  ];

  // Parse volume and amount safely (API may return strings)
  const volume = typeof currentOrder?.volume === 'string'
    ? parseFloat(currentOrder.volume)
    : (currentOrder?.volume || 0);
  const amount = typeof currentOrder?.amount === 'string'
    ? parseFloat(currentOrder.amount)
    : (currentOrder?.amount || 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white p-4 pt-12 border-b border-gray-100 safe-area-top">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/home")}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Summary</h1>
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
            Transaction Summary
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

        {/* Summary Details */}
        <Card className="p-4">
          {summaryItems.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
            >
              <span className="text-sm text-gray-500">{item.label}</span>
              <span
                className={`text-sm font-medium ${
                  item.highlight ? "text-primary" : "text-gray-900"
                }`}
              >
                {item.value}
              </span>
            </div>
          ))}
        </Card>
      </main>

      {/* Footer */}
      <div className="p-4 safe-area-bottom flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={handlePrintReceipt}
        >
          <Printer className="h-4 w-4 mr-2" />
          Print Receipt
        </Button>
        <Button className="flex-1" onClick={handleNewTransaction}>
          New Transaction
        </Button>
      </div>
    </div>
  );
}

export default function SummaryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      }
    >
      <SummaryPageContent />
    </Suspense>
  );
}
