"use client";

import { useState, useEffect } from "react";

interface Location {
  locationId?: string;
  locationName: string;
  startingLocation: string;
  finalLocation: string;
  IdTruck: string; // ID del camión asignado
  imageUrl?: string;
}

interface Truck {
  truckId: string;
  truckNumber: string;
  model: string;
}

export default function AdminLocations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);

  // Form State
  const [formData, setFormData] = useState<Location>({
    locationName: "",
    startingLocation: "",
    finalLocation: "",
    IdTruck: "",
    imageUrl: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const fetchLocations = () => {
    setLoading(true);
    fetch("http://localhost:3005/locations")
      .then((res) => res.json())
      .then((data) => {
        setLocations(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const fetchTrucks = () => {
    fetch("http://localhost:3005/trucks")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setTrucks(data);
        }
      })
      .catch((err) => console.error("Error loading trucks in locations view:", err));
  };

  useEffect(() => {
    fetchLocations();
    fetchTrucks();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let finalImageUrl = formData.imageUrl;

      // 1. Si hay un archivo seleccionado, subirlo al Bucket S3 primero
      if (imageFile) {
        const fileData = new FormData();
        fileData.append("file", imageFile);

        const uploadRes = await fetch("http://localhost:3005/uploads/image", {
          method: "POST",
          body: fileData,
        });

        if (!uploadRes.ok) throw new Error("Error subiendo imagen al bucket");
        const uploadJson = await uploadRes.json();
        finalImageUrl = uploadJson.imageUrl; // Obtener URL de la nube
      }

      const submissionData = { ...formData, imageUrl: finalImageUrl };

      // 2. Guardar la ruta en la Base de Datos
      if (isEditing && currentLocation?.locationId) {
        // UPDATE
        await fetch(`http://localhost:3005/locations/${currentLocation.locationId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(submissionData),
        });
      } else {
        // CREATE
        await fetch("http://localhost:3005/locations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(submissionData),
        });
      }
      resetForm();
      fetchLocations();
    } catch (error) {
      console.error("Error guardando:", error);
      alert("Hubo un error al guardar o subir la imagen.");
    }
  };

  const handleEdit = (loc: Location) => {
    setIsEditing(true);
    setCurrentLocation(loc);
    setFormData({
      locationName: loc.locationName,
      startingLocation: loc.startingLocation,
      finalLocation: loc.finalLocation,
      IdTruck: loc.IdTruck || "",
      imageUrl: loc.imageUrl || "",
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este destino?")) return;
    try {
      await fetch(`http://localhost:3005/locations/${id}`, {
        method: "DELETE",
      });
      fetchLocations();
    } catch (error) {
      console.error("Error eliminando:", error);
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setCurrentLocation(null);
    setFormData({
      locationName: "",
      startingLocation: "",
      finalLocation: "",
      IdTruck: "",
      imageUrl: "",
    });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Destinos (Rutas)</h1>
        {isEditing && (
          <button onClick={resetForm} className="text-sm font-semibold text-gray-500 hover:text-gray-800">
            Cancelar Edición
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Formulario (Crear/Editar) */}
        <div className="xl:col-span-1">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">
              {isEditing ? "Editar Destino" : "Agregar Nuevo Destino"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nombre Comercial</label>
                <input required type="text" name="locationName" value={formData.locationName} onChange={handleInputChange} className="w-full p-2 border rounded-md text-sm outline-none focus:border-brand" placeholder="Ej. Chihuahua a Juárez" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Origen</label>
                  <input required type="text" name="startingLocation" value={formData.startingLocation} onChange={handleInputChange} className="w-full p-2 border rounded-md text-sm outline-none focus:border-brand" placeholder="Chihuahua" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Destino Final</label>
                  <input required type="text" name="finalLocation" value={formData.finalLocation} onChange={handleInputChange} className="w-full p-2 border rounded-md text-sm outline-none focus:border-brand" placeholder="Cd. Juárez" />
                </div>
              </div>
              
              {/* Dynamic Dropdown for existing trucks */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Camión Asignado (Opcional)</label>
                <select
                  name="IdTruck"
                  value={formData.IdTruck}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded-md text-sm bg-white outline-none focus:border-brand"
                >
                  <option value="">Selecciona un camión...</option>
                  {trucks.map((truck) => (
                    <option key={truck.truckId} value={truck.truckId}>
                      {truck.truckNumber} - {truck.model}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Imagen del Destino</label>
                <div className="flex flex-col gap-2">
                  {formData.imageUrl && (
                    <div className="w-full h-32 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                      <img src={formData.imageUrl} alt="Vista previa" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleFileChange} 
                    className="w-full p-2 border rounded-md text-sm outline-none focus:border-brand file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand/10 file:text-brand hover:file:bg-brand/20 cursor-pointer" 
                  />
                  <p className="text-xs text-gray-400">Selecciona una imagen de tu computadora para subir al bucket AWS S3.</p>
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-2.5 rounded-md transition-colors mt-2 disabled:opacity-50">
                {isEditing ? "Guardar Cambios" : "Crear Destino"}
              </button>
            </form>
          </div>
        </div>

        {/* Tabla de Listado */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <th className="p-4">Ruta</th>
                    <th className="p-4">Origen</th>
                    <th className="p-4">Destino</th>
                    <th className="p-4">Camión Asignado</th>
                    <th className="p-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400">Cargando destinos...</td>
                    </tr>
                  ) : locations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400">No hay destinos registrados.</td>
                    </tr>
                  ) : (
                    locations.map((loc) => (
                      <tr key={loc.locationId} className="hover:bg-gray-50">
                        <td className="p-4 font-semibold text-gray-800">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-md bg-gray-200 overflow-hidden shrink-0">
                              {loc.imageUrl ? (
                                <img src={loc.imageUrl} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">IMG</div>
                              )}
                            </div>
                            {loc.locationName}
                          </div>
                        </td>
                        <td className="p-4 text-sm text-gray-600">{loc.startingLocation}</td>
                        <td className="p-4 text-sm text-gray-600">{loc.finalLocation}</td>
                        
                        {/* Display assigned truck number beautifully */}
                        <td className="p-4 text-sm text-gray-600">
                          {(() => {
                            const assigned = trucks.find((t) => t.truckId === loc.IdTruck);
                            return assigned ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 text-brand text-xs font-bold">
                                🚌 {assigned.truckNumber}
                              </span>
                            ) : (
                              <span className="text-gray-400 italic text-xs">Sin asignar</span>
                            );
                          })()}
                        </td>

                        <td className="p-4 text-center">
                          <div className="inline-flex items-center gap-3 justify-center">
                            <button
                              onClick={() => handleEdit(loc)}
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
                              onClick={() => handleDelete(loc.locationId!)}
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
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
