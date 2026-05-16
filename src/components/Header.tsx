import Link from 'next/link';

export default function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm sticky top-0 z-50">
      <div className="flex items-center space-x-8">
        <Link href="/" className="text-2xl font-bold text-brand">
          Chihuahueños
        </Link>
        <nav className="hidden md:flex space-x-6 text-sm font-semibold text-gray-700">
          <Link href="/explorar" className="hover:text-brand border-b-2 border-brand pb-1">
            Explorar
          </Link>
          <Link href="/mis-viajes" className="hover:text-brand transition-colors pb-1 border-b-2 border-transparent">
            Mis Viajes
          </Link>
          <Link href="/sucursales" className="hover:text-brand transition-colors pb-1 border-b-2 border-transparent">
            Sucursales
          </Link>
          <Link href="/ayuda" className="hover:text-brand transition-colors pb-1 border-b-2 border-transparent">
            Ayuda
          </Link>
        </nav>
      </div>
      <div className="flex items-center space-x-4">
        <button className="text-gray-600 hover:text-brand transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>
        <button className="text-gray-600 hover:text-brand transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </button>
        <Link href="/login" className="px-4 py-2 text-sm font-semibold text-brand border border-brand rounded hover:bg-brand hover:text-white transition-colors">
          Iniciar Sesión
        </Link>
      </div>
    </header>
  );
}
