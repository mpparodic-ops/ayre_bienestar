import React from 'react';
import { Calendar, ArrowRight, Sparkles, MapPin, Clock } from 'lucide-react';

interface HeroProps {
  onOpenBooking: () => void;
  onExploreServices: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenBooking, onExploreServices }) => {
  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Editorial Headline & Actions */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Unboxed Metadata Tagline */}
            <div className="flex items-center gap-2 text-xs font-medium text-[#8a796b]">
              <span className="text-[#b08968] font-semibold">Paysandú, Uruguay</span>
              <span aria-hidden="true">·</span>
              <span>18 de Julio 1234</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#8a9e8c] font-medium">Clínica Boutique de Bienestar</span>
            </div>

            {/* Display Headline */}
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#2e2620] leading-[1.08] font-normal tracking-tight">
              Tu refugio de <span className="italic font-normal text-[#b08968]">serenidad</span> y paz profunda
            </h1>

            {/* Subheading Prose */}
            <p className="text-base sm:text-lg text-[#63574e] leading-relaxed max-w-2xl font-light">
              Bienvenido a Ayre Bienestar. Un espacio íntimo y exclusivo donde la masoterapia de autor, 
              la maderoterapia neuromuscular y la aromaterapia orgánica restauran el equilibrio genuino 
              de tu cuerpo y mente.
            </p>

            {/* Interactive Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onOpenBooking}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-medium tracking-wide text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-full shadow-md hover:shadow-lg transition-luxury"
              >
                <Calendar className="w-4 h-4 text-[#faf7f2]" />
                <span>Reservar Turno Online</span>
              </button>

              <button
                onClick={onExploreServices}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium text-[#2e2620] hover:text-[#b08968] bg-[#f5efe6] hover:bg-[#eee4d6] border border-[#d9ccbe] rounded-full transition-luxury"
              >
                <span>Nuestros Tratamientos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Context Highlights */}
            <div className="pt-4 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#8a796b]">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#b08968]" />
                <span>18 de Julio 1234 (Entre 19 de Abril y Zorrilla)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8a9e8c]" />
                <span>Lun-Vie 09:00 - 20:00 · Sáb 09:00 - 14:00</span>
              </div>
            </div>

          </div>

          {/* Right Column: Hero Visual Asset */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Subtle background glow/halo */}
              <div className="absolute -inset-2 bg-gradient-to-tr from-[#e5cb9b]/30 to-[#8a9e8c]/20 rounded-3xl filter blur-xl opacity-70"></div>
              
              {/* Main Image Container */}
              <div className="relative rounded-2xl overflow-hidden border border-[#e5dcd3] shadow-xl bg-[#f5efe6] aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5]">
                <img
                  src="/src/assets/images/hero_ayre_sanctuary_1793749238532.jpg"
                  alt="Cabina de tratamiento y masaje en Ayre Bienestar Paysandú"
                  className="w-full h-full object-cover object-center transform hover:scale-102 transition-luxury duration-700"
                  referrerPolicy="no-referrer"
                />

                {/* Quiet Floating Sanctuary Card */}
                <div className="absolute bottom-4 left-4 right-4 bg-[#faf7f2]/95 backdrop-blur-md p-4 rounded-xl border border-[#e5dcd3] shadow-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-editorial text-lg text-[#2e2620] font-semibold leading-tight">
                        Cabina Aromatizada
                      </p>
                      <p className="text-xs text-[#63574e] mt-0.5">
                        Aceites botánicos 100% puros y maderas nobles
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-[#f0e7dc] flex items-center justify-center text-[#b08968]">
                      <Sparkles className="w-4 h-4 text-[#b08968]" />
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>

        {/* Full-width 4-Column Proof & Statistics Strip */}
        <div className="mt-16 pt-10 border-t border-[#e5dcd3] grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          
          <div className="space-y-1">
            <div className="font-editorial text-3xl sm:text-4xl text-[#b08968] font-normal tabular-nums">
              10+ Años
            </div>
            <div className="text-xs font-medium text-[#63574e] uppercase tracking-wider">
              De Trayectoria
            </div>
            <p className="text-[11px] text-[#8a796b]">Experiencia en masoterapia clínica</p>
          </div>

          <div className="space-y-1">
            <div className="font-editorial text-3xl sm:text-4xl text-[#b08968] font-normal tabular-nums">
              +5.000
            </div>
            <div className="text-xs font-medium text-[#63574e] uppercase tracking-wider">
              Sesiones Realizadas
            </div>
            <p className="text-[11px] text-[#8a796b]">En la ciudad de Paysandú</p>
          </div>

          <div className="space-y-1">
            <div className="font-editorial text-3xl sm:text-4xl text-[#b08968] font-normal tabular-nums">
              99%
            </div>
            <div className="text-xs font-medium text-[#63574e] uppercase tracking-wider">
              Satisfacción
            </div>
            <p className="text-[11px] text-[#8a796b]">Respaldo y fidelidad de pacientes</p>
          </div>

          <div className="space-y-1">
            <div className="font-editorial text-3xl sm:text-4xl text-[#8a9e8c] font-normal">
              100%
            </div>
            <div className="text-xs font-medium text-[#63574e] uppercase tracking-wider">
              Orgánico & Puro
            </div>
            <p className="text-[11px] text-[#8a796b]">Óleos vegetales y maderas nobles</p>
          </div>

        </div>

      </div>
    </section>
  );
};
