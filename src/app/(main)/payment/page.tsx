"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, DollarSign, CreditCard, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useOrderStore } from "@/stores/order";
import type { PaymentType } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";

function PaymentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const { currentOrder, fetchOrder, processPayment, isLoading } = useOrderStore();
  const [selectedPayment, setSelectedPayment] = useState<PaymentType>("cash");

  useEffect(() => {
    if (orderId) {
      fetchOrder(parseInt(orderId));
    }
  }, [orderId, fetchOrder]);

  const paymentMethods = [
    {
      type: "cash" as PaymentType,
      label: "Cash",
      icon: DollarSign,
    },
    {
      type: "pos" as PaymentType,
      label: "Visa",
      icon: CreditCard,
    },
    {
      type: "wallet" as PaymentType,
      label: "Mada",
      icon: Wallet,
      iconSrc: "/mada-logo.png",
    },
  ];

  const totalAmount = currentOrder?.amount_with_vat || currentOrder?.amount || 0;

  const handleConfirm = async () => {
    if (!orderId) return;

    try {
      await processPayment(parseInt(orderId), selectedPayment, totalAmount);

      if (selectedPayment === "pos") {
        // Navigate to POS terminal screen
        router.push(`/payment/terminal?orderId=${orderId}`);
      } else {
        // For cash, proceed directly to fueling
        router.push(`/fueling?orderId=${orderId}`);
      }
    } catch (error) {
      console.error("Failed to process payment:", error);
    }
  };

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
          <h1 className="text-xl font-semibold text-gray-900">Payment</h1>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Payment Required
        </h2>

        {/* Total Amount */}
        <Card className="p-6 mb-6 bg-gradient-primary text-center">
          <p className="text-white/80 text-sm mb-1">Total Amount</p>
          <p className="text-3xl font-bold text-white">
            {formatCurrency(totalAmount)}
          </p>
        </Card>

        {/* Payment Methods */}
        <h3 className="text-base font-semibold text-gray-900 mb-3">
          Select Method
        </h3>
        <div className="space-y-3">
          {paymentMethods.map((method) => (
            <Card
              key={method.type}
              variant={selectedPayment === method.type ? "selected" : "default"}
              className={cn(
                "p-4 cursor-pointer transition-all flex items-center gap-4",
                selectedPayment === method.type && "bg-blue-50/50"
              )}
              onClick={() => setSelectedPayment(method.type)}
            >
              <div
                className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  selectedPayment === method.type
                    ? "bg-primary/10"
                    : "bg-gray-100"
                )}
              >
                {method.iconSrc ? (
                  <span className="text-xs font-bold text-green-600">mada</span>
                ) : (
                  <method.icon
                    className={cn(
                      "h-5 w-5",
                      selectedPayment === method.type
                        ? "text-primary"
                        : "text-gray-500"
                    )}
                  />
                )}
              </div>
              <span className="font-medium text-gray-900">{method.label}</span>
            </Card>
          ))}
        </div>
      </main>

      {/* Footer */}
      <div className="p-4 safe-area-bottom">
        <Button fullWidth size="lg" onClick={handleConfirm} isLoading={isLoading}>
          Confirm Payment
        </Button>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      }
    >
      <PaymentPageContent />
    </Suspense>
  );
}
