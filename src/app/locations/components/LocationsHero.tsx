"use client";

import { useState } from "react";

export default function LocationsHero() {
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [fecha, setFecha] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Buscando:", { origen, destino, fecha });
  };

  return (
    <section className="relative h-[480px] flex items-end justify-center bg-cover bg-center overflow-hidden">
      {/* Background gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, #1a0e00 0%, #3d2200 25%, #5a4030 50%, #8a7060 75%, #c0a890 100%)",
        }}
      />
      {/* Subtle overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40" />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-16">
        <h1 className="text-5xl font-extrabold text-white mb-3 drop-shadow-lg leading-tight max-w-xl">
          Explora la Grandeza del Norte
        </h1>
        <p className="text-white/80 text-base mb-8 max-w-lg leading-relaxed">
          Viaja con la seguridad y puntualidad de los expertos en el paisaje
          chihuahuense. Tu próxima aventura comienza aquí.
        </p>

        {/* Search widget */}
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-xl shadow-2xl p-2 flex flex-col sm:flex-row items-stretch gap-0 max-w-2xl"
        >
          {/* Origen */}
          <div className="flex items-center gap-2 px-4 py-3 flex-1 border-b sm:border-b-0 sm:border-r border-gray-200">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-brand shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                clipRule="evenodd"
              />
            </svg>
            <div className="flex-1">
              <p className="text-[11px] font-semibold text-gray-500 leading-none mb-0.5">
                Origen
              </p>
              <input
                type="text"
                placeholder="¿De dónde?"
                value={origen}
                onChange={(e) => setOrigen(e.target.value)}
                className="w-full text-sm text-gray-800 bg-transparent outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Destino */}
          <div className="flex items-center gap-2 px-4 py-3 flex-1 border-b sm:border-b-0 sm:border-r border-gray-200">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-brand shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                clipRule="evenodd"
              />
            </svg>
            <div className="flex-1">
              <p className="text-[11px] font-semibold text-gray-500 leading-none mb-0.5">
                Destino
              </p>
              <input
                type="text"
                placeholder="¿A dónde?"
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                className="w-full text-sm text-gray-800 bg-transparent outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Fecha */}
          <div className="flex items-center gap-2 px-4 py-3 flex-1 border-b sm:border-b-0 sm:border-r border-gray-200">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-brand shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <div className="flex-1">
              <p className="text-[11px] font-semibold text-gray-500 leading-none mb-0.5">
                Fecha
              </p>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full text-sm text-gray-800 bg-transparent outline-none"
              />
            </div>
          </div>

          {/* Buscar */}
          <button
            type="submit"
            className="bg-brand hover:bg-brand-dark text-white font-semibold px-6 py-3 rounded-lg m-1 flex items-center gap-2 transition-colors shrink-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
            Buscar
          </button>
        </form>
      </div>
    </section>
  );
}
