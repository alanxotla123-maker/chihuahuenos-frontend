"use client";

import { useState, useEffect, useMemo } from "react";

interface Truck {
  truckId: string;
  truckNumber: string;
  model: string;
  plateNumber: string;
  totalSeats: number;
  status: string; // 'activo', 'en_mantenimiento', 'fuera_de_servicio'
}

export default function AdminTrucks() {
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Modals & Forms State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentTruck, setCurrentTruck] = useState<Truck | null>(null);

  const [formData, setFormData] = useState({
    truckNumber: "",
    model: "",
    plateNumber: "",
    totalSeats: 40,
    status: "activo",
  });

  const [seeding, setSeeding] = useState(false);

  // Fetch all trucks from backend
  const fetchTrucks = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3005/trucks");
      if (!res.ok) throw new Error("Error fetching trucks");
      const data = await res.json();
      setTrucks(data);
    } catch (error) {
      console.error("Error loading trucks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrucks();
  }, []);

  // Seed default trucks
  const handleSeedData = async () => {
    setSeeding(true);
    try {
      const demoTrucks = [
        { truckNumber: "CH-101", model: "Volvo 9800 Luxury", plateNumber: "45-HA-8B", totalSeats: 40, status: "activo" },
        { truckNumber: "CH-102", model: "Mercedes-Benz Paradiso", plateNumber: "12-JK-9A", totalSeats: 44, status: "activo" },
        { truckNumber: "CH-103", model: "Irizar i8 Premium", plateNumber: "89-LM-3C", totalSeats: 38, status: "en_mantenimiento" },
        { truckNumber: "CH-104", model: "Scania Touring", plateNumber: "67-OP-4D", totalSeats: 42, status: "activo" },
      ];

      for (const t of demoTrucks) {
        await fetch("http://localhost:3005/trucks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(t),
        });
      }

      await fetchTrucks();
      alert("¡Camiones de flotilla sembrados con éxito!");
    } catch (err) {
      console.error("Error seeding trucks:", err);
      alert("Hubo un error al sembrar la flotilla.");
    } finally {
      setSeeding(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const val = e.target.name === "totalSeats" ? parseInt(e.target.value) || 0 : e.target.value;
    setFormData({ ...formData, [e.target.name]: val });
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3005/trucks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Error al crear camión");
      }

      setShowAddModal(false);
      setFormData({
        truckNumber: "",
        model: "",
        plateNumber: "",
        totalSeats: 40,
        status: "activo",
      });
      fetchTrucks();
    } catch (err: any) {
      alert(err.message || "Error al registrar el camión. Revisa que el Número Económico o Placas no estén duplicados.");
    }
  };

  const handleEditClick = (truck: Truck) => {
    setCurrentTruck(truck);
    setFormData({
      truckNumber: truck.truckNumber,
      model: truck.model,
      plateNumber: truck.plateNumber,
      totalSeats: truck.totalSeats,
      status: truck.status,
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTruck) return;

    try {
      const res = await fetch(`http://localhost:3005/trucks/${currentTruck.truckId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Error al actualizar camión");
      }

      setShowEditModal(false);
      setCurrentTruck(null);
      setFormData({
        truckNumber: "",
        model: "",
        plateNumber: "",
        totalSeats: 40,
        status: "activo",
      });
      fetchTrucks();
    } catch (err: any) {
      alert(err.message || "Error al actualizar el camión.");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Estás seguro de eliminar el camión ${name}?`)) return;
    try {
      const res = await fetch(`http://localhost:3005/trucks/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Error al eliminar camión");
      fetchTrucks();
    } catch (err) {
      console.error(err);
      alert("Error al eliminar camión. Puede estar asignado a un viaje/horario activo.");
    }
  };

  // Search Filter
  const filteredTrucks = trucks.filter((t) => {
    const term = searchQuery.toLowerCase();
    return (
      t.truckNumber.toLowerCase().includes(term) ||
      t.model.toLowerCase().includes(term) ||
      t.plateNumber.toLowerCase().includes(term)
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredTrucks.length / itemsPerPage) || 1;
  const paginatedTrucks = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTrucks.slice(start, start + itemsPerPage);
  }, [filteredTrucks, currentPage]);

  const startRecord = (currentPage - 1) * itemsPerPage + 1;
  const endRecord = Math.min(currentPage * itemsPerPage, filteredTrucks.length);

  // Stats Calculations
  const stats = useMemo(() => {
    const total = trucks.length;
    const maintenance = trucks.filter((t) => t.status === "en_mantenimiento").length;
    const inactive = trucks.filter((t) => t.status === "fuera_de_servicio").length;
    const totalCapacity = trucks
      .filter((t) => t.status === "activo")
      .reduce((sum, t) => sum + t.totalSeats, 0);

    return { total, maintenance, inactive, totalCapacity };
  }, [trucks]);

  // Status Badge Builder
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "activo":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Activo
          </span>
        );
      case "en_mantenimiento":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Mantenimiento
          </span>
        );
      case "fuera_de_servicio":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            Fuera de Servicio
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-50 text-gray-700 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span>
            Desconocido
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Action Bar */}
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
            placeholder="Buscar por placa, modelo o número económico..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          {trucks.length === 0 && !loading && (
            <button
              onClick={handleSeedData}
              disabled={seeding}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2"
            >
              {seeding ? (
                <span>Sembrando...</span>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  <span>Cargar Flotilla Demo</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={() => {
              setFormData({
                truckNumber: "",
                model: "",
                plateNumber: "",
                totalSeats: 40,
                status: "activo",
              });
              setShowAddModal(true);
            }}
            className="px-5 py-2.5 bg-brand hover:bg-brand-dark text-white font-semibold text-sm rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2 hover:-translate-y-0.5 active:translate-y-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4.5 w-4.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span>Agregar Camión</span>
          </button>
        </div>
      </div>

      {/* Fleet Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Total Camiones</p>
          <p className="text-3xl font-extrabold text-brand mt-2">{stats.total}</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase">Flotilla asignada</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">En Mantenimiento</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-2">{stats.maintenance}</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase">Fuera de ruta actual</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Fuera de Servicio</p>
          <p className="text-3xl font-extrabold text-red-600 mt-2">{stats.inactive}</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase">Baja de flotilla</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Asientos Disponibles</p>
          <p className="text-3xl font-extrabold text-sky-600 mt-2">{stats.totalCapacity}</p>
          <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase">Capacidad total activa</p>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <th className="p-4 pl-6">Nro. Económico</th>
                <th className="p-4">Modelo</th>
                <th className="p-4">Placa de Tránsito</th>
                <th className="p-4 text-center">Capacidad</th>
                <th className="p-4 text-center">Estatus</th>
                <th className="p-4 pr-6 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm font-medium mt-1">Cargando flotilla...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredTrucks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-gray-400">
                    <p className="text-sm font-medium">No se encontraron camiones registrados.</p>
                    {trucks.length === 0 && (
                      <p className="text-xs text-gray-400 mt-1">
                        Utiliza el botón de arriba para sembrar algunos vehículos de prueba.
                      </p>
                    )}
                  </td>
                </tr>
              ) : (
                paginatedTrucks.map((truck) => (
                  <tr key={truck.truckId} className="hover:bg-gray-50/50 transition-colors">
                    {/* Number Economico */}
                    <td className="p-4 pl-6 font-semibold text-gray-900 text-sm">
                      <div className="flex items-center gap-2.5">
                        <span className="p-1.5 bg-orange-50 rounded-lg text-brand shrink-0">
                          🚌
                        </span>
                        <span>{truck.truckNumber}</span>
                      </div>
                    </td>

                    {/* Model */}
                    <td className="p-4 text-sm text-gray-700 font-medium">
                      {truck.model}
                    </td>

                    {/* License Plate */}
                    <td className="p-4 text-sm text-gray-600 font-mono font-bold">
                      {truck.plateNumber}
                    </td>

                    {/* Capacity */}
                    <td className="p-4 text-center">
                      <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">
                        {truck.totalSeats} asientos
                      </span>
                    </td>

                    {/* Status */}
                    <td className="p-4 text-center">
                      {getStatusBadge(truck.status)}
                    </td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-center">
                      <div className="inline-flex items-center gap-3 justify-center">
                        <button
                          onClick={() => handleEditClick(truck)}
                          title="Editar"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4.5 w-4.5"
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
                          onClick={() => handleDelete(truck.truckId, truck.truckNumber)}
                          title="Eliminar"
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4.5 w-4.5"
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
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer / Pagination */}
        {filteredTrucks.length > 0 && (
          <div className="bg-white px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-gray-500 font-medium">
              Mostrando {startRecord} a {endRecord} de{" "}
              <span className="font-semibold text-gray-700">
                {filteredTrucks.length}
              </span>{" "}
              camiones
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
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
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
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADD TRUCK MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="h-14 bg-gradient-to-r from-brand to-brand-dark flex items-center justify-between px-6">
              <h3 className="text-base font-bold text-white">Agregar Nuevo Camión</h3>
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
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Nro. Económico (Identificador)
                </label>
                <input
                  required
                  type="text"
                  name="truckNumber"
                  value={formData.truckNumber}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  placeholder="Ej. CH-101"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Modelo del Camión
                </label>
                <input
                  required
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  placeholder="Ej. Volvo 9800 Luxury"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Número de Placa
                </label>
                <input
                  required
                  type="text"
                  name="plateNumber"
                  value={formData.plateNumber}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  placeholder="Ej. 45-HA-8B"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Asientos Totales
                  </label>
                  <input
                    required
                    type="number"
                    name="totalSeats"
                    min="1"
                    max="100"
                    value={formData.totalSeats}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Estatus
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  >
                    <option value="activo">Activo</option>
                    <option value="en_mantenimiento">Mantenimiento</option>
                    <option value="fuera_de_servicio">Fuera de Servicio</option>
                  </select>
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
                  className="flex-1 py-2.5 bg-brand hover:bg-brand-dark text-white font-semibold text-sm rounded-xl transition-colors"
                >
                  Crear Camión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TRUCK MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="h-14 bg-gradient-to-r from-brand to-brand-dark flex items-center justify-between px-6">
              <h3 className="text-base font-bold text-white">Editar Camión</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setCurrentTruck(null);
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
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Nro. Económico (Identificador)
                </label>
                <input
                  required
                  type="text"
                  name="truckNumber"
                  value={formData.truckNumber}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  placeholder="Ej. CH-101"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Modelo del Camión
                </label>
                <input
                  required
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  placeholder="Ej. Volvo 9800 Luxury"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Número de Placa
                </label>
                <input
                  required
                  type="text"
                  name="plateNumber"
                  value={formData.plateNumber}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  placeholder="Ej. 45-HA-8B"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Asientos Totales
                  </label>
                  <input
                    required
                    type="number"
                    name="totalSeats"
                    min="1"
                    max="100"
                    value={formData.totalSeats}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Estatus
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full p-2.5 border rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  >
                    <option value="activo">Activo</option>
                    <option value="en_mantenimiento">Mantenimiento</option>
                    <option value="fuera_de_servicio">Fuera de Servicio</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setCurrentTruck(null);
                  }}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-500 font-semibold text-sm rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-brand hover:bg-brand-dark text-white font-semibold text-sm rounded-xl transition-colors"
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
