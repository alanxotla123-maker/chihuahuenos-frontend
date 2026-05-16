export default function RecentSearches() {
  const searches = [
    { id: 1, origen: 'Chihuahua', destino: 'Monterrey', fecha: '15 de Octubre' },
    { id: 2, origen: 'CDMX', destino: 'Puebla', fecha: '22 de Octubre' },
    { id: 3, origen: 'Oaxaca', destino: 'Puebla', fecha: '5 de Noviembre' },
  ];

  return (
    <section className="py-12 px-6 max-w-7xl mx-auto w-full">
      <div className="flex items-center gap-2 mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h2 className="text-2xl font-bold text-gray-800">Búsquedas Recientes</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {searches.map((search) => (
          <div key={search.id} className="border border-gray-200 rounded-lg p-5 flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer bg-white group">
            <div>
              <p className="font-semibold text-gray-800 text-sm group-hover:text-brand transition-colors">
                {search.origen} <span className="text-gray-400 mx-1">→</span> {search.destino}
              </p>
              <p className="text-gray-600 text-sm mt-1">{search.fecha}</p>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-brand transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        ))}
      </div>
    </section>
  );
}
