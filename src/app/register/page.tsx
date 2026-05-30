"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import camionImg from "@/image/camion.png";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:3005/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          password,
          role: "user" // Default role for public registration
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al crear la cuenta. Verifica tus datos.");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);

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
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 z-10" />
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white z-20">
          <h2 className="text-3xl font-extrabold mb-2 tracking-tight">Únete a Chihuahueños</h2>
          <p className="text-xs leading-relaxed text-white/80 max-w-[360px]">
            Crea tu cuenta gratuita y comienza a gestionar tus viajes al norte del país con la mayor comodidad y seguridad.
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex items-center justify-center py-12 px-6 bg-[#faf7f4] md:row-start-1 md:col-start-2 md:py-16 md:px-12">
        <div className="w-full max-w-[420px]">
          <h1 className="text-3xl font-bold text-[#b84a00] mb-1">Crear Cuenta</h1>
          <p className="text-sm text-[#b84a00]/75 mb-6">
            Regístrate para comprar boletos y ver tus viajes.
          </p>

          {success ? (
            <div className="p-6 bg-green-50 border border-green-200 rounded-xl text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-green-800 font-bold mb-1">¡Cuenta Creada!</h3>
              <p className="text-green-600 text-sm">Redirigiendo a inicio de sesión...</p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs text-center font-medium">{error}</div>}

              {/* Nombre Completo */}
              <div className="flex flex-col gap-1">
                <label htmlFor="username" className="text-[11px] font-bold text-[#3d2200] uppercase tracking-wider">
                  Nombre Completo
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-[#a07850] flex pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </span>
                  <input
                    id="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full py-2.5 pl-10 pr-4 border border-[#d9c8b4] rounded-xl bg-white text-[#1a0e00] text-sm outline-none placeholder-[#bfab96] focus:border-[#b84a00] focus:ring-4 focus:ring-[#b84a00]/10 transition-all"
                    placeholder="Juan Pérez"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <label htmlFor="email" className="text-[11px] font-bold text-[#3d2200] uppercase tracking-wider">
                  Correo electrónico
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-[#a07850] flex pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </span>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full py-2.5 pl-10 pr-4 border border-[#d9c8b4] rounded-xl bg-white text-[#1a0e00] text-sm outline-none placeholder-[#bfab96] focus:border-[#b84a00] focus:ring-4 focus:ring-[#b84a00]/10 transition-all"
                    placeholder="ejemplo@correo.com"
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div className="flex flex-col gap-1">
                <label htmlFor="password" className="text-[11px] font-bold text-[#3d2200] uppercase tracking-wider">
                  Contraseña
                </label>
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
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full py-2.5 pl-10 pr-4 border border-[#d9c8b4] rounded-xl bg-white text-[#1a0e00] text-sm outline-none placeholder-[#bfab96] focus:border-[#b84a00] focus:ring-4 focus:ring-[#b84a00]/10 transition-all"
                    placeholder="Mínimo 6 caracteres"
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
                  <>Registrarse <span className="ml-2">→</span></>
                )}
              </button>

              <p className="text-center text-xs text-[#6b4a2a] mt-3">
                ¿Ya tienes una cuenta?{" "}
                <a href="/login" className="text-[#b84a00] font-bold hover:underline">Inicia sesión</a>
              </p>
            </form>
          )}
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
