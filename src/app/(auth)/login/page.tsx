"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { useAuthStore } from "@/stores/auth";
import { api } from "@/lib/api";
import type { Station } from "@/types";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const { setStation, station: savedStation, loadSession, isAuthenticated } = useAuthStore();

  const [stations, setStations] = useState<Station[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station | null>(savedStation);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSession();
    fetchStations();
  }, [loadSession]);

  useEffect(() => {
    if (isAuthenticated && savedStation) {
      router.push("/home");
    }
  }, [isAuthenticated, savedStation, router]);

  const fetchStations = async () => {
    try {
      setIsLoading(true);
      const response = await api.getStations();
      if (response.code === 200 && response.data?.stations) {
        setStations(response.data.stations);
      }
    } catch (err) {
      setError("Failed to load stations");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredStations = stations.filter(
    (station) =>
      station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      station.location?.address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConfirm = () => {
    if (selectedStation) {
      setStation(selectedStation);
      router.push("/home");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-header p-6 pt-12 pb-8 rounded-b-3xl">
        <div className="flex justify-center mb-4">
          <Logo size="md" variant="light" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 -mt-4">
        <Card className="p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome</h1>
          <p className="text-gray-500 mb-6">Please select station</p>

          {/* Search */}
          <div className="relative mb-6">
            <Input
              placeholder="Search Station"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="h-5 w-5" />}
              className="bg-blue-50 border-blue-100"
            />
          </div>

          {/* Station List */}
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : error ? (
              <div className="text-center py-8 text-red-500">{error}</div>
            ) : filteredStations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No stations found
              </div>
            ) : (
              filteredStations.map((station) => (
                <StationCard
                  key={station.id}
                  station={station}
                  isSelected={selectedStation?.id === station.id}
                  onSelect={() => setSelectedStation(station)}
                />
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Footer */}
      <div className="p-4 safe-area-bottom">
        <Button
          fullWidth
          size="lg"
          onClick={handleConfirm}
          disabled={!selectedStation}
        >
          Confirm
        </Button>
      </div>
    </div>
  );
}

interface StationCardProps {
  station: Station;
  isSelected: boolean;
  onSelect: () => void;
}

function StationCard({ station, isSelected, onSelect }: StationCardProps) {
  return (
    <Card
      variant={isSelected ? "selected" : "default"}
      className={cn(
        "p-4 cursor-pointer transition-all",
        isSelected && "bg-blue-50/50"
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{station.name}</h3>
          <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
            <MapPin className="h-3.5 w-3.5" />
            <span>{station.location?.address || "Location"}</span>
          </div>
          {station.fuel_types && station.fuel_types.length > 0 && (
            <div className="flex gap-2 mt-2">
              {station.fuel_types.map((fuel) => (
                <span
                  key={fuel}
                  className="text-xs font-medium text-primary"
                >
                  {fuel}
                </span>
              ))}
            </div>
          )}
        </div>
        {isSelected && (
          <div className="bg-green-500 rounded-full p-1">
            <Check className="h-4 w-4 text-white" />
          </div>
        )}
      </div>
    </Card>
  );
}
