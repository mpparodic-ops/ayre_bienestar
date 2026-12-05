import React from 'react';
import { MapPin, Clock, Phone, MessageCircle, ExternalLink, Navigation } from 'lucide-react';

export const LocationSection: React.FC = () => {
  const whatsappUrl = 'https://wa.me/59899123456?text=Hola%20Ayre%20Bienestar,%20deseo%20consultar%20por%20un%20turno';
  const googleMapsUrl = 'https://maps.google.com/?q=18+de+Julio+1234,+Paysandu,+Uruguay';

  return (
    <section id="ubicacion" className="py-16 lg:py-24 bg-[#f5efe6]/60 border-t border-[#e5dcd3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#b08968]">
            <MapPin className="w-3.5 h-3.5" />
            <span>Nuestra Clínica Boutique</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-5xl text-[#2e2620] font-normal tracking-tight">
            Ubicación & <span className="italic text-[#b08968]">Contacto</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#63574e] font-light">
            En pleno corazón histórico y comercial de Paysandú, en un entorno silencioso diseñado para tu descanso.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left: Contact Info & Hours */}
          <div className="lg:col-span-5 bg-[#faf7f2] p-8 rounded-3xl border border-[#e5dcd3] shadow-sm flex flex-col justify-between space-y-8">
            
            <div className="space-y-6">
              
              {/* Address Item */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#f0e7dc] flex items-center justify-center text-[#b08968] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-editorial text-xl font-semibold text-[#2e2620]">
                    Dirección
                  </h4>
                  <p className="text-sm text-[#63574e] mt-1 font-medium">
                    18 de Julio 1234
                  </p>
                  <p className="text-xs text-[#8a796b]">
                    Paysandú, CP 60000, Uruguay
                  </p>
                  <p className="text-[11px] text-[#8a9e8c] mt-0.5">
                    (Entre 19 de Abril y Zorrilla de San Martín)
                  </p>
                </div>
              </div>

              {/* Hours Item */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#f0e7dc] flex items-center justify-center text-[#8a9e8c] shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-editorial text-xl font-semibold text-[#2e2620]">
                    Horarios de Atención
                  </h4>
                  <div className="mt-2 space-y-1 text-xs text-[#63574e]">
                    <div className="flex justify-between gap-4">
                      <span>Lunes a Viernes:</span>
                      <span className="font-medium text-[#2e2620]">09:00 a 20:00 hs</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span>Sábados:</span>
                      <span className="font-medium text-[#2e2620]">09:00 a 14:00 hs</span>
                    </div>
                    <div className="flex justify-between gap-4 text-[#8a796b]">
                      <span>Domingos:</span>
                      <span className="font-medium text-stone-400">Cerrado (Descanso)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Communication Item */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#f0e7dc] flex items-center justify-center text-[#b08968] shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-editorial text-xl font-semibold text-[#2e2620]">
                    Canales de Contacto
                  </h4>
                  <p className="text-xs text-[#63574e] mt-1">
                    WhatsApp: <span className="font-medium text-[#2e2620]">+598 99 123 456</span>
                  </p>
                  <p className="text-xs text-[#63574e] mt-0.5">
                    Email: contacto@ayrebienestar.uy
                  </p>
                </div>
              </div>

            </div>

            {/* Quick Action Buttons */}
            <div className="pt-6 border-t border-[#e5dcd3] flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#20ba59] rounded-xl flex items-center justify-center gap-2 shadow-sm transition-luxury"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chatear por WhatsApp</span>
              </a>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-4 text-xs font-semibold text-[#2e2620] bg-[#f5efe6] hover:bg-[#ede4d8] border border-[#d9ccbe] rounded-xl flex items-center justify-center gap-2 transition-luxury"
              >
                <Navigation className="w-4 h-4 text-[#b08968]" />
                <span>Ver Mapa</span>
              </a>
            </div>

          </div>

          {/* Right: Stylized Schematic Map View */}
          <div className="lg:col-span-7 bg-[#faf7f2] rounded-3xl border border-[#e5dcd3] overflow-hidden shadow-sm flex flex-col justify-between">
            
            {/* Interactive schematic map simulation */}
            <div className="relative p-8 h-80 sm:h-96 bg-[#ede6dc] flex items-center justify-center overflow-hidden">
              
              {/* Map grid lines */}
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#7a5c42_1px,transparent_1px)] [background-size:16px_16px]"></div>
              
              {/* Streets diagram */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* 18 de Julio Avenue */}
                <div className="w-full h-12 bg-white/70 border-y border-[#d9ccbe] absolute flex items-center justify-between px-6 text-[10px] font-semibold text-[#8a796b] tracking-wider uppercase">
                  <span>← Río Uruguay / Puerto</span>
                  <span className="text-[#b08968]">Av. 18 de Julio</span>
                  <span>Plaza Constitución →</span>
                </div>
                {/* 19 de Abril Cross street */}
                <div className="h-full w-10 bg-white/60 border-x border-[#d9ccbe] absolute -left-12 sm:left-24 flex items-center justify-center">
                  <span className="transform -rotate-90 text-[9px] font-medium text-[#8a796b] whitespace-nowrap">
                    19 de Abril
                  </span>
                </div>
                {/* Zorrilla Cross street */}
                <div className="h-full w-10 bg-white/60 border-x border-[#d9ccbe] absolute -right-12 sm:right-24 flex items-center justify-center">
                  <span className="transform -rotate-90 text-[9px] font-medium text-[#8a796b] whitespace-nowrap">
                    Zorrilla
                  </span>
                </div>
              </div>

              {/* Pin Callout */}
              <div className="relative z-10 flex flex-col items-center animate-in zoom-in-75 duration-500">
                <div className="px-4 py-2 bg-[#2e2620] text-white rounded-xl shadow-xl border border-[#b08968] text-center mb-2">
                  <p className="font-editorial text-sm font-semibold text-[#faf7f2]">
                    Ayre Bienestar
                  </p>
                  <p className="text-[10px] text-[#e5cb9b]">
                    18 de Julio 1234
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#b08968] border-2 border-white shadow-lg flex items-center justify-center text-white animate-bounce">
                  <MapPin className="w-4 h-4" />
                </div>
              </div>

            </div>

            {/* Map footer detail */}
            <div className="p-6 bg-[#faf7f2] border-t border-[#e5dcd3] flex flex-wrap items-center justify-between gap-4 text-xs text-[#63574e]">
              <div>
                <p className="font-semibold text-[#2e2620]">Estacionamiento Cómodo</p>
                <p className="text-[11px] text-[#8a796b]">Fácil aparcamiento sobre 18 de Julio y calles aledañas.</p>
              </div>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#b08968] hover:text-[#7a5c42] font-semibold text-xs transition-luxury"
              >
                <span>Abrir en Google Maps Oficial</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
