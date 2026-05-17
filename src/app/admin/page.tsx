"use client";

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Administrativo</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-4xl mb-2">📍</span>
          <h3 className="font-bold text-gray-800">Gestionar Destinos</h3>
          <p className="text-sm text-gray-500 mt-1">Agrega o edita las rutas y paradas.</p>
          <a href="/admin/locations" className="mt-4 text-brand font-semibold text-sm hover:underline">Ir a Destinos →</a>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-4xl mb-2">🚌</span>
          <h3 className="font-bold text-gray-800">Gestionar Camiones</h3>
          <p className="text-sm text-gray-500 mt-1">Controla la flotilla y capacidades.</p>
          <a href="/admin/trucks" className="mt-4 text-brand font-semibold text-sm hover:underline">Ir a Camiones →</a>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
          <span className="text-4xl mb-2">⏰</span>
          <h3 className="font-bold text-gray-800">Gestionar Horarios</h3>
          <p className="text-sm text-gray-500 mt-1">Asigna camiones y precios a los viajes.</p>
          <a href="/admin/schedules" className="mt-4 text-brand font-semibold text-sm hover:underline">Ir a Horarios →</a>
        </div>

      </div>
    </div>
  );
}
