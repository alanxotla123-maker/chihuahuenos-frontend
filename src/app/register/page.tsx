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
    <div className="login-wrapper">
      {/* ── LEFT PANEL ── */}
      <div className="login-left">
        <Image
          src={camionImg}
          alt="Camión Chihuahueños"
          fill
          style={{ objectFit: 'cover' }}
          priority
          quality={75}
        />
        <div className="login-left-overlay" />
        <div className="login-left-content">
          <h2 className="login-brand-title">Únete a Chihuahueños</h2>
          <p className="login-brand-desc">
            Crea tu cuenta gratuita y comienza a gestionar tus viajes al norte del país con la mayor comodidad y seguridad.
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="login-right">
        <div className="login-form-container">
          <h1 className="login-title">Crear Cuenta</h1>
          <p className="login-subtitle">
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
            <form onSubmit={handleRegister} className="login-form">
              {error && <div className="login-error">{error}</div>}

              {/* Nombre Completo */}
              <div className="login-field">
                <label htmlFor="username" className="login-label">
                  Nombre Completo
                </label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">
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
                    className="login-input"
                    placeholder="Juan Pérez"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="login-field">
                <label htmlFor="email" className="login-label">
                  Correo electrónico
                </label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">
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
                    className="login-input"
                    placeholder="ejemplo@correo.com"
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div className="login-field">
                <label htmlFor="password" className="login-label">
                  Contraseña
                </label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">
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
                    className="login-input"
                    placeholder="Mínimo 6 caracteres"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="login-btn-primary mt-2"
              >
                {loading ? (
                  <svg className="login-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <>Registrarse <span className="ml-2">→</span></>
                )}
              </button>

              <p className="login-register-link mt-4">
                ¿Ya tienes una cuenta?{" "}
                <a href="/login">Inicia sesión</a>
              </p>
            </form>
          )}
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer className="login-footer">
        <div className="login-footer-left">
          <span className="login-footer-brand">Chihuahueños</span>
          <span className="login-footer-copy">
            © {new Date().getFullYear()} Chihuahueños S.A. de C.V. Todos los derechos reservados.
          </span>
        </div>
        <nav className="login-footer-nav">
          <a href="#">Términos y Condiciones</a>
          <a href="#">Aviso de Privacidad</a>
          <a href="#">Ayuda</a>
        </nav>
      </footer>

      <style jsx>{`
        /* ── Layout ── */
        .login-wrapper {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: 1fr auto;
          background: #f5f0eb;
          font-family: 'Inter', 'Segoe UI', sans-serif;
        }

        /* ── Left panel ── */
        .login-left {
          position: relative;
          grid-row: 1;
          overflow: hidden;
        }
        .login-left-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(0,0,0,0.75) 0%,
            rgba(0,0,0,0.15) 50%,
            rgba(0,0,0,0.05) 100%
          );
          z-index: 1;
        }
        .login-left-content {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 2;
          padding: 2.5rem;
          color: #fff;
        }
        .login-brand-title {
          font-size: 2.25rem;
          font-weight: 800;
          margin: 0 0 0.75rem;
          letter-spacing: -0.5px;
        }
        .login-brand-desc {
          font-size: 0.875rem;
          line-height: 1.6;
          color: rgba(255,255,255,0.85);
          max-width: 380px;
          margin: 0;
        }

        /* ── Right panel ── */
        .login-right {
          grid-row: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #faf7f4;
          padding: 3rem 2rem;
        }
        .login-form-container {
          width: 100%;
          max-width: 420px;
        }

        /* ── Headings ── */
        .login-title {
          font-size: 1.65rem;
          font-weight: 700;
          color: #b84a00;
          margin: 0 0 0.25rem;
        }
        .login-subtitle {
          font-size: 0.875rem;
          color: #b84a00;
          margin: 0 0 2rem;
          opacity: 0.75;
        }

        /* ── Form ── */
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }
        .login-error {
          padding: 0.75rem 1rem;
          background: #fee2e2;
          border: 1px solid #f87171;
          color: #b91c1c;
          border-radius: 0.5rem;
          font-size: 0.85rem;
          text-align: center;
        }

        /* ── Field ── */
        .login-field {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }
        .login-label {
          font-size: 0.8rem;
          font-weight: 600;
          color: #3d2200;
        }

        /* ── Input ── */
        .login-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .login-input-icon {
          position: absolute;
          left: 0.85rem;
          color: #a07850;
          display: flex;
          pointer-events: none;
        }
        .login-input {
          width: 100%;
          padding: 0.7rem 0.9rem 0.7rem 2.6rem;
          border: 1.5px solid #d9c8b4;
          border-radius: 0.5rem;
          background: #fff;
          color: #1a0e00;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
        }
        .login-input::placeholder { color: #bfab96; }
        .login-input:focus {
          border-color: #b84a00;
          box-shadow: 0 0 0 3px rgba(184,74,0,0.12);
        }

        /* ── Submit button ── */
        .login-btn-primary {
          width: 100%;
          padding: 0.8rem 1rem;
          background: #b84a00;
          color: #fff;
          border: none;
          border-radius: 0.5rem;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          transition: background 0.2s, transform 0.1s;
        }
        .login-btn-primary:hover:not(:disabled) { background: #9a3e00; }
        .login-btn-primary:active:not(:disabled) { transform: scale(0.98); }
        .login-btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }
        .login-spinner {
          width: 1.25rem; height: 1.25rem;
          animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── Register link ── */
        .login-register-link {
          text-align: center;
          font-size: 0.85rem;
          color: #6b4a2a;
          margin: 0;
        }
        .login-register-link a {
          color: #b84a00;
          font-weight: 600;
          text-decoration: none;
        }
        .login-register-link a:hover { text-decoration: underline; }

        /* ── Footer ── */
        .login-footer {
          grid-column: 1 / -1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding: 1rem 2.5rem;
          background: #f0e8de;
          border-top: 1px solid #d9c8b4;
        }
        .login-footer-left {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }
        .login-footer-brand {
          font-size: 0.9rem;
          font-weight: 700;
          color: #1a0e00;
        }
        .login-footer-copy {
          font-size: 0.72rem;
          color: #b84a00;
        }
        .login-footer-nav {
          display: flex;
          gap: 1.5rem;
          flex-wrap: wrap;
        }
        .login-footer-nav a {
          font-size: 0.8rem;
          color: #3d2200;
          text-decoration: none;
          transition: color 0.15s;
        }
        .login-footer-nav a:hover { color: #b84a00; }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .login-wrapper {
            grid-template-columns: 1fr;
          }
          .login-left {
            height: 260px;
          }
          .login-footer {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
