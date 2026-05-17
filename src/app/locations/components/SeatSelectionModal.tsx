"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Props {
  schedule: any;
  onClose: () => void;
  selectedDateStr: string;
  tripDateISO: string;
}

export default function SeatSelectionModal({ schedule, onClose, selectedDateStr, tripDateISO }: Props) {
  const totalSeats = schedule.truck?.totalSeats || 40;
  const [occupiedSeats, setOccupiedSeats] = useState<number[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (schedule.scheduleId && tripDateISO) {
      fetch(`http://localhost:3005/reservations/occupied?scheduleId=${schedule.scheduleId}&date=${tripDateISO}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setOccupiedSeats(data);
        })
        .catch(console.error);
    }
  }, [schedule.scheduleId, tripDateISO]);

  const toggleSeat = (seat: number) => {
    if (occupiedSeats.includes(seat)) return;
    if (selectedSeats.includes(seat)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seat));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleBook = async () => {
    if (selectedSeats.length === 0) return;
    
    // Check if user is logged in
    const sessionStr = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    if (!sessionStr) {
      alert('Por favor inicia sesión para poder continuar con tu reserva.');
      router.push('/login');
      return;
    }
    
    const sessionUser = JSON.parse(sessionStr);
    const passengerName = sessionUser.username || sessionUser.email || 'Pasajero';

    try {
      for (const seat of selectedSeats) {
        await fetch('http://localhost:3005/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scheduleId: schedule.scheduleId,
            tripDate: tripDateISO,
            seatNumber: seat,
            passengerName: passengerName
          })
        });
      }
      alert(`¡Se reservaron los asientos: ${selectedSeats.join(", ")} exitosamente!`);
      onClose();
    } catch (error) {
      alert('Error al reservar los asientos. Por favor intenta de nuevo.');
      console.error(error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-brand text-white p-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Selección de Asientos</h2>
            <p className="text-sm text-white/80 mt-1">
              {selectedDateStr} • {schedule.departureTime} a {schedule.arrivalTime} • ${schedule.price} MXN
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col md:flex-row flex-1 overflow-y-auto">
          {/* Leyenda y detalles */}
          <div className="p-6 border-b md:border-b-0 md:border-r border-gray-200 w-full md:w-1/3 bg-gray-50 flex flex-col">
            <h3 className="font-bold text-gray-800 mb-4">Información del Viaje</h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded bg-white border border-gray-300"></div>
                <span className="text-sm text-gray-600">Disponible</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded bg-gray-300"></div>
                <span className="text-sm text-gray-600">Ocupado</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded bg-brand"></div>
                <span className="text-sm text-gray-600">Seleccionado</span>
              </div>
            </div>

            <div className="mt-auto">
              <p className="text-sm text-gray-500 mb-1">Asientos seleccionados:</p>
              <p className="font-bold text-lg text-gray-800">
                {selectedSeats.length > 0 ? selectedSeats.join(", ") : "Ninguno"}
              </p>
              
              <div className="h-px bg-gray-200 my-4"></div>
              
              <p className="text-sm text-gray-500 mb-1">Total a pagar:</p>
              <p className="font-extrabold text-2xl text-brand">
                ${(selectedSeats.length * schedule.price).toFixed(2)} MXN
              </p>
            </div>
          </div>

          {/* Mapa de asientos */}
          <div className="p-6 flex-1 flex flex-col items-center justify-center bg-white">
            {!schedule.truckId ? (
              <div className="text-center py-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <h3 className="text-lg font-bold text-gray-700">Sin camión asignado</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-xs mx-auto">
                  Este horario aún no tiene un camión disponible asignado. Por favor, intenta seleccionar otro horario.
                </p>
              </div>
            ) : (
              <div className="bg-gray-100 p-6 rounded-[3rem] border-4 border-gray-300 shadow-inner w-full max-w-sm relative">
                {/* Frente del camión (volante) */}
                <div className="flex justify-end mb-8 pr-4">
                  <div className="w-8 h-8 rounded-full border-4 border-gray-400 bg-gray-200 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-y-4 gap-x-2 relative">
                  {/* Pasillo central */}
                  <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-4 bg-gray-200/50 rounded-full"></div>
                  
                  {Array.from({ length: totalSeats }).map((_, i) => {
                    const seatNum = i + 1;
                    const isOccupied = occupiedSeats.includes(seatNum);
                    const isSelected = selectedSeats.includes(seatNum);
                    
                    // Separación para el pasillo (entre columna 2 y 3)
                    const isRightSide = (i % 4) >= 2;

                    return (
                      <button
                        key={seatNum}
                        onClick={() => toggleSeat(seatNum)}
                        disabled={isOccupied}
                        className={`
                          relative h-12 rounded-t-lg rounded-b-sm border-2 font-bold text-sm flex items-center justify-center transition-all
                          ${isRightSide ? "ml-4" : ""}
                          ${
                            isOccupied
                              ? "bg-gray-300 border-gray-400 text-gray-500 cursor-not-allowed"
                              : isSelected
                              ? "bg-brand border-brand-dark text-white shadow-md transform scale-105"
                              : "bg-white border-gray-300 text-gray-700 hover:border-brand hover:text-brand"
                          }
                        `}
                      >
                        {seatNum}
                        {/* Respaldo simulado */}
                        <div className={`absolute top-0 left-1 right-1 h-2 rounded-b-sm opacity-20 ${isSelected ? "bg-black" : "bg-gray-500"}`}></div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="bg-gray-50 p-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-200 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleBook}
            disabled={selectedSeats.length === 0 || !schedule.truckId}
            className="px-6 py-2.5 rounded-lg text-sm font-bold bg-brand text-white hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Continuar al Pago
          </button>
        </div>
      </div>
    </div>
  );
}
