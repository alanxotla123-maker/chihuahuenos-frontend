"use client";

import Link from "next/link";
import { Location } from "../data/destinations";

interface Props {
  location: Location;
}

export default function LocationCard({ location }: Props) {
  return (
    <Link href={`/locations/${location.locationId}`} className="block">
    <div className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1 border border-gray-100">
      {/* Color header */}
      <div className="h-32 bg-gradient-to-br from-brand to-brand-dark relative overflow-hidden">
        {location.imageUrl ? (
          <img src={location.imageUrl} alt={location.locationName} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 opacity-20">
            <svg
              viewBox="0 0 400 120"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full"
            >
              <circle cx="350" cy="-20" r="100" fill="white" opacity="0.1" />
              <circle cx="50" cy="130" r="80" fill="white" opacity="0.08" />
            </svg>
          </div>
        )}
        {/* Overlay oscuro para que el texto se lea bien encima de la imagen */}
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute bottom-4 left-5 right-5">
          <div className="flex items-center gap-2">
            <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-white"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <h3 className="text-lg font-bold text-white drop-shadow-sm">
              {location.locationName}
            </h3>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="space-y-3">
          {/* Ciudad */}
          <div className="flex items-start gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-brand mt-0.5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            <div>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                Origen
              </p>
              <p className="text-sm font-medium text-gray-800">
                {location.startingLocation}
              </p>
            </div>
          </div>

          {/* Estado */}
          <div className="flex items-start gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-brand mt-0.5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064"
              />
            </svg>
            <div>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                Destino
              </p>
              <p className="text-sm font-medium text-gray-800">
                {location.finalLocation}
              </p>
            </div>
          </div>

          {/* Dirección */}
          <div className="flex items-start gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-brand mt-0.5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <div>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                Dirección
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                {location.startingLocation}
              </p>
            </div>
          </div>
        </div>

        {/* Action */}
        <button className="mt-5 w-full py-2.5 text-sm font-semibold text-brand border border-brand/30 rounded-xl hover:bg-brand hover:text-white transition-all duration-200 flex items-center justify-center gap-2 group-hover:border-brand">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
          Ver viajes disponibles
        </button>
      </div>
    </div>
    </Link>
  );
}
