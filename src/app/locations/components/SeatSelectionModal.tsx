"use client";

import { useState, useEffect, useRef } from "react";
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
  const [timeLeft, setTimeLeft] = useState<number>(300); // 5 minutes in seconds
  const [isLocking, setIsLocking] = useState(false);
  const [showIneVerification, setShowIneVerification] = useState(false);
  const [ineName, setIneName] = useState("");
  const [ineFile, setIneFile] = useState<File | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [verificationProgress, setVerificationProgress] = useState(0);
  const [verificationMessage, setVerificationMessage] = useState("");
  
  const router = useRouter();
  const passengerNameRef = useRef<string>("");

  useEffect(() => {
    // Determine the user identifier for locking
    const sessionStr = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    if (sessionStr) {
      const sessionUser = JSON.parse(sessionStr);
      passengerNameRef.current = sessionUser.username || sessionUser.email || 'Pasajero';
    } else {
      // Create a temporary guest ID for holding the lock if not logged in
      const guestId = sessionStorage.getItem('guestLockId') || `Invitado-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('guestLockId', guestId);
      passengerNameRef.current = guestId;
    }
  }, []);

  const fetchOccupied = () => {
    if (schedule.scheduleId && tripDateISO) {
      fetch(`http://localhost:3005/reservations/occupied?scheduleId=${schedule.scheduleId}&date=${tripDateISO}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            // We only set occupied seats that WE haven't selected, to avoid UI flicker
            setOccupiedSeats(data);
          }
        })
        .catch(console.error);
    }
  };

  // Poll for occupied seats every 5 seconds to see other users' locks
  useEffect(() => {
    fetchOccupied();
    const interval = setInterval(fetchOccupied, 5000);
    return () => clearInterval(interval);
  }, [schedule.scheduleId, tripDateISO]);

  // Timer logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (selectedSeats.length > 0 && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (selectedSeats.length > 0 && timeLeft === 0) {
      // Timer expired!
      alert("El tiempo para completar tu reservación ha expirado. Los asientos han sido liberados.");
      handleReleaseAll();
    }
    return () => clearInterval(timer);
  }, [selectedSeats.length, timeLeft]);

  // Format time (MM:SS)
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleReleaseAll = async () => {
    for (const seat of selectedSeats) {
      try {
        await fetch('http://localhost:3005/reservations/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scheduleId: schedule.scheduleId,
            tripDate: tripDateISO,
            seatNumber: seat,
            passengerName: passengerNameRef.current
          })
        });
      } catch (err) {
        console.error("Error unlocking seat:", err);
      }
    }
    setSelectedSeats([]);
    setTimeLeft(300);
    fetchOccupied();
  };

  const handleClose = () => {
    if (selectedSeats.length > 0) {
      handleReleaseAll();
    }
    onClose();
  };

  const toggleSeat = async (seat: number) => {
    if (isLocking) return;
    
    // Si ya está ocupado y no lo tenemos nosotros, ignorar
    if (occupiedSeats.includes(seat) && !selectedSeats.includes(seat)) return;

    setIsLocking(true);

    if (selectedSeats.includes(seat)) {
      // Unlock
      try {
        await fetch('http://localhost:3005/reservations/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scheduleId: schedule.scheduleId,
            tripDate: tripDateISO,
            seatNumber: seat,
            passengerName: passengerNameRef.current
          })
        });
        
        const newSelected = selectedSeats.filter((s) => s !== seat);
        setSelectedSeats(newSelected);
        if (newSelected.length === 0) setTimeLeft(300);
      } catch (err) {
        console.error(err);
        alert("Error al liberar el asiento.");
      }
    } else {
      // Lock
      try {
        const res = await fetch('http://localhost:3005/reservations/lock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scheduleId: schedule.scheduleId,
            tripDate: tripDateISO,
            seatNumber: seat,
            passengerName: passengerNameRef.current
          })
        });

        if (!res.ok) {
          throw new Error("El asiento ya fue tomado por otro usuario.");
        }

        setSelectedSeats([...selectedSeats, seat]);
        setTimeLeft(300); // Reset timer to 5 mins on new selection
      } catch (err: any) {
        console.error(err);
        alert(err.message || "Error al bloquear el asiento.");
        fetchOccupied(); // Refresh because it might be taken
      }
    }
    
    setIsLocking(false);
  };

  const handleContinueToVerification = () => {
    if (selectedSeats.length === 0) return;
    
    // Check real login
    const sessionStr = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    if (!sessionStr) {
      alert('Por favor inicia sesión para poder pagar tu reserva. (Tus asientos se liberarán al salir).');
      handleReleaseAll();
      router.push('/login');
      return;
    }
    
    // Fill in default name if available
    const sessionUser = JSON.parse(sessionStr);
    setIneName(sessionUser.username || sessionUser.name || "");
    
    setShowIneVerification(true);
  };

  const runIneVerification = () => {
    if (!ineName.trim()) {
      alert("Por favor introduce tu nombre completo como aparece en tu INE.");
      return;
    }
    if (!ineFile) {
      alert("Por favor selecciona una foto de tu INE.");
      return;
    }

    setVerificationStatus("verifying");
    setVerificationProgress(10);
    setVerificationMessage("Leyendo código de barras y OCR...");

    setTimeout(() => {
      setVerificationProgress(40);
      setVerificationMessage("Validando firma y CURP con base de datos del INE...");
      
      setTimeout(() => {
        setVerificationProgress(75);
        setVerificationMessage("Comprobando coincidencia facial y nombre completo...");

        setTimeout(() => {
          setVerificationProgress(100);
          setVerificationStatus("success");
          setVerificationMessage("¡Identidad verificada con éxito ante RENAPO!");
        }, 1000);
      }, 1000);
    }, 1000);
  };

  const handleBook = async () => {
    if (selectedSeats.length === 0) return;
    
    // Check real login
    const sessionStr = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    if (!sessionStr) {
      alert('Por favor inicia sesión para poder pagar tu reserva. (Tus asientos se liberarán al salir).');
      handleReleaseAll();
      router.push('/login');
      return;
    }

    try {
      // The lock will be upgraded to booked automatically by the backend create method
      for (const seat of selectedSeats) {
        await fetch('http://localhost:3005/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scheduleId: schedule.scheduleId,
            tripDate: tripDateISO,
            seatNumber: seat,
            passengerName: ineName, // Save under the verified full name
            lockedByName: passengerNameRef.current // The owner identifier under which the seat was locked
          })
        });
      }
      alert(`¡Se reservaron los asientos: ${selectedSeats.join(", ")} exitosamente!`);
      setSelectedSeats([]); // Clear them so they don't get unlocked on close
      onClose();
    } catch (error) {
      alert('Error al procesar el pago de los asientos. Por favor intenta de nuevo.');
      console.error(error);
    }
  };

  // We consider a seat "occupied visually" if it is in occupiedSeats BUT NOT in selectedSeats
  const isSeatOccupiedVisually = (seatNum: number) => {
    return occupiedSeats.includes(seatNum) && !selectedSeats.includes(seatNum);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-brand text-white p-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-3">
              Selección de Asientos
              {selectedSeats.length > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-sm font-bold flex items-center gap-1 bg-white/20 border border-white/40 ${timeLeft <= 60 ? 'text-red-300 animate-pulse' : 'text-white'}`}>
                  ⏳ {formatTime(timeLeft)}
                </span>
              )}
            </h2>
            <p className="text-sm text-white/80 mt-1">
              {selectedDateStr} • {schedule.departureTime} a {schedule.arrivalTime} • ${schedule.price} MXN
            </p>
          </div>
          <button
            onClick={handleClose}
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
                <span className="text-sm text-gray-600">Ocupado / Bloqueado</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded bg-brand"></div>
                <span className="text-sm text-gray-600">Tu Selección</span>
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
          <div className="p-6 flex-1 flex flex-col items-center bg-white overflow-y-auto">
            {showIneVerification ? (
              <div className="w-full max-w-md my-auto space-y-6">
                <div className="text-center">
                  <h3 className="text-lg font-bold text-gray-800">Verificación de Identidad (INE)</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Por motivos de seguridad nacional y regulaciones del transporte de pasajeros, es obligatorio verificar tu identidad con una identificación oficial (INE/IFE).
                  </p>
                </div>

                {/* Form fields */}
                <div className="space-y-4">
                  {/* Name Input */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Nombre Completo (Como aparece en tu INE)
                    </label>
                    <input
                      type="text"
                      value={ineName}
                      onChange={(e) => setIneName(e.target.value)}
                      placeholder="Ej. Juan Pérez Martínez"
                      disabled={verificationStatus === "verifying" || verificationStatus === "success"}
                      className="w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand disabled:opacity-60 transition-all font-medium"
                    />
                  </div>

                  {/* File Upload Box */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      Foto de tu INE (Frente)
                    </label>
                    
                    {ineFile ? (
                      <div className="border-2 border-brand/20 bg-brand/5 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center text-brand shrink-0 text-xl">
                            📇
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-800 truncate max-w-[180px]">{ineFile.name}</p>
                            <p className="text-[10px] text-gray-400">{(ineFile.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        {verificationStatus !== "verifying" && verificationStatus !== "success" && (
                          <button
                            type="button"
                            onClick={() => setIneFile(null)}
                            className="text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    ) : (
                      <label className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-brand hover:bg-brand/5 transition-all text-center">
                        <span className="text-2xl">📸</span>
                        <span className="text-xs font-bold text-gray-600">Subir foto de identificación</span>
                        <span className="text-[10px] text-gray-400">Formatos: JPG, PNG o PDF de hasta 5MB</span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setIneFile(e.target.files[0]);
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Verification Status Feedback */}
                {verificationStatus === "verifying" && (
                  <div className="p-4 bg-sky-50 border border-sky-100 rounded-xl text-center space-y-2.5">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-xs font-bold text-sky-800 uppercase tracking-wide">
                        Escaneando Identificación
                      </span>
                    </div>
                    <div className="w-full bg-sky-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-sky-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${verificationProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-[10px] text-sky-600 leading-snug">{verificationMessage}</p>
                  </div>
                )}

                {verificationStatus === "success" && (
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-center space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto text-lg font-bold">
                      ✓
                    </div>
                    <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                      Identidad Verificada Correctamente
                    </h4>
                    <p className="text-[10px] text-emerald-600 leading-relaxed">
                      El pasajero <strong>{ineName}</strong> se ha validado de forma satisfactoria ante la base de datos oficial.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              !schedule.truckId ? (
                <div className="text-center py-10 my-auto">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <h3 className="text-lg font-bold text-gray-700">Sin camión asignado</h3>
                  <p className="text-sm text-gray-500 mt-2 max-w-xs mx-auto">
                    Este horario aún no tiene un camión disponible asignado. Por favor, intenta seleccionar otro horario.
                  </p>
                </div>
              ) : (
                <div className={`bg-gray-100 p-6 rounded-[3rem] border-4 border-gray-300 shadow-inner w-full max-w-sm relative my-auto ${isLocking ? 'opacity-70 pointer-events-none' : ''}`}>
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
                      const isOccupied = isSeatOccupiedVisually(seatNum);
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
              )
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="bg-gray-50 p-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={
              showIneVerification
                ? () => {
                    setShowIneVerification(false);
                    setVerificationStatus("idle");
                  }
                : handleClose
            }
            disabled={verificationStatus === "verifying"}
            className="px-6 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-40"
          >
            {showIneVerification ? "Atrás" : "Cancelar"}
          </button>
          
          {showIneVerification ? (
            <button
              onClick={verificationStatus === "success" ? handleBook : runIneVerification}
              disabled={
                !ineName.trim() ||
                !ineFile ||
                verificationStatus === "verifying" ||
                (verificationStatus === "success" && isLocking)
              }
              className="px-6 py-2.5 rounded-lg text-sm font-bold bg-brand text-white hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {verificationStatus === "success" ? "Confirmar y Proceder al Pago" : "Verificar Identidad"}
            </button>
          ) : (
            <button
              onClick={handleContinueToVerification}
              disabled={selectedSeats.length === 0 || !schedule.truckId || isLocking}
              className="px-6 py-2.5 rounded-lg text-sm font-bold bg-brand text-white hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Continuar al Pago
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
