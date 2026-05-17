"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Header from "@/components/Header";
import { useRouter } from "next/navigation";

interface Trip {
  id: string;
  status: string;
  origin: string;
  destination: string;
  date: string;
  time: string;
  seat: string;
  image: string;
  action: string;
}

export default function MisViajesPage() {
  const [activeTab, setActiveTab] = useState("proximos");
  const [upcomingTrips, setUpcomingTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();

  // Validación rápida de sesión y carga de datos
  useEffect(() => {
    const sessionStr = localStorage.getItem("userSession") || sessionStorage.getItem("userSession");
    if (!sessionStr) {
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }

    setIsAuthenticated(true);
    const sessionUser = JSON.parse(sessionStr);
    const passengerName = sessionUser.username || sessionUser.email || 'Pasajero';

    fetch(`http://localhost:3005/reservations/user/${encodeURIComponent(passengerName)}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const mappedTrips = data.map((res: any) => {
            // Formatear la fecha
            const dateObj = new Date(res.tripDate + "T00:00:00");
            const dateStr = dateObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

            // Validar que la imagen sea una URL válida para next/image
            let validImage = res.schedule?.location?.imageUrl;
            if (!validImage || (!validImage.startsWith('/') && !validImage.startsWith('http'))) {
              validImage = "/locations/barrancas.png";
            }
            
            return {
              id: res.reservationId,
              status: res.status === 'booked' ? "CONFIRMADO" : "CANCELADO",
              origin: res.schedule?.location?.startingLocation || "Origen",
              destination: res.schedule?.location?.finalLocation || "Destino",
              date: dateStr,
              time: res.schedule?.departureTime || "--:--",
              seat: res.seatNumber.toString(),
              image: validImage,
              action: "Ver Boleto"
            };
          });
          setUpcomingTrips(mappedTrips);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });

  }, [router]);

  return (
    <div className="min-h-screen bg-[#F9F9F9] font-[family-name:var(--font-geist-sans)] flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-12">
        {/* Título de la página */}
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Mis Viajes</h1>

        {/* Tabs */}
        <div className="flex items-center gap-8 border-b border-gray-200 mb-10">
          <button
            onClick={() => setActiveTab("proximos")}
            className={`pb-4 text-sm font-semibold transition-colors relative ${activeTab === "proximos"
                ? "text-brand"
                : "text-gray-500 hover:text-gray-800"
              }`}
          >
            Próximos
            {activeTab === "proximos" && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand rounded-t-full"></span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("historial")}
            className={`pb-4 text-sm font-semibold transition-colors relative ${activeTab === "historial"
                ? "text-brand"
                : "text-gray-500 hover:text-gray-800"
              }`}
          >
            Historial
            {activeTab === "historial" && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand rounded-t-full"></span>
            )}
          </button>
        </div>

        {/* Contenido de Tabs */}
        {activeTab === "proximos" && (
          <div className="mb-12">
            {!isAuthenticated && !loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-gray-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Inicia sesión para ver tus viajes</h3>
                <p className="text-gray-500 max-w-sm mb-6">
                  Necesitas acceder a tu cuenta para poder consultar tus próximos viajes.
                </p>
                <button
                  onClick={() => router.push("/login")}
                  className="bg-[#9A3A00] hover:bg-[#B04A00] text-white font-bold py-3 px-8 rounded-lg transition-colors shadow-md"
                >
                  Iniciar Sesión
                </button>
              </div>
            ) : loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand"></div>
              </div>
            ) : upcomingTrips.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-gray-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No tienes próximos viajes</h3>
                <p className="text-gray-500 max-w-sm">
                  Aún no tienes viajes registrados. ¡Anímate a planear tu próxima aventura!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcomingTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="bg-white rounded-2xl border border-gray-200 flex flex-col sm:flex-row overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                  >
                    {/* Imagen del viaje con Badge */}
                    <div className="relative w-full sm:w-2/5 h-48 sm:h-auto shrink-0">
                      <Image
                        src={trip.image}
                        alt={`Viaje a ${trip.destination}`}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute top-4 left-4 bg-[#B04A00] text-white text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                        {trip.status}
                      </div>
                    </div>

                    {/* Detalles del viaje */}
                    <div className="p-6 flex flex-col flex-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                        Ruta
                      </p>
                      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        {trip.origin}
                        <span className="text-brand font-light">→</span>
                        {trip.destination}
                      </h3>

                      <div className="flex items-start gap-8 mb-6">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                            Fecha
                          </p>
                          <p className="font-semibold text-gray-800">{trip.date}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                            Salida
                          </p>
                          <p className="font-semibold text-gray-800">{trip.time}</p>
                        </div>
                      </div>

                      <div className="mt-auto flex items-end justify-between">
                        <p className="text-sm font-medium text-gray-600">
                          Asiento {trip.seat}
                        </p>
                        <button className="bg-[#9A3A00] hover:bg-[#B04A00] text-white text-sm font-semibold py-2.5 px-6 rounded-lg transition-colors flex items-center gap-2">
                          {trip.action === "Descargar Pase" ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          )}
                          {trip.action}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "historial" && (
          <div className="mb-12">
            {!isAuthenticated && !loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-gray-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Inicia sesión para ver tu historial</h3>
                <p className="text-gray-500 max-w-sm mb-6">
                  Necesitas acceder a tu cuenta para poder consultar tu historial de viajes.
                </p>
                <button
                  onClick={() => router.push("/login")}
                  className="bg-[#9A3A00] hover:bg-[#B04A00] text-white font-bold py-3 px-8 rounded-lg transition-colors shadow-md"
                >
                  Iniciar Sesión
                </button>
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-gray-200 mb-12">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No hay viajes pasados</h3>
                <p className="text-gray-500 max-w-sm">
                  Aún no tienes viajes registrados en tu historial. ¡Anímate a planear tu próxima aventura!
                </p>
              </div>
            )}
          </div>
        )}

            {/* Sección Inferior: Promoción y Soporte */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Banner de Promoción */}
              <div className="lg:col-span-2 bg-[#A34300] rounded-2xl p-8 md:p-10 relative overflow-hidden flex flex-col justify-center">
                {/* Elemento gráfico decorativo simulando montañas */}
                <div className="absolute right-0 bottom-0 w-64 h-64 opacity-20 pointer-events-none">
                  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full fill-white">
                    <path d="M100 100 L150 200 L50 200 Z" />
                    <path d="M160 140 L200 200 L120 200 Z" />
                  </svg>
                </div>

                <div className="relative z-10 max-w-sm">
                  <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
                    Descubre la Sierra Tarahumara
                  </h2>
                  <p className="text-white/90 text-sm mb-8 leading-relaxed font-medium">
                    Reserva tu viaje redondo y obtén un 15% de descuento en tu próximo boleto.
                  </p>
                  <button className="bg-white text-[#A34300] font-bold text-sm px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors shadow-sm">
                    Ver Promociones
                  </button>
                </div>
              </div>

              {/* Caja de Ayuda */}
              <div className="bg-[#F3F3F3] rounded-2xl p-8 flex flex-col items-center justify-center text-center border border-gray-100">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-5 text-[#B04A00]">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-extrabold text-gray-900 mb-3">¿Necesitas ayuda?</h3>
                <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                  Estamos aquí para apoyarte en cualquier momento de tu trayecto.
                </p>
                <a href="/ayuda" className="text-[#B04A00] font-bold text-sm hover:underline flex items-center gap-1">
                  Contactar Soporte
                </a>
              </div>
            </div>
          </main>

      {/* Footer Minimalista como en el diseño */}
        <footer className="bg-[#EBEBEB] mt-auto">
          <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="font-extrabold text-gray-900">Chihuahueños S.A.</span>
              <span className="text-[11px] text-gray-500 font-medium">© 2024 Chihuahueños S.A. De C.V. All rights reserved.</span>
            </div>
            <div className="flex items-center gap-6 text-[11px] font-bold text-gray-500">
              <a href="#" className="hover:text-gray-900 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Contact Us</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Fleet Info</a>
            </div>
          </div>
        </footer>
    </div>
  );
}
