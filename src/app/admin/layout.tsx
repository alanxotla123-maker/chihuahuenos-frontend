"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("userSession");
    sessionStorage.removeItem("userSession");
    router.push("/login");
  };

  const navigation = [
    {
      name: "Dashboard",
      href: "/admin",
      iconSvg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      name: "Rutas",
      href: "/admin/locations",
      iconSvg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      ),
    },
    {
      name: "Camiones",
      href: "/admin/trucks",
      iconSvg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 16v3c0 .552-.448 1-1 1h-1c-.552 0-1-.448-1-1v-1H8v1c0 .552-.448 1-1 1H6c-.552 0-1-.448-1-1v-3M4 6h16a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2zM6 10h2v2H6v-2zm10 0h2v2h-2v-2z" />
        </svg>
      ),
    },
    {
      name: "Horarios",
      href: "/admin/schedules",
      iconSvg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      name: "Pasajeros",
      href: "/admin/passengers",
      iconSvg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      name: "Estadísticas",
      href: "/admin/stats",
      iconSvg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      name: "Configuración",
      href: "/admin/config",
      iconSvg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ];

  // Helper to determine active page name for top header title
  const getPageTitle = () => {
    if (pathname === "/admin") return "Panel de Control";
    if (pathname?.startsWith("/admin/locations")) return "Gestión de Rutas";
    if (pathname?.startsWith("/admin/trucks")) return "Gestión de Camiones";
    if (pathname?.startsWith("/admin/schedules")) return "Gestión de Horarios";
    if (pathname?.startsWith("/admin/passengers")) return "Gestión de Pasajeros";
    if (pathname?.startsWith("/admin/stats")) return "Estadísticas Generales";
    if (pathname?.startsWith("/admin/config")) return "Configuración de Sistema";
    return "Panel Admin";
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-[#2D3748] font-sans antialiased overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col justify-between shrink-0 select-none">
        <div>
          {/* Brand Header */}
          <div className="h-16 flex items-center px-6">
            <Link href="/" className="text-xl font-extrabold text-brand tracking-tight">
              Chihuahueños
            </Link>
          </div>

          {/* Panel Admin User Box */}
          <div className="px-4 mb-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50/50 rounded-2xl border border-gray-100">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-orange-100 border border-orange-200 shrink-0 flex items-center justify-center font-bold text-brand shadow-sm">
                {/* Fallback elegant admin image or initial */}
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                  alt="Admin"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to text initials if image fails
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-800 truncate">Panel Admin</p>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                  Chihuahueños S.A.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? "bg-orange-50 text-brand shadow-sm border-l-4 border-brand"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <span className={`shrink-0 ${isActive ? "text-brand" : "text-gray-400"}`}>
                    {item.iconSvg}
                  </span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Actions */}
        <div className="p-4 space-y-4">
          {/* "+ Nueva Ruta" Button */}
          <Link
            href="/admin/locations"
            className="w-full py-2.5 bg-[#873600] hover:bg-[#A04000] text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 hover:-translate-y-0.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span>Nueva Ruta</span>
          </Link>

          <hr className="border-gray-100" />

          {/* Support and Logout */}
          <div className="space-y-1 px-1">
            <Link
              href="/admin/config"
              className="flex items-center gap-3 py-2 text-xs font-bold text-gray-500 hover:text-gray-800 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Soporte</span>
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 py-2 text-xs font-bold text-gray-500 hover:text-red-600 transition-colors text-left"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 hover:text-inherit" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0 select-none">
          {/* Dynamic Page Title in bold brand-brown text */}
          <h2 className="text-xl font-extrabold text-[#78281F] tracking-tight">
            {getPageTitle()}
          </h2>

          {/* Right Header Navigation & Icons */}
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex items-center gap-5 text-xs font-bold text-gray-500">
              <Link href="/" className="hover:text-brand transition-colors">
                Explorar
              </Link>
              <Link href="/mis-viajes" className="hover:text-brand transition-colors">
                Mis Viajes
              </Link>
              <Link href="/" className="hover:text-brand transition-colors">
                Sucursales
              </Link>
            </nav>

            <div className="h-6 w-px bg-gray-100 hidden md:block"></div>

            {/* Notification and Profile Buttons */}
            <div className="flex items-center gap-3">
              <button
                title="Notificaciones"
                className="p-1.5 text-gray-400 hover:text-brand hover:bg-orange-50 rounded-xl transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>

              <Link
                href="/admin/config"
                title="Ayuda / Perfil"
                className="p-1.5 text-gray-400 hover:text-brand hover:bg-orange-50 rounded-xl transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </Link>
            </div>
          </div>
        </header>

        {/* Dynamic Page Views Wrapper */}
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
