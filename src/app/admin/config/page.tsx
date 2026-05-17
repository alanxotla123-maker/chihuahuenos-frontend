"use client";

import { useState } from "react";

export default function AdminConfig() {
  const [ticketPricing, setTicketPricing] = useState("1.15");
  const [companyName, setCompanyName] = useState("Chihuahueños S.A. de C.V.");
  const [supportEmail, setSupportEmail] = useState("soporte@chihuahuenos.com");

  const [saving, setSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      alert("¡Configuración guardada correctamente!");
    }, 800);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="h-12 bg-gray-50 border-b border-gray-100 px-6 flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ajustes Generales del Sistema</h3>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nombre Comercial de la Empresa</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Correo de Soporte Técnico</label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Multiplicador de Tarifa Dinámica (Temporada Alta)</label>
              <input
                type="number"
                step="0.01"
                min="1.0"
                max="2.5"
                value={ticketPricing}
                onChange={(e) => setTicketPricing(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ambiente de Operación</label>
              <div className="p-2.5 bg-green-50 border border-green-100 rounded-xl text-green-700 text-sm font-semibold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping"></span>
                <span>Producción (Conectado a DB Local)</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-brand hover:bg-brand-dark text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 hover:-translate-y-0.5"
            >
              {saving ? <span>Guardando...</span> : <span>Guardar Configuración</span>}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Estado de Servicios Conectados</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 border border-gray-100 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400">Servidor NestJS</p>
              <p className="text-[10px] text-gray-400 mt-0.5">http://localhost:3005</p>
            </div>
            <span className="px-2.5 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-full">Activo</span>
          </div>

          <div className="p-4 border border-gray-100 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400">PostgreSQL DB</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Puerto 5432</p>
            </div>
            <span className="px-2.5 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-full">En línea</span>
          </div>

          <div className="p-4 border border-gray-100 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400">Flotilla Total</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Camiones asignados</p>
            </div>
            <span className="px-2.5 py-1 bg-sky-100 text-sky-700 text-[10px] font-bold rounded-full">8 Activos</span>
          </div>
        </div>
      </div>
    </div>
  );
}
