import React, { useState } from 'react';
import { SERVICES } from '../data/services';
import { ServiceItem } from '../types';
import { Calendar, CheckCircle2, Clock, Sparkles } from 'lucide-react';

interface ServicesListProps {
  onSelectServiceToBook: (service: ServiceItem) => void;
}

export const ServicesList: React.FC<ServicesListProps> = ({ onSelectServiceToBook }) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'madero' | 'masajes' | 'holistico'>('all');

  const filteredServices = SERVICES.filter(service => {
    if (activeFilter === 'madero') return service.id.includes('maderoterapia');
    if (activeFilter === 'masajes') return service.id.includes('masaje') || service.id.includes('drenaje');
    if (activeFilter === 'holistico') return service.id.includes('reflexologia') || service.id.includes('facial');
    return true;
  });

  return (
    <section id="servicios" className="py-16 lg:py-24 bg-[#f5efe6]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#b08968]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Nuestra Carta de Terapias</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-5xl text-[#2e2620] font-normal tracking-tight">
            Tratamientos que despiertan el <span className="italic text-[#b08968]">bienestar</span>
          </h2>
          <p className="text-sm sm:text-base text-[#63574e] font-light leading-relaxed">
            Cada protocolo se adapta de manera milimétrica a la anatomía y necesidades del paciente. 
            Utilizamos elementos anatómicos de maderas nobles y cosmética biológica certificada.
          </p>

          {/* Segmented Filter Control */}
          <div className="inline-flex items-center p-1 bg-[#ede4d8] rounded-full text-xs font-medium text-[#63574e] mt-2 shadow-inner">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-1.5 rounded-full transition-luxury ${
                activeFilter === 'all' ? 'bg-[#faf7f2] text-[#2e2620] shadow-sm font-semibold' : 'hover:text-[#2e2620]'
              }`}
            >
              Todos ({SERVICES.length})
            </button>
            <button
              onClick={() => setActiveFilter('madero')}
              className={`px-4 py-1.5 rounded-full transition-luxury ${
                activeFilter === 'madero' ? 'bg-[#faf7f2] text-[#2e2620] shadow-sm font-semibold' : 'hover:text-[#2e2620]'
              }`}
            >
              Maderoterapia
            </button>
            <button
              onClick={() => setActiveFilter('masajes')}
              className={`px-4 py-1.5 rounded-full transition-luxury ${
                activeFilter === 'masajes' ? 'bg-[#faf7f2] text-[#2e2620] shadow-sm font-semibold' : 'hover:text-[#2e2620]'
              }`}
            >
              Masajes & Drenaje
            </button>
            <button
              onClick={() => setActiveFilter('holistico')}
              className={`px-4 py-1.5 rounded-full transition-luxury ${
                activeFilter === 'holistico' ? 'bg-[#faf7f2] text-[#2e2620] shadow-sm font-semibold' : 'hover:text-[#2e2620]'
              }`}
            >
              Facial & Podal
            </button>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="group bg-[#faf7f2] rounded-2xl border border-[#e5dcd3] overflow-hidden shadow-sm hover:shadow-xl transition-luxury flex flex-col justify-between"
            >
              {/* Image & Price Overlay */}
              <div className="relative aspect-[16/10] overflow-hidden bg-[#e8ded1]">
                <img
                  src={service.imageUrl}
                  alt={service.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-luxury duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                {/* Duration & Price overlay tags */}
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs">
                  <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#e5cb9b]" />
                    <span>{service.duration} minutos</span>
                  </div>
                  <div className="font-editorial text-lg text-[#faf7f2] font-semibold tabular-nums">
                    $ {service.price.toLocaleString('es-UY')} <span className="text-[10px] font-sans font-normal opacity-80">UYU</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold group-hover:text-[#b08968] transition-luxury leading-tight">
                    {service.name}
                  </h3>
                  <p className="text-xs font-medium text-[#b08968] mt-1">
                    {service.tagline}
                  </p>

                  <p className="text-xs text-[#63574e] mt-3 leading-relaxed font-light">
                    {service.description}
                  </p>

                  {/* Benefits Checklist */}
                  <div className="mt-4 pt-3 border-t border-[#f0e7dc] space-y-2">
                    <p className="text-[11px] font-semibold text-[#2e2620] uppercase tracking-wider">
                      Beneficios Clave:
                    </p>
                    <ul className="space-y-1.5">
                      {service.benefits.map((benefit, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-[#63574e]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#8a9e8c] shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card CTA Action */}
                <div className="pt-4 border-t border-[#f0e7dc]">
                  <button
                    onClick={() => onSelectServiceToBook(service)}
                    className="w-full py-2.5 px-4 text-xs font-semibold tracking-wider uppercase text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl flex items-center justify-center gap-2 shadow-sm transition-luxury"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Agendar este Tratamiento</span>
                  </button>
                </div>

              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
