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
          placeholder="blur"
        />
        <div className="login-left-overlay" />
        <div className="login-left-content">
          <h2 className="login-brand-title">Chihuahueños</h2>
          <p className="login-brand-desc">
            Conectando el norte con seguridad y puntualidad. Tu próxima gran
            aventura comienza aquí, respaldada por la excelencia de
            Chihuahueños S.A.
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="login-right">
        <div className="login-form-container">
          <h1 className="login-title">Bienvenido de nuevo</h1>
          <p className="login-subtitle">
            Ingresa a tu cuenta para gestionar tus viajes.
          </p>

          <form onSubmit={handleLogin} className="login-form">
            {error && <div className="login-error">{error}</div>}

            {/* Email / Usuario */}
            <div className="login-field">
              <label htmlFor="identifier" className="login-label">
                Correo electrónico o Usuario
              </label>
              <div className="login-input-wrapper">
                <span className="login-input-icon">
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
                  className="login-input"
                  placeholder="ejemplo@correo.com"
                />
              </div>
            </div>

            {/* Contraseña */}
            <div className="login-field">
              <div className="login-label-row">
                <label htmlFor="password" className="login-label">
                  Contraseña
                </label>
                <a href="#" className="login-forgot">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="login-input"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="login-btn-primary"
            >
              {loading ? (
                <svg className="login-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <>Iniciar Sesión <span className="ml-2">→</span></>
              )}
            </button>

            {/* Divider */}
            <div className="login-divider">
              <span>O CONTINÚA CON</span>
            </div>

            {/* Social buttons */}
            <div className="login-social-row">
              <button type="button" className="login-social-btn">
                <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
                  <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853" />
                  <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
                  <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
                </svg>
                Google
              </button>
              <button type="button" className="login-social-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Facebook
              </button>
            </div>

            <p className="login-register-link">
              ¿No tienes una cuenta?{" "}
              <a href="/register">Regístrate ahora</a>
            </p>
          </form>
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
          <a href="#">Preguntas Frecuentes</a>
          <a href="#">Contacto</a>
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
        .login-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .login-forgot {
          font-size: 0.78rem;
          color: #b84a00;
          text-decoration: none;
          font-weight: 500;
          transition: opacity 0.15s;
        }
        .login-forgot:hover { opacity: 0.7; }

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
          margin-top: 0.25rem;
        }
        .login-btn-primary:hover:not(:disabled) { background: #9a3e00; }
        .login-btn-primary:active:not(:disabled) { transform: scale(0.98); }
        .login-btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }
        .login-spinner {
          width: 1.25rem; height: 1.25rem;
          animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── Divider ── */
        .login-divider {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #a89070;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.08em;
        }
        .login-divider::before,
        .login-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #d9c8b4;
        }

        /* ── Social buttons ── */
        .login-social-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }
        .login-social-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.65rem 1rem;
          border: 1.5px solid #d9c8b4;
          border-radius: 0.5rem;
          background: #fff;
          color: #3d2200;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s;
        }
        .login-social-btn:hover {
          border-color: #b84a00;
          background: #fdf5ef;
        }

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
