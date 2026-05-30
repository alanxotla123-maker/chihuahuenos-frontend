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
  passengerName: string;
  price: number;
  truckNumber: string;
  truckModel: string;
  arrivalTime: string;
  duration: string;
  stopsDescription: string;
  locationName: string;
}

export default function MisViajesPage() {
  const [activeTab, setActiveTab] = useState("proximos");
  const [upcomingTrips, setUpcomingTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Trip | null>(null);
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
              action: "Ver Boleto",
              passengerName: res.passengerName || "Pasajero",
              price: res.schedule?.price || 0,
              truckNumber: res.schedule?.truck?.truckNumber || "Sin asignar",
              truckModel: res.schedule?.truck?.model || "Standard",
              arrivalTime: res.schedule?.arrivalTime || "--:--",
              duration: res.schedule?.duration || "N/A",
              stopsDescription: res.schedule?.stopsDescription || "Directo",
              locationName: res.schedule?.location?.locationName || ""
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

        {/* Contenido de Viajes */}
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
                        <button
                          onClick={() => setSelectedTicket(trip)}
                          className="bg-[#9A3A00] hover:bg-[#B04A00] text-white text-sm font-semibold py-2.5 px-6 rounded-lg transition-colors flex items-center gap-2"
                        >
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



          </main>

      {/* Footer Minimalista como en el diseño */}
        <footer className="bg-[#EBEBEB] mt-auto">
          <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="font-extrabold text-gray-900">Chihuahueños S.A.</span>
              <span className="text-[11px] text-gray-500 font-medium">© {new Date().getFullYear()} Chihuahueños S.A. De C.V. All rights reserved.</span>
            </div>
            <div className="flex items-center gap-6 text-[11px] font-bold text-gray-500">
              <a href="#" className="hover:text-gray-900 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Contact Us</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Fleet Info</a>
            </div>
          </div>
        </footer>

      {/* ── TICKET DETAIL MODAL ── */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="bg-[#B04A00] p-6 text-white flex justify-between items-center">
              <div>
                <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  Boleto Digital
                </span>
                <h3 className="text-lg font-extrabold mt-1 text-white">Detalles del Viaje</h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-white/80 hover:text-white transition-colors bg-white/10 hover:bg-white/20 p-2 rounded-full"
                title="Cerrar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Ticket Content */}
            <div className="p-6 bg-gray-50 flex-1 space-y-6">
              
              {/* Ticket Card Style */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Header Ticket Section */}
                <div className="bg-[#fdfaf8] border-b border-dashed border-gray-200 p-5 relative">
                  {/* Decorative Ticket Punches (left & right circles) */}
                  <div className="absolute -bottom-3 -left-3 w-6 h-6 bg-gray-50 border border-gray-200 rounded-full z-10"></div>
                  <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-gray-50 border border-gray-200 rounded-full z-10"></div>
                  
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-xl font-black text-[#B04A00] tracking-tight">Chihuahueños</span>
                    <span className="text-[10px] font-extrabold px-3 py-1 bg-green-50 text-green-700 rounded-full uppercase">
                      {selectedTicket.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Origen</p>
                      <p className="text-base font-extrabold text-gray-800">{selectedTicket.origin}</p>
                    </div>
                    <div className="flex flex-col items-center px-4">
                      <span className="text-xs text-[#B04A00] font-bold">{selectedTicket.duration}</span>
                      <div className="w-16 flex items-center gap-1 my-1">
                        <div className="h-[2px] flex-1 bg-[#B04A00]/30" />
                        <div className="w-1.5 h-1.5 rounded-full bg-[#B04A00]" />
                        <div className="h-[2px] flex-1 bg-[#B04A00]/30" />
                      </div>
                      <span className="text-[9px] text-gray-400 font-semibold uppercase">{selectedTicket.stopsDescription}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Destino</p>
                      <p className="text-base font-extrabold text-gray-800">{selectedTicket.destination}</p>
                    </div>
                  </div>
                </div>

                {/* Ticket Details Body */}
                <div className="p-5 space-y-4 text-sm">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pasajero (Pagado por)</p>
                      <p className="font-semibold text-gray-800 truncate">{selectedTicket.passengerName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Asiento</p>
                      <p className="font-semibold text-[#B04A00] text-base font-extrabold">Asiento {selectedTicket.seat}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Fecha del Viaje</p>
                      <p className="font-semibold text-gray-800">{selectedTicket.date}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Hora de Salida</p>
                      <p className="font-semibold text-gray-800">{selectedTicket.time} hrs</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Camión Asignado</p>
                      <p className="font-semibold text-gray-800">
                        {selectedTicket.truckNumber} <span className="text-xs text-gray-500 font-medium font-sans">({selectedTicket.truckModel})</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Hora de Llegada (Est.)</p>
                      <p className="font-semibold text-gray-800">{selectedTicket.arrivalTime} hrs</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Costo del Pasaje</p>
                      <p className="text-lg font-black text-[#B04A00]">${Number(selectedTicket.price).toFixed(2)} MXN</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">ID de Boleto</p>
                      <p className="text-xs font-mono text-gray-500">{selectedTicket.id.split("-")[0].toUpperCase()}</p>
                    </div>
                  </div>
                </div>

                {/* Barcode Mock Section */}
                <div className="bg-gray-100/50 p-4 border-t border-gray-200 flex flex-col items-center justify-center gap-2">
                  {/* Mock Barcode */}
                  <div className="w-full max-w-[280px] h-12 bg-white border border-gray-200 rounded-md flex items-center justify-around px-4 select-none">
                    {Array.from({ length: 32 }).map((_, i) => {
                      const width = [1, 2, 3, 4, 1, 2][(i * 7) % 6];
                      const space = [2, 3, 4, 2, 1, 3][(i * 11) % 6];
                      return (
                        <div
                          key={i}
                          style={{ width: `${width}px`, marginRight: `${space}px` }}
                          className="h-8 bg-gray-800 shrink-0"
                        />
                      );
                    })}
                  </div>
                  <span className="text-[9px] font-mono tracking-widest text-gray-400 uppercase">
                    CH-{selectedTicket.id.slice(0, 18).toUpperCase()}
                  </span>
                </div>

              </div>

            </div>

            {/* Modal Footer actions */}
            <div className="bg-gray-100 p-4 flex gap-3 border-t border-gray-200 justify-end">
              <button
                onClick={() => setSelectedTicket(null)}
                className="px-5 py-2.5 bg-[#B04A00] hover:bg-[#873600] text-white rounded-xl text-sm font-semibold transition-colors shadow-md"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
