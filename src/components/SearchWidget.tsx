"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

interface Location {
  locationId: string;
  startingLocation: string;
  finalLocation: string;
}

export default function SearchWidget() {
  const router = useRouter();
  const [locations, setLocations] = useState<Location[]>([]);
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [fecha, setFecha] = useState("");

  // Autocomplete states
  const [showOrigins, setShowOrigins] = useState(false);
  const [showDestinations, setShowDestinations] = useState(false);

  const originRef = useRef<HTMLDivElement>(null);
  const destinationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("http://localhost:3005/locations")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setLocations(data);
        }
      })
      .catch((err) => console.error("Error loading routes in SearchWidget:", err));
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (originRef.current && !originRef.current.contains(event.target as Node)) {
        setShowOrigins(false);
      }
      if (destinationRef.current && !destinationRef.current.contains(event.target as Node)) {
        setShowDestinations(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Compute unique starting locations and final locations
  const uniqueOrigins = locations.length > 0 
    ? Array.from(new Set(locations.map((l) => l.startingLocation))).sort()
    : ["Chihuahua", "Cd. Juárez", "Creel", "Delicias", "Parral", "Cuauhtémoc", "Guachochi"];

  const uniqueDestinations = locations.length > 0 
    ? Array.from(new Set(locations.map((l) => l.finalLocation))).sort()
    : ["Cd. Juárez", "Chihuahua", "Creel", "Delicias", "Parral", "Cuauhtémoc", "Guachochi"];

  // Filter locations based on user input
  const filteredOrigins = uniqueOrigins.filter((city) =>
    city.toLowerCase().includes(origen.toLowerCase())
  );

  const filteredDestinations = uniqueDestinations.filter((city) =>
    city.toLowerCase().includes(destino.toLowerCase())
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (origen) query.set("origen", origen);
    if (destino) query.set("destino", destino);
    if (fecha) query.set("fecha", fecha);

    router.push(`/locations?${query.toString()}`);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 w-full max-w-4xl mx-auto border border-gray-100 relative">
      <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-end">
        
        {/* Origin input with Autocomplete */}
        <div className="flex-1 w-full relative" ref={originRef}>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
            Punto de Origen
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="¿Desde dónde viajas?"
              value={origen}
              onChange={(e) => {
                setOrigen(e.target.value);
                setShowOrigins(true);
              }}
              onFocus={() => setShowOrigins(true)}
              className="pl-10 pr-4 w-full border border-gray-200 bg-white rounded-xl py-3 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all font-medium"
              required
              autoComplete="off"
            />
            {showOrigins && (
              <div className="absolute top-full left-0 right-0 z-50 bg-white rounded-xl shadow-xl mt-2 border border-gray-100 max-h-60 overflow-y-auto py-1">
                {filteredOrigins.length > 0 ? (
                  filteredOrigins.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setOrigen(city);
                        setShowOrigins(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-brand font-semibold transition-colors flex items-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      {city}
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-3 text-sm text-gray-400 text-center">No se encontraron ciudades</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Destination input with Autocomplete */}
        <div className="flex-1 w-full relative" ref={destinationRef}>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
            Punto de Destino
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="¿A dónde quieres ir?"
              value={destino}
              onChange={(e) => {
                setDestino(e.target.value);
                setShowDestinations(true);
              }}
              onFocus={() => setShowDestinations(true)}
              className="pl-10 pr-4 w-full border border-gray-200 bg-white rounded-xl py-3 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all font-medium"
              required
              autoComplete="off"
            />
            {showDestinations && (
              <div className="absolute top-full left-0 right-0 z-50 bg-white rounded-xl shadow-xl mt-2 border border-gray-100 max-h-60 overflow-y-auto py-1">
                {filteredDestinations.length > 0 ? (
                  filteredDestinations.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setDestino(city);
                        setShowDestinations(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-brand font-semibold transition-colors flex items-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                      </svg>
                      {city}
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-3 text-sm text-gray-400 text-center">No se encontraron ciudades</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Date Selector */}
        <div className="flex-1 w-full">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
            Fecha de Viaje
          </label>
          <input
            type="date"
            className="w-full border border-gray-200 rounded-xl py-3 px-4 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all font-medium"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
          />
        </div>

        {/* Submit */}
        <div className="w-full md:w-auto">
          <button
            type="submit"
            className="w-full md:w-auto bg-brand hover:bg-brand-dark text-white font-bold text-xs uppercase py-3.5 px-8 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 hover:-translate-y-0.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
            <span>Buscar Viaje</span>
          </button>
        </div>
      </form>
    </div>
  );
}
