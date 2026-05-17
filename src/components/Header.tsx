"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const { isLoggedIn, isAdmin, user, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm sticky top-0 z-50">
      {/* ── Logo + Nav ── */}
      <div className="flex items-center space-x-8">
        <Link href="/" className="text-2xl font-bold text-brand">
          Chihuahueños
        </Link>
        <nav className="hidden md:flex space-x-6 text-sm font-semibold text-gray-700">
          <Link
            href="/locations"
            className="hover:text-brand border-b-2 border-brand pb-1"
          >
            Explorar
          </Link>
          <Link
            href="/mis-viajes"
            className="hover:text-brand transition-colors pb-1 border-b-2 border-transparent"
          >
            Mis Viajes
          </Link>
          {/* Solo admins ven este enlace */}
          {isAdmin && (
            <Link
              href="/admin"
              className="hover:text-brand transition-colors pb-1 border-b-2 border-transparent text-orange-600"
            >
              Panel Admin
            </Link>
          )}
          <Link
            href="/locations"
            className="hover:text-brand transition-colors pb-1 border-b-2 border-transparent"
          >
            Sucursales
          </Link>
          <Link
            href="/ayuda"
            className="hover:text-brand transition-colors pb-1 border-b-2 border-transparent"
          >
            Ayuda
          </Link>
        </nav>
      </div>

      {/* ── Right side ── */}
      <div className="flex items-center space-x-3">
        {/* Notificaciones (siempre visible si logueado) */}
        {isLoggedIn && (
          <button className="text-gray-600 hover:text-brand transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </button>
        )}

        {isLoggedIn ? (
          /* ── Sesión activa ── */
          <div className="flex items-center space-x-2">
            {/* Chip de rol */}
            <span
              className={`hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                isAdmin
                  ? "bg-orange-100 text-orange-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {isAdmin ? (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                  </svg>
                  Admin
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                  </svg>
                  Usuario
                </>
              )}
            </span>

            {/* Avatar / nombre */}
            <div className="relative group">
              <button
                className="flex items-center gap-2 px-3 py-2 rounded-full border border-gray-200 hover:border-brand transition-colors focus:outline-none"
                title={user?.name || user?.email || "Mi cuenta"}
              >
                {/* Ícono perfil */}
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                    isAdmin ? "bg-orange-500" : "bg-gray-500"
                  }`}
                >
                  {(user?.name || user?.email || "U")[0].toUpperCase()}
                </span>
                <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
                  {user?.name || user?.email?.split("@")[0] || "Mi cuenta"}
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Dropdown */}
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-xs text-gray-500">Sesión iniciada como</p>
                  <p className="text-sm font-semibold text-gray-800 truncate">
                    {user?.email || "—"}
                  </p>
                  <span
                    className={`text-xs font-bold ${
                      isAdmin ? "text-orange-600" : "text-gray-500"
                    }`}
                  >
                    {isAdmin ? "⭐ Administrador" : "👤 Usuario"}
                  </span>
                </div>

                <Link
                  href="/perfil"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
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
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  Mi perfil
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-orange-600 hover:bg-orange-50 transition-colors"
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
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Panel de Admin
                  </Link>
                )}

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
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
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Cerrar sesión
                </button>
              </div>
            </div>

            {/* Botón de cerrar sesión directo y visible */}
            <button
              onClick={logout}
              className="hidden md:flex items-center gap-1 px-3 py-2 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-red-100 transition-colors"
              title="Cerrar sesión"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Cerrar Sesión</span>
            </button>
          </div>
        ) : (
          /* ── Sin sesión ── */
          <div className="flex items-center space-x-2">
            {/* Ícono de perfil que lleva al login */}
            <Link
              href="/login"
              title="Iniciar sesión"
              className="p-2 text-gray-600 hover:text-brand transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </Link>

            {/* Botón "Iniciar Sesión" */}
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-brand border border-brand rounded hover:bg-brand hover:text-white transition-colors"
            >
              Iniciar Sesión
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
