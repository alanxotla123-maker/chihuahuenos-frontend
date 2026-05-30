"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import camionImg from "@/image/camion.png";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:3005/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al iniciar sesión");
      }

      // Update global context state synchronously
      login(data.user);
      
      if (data.user.role === 'admin') {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#faf7f4] font-sans md:grid md:grid-cols-2 md:grid-rows-[1fr_auto] md:min-h-screen">
      {/* ── LEFT PANEL ── */}
      <div className="relative h-[250px] md:h-auto overflow-hidden md:row-start-1 md:col-start-1">
        <Image
          src={camionImg}
          alt="Camión Chihuahueños"
          fill
          className="object-cover"
          priority
          quality={75}
          placeholder="blur"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 z-10" />
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white z-20">
          <h2 className="text-3xl font-extrabold mb-2 tracking-tight">Chihuahueños</h2>
          <p className="text-xs leading-relaxed text-white/80 max-w-[360px]">
            Conectando el norte con seguridad y puntualidad. Tu próxima gran
            aventura comienza aquí, respaldada por la excelencia de
            Chihuahueños S.A.
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex items-center justify-center py-12 px-6 bg-[#faf7f4] md:row-start-1 md:col-start-2 md:py-16 md:px-12">
        <div className="w-full max-w-[420px]">
          <h1 className="text-3xl font-bold text-[#b84a00] mb-1">Bienvenido de nuevo</h1>
          <p className="text-sm text-[#b84a00]/75 mb-6">
            Ingresa a tu cuenta para gestionar tus viajes.
          </p>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs text-center font-medium">{error}</div>}

            {/* Email / Usuario */}
            <div className="flex flex-col gap-1">
              <label htmlFor="identifier" className="text-[11px] font-bold text-[#3d2200] uppercase tracking-wider">
                Correo electrónico o Usuario
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-[#a07850] flex pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </span>
                <input
                  id="identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full py-2.5 pl-10 pr-4 border border-[#d9c8b4] rounded-xl bg-white text-[#1a0e00] text-sm outline-none placeholder-[#bfab96] focus:border-[#b84a00] focus:ring-4 focus:ring-[#b84a00]/10 transition-all"
                  placeholder="ejemplo@correo.com"
                />
              </div>
            </div>

            {/* Contraseña */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-[11px] font-bold text-[#3d2200] uppercase tracking-wider">
                  Contraseña
                </label>
                <a href="#" className="text-xs text-[#b84a00] hover:text-[#9a3e00] font-semibold transition-colors">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-[#a07850] flex pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full py-2.5 pl-10 pr-4 border border-[#d9c8b4] rounded-xl bg-white text-[#1a0e00] text-sm outline-none placeholder-[#bfab96] focus:border-[#b84a00] focus:ring-4 focus:ring-[#b84a00]/10 transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#b84a00] hover:bg-[#9a3e00] active:scale-[0.98] disabled:opacity-65 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-[#b84a00]/10 mt-2"
            >
              {loading ? (
                <svg className="w-5 h-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <>Iniciar Sesión <span className="ml-2">→</span></>
              )}
            </button>

            <p className="text-center text-xs text-[#6b4a2a] mt-3">
              ¿No tienes una cuenta?{" "}
              <a href="/register" className="text-[#b84a00] font-bold hover:underline">Regístrate ahora</a>
            </p>
          </form>
        </div>
      </div>
      {/* ── FOOTER ── */}
      <footer className="w-full py-4 px-6 md:px-10 bg-[#f0e8de] border-t border-[#d9c8b4] flex flex-col md:flex-row gap-3 md:gap-6 justify-between items-center text-center md:text-left md:col-span-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-bold text-[#1a0e00] uppercase tracking-wider">Chihuahueños</span>
          <span className="text-[10px] text-[#b84a00]/70">
            © {new Date().getFullYear()} Chihuahueños S.A. de C.V. Todos los derechos reservados.
          </span>
        </div>
      </footer>
    </div>
  );
}
