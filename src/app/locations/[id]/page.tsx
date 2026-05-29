"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "@/components/Header";
import { Location } from "../data/destinations";
import SeatSelectionModal from "../components/SeatSelectionModal";

interface Schedule {
  scheduleId: string;
  locationId: string;
  truckId?: string;
  dayOfWeek: number;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableSeats: number;
  stops: number;
  stopsDescription: string;
}

const DAY_NAMES = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];
const DAY_FULL_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];



function getWeekDays(baseDate: Date) {
  const days = [];
  const startOfWeek = new Date(baseDate);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(d.getDate() + i);
    days.push(d);
  }
  return days;
}

export default function LocationDetailPage() {
  const params = useParams();
  const locationId = params.id as string;

  const [location, setLocation] = useState<Location | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [weekDays, setWeekDays] = useState<Date[]>(getWeekDays(new Date()));

  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);

  // Filtros
  const [filterTime, setFilterTime] = useState<string | null>(null);

  // Cargar location info
  useEffect(() => {
    fetch(`http://localhost:3005/locations/${locationId}`)
      .then((r) => r.json())
      .then((data) => setLocation(data))
      .catch(() => setError("No se pudo cargar la ubicación"));
  }, [locationId]);

  // Cargar horarios para el día seleccionado
  useEffect(() => {
    setLoading(true);
    const dayOfWeek = selectedDate.getDay();
    fetch(
      `http://localhost:3005/schedules/location/${locationId}?day=${dayOfWeek}`
    )
      .then((r) => r.json())
      .then((data) => {
        setSchedules(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setSchedules([]);
        setLoading(false);
      });
  }, [locationId, selectedDate]);

  // Actualizar semana cuando cambia la fecha
  useEffect(() => {
    setWeekDays(getWeekDays(selectedDate));
  }, [selectedDate]);

  const navigateWeek = (dir: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + dir * 7);
    setSelectedDate(newDate);
  };

  // Aplicar filtros
  const filteredSchedules = schedules.filter((s) => {
    if (filterTime) {
      const hour = parseInt(s.departureTime.split(":")[0], 10);
      if (filterTime === "manana" && (hour < 0 || hour >= 12)) return false;
      if (filterTime === "tarde" && (hour < 12 || hour >= 18)) return false;
      if (filterTime === "noche" && (hour < 18 || hour >= 24)) return false;
    }
    return true;
  });

  const selectedDayName =
    DAY_FULL_NAMES[selectedDate.getDay()];
  const selectedDateStr = `${selectedDayName}, ${selectedDate.getDate()} de ${MONTH_NAMES[selectedDate.getMonth()]} de ${selectedDate.getFullYear()}`;

  return (
    <div className="min-h-screen bg-[#F9F9F9] font-[family-name:var(--font-geist-sans)]">
      <Header />

      {/* Route header */}
      <div
        className="py-10 px-6"
        style={{
          background:
            "linear-gradient(135deg, #1a0e00 0%, #3d2200 30%, #5a4030 60%, #8a7060 100%)",
        }}
      >
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-extrabold text-white mb-1">
            {location?.startingLocation || "..."}{" "}
            <span className="text-white/60 mx-2">→</span>{" "}
            {location?.finalLocation || "..."}
          </h1>
          <p className="text-white/70 text-sm">
            {selectedDateStr} • 1 Adulto
          </p>
        </div>
      </div>

      {/* Day selector */}
      <div className="max-w-6xl mx-auto px-6 -mt-5">
        <div className="bg-white rounded-xl shadow-lg p-3 flex items-center gap-1">
          <button
            onClick={() => navigateWeek(-1)}
            className="p-2 text-gray-400 hover:text-brand transition-colors shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="flex-1 grid grid-cols-7 gap-1">
            {weekDays.map((day) => {
              const isSelected =
                day.toDateString() === selectedDate.toDateString();
              const isToday =
                day.toDateString() === new Date().toDateString();
              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(new Date(day))}
                  className={`flex flex-col items-center py-2 px-1 rounded-lg transition-all text-center ${
                    isSelected
                      ? "bg-brand text-white shadow-md"
                      : isToday
                      ? "bg-orange-50 text-brand border border-brand/20"
                      : "hover:bg-gray-50 text-gray-600"
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase">
                    {DAY_NAMES[day.getDay()]}
                  </span>
                  <span className="text-xl font-bold">{day.getDate()}</span>
                  <span className="text-[10px]">
                    {MONTH_NAMES[day.getMonth()].slice(0, 3)}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => navigateWeek(1)}
            className="p-2 text-gray-400 hover:text-brand transition-colors shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col lg:flex-row gap-6">
        {/* Sidebar filters */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="bg-white rounded-xl shadow-sm p-5 sticky top-24">
            <h3 className="font-bold text-gray-800 mb-4">Filtros</h3>

            {/* Horario */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-brand mb-2 uppercase tracking-wide">
                Horario de Salida
              </p>
              {[
                { key: "manana", label: "Mañana (00:00 - 12:00)" },
                { key: "tarde", label: "Tarde (12:00 - 18:00)" },
                { key: "noche", label: "Noche (18:00 - 24:00)" },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex items-center gap-2 py-1.5 cursor-pointer text-sm text-gray-600 hover:text-gray-800"
                >
                  <input
                    type="checkbox"
                    checked={filterTime === opt.key}
                    onChange={() =>
                      setFilterTime(filterTime === opt.key ? null : opt.key)
                    }
                    className="rounded border-gray-300 text-brand focus:ring-brand"
                  />
                  {opt.label}
                </label>
              ))}
            </div>


            <button
              onClick={() => {
                setFilterTime(null);
              }}
              className="w-full py-2 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Limpiar Filtros
            </button>
          </div>
        </aside>

        {/* Schedule list */}
        <div className="flex-1 space-y-4">
          {loading && (
            <div className="flex items-center justify-center py-20">
              <svg
                className="animate-spin h-8 w-8 text-brand"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
          )}

          {!loading && filteredSchedules.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-16 w-16 text-gray-300 mx-auto mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-bold text-gray-700 mb-1">
                No hay viajes disponibles
              </h3>
              <p className="text-sm text-gray-400">
                No se encontraron horarios para el{" "}
                <strong>{selectedDayName.toLowerCase()}</strong>. Intenta
                seleccionar otro día.
              </p>
            </div>
          )}

          {!loading &&
            filteredSchedules.map((schedule) => {
              return (
                <div
                  key={schedule.scheduleId}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                >
                  {/* Times */}
                  <div className="flex-1">

                    <div className="flex items-center gap-4">
                      {/* Departure */}
                      <div className="text-center">
                        <p className="text-2xl font-extrabold text-gray-900">
                          {schedule.departureTime}
                        </p>
                        <p className="text-[11px] text-gray-400 uppercase font-semibold">
                          {location?.startingLocation}
                        </p>
                      </div>

                      {/* Duration line */}
                      <div className="flex flex-col items-center flex-1 min-w-[100px]">
                        <p className="text-[11px] text-gray-400 mb-1">
                          {schedule.duration}
                        </p>
                        <div className="w-full flex items-center gap-1">
                          <div className="h-[2px] flex-1 bg-gray-200" />
                          <div className="w-2 h-2 rounded-full bg-brand" />
                          <div className="h-[2px] flex-1 bg-gray-200" />
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">
                          {schedule.stopsDescription}
                        </p>
                      </div>

                      {/* Arrival */}
                      <div className="text-center">
                        <p className="text-2xl font-extrabold text-gray-900">
                          {schedule.arrivalTime}
                        </p>
                        <p className="text-[11px] text-gray-400 uppercase font-semibold">
                          {location?.finalLocation}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Seats */}
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 sm:flex-col sm:items-center sm:px-4 sm:border-l border-gray-100">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <div className="text-center">
                      <p className="text-xs text-gray-400">Asientos</p>
                      <p className="font-semibold text-gray-700">
                        {schedule.availableSeats}
                      </p>
                      <p className="text-[10px] text-gray-400">disponibles</p>
                    </div>
                  </div>

                  {/* Price + button */}
                  <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 uppercase font-semibold">
                        Precio Total
                      </p>
                      <p className="text-2xl font-extrabold text-gray-900">
                        ${Number(schedule.price).toFixed(2)}
                      </p>
                      <p className="text-[10px] text-gray-400">MXN</p>
                    </div>
                    <button
                      onClick={() => setSelectedSchedule(schedule)}
                      className="bg-brand hover:bg-brand-dark text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Seleccionar
                    </button>
                  </div>
                </div>
              );
            })}

          {/* Promo banner */}
          {!loading && filteredSchedules.length > 0 && (
            <div className="bg-gradient-to-r from-brand-dark to-brand rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
              <div>
                <h3 className="text-white font-bold text-lg">
                  Viaje redondo con 15% de descuento
                </h3>
                <p className="text-white/80 text-sm mt-1">
                  Aprovecha nuestra promoción exclusiva comprando tu boleto de
                  regreso hoy mismo.
                </p>
              </div>
              <button className="bg-white text-brand font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-gray-100 transition-colors whitespace-nowrap">
                Ver Promociones
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12 py-10 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="font-bold text-gray-900 text-lg mb-2">
              Chihuahueños
            </h4>
            <p className="text-sm text-gray-500 leading-relaxed">
              Conectando el norte de México con seguridad, puntualidad y el
              mejor servicio desde hace más de 40 años.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-gray-700 text-sm mb-3 uppercase tracking-wide">
              Compañía
            </h5>
            <div className="space-y-1.5 text-sm text-gray-500">
              <p className="hover:text-brand cursor-pointer transition-colors">Términos</p>
              <p className="hover:text-brand cursor-pointer transition-colors">Privacidad</p>
              <p className="hover:text-brand cursor-pointer transition-colors">Facturación</p>
            </div>
          </div>
          <div>
            <h5 className="font-bold text-gray-700 text-sm mb-3 uppercase tracking-wide">
              Ayuda
            </h5>
            <div className="space-y-1.5 text-sm text-gray-500">
              <p className="hover:text-brand cursor-pointer transition-colors">Contacto</p>
              <p className="hover:text-brand cursor-pointer transition-colors">Preguntas Frecuentes</p>
              <p className="hover:text-brand cursor-pointer transition-colors">Sucursales</p>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Chihuahueños S.A. de C.V. Todos los derechos reservados.
          </p>
        </div>
      </footer>

      {/* Seat Selection Modal */}
      {selectedSchedule && (
        <SeatSelectionModal
          schedule={selectedSchedule}
          onClose={() => setSelectedSchedule(null)}
          selectedDateStr={selectedDateStr}
          tripDateISO={selectedDate.toISOString().split("T")[0]}
        />
      )}
    </div>
  );
}
