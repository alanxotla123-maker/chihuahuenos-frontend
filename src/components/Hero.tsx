import SearchWidget from './SearchWidget';

export default function Hero() {
  return (
    <div className="relative h-[500px] flex items-center justify-center bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&auto=format&fit=crop&w=2021&q=80')" }}>
      {/* Overlay to darken image slightly */}
      <div className="absolute inset-0 bg-black bg-opacity-30"></div>
      
      <div className="relative z-10 w-full max-w-5xl px-6 flex flex-col justify-center h-full pt-10">
        <h1 className="text-5xl font-extrabold text-white mb-8 drop-shadow-md max-w-2xl leading-tight">
          Descubre el horizonte con Chihuahueños
        </h1>
        
        <div className="mt-4">
          <SearchWidget />
        </div>
      </div>
    </div>
  );
}
