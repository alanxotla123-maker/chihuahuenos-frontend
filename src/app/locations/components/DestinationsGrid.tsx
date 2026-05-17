"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Location } from "../data/destinations";
import LocationCard from "./DestinationCard";

function DestinationsGridContent() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const searchParams = useSearchParams();
  const queryOrigen = searchParams.get("origen") || "";
  const queryDestino = searchParams.get("destino") || "";

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await fetch("http://localhost:3005/locations");
        if (!res.ok) throw new Error("Error al obtener ubicaciones");
        const data = await res.json();
        setLocations(data);
      } catch (err: unknown) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchLocations();
  }, []);

  // Reactive pre-filtering of locations based on homepage query parameters AND text input search
  const filtered = useMemo(() => {
    return locations.filter((loc) => {
      // 1. Match homepage query parameters if present
      const matchesQueryOrigen = queryOrigen
        ? loc.startingLocation.toLowerCase().includes(queryOrigen.toLowerCase())
        : true;
      const matchesQueryDestino = queryDestino
        ? loc.finalLocation.toLowerCase().includes(queryDestino.toLowerCase())
        : true;

      // 2. Match local manual input search text
      const matchesSearchText = search
        ? loc.locationName.toLowerCase().includes(search.toLowerCase()) ||
          loc.startingLocation.toLowerCase().includes(search.toLowerCase()) ||
          loc.finalLocation.toLowerCase().includes(search.toLowerCase())
        : true;

      return matchesQueryOrigen && matchesQueryDestino && matchesSearchText;
    });
  }, [locations, queryOrigen, queryDestino, search]);

  const handleClearFilters = () => {
    // Clear search parameters without a full reload, resetting history state
    window.history.replaceState(null, "", "/locations");
    window.location.reload();
  };

  return (
    <section className="py-14 px-6 max-w-7xl mx-auto">
      
      {/* Active Search Filter Badge Notification */}
      {(queryOrigen || queryDestino) && (
        <div className="mb-8 p-4 bg-orange-50 border border-orange-100 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex flex-wrap items-center gap-2 text-sm text-brand font-bold">
            <span className="flex items-center gap-1.5">
              <span>📍</span> Filtro de búsqueda activo:
            </span>
            <span className="text-gray-700 bg-white border border-gray-100 py-1 px-3 rounded-full text-xs font-bold shadow-sm">
              {queryOrigen || "Cualquier Origen"} ➔ {queryDestino || "Cualquier Destino"}
            </span>
          </div>
          <button
            onClick={handleClearFilters}
            className="text-xs text-brand hover:text-brand-dark font-extrabold underline transition-colors shrink-0"
          >
            Limpiar Filtros de Viaje
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Nuestros Destinos
          </h2>
          <p className="text-sm text-brand mt-1">
            Descubre las rutas y sucursales disponibles.
          </p>
        </div>

        {/* Search filter input */}
        <div className="relative max-w-xs w-full">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Filtrar por ciudad..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Cargando ubicaciones...</p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-red-400 mx-auto mb-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <p className="text-red-600 font-medium">{error}</p>
          <p className="text-red-400 text-sm mt-1">
            Asegúrate de que el backend esté corriendo en el puerto 3005.
          </p>
        </div>
      )}

      {/* Grid List */}
      {!loading && !error && (
        <>
          <p className="text-xs text-gray-400 mb-4 font-semibold uppercase tracking-wider">
            {filtered.length} ubicación{filtered.length !== 1 ? "es" : ""}{" "}
            encontrada{filtered.length !== 1 ? "s" : ""}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((loc) => (
              <LocationCard key={loc.locationId} location={loc} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 text-gray-300 mx-auto mb-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-gray-400 text-sm font-medium">
                No se encontraron ubicaciones para los filtros seleccionados.
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default function DestinationsGrid() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Cargando destinos...</p>
        </div>
      }
    >
      <DestinationsGridContent />
    </Suspense>
  );
}
