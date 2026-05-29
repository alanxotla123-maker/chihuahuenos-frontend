"use client";

import React, { useState } from 'react';
import Link from 'next/link';

// Mock data based on the image
const ROWS = 7;
const COLS = ['A', 'B', 'C', 'D'];
const OCCUPIED_SEATS = ['3A', '3B', '4C', '4D', '5C', '5D'];
const PRICE_PER_SEAT = 1250;

export default function SeatsSelectionPage() {
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['2A']);

  const handleSeatClick = (seatId: string) => {
    if (OCCUPIED_SEATS.includes(seatId)) return;

    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((id) => id !== seatId);
      } else {
        return [...prev, seatId];
      }
    });
  };

  const isSelected = (seatId: string) => selectedSeats.includes(seatId);
  const isOccupied = (seatId: string) => OCCUPIED_SEATS.includes(seatId);

  const renderSeat = (row: number, col: string) => {
    const seatId = `${row}${col}`;
    const occupied = isOccupied(seatId);
    const selected = isSelected(seatId);

    let bgColor = 'bg-[#e5e5e5] text-gray-700 hover:bg-[#d4d4d4] cursor-pointer'; // Disponible
    if (occupied) {
      bgColor = 'bg-[#c5c1bd] text-gray-500 cursor-not-allowed'; // Ocupado
    } else if (selected) {
      bgColor = 'bg-[#b84a00] text-white hover:bg-[#a04000] cursor-pointer'; // Seleccionado
    }

    return (
      <button
        key={seatId}
        onClick={() => handleSeatClick(seatId)}
        disabled={occupied}
        className={`w-10 h-10 rounded-md flex items-center justify-center text-xs font-semibold transition-colors ${bgColor}`}
      >
        {seatId}
      </button>
    );
  };

  const totalPrice = selectedSeats.length * PRICE_PER_SEAT;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f5f2] font-sans text-gray-800">
      {/* HEADER */}
      <header className="bg-white px-8 py-4 flex items-center justify-between border-b border-gray-200">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-extrabold text-[#b84a00]">
            Chihuahueños
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="#" className="hover:text-[#b84a00]">Explorar</Link>
            <Link href="#" className="text-[#b84a00] border-b-2 border-[#b84a00] pb-1">Mis Viajes</Link>
            <Link href="#" className="hover:text-[#b84a00]">Sucursales</Link>
            <Link href="#" className="hover:text-[#b84a00]">Ayuda</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <button className="text-gray-500 hover:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
          </button>
          <button className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-[#b84a00]">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            Iniciar Sesión
          </button>
        </div>
      </header>

      {/* STEPPER */}
      <div className="bg-[#f8f5f2] py-6 border-b border-gray-200 flex justify-center">
        <div className="flex items-center gap-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-1 bg-[#b84a00]"></div>
            <span className="text-[#b84a00]">Búsqueda</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-1 bg-[#b84a00]"></div>
            <span className="text-[#b84a00]">Asientos</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-1 bg-[#d9c8b4]"></div>
            <span>Pasajeros</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-1 bg-[#d9c8b4]"></div>
            <span>Pago</span>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* LEFT PANEL - SEAT MAP */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-8 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-xl font-bold text-gray-900">Selecciona tus asientos</h1>
            <div className="flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1.5 rounded-md text-sm font-semibold">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" />
              </svg>
              Expira en 04:52
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative border-4 border-gray-200 rounded-[2rem] pt-12 pb-8 px-6 bg-[#fcfaf8] w-72">
              {/* Steering wheel icon */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>

              {/* Seats Grid */}
              <div className="flex flex-col gap-4 mt-6">
                {Array.from({ length: ROWS }).map((_, rowIndex) => {
                  const rowNum = rowIndex + 1;
                  return (
                    <div key={rowNum} className="flex justify-between items-center w-full">
                      <div className="flex gap-2">
                        {renderSeat(rowNum, 'A')}
                        {renderSeat(rowNum, 'B')}
                      </div>
                      
                      {/* Aisle (if row 5, show stairs icon) */}
                      <div className="w-6 flex justify-center items-center text-gray-300">
                        {rowNum === 5 && (
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5" />
                          </svg>
                        )}
                      </div>

                      <div className="flex gap-2">
                        {renderSeat(rowNum, 'C')}
                        {renderSeat(rowNum, 'D')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 mt-10 text-xs font-semibold text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-[#e5e5e5]"></div>
                <span>Disponible</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-[#b84a00]"></div>
                <span>Seleccionado</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-[#c5c1bd]"></div>
                <span>Ocupado</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL - SUMMARY */}
        <div className="w-full lg:w-[380px] flex flex-col gap-6">
          
          {/* Main Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            
            {/* Header Image/Gradient */}
            <div className="bg-gradient-to-r from-[#d95a00] to-[#b84a00] p-5 text-white">
              <div className="bg-white/20 inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-2">
                Clase Ejecutiva
              </div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                Chihuahua
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
                Cd. Juárez
              </h2>
            </div>

            <div className="p-6 flex flex-col gap-6">
              
              {/* Timing */}
              <div className="flex justify-between items-center text-sm">
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">Salida</p>
                  <p className="font-semibold text-gray-900 mt-0.5">Hoy, 14:30 hrs</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">Llegada</p>
                  <p className="font-semibold text-gray-900 mt-0.5">Hoy, 18:45 hrs</p>
                </div>
              </div>

              {/* Service Info */}
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                </svg>
                Unidad 1024 - Servicio Directo
              </div>

              <hr className="border-gray-200" />

              {/* Selected Seats List */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Asientos Seleccionados</p>
                <div className="flex flex-wrap gap-2">
                  {selectedSeats.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">Ningún asiento seleccionado</p>
                  ) : (
                    selectedSeats.map((seat) => (
                      <div key={seat} className="bg-[#fcf5f0] border border-[#f5e1d3] text-[#b84a00] px-3 py-1.5 rounded-md text-sm font-semibold flex items-center gap-2">
                        {seat} <span className="text-xs font-normal text-gray-600">Adulto</span>
                        <button 
                          onClick={() => handleSeatClick(seat)}
                          className="text-gray-400 hover:text-red-500 transition-colors ml-1"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                          </svg>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <hr className="border-gray-200" />

              {/* Total */}
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-sm text-gray-500">Total ({selectedSeats.length} Pasajero{selectedSeats.length !== 1 && 's'})</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-[#b84a00]">
                    ${totalPrice.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <button 
                disabled={selectedSeats.length === 0}
                className="w-full bg-[#0076b6] hover:bg-[#006096] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors mt-2"
              >
                Continuar al Pago
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
              </button>

            </div>
          </div>

          {/* Info Card */}
          <div className="bg-[#f0ece9] rounded-xl p-5 border border-[#e5e0dc] flex gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-[#0076b6] shrink-0 mt-0.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
            </svg>
            <div>
              <p className="text-sm font-bold text-gray-800 mb-1">Política de Cambios</p>
              <p className="text-xs text-gray-600 leading-relaxed">
                Puedes realizar cambios de fecha hasta 2 horas antes de tu salida sin cargo extra.
              </p>
            </div>
          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="bg-[#e5e0dc] border-t border-[#d9c8b4] px-8 py-6 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-lg font-extrabold text-gray-800">
            Chihuahueños
          </div>
          <div className="flex items-center gap-6 text-xs font-semibold text-gray-600">
            <Link href="#" className="hover:text-[#b84a00]">Términos y Condiciones</Link>
            <Link href="#" className="hover:text-[#b84a00]">Aviso de Privacidad</Link>
            <Link href="#" className="hover:text-[#b84a00]">Preguntas Frecuentes</Link>
            <Link href="#" className="hover:text-[#b84a00]">Contacto</Link>
          </div>
          <div className="text-xs text-gray-500">
            © {new Date().getFullYear()} Chihuahueños S.A. de C.V. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}
