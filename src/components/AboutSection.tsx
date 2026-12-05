import React from 'react';
import { Sparkles, HeartHandshake, ShieldCheck, Leaf } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="nosotros" className="py-16 lg:py-24 bg-[#faf7f2] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Visual Composition */}
          <div className="lg:col-span-5 relative order-2 lg:order-1">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              <div className="rounded-3xl overflow-hidden border border-[#e5dcd3] shadow-lg bg-[#f5efe6] aspect-[4/5]">
                <img
                  src="/src/assets/images/masaje_relajante_aromaterapia_1793749241471.jpg"
                  alt="Aromaterapia y óleos botánicos en Ayre Bienestar"
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Offset decorative badge */}
              <div className="absolute -bottom-6 -right-4 bg-[#f5efe6] p-5 rounded-2xl border border-[#d9ccbe] shadow-xl max-w-[240px] hidden sm:block">
                <p className="font-editorial text-lg text-[#2e2620] font-semibold">
                  Filosofía No Transaccional
                </p>
                <p className="text-[11px] text-[#63574e] mt-1 leading-relaxed">
                  Dedicamos tiempo real a escuchar la historia de cada cuerpo antes de comenzar la sesión.
                </p>
              </div>

            </div>
          </div>

          {/* Right Column: Editorial Narrative */}
          <div className="lg:col-span-7 space-y-6 order-1 lg:order-2">
            
            <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#b08968]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nuestra Historia & Valores</span>
            </div>

            <h2 className="font-editorial text-3xl sm:text-5xl text-[#2e2620] font-normal tracking-tight">
              Un santuario donde la <span className="italic text-[#b08968]">fisiología natural</span> es sagrada
            </h2>

            <div className="space-y-4 text-sm sm:text-base text-[#63574e] font-light leading-relaxed">
              <p>
                Ayre Bienestar nació en Paysandú con una premisa clara: devolverle al masaje su dimensión 
                médica, terapéutica y transformadora. En un mundo acelerado y ruidoso, concebimos nuestra 
                clínica boutique en calle 18 de Julio como un oasis de serenidad ininterrumpida.
              </p>
              <p>
                No creemos en tratamientos estandarizados ni en sesiones apresuradas. Cada protocolo de 
                maderoterapia corporal y facial, masaje descontracturante o drenaje linfático se personaliza 
                según la tonicidad muscular, el retorno venoso y el estado emocional del paciente en ese día exacto.
              </p>
            </div>

            {/* 3 Pillar Features */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#e5dcd3]">
              
              <div className="space-y-2">
                <div className="w-8 h-8 rounded-full bg-[#f0e7dc] flex items-center justify-center text-[#b08968]">
                  <Leaf className="w-4 h-4" />
                </div>
                <h4 className="font-editorial text-lg text-[#2e2620] font-semibold">
                  Óleos 100% Orgánicos
                </h4>
                <p className="text-xs text-[#63574e] font-light leading-relaxed">
                  Formulaciones botánicas sin parabenos, derivados de petróleo ni fragancias artificiales.
                </p>
              </div>

              <div className="space-y-2">
                <div className="w-8 h-8 rounded-full bg-[#f0e7dc] flex items-center justify-center text-[#b08968]">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <h4 className="font-editorial text-lg text-[#2e2620] font-semibold">
                  Atención Consciente
                </h4>
                <p className="text-xs text-[#63574e] font-light leading-relaxed">
                  Espacio entre turnos para ventilación, sanitización y silencio absoluto entre pacientes.
                </p>
              </div>

              <div className="space-y-2">
                <div className="w-8 h-8 rounded-full bg-[#f0e7dc] flex items-center justify-center text-[#b08968]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h4 className="font-editorial text-lg text-[#2e2620] font-semibold">
                  Formación Continua
                </h4>
                <p className="text-xs text-[#63574e] font-light leading-relaxed">
                  Especialización constante en técnicas europeas de maderoterapia y drenaje Vodder.
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
