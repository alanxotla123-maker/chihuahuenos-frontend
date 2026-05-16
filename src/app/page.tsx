"use client";

import Header from "@/components/Header";
import Hero from "@/components/Hero";
import RecentSearches from "@/components/RecentSearches";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F9F9F9] font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main>
        <Hero />
        <RecentSearches />
      </main>
    </div>
  );
}
