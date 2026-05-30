"use client";

import { useState, useEffect, useMemo } from "react";

interface Schedule {
  scheduleId?: string;
  locationId: string;
  truckId?: string;
  dayOfWeek: number; // 0=Domingo, 1=Lunes... 6=Sábado
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableSeats: number;
  stops: number;
  stopsDescription: string;
}

interface Location {
  locationId: string;
  locationName: string;
  startingLocation: string;
  finalLocation: string;
}

interface Truck {
  truckId: string;
  truckNumber: string;
  model: string;
}

const DAYS_OF_WEEK = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export default function AdminSchedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter & Pagination States
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Modals States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentSchedule, setCurrentSchedule] = useState<Schedule | null>(null);
  const [selectedDays, setSelectedDays] = useState<number[]>([1]);

  const [formData, setFormData] = useState<Schedule>({
    locationId: "",
    truckId: "",
    dayOfWeek: 1,
    departureTime: "08:00",
    arrivalTime: "12:00",
    duration: "4h 00m",
    price: 450,
    availableSeats: 40,
    stops: 0,
    stopsDescription: "Directo",
  });

  const [seeding, setSeeding] = useState(false);

  // Fetch all data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [sRes, lRes, tRes] = await Promise.all([
        fetch("http://localhost:3005/schedules").catch(() => null),
        fetch("http://localhost:3005/locations").catch(() => null),
        fetch("http://localhost:3005/trucks").catch(() => null),
      ]);

      const schedulesData = sRes?.ok ? await sRes.json() : [];
      const locationsData = lRes?.ok ? await lRes.json() : [];
      const trucksData = tRes?.ok ? await tRes.json() : [];

      setSchedules(schedulesData);
      setLocations(locationsData);
      setTrucks(trucksData);
    } catch (err) {
      console.error("Error loading scheduling data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Seed default schedules
  const handleSeedData = async () => {
    if (locations.length === 0) {
      alert("Por favor, asegúrate de tener al menos una Ruta (Destino) creada antes de sembrar horarios.");
      return;
    }
    setSeeding(true);
    try {
      const locId = locations[0].locationId;
      const trkId = trucks[0]?.truckId || undefined;

      const demoSchedules = [
        {
          locationId: locId,
          truckId: trkId,
          dayOfWeek: 1, // Lunes
          departureTime: "08:00",
          arrivalTime: "12:30",
          duration: "4h 30m",
          price: 450,
          availableSeats: 40,
          stops: 0,
          stopsDescription: "Directo",
        },
        {
          locationId: locId,
          truckId: trkId,
          dayOfWeek: 3, // Miércoles
          departureTime: "07:00",
          arrivalTime: "14:00",
          duration: "7h 00m",
          price: 1250,
          availableSeats: 44,
          stops: 2,
          stopsDescription: "2 escalas",
        },
        {
          locationId: locId,
          truckId: trkId,
          dayOfWeek: 5, // Viernes
          departureTime: "09:15",
          arrivalTime: "13:45",
          duration: "4h 30m",
          price: 650,
          availableSeats: 38,
          stops: 1,
          stopsDescription: "1 escala",
        },
      ];

      for (const s of demoSchedules) {
        await fetch("http://localhost:3005/schedules", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(s),
        });
      }

      await fetchData();
      alert("¡Horarios semanales sembrados con éxito!");
    } catch (err) {
      console.error(err);
      alert("Error al sembrar horarios.");
    } finally {
      setSeeding(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let finalValue: any = value;

    if (name === "dayOfWeek" || name === "stops" || name === "availableSeats") {
      finalValue = parseInt(value, 10) || 0;
    } else if (name === "price") {
      finalValue = parseFloat(value) || 0;
    }

    setFormData((prev) => ({ ...prev, [name]: finalValue }));
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.locationId) {
      alert("Debes seleccionar una Ruta.");
      return;
    }

    // Clean optional truckId if empty
    const submissionData: any = { ...formData };
    if (!submissionData.truckId) {
      delete submissionData.truckId;
    }

    // Pass the selected days array to the backend for bulk creation
    delete submissionData.dayOfWeek;
    submissionData.daysOfWeek = selectedDays;

    try {
      const res = await fetch("http://localhost:3005/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionData),
      });

      if (!res.ok) throw new Error("Error al registrar horario");
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error al registrar el horario.");
    }
  };

  const handleEditClick = (schedule: Schedule) => {
    setCurrentSchedule(schedule);
    setFormData({
      locationId: schedule.locationId,
      truckId: schedule.truckId || "",
      dayOfWeek: schedule.dayOfWeek,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      duration: schedule.duration,
      price: schedule.price,
      availableSeats: schedule.availableSeats,
      stops: schedule.stops,
      stopsDescription: schedule.stopsDescription,
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSchedule?.scheduleId) return;

    // Clean optional truckId if empty
    const submissionData = { ...formData };
    if (!submissionData.truckId) {
      submissionData.truckId = undefined; // lets TypeORM know to SET NULL or clear
    }

    try {
      const res = await fetch(`http://localhost:3005/schedules/${currentSchedule.scheduleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionData),
      });

      if (!res.ok) throw new Error("Error al actualizar horario");
      setShowEditModal(false);
      setCurrentSchedule(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error al actualizar el horario.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este horario de salida semanal?")) return;
    try {
      const res = await fetch(`http://localhost:3005/schedules/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Error al eliminar");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error al eliminar el horario.");
    }
  };

  // Search filter (filters by route starting location, route final location, or stops description)
  const filteredSchedules = schedules.filter((s) => {
    const route = locations.find((l) => l.locationId === s.locationId);
    const routeName = route ? `${route.startingLocation} ${route.finalLocation}`.toLowerCase() : "";
    const term = searchQuery.toLowerCase();
    const dayName = DAYS_OF_WEEK[s.dayOfWeek]?.toLowerCase() || "";
    return routeName.includes(term) || dayName.includes(term) || s.stopsDescription.toLowerCase().includes(term);
  });

  // Pagination
  const totalPages = Math.ceil(filteredSchedules.length / itemsPerPage) || 1;
  const paginatedSchedules = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSchedules.slice(start, start + itemsPerPage);
  }, [filteredSchedules, currentPage]);

  const startRecord = (currentPage - 1) * itemsPerPage + 1;
  const endRecord = Math.min(currentPage * itemsPerPage, filteredSchedules.length);

  // Statistics
  const stats = useMemo(() => {
    const total = schedules.length;
    const avgPrice = total
      ? Math.round(schedules.reduce((sum, s) => sum + Number(s.price), 0) / total)
      : 0;
    const weekendTrips = schedules.filter((s) => s.dayOfWeek === 0 || s.dayOfWeek === 5 || s.dayOfWeek === 6).length;
    const uniqueDays = new Set(schedules.map((s) => s.dayOfWeek)).size;

    return { total, avgPrice, weekendTrips, uniqueDays };
  }, [schedules]);

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-lg">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <svg
              className="h-5 w-5 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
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
          </span>
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all shadow-sm"
            placeholder="Buscar por día, origen o destino..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {schedules.length === 0 && !loading && locations.length > 0 && (
            <button
              onClick={handleSeedData}
              disabled={seeding}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm rounded-xl transition-all shadow-md flex items-center gap-2"
            >
              {seeding ? <span>Sembrando...</span> : <span>Cargar Horarios Demo</span>}
            </button>
          )}

          <button
            onClick={() => {
              setFormData({
                locationId: locations[0]?.locationId || "",
                truckId: trucks[0]?.truckId || "",
                dayOfWeek: 1,
                departureTime: "08:00",
                arrivalTime: "12:00",
                duration: "4h 00m",
                price: 450,
                availableSeats: 40,
                stops: 0,
                stopsDescription: "Directo",
              });
              setSelectedDays([1]); // Reset to Monday (Lunes)
              setShowAddModal(true);
            }}
            className="px-5 py-2.5 bg-brand hover:bg-brand-dark text-white font-semibold text-sm rounded-xl transition-all shadow-md flex items-center gap-2 hover:-translate-y-0.5"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span>Programar Salida</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Salidas Activas</p>
          <p className="text-3xl font-extrabold text-brand mt-2">{stats.total}</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase">Salidas programadas semanales</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Cobertura Semanal</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">{stats.uniqueDays} / 7</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase">Días activos con servicio</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Tarifa Promedio</p>
          <p className="text-3xl font-extrabold text-sky-600 mt-2">${stats.avgPrice} MXN</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase">Costo medio por pasaje</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Salidas Fin de Semana</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-2">{stats.weekendTrips}</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase">Viajes en Vie / Sáb / Dom</p>
        </div>
      </div>

      {/* Grid List Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <th className="p-4 pl-6">Ruta</th>
                <th className="p-4">Día de Salida</th>
                <th className="p-4">Horario</th>
                <th className="p-4">Duración / Paradas</th>
                <th className="p-4 text-center">Camión Asignado</th>
                <th className="p-4 text-right">Precio Boleto</th>
                <th className="p-4 pr-6 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm font-medium mt-1">Cargando salidas semanales...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredSchedules.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-gray-400">
                    <p className="text-sm font-medium">No se encontraron horarios registrados.</p>
                    {schedules.length === 0 && (
                      <p className="text-xs text-gray-400 mt-1">
                        Utiliza el botón de arriba para sembrar algunos horarios automáticos de demostración.
                      </p>
                    )}
                  </td>
                </tr>
              ) : (
                paginatedSchedules.map((schedule) => {
                  const route = locations.find((l) => l.locationId === schedule.locationId);
                  const truck = trucks.find((t) => t.truckId === schedule.truckId);

                  return (
                    <tr key={schedule.scheduleId} className="hover:bg-gray-50/50 transition-colors">
                      {/* Route Name */}
                      <td className="p-4 pl-6 font-semibold text-gray-900 text-sm">
                        <div className="flex flex-col">
                          <span>{route ? route.locationName : "Ruta No Encontrada"}</span>
                          <span className="text-[10px] text-gray-400 font-medium">
                            {route ? `${route.startingLocation} ➔ ${route.finalLocation}` : "-"}
                          </span>
                        </div>
                      </td>

                      {/* Day of Week */}
                      <td className="p-4 text-sm font-bold text-gray-700">
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                          {DAYS_OF_WEEK[schedule.dayOfWeek]}
                        </span>
                      </td>

                      {/* Departure / Arrival Time */}
                      <td className="p-4 text-sm text-gray-800 font-medium">
                        <div className="flex flex-col">
                          <span className="text-gray-900">{schedule.departureTime} a {schedule.arrivalTime}</span>
                          <span className="text-[10px] text-gray-400">Salida diaria asignada</span>
                        </div>
                      </td>

                      {/* Duration / Stops */}
                      <td className="p-4 text-sm text-gray-600 font-medium">
                        <div className="flex flex-col">
                          <span>{schedule.duration}</span>
                          <span className="text-[10px] text-emerald-600 font-bold uppercase">
                            {schedule.stopsDescription || "Directo"}
                          </span>
                        </div>
                      </td>

                      {/* Assigned Truck */}
                      <td className="p-4 text-center">
                        {truck ? (
                          <div className="inline-flex flex-col items-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 text-brand text-xs font-bold">
                              🚌 {truck.truckNumber}
                            </span>
                            <span className="text-[9px] text-gray-400 font-medium mt-0.5">{truck.model}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Sin asignar</span>
                        )}
                      </td>

                      {/* Price */}
                      <td className="p-4 text-right font-extrabold text-gray-900 text-sm">
                        ${schedule.price} MXN
                      </td>

                      {/* Actions */}
                      <td className="p-4 pr-6 text-center">
                        <div className="inline-flex items-center gap-3 justify-center">
                          <button
                            onClick={() => handleEditClick(schedule)}
                            title="Editar"
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                              />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(schedule.scheduleId!)}
                            title="Eliminar"
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {filteredSchedules.length > 0 && (
          <div className="bg-white px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-gray-500 font-medium">
              Mostrando {startRecord} a {endRecord} de{" "}
              <span className="font-semibold text-gray-700">{filteredSchedules.length}</span> horarios
            </span>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((c) => Math.max(1, c - 1))}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isSelected = currentPage === pageNum;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-brand text-white shadow-sm"
                        : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((c) => Math.min(totalPages, c + 1))}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADD SCHEDULE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="h-14 bg-gradient-to-r from-brand to-brand-dark flex items-center justify-between px-6">
              <h3 className="text-base font-bold text-white">Programar Nueva Salida Semanal</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-white/80 hover:text-white transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Route Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ruta Asignada</label>
                  <select
                    required
                    name="locationId"
                    value={formData.locationId}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  >
                    <option value="">Selecciona Ruta...</option>
                    {locations.map((loc) => (
                      <option key={loc.locationId} value={loc.locationId}>
                        {loc.locationName} ({loc.startingLocation} ➔ {loc.finalLocation})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Truck Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Camión (Opcional)</label>
                  <select
                    name="truckId"
                    value={formData.truckId || ""}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  >
                    <option value="">Sin Asignar</option>
                    {trucks.map((truck) => (
                      <option key={truck.truckId} value={truck.truckId}>
                        {truck.truckNumber} - {truck.model}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Day(s) of Week Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Días de Salida</label>
                <div className="flex flex-wrap gap-2 items-center">
                  {DAYS_OF_WEEK.map((day, index) => {
                    const isSelected = selectedDays.includes(index);
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => {
                          if (selectedDays.includes(index)) {
                            if (selectedDays.length > 1) {
                              setSelectedDays(selectedDays.filter((d) => d !== index));
                            }
                          } else {
                            setSelectedDays([...selectedDays, index]);
                          }
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                          isSelected
                            ? "bg-brand text-white border-brand shadow-sm"
                            : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedDays.length === 7) {
                        setSelectedDays([1]);
                      } else {
                        setSelectedDays([0, 1, 2, 3, 4, 5, 6]);
                      }
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-extrabold bg-[#F3F4F6] text-gray-700 hover:bg-gray-200 transition-all border border-gray-200 ml-auto"
                  >
                    {selectedDays.length === 7 ? "Quitar Todos" : "Todos los días"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Departure Time */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hora de Salida</label>
                  <input
                    required
                    type="text"
                    name="departureTime"
                    placeholder="Ej: 08:00"
                    value={formData.departureTime}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Arrival Time */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hora de Llegada</label>
                  <input
                    required
                    type="text"
                    name="arrivalTime"
                    placeholder="Ej: 12:30"
                    value={formData.arrivalTime}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Duration */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Duración viaje</label>
                  <input
                    required
                    type="text"
                    name="duration"
                    placeholder="Ej: 4h 30m"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Precio boleto (MXN)</label>
                  <input
                    required
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Available Seats */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Asientos Libres</label>
                  <input
                    required
                    type="number"
                    name="availableSeats"
                    value={formData.availableSeats}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Stops */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nro. de Paradas</label>
                  <input
                    required
                    type="number"
                    name="stops"
                    min="0"
                    value={formData.stops}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Stops Description */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Descr. Escalas</label>
                  <input
                    required
                    type="text"
                    name="stopsDescription"
                    placeholder="Ej: Directo / 1 escala"
                    value={formData.stopsDescription}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-500 font-semibold text-sm rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-brand hover:bg-brand-dark text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                >
                  Programar Horario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SCHEDULE MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="h-14 bg-gradient-to-r from-brand to-brand-dark flex items-center justify-between px-6">
              <h3 className="text-base font-bold text-white">Editar Horario de Salida</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setCurrentSchedule(null);
                }}
                className="text-white/80 hover:text-white transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Route Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ruta Asignada</label>
                  <select
                    required
                    name="locationId"
                    value={formData.locationId}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  >
                    <option value="">Selecciona Ruta...</option>
                    {locations.map((loc) => (
                      <option key={loc.locationId} value={loc.locationId}>
                        {loc.locationName} ({loc.startingLocation} ➔ {loc.finalLocation})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Truck Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Camión (Opcional)</label>
                  <select
                    name="truckId"
                    value={formData.truckId || ""}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  >
                    <option value="">Sin Asignar</option>
                    {trucks.map((truck) => (
                      <option key={truck.truckId} value={truck.truckId}>
                        {truck.truckNumber} - {truck.model}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Day of Week */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Día de Salida</label>
                  <select
                    name="dayOfWeek"
                    value={formData.dayOfWeek}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  >
                    {DAYS_OF_WEEK.map((day, index) => (
                      <option key={index} value={index}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Departure Time */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hora de Salida</label>
                  <input
                    required
                    type="text"
                    name="departureTime"
                    placeholder="Ej: 08:00"
                    value={formData.departureTime}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Arrival Time */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hora de Llegada</label>
                  <input
                    required
                    type="text"
                    name="arrivalTime"
                    placeholder="Ej: 12:30"
                    value={formData.arrivalTime}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Duration */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Duración viaje</label>
                  <input
                    required
                    type="text"
                    name="duration"
                    placeholder="Ej: 4h 30m"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Precio boleto (MXN)</label>
                  <input
                    required
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Available Seats */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Asientos Libres</label>
                  <input
                    required
                    type="number"
                    name="availableSeats"
                    value={formData.availableSeats}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Stops */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nro. de Paradas</label>
                  <input
                    required
                    type="number"
                    name="stops"
                    min="0"
                    value={formData.stops}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Stops Description */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Descr. Escalas</label>
                  <input
                    required
                    type="text"
                    name="stopsDescription"
                    placeholder="Ej: Directo / 1 escala"
                    value={formData.stopsDescription}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setCurrentSchedule(null);
                  }}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-500 font-semibold text-sm rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-brand hover:bg-brand-dark text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
