"use client";

import Header from "@/components/Header";
import LocationsHero from "./components/LocationsHero";
import DestinationsGrid from "./components/DestinationsGrid";

export default function LocationsPage() {
  return (
    <div className="min-h-screen bg-[#F9F9F9] font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main>
        <LocationsHero />
        <DestinationsGrid />
      </main>
    </div>
  );
}
