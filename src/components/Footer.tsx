import React from 'react';
import { Clock, Heart, MapPin, Phone, Sparkles } from 'lucide-react';

interface FooterProps {
  onNavigate: (tab: string) => void;
  onOpenBooking: () => void;
  onOpenAdminAuth: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBooking, onOpenAdminAuth }) => {
  return (
    <footer className="bg-[#2e2620] text-[#faf7f2] pt-16 pb-12 border-t border-[#44382f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#b08968]/30 flex items-center justify-center text-[#c9a96e]">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-editorial text-2xl font-semibold tracking-tight text-[#faf7f2]">
                Ayre Bienestar
              </span>
            </div>
            <p className="text-xs text-[#d1c4b7] font-light leading-relaxed">
              Clínica boutique de masoterapia integrativa, maderoterapia corporal y facial,
              y cuidado holístico en Paysandú. Tu espacio para desacelerar y sanar.
            </p>
            <div className="pt-2">
              <button
                onClick={onOpenBooking}
                className="px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white bg-[#b08968] hover:bg-[#c9a96e] rounded-full transition-luxury shadow-sm"
              >
                Reservar Cita Online
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4 className="font-editorial text-lg text-[#c9a96e] font-semibold">Explorar</h4>
            <ul className="space-y-2 text-xs text-[#d1c4b7]">
              <li>
                <button onClick={() => onNavigate('inicio')} className="hover:text-white transition-luxury">
                  Inicio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('servicios')} className="hover:text-white transition-luxury">
                  Carta de Servicios & Terapias
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('reservar')} className="hover:text-white transition-luxury">
                  Reservar Turno Online
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('nosotros')} className="hover:text-white transition-luxury">
                  Nuestra Filosofía de Bienestar
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('ubicacion')} className="hover:text-white transition-luxury">
                  Ubicación & Cómo Llegar
                </button>
              </li>
              <li className="pt-1">
                <button onClick={onOpenAdminAuth} className="text-[#c9a96e] hover:text-white transition-luxury">
                  Acceso Administración
                </button>
              </li>
            </ul>
          </div>

          {/* Horarios de Atención */}
          <div className="space-y-3">
            <h4 className="font-editorial text-lg text-[#c9a96e] font-semibold">Horarios de Atención</h4>
            <div className="space-y-1.5 text-xs text-[#d1c4b7]">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#b08968] shrink-0" />
                <span>Lun a Vie: 09:00 a 20:00 hs</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#b08968] shrink-0" />
                <span>Sábados: 09:00 a 14:00 hs</span>
              </div>
              <p className="text-[11px] text-[#a8998b] pl-5">Domingos: Cerrado</p>
              <p className="text-[11px] text-[#c9a96e] pt-1">Atención con turno previamente agendado.</p>
            </div>
          </div>

          {/* Contacto & Ubicación */}
          <div className="space-y-3">
            <h4 className="font-editorial text-lg text-[#c9a96e] font-semibold">Ubicación en Paysandú</h4>
            <div className="space-y-2 text-xs text-[#d1c4b7]">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#b08968] shrink-0 mt-0.5" />
                <span>18 de Julio 1234 (Entre 19 de Abril y Zorrilla), Paysandú, Uruguay</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#b08968] shrink-0" />
                <span>WhatsApp: +598 99 123 456</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#44382f] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#a8998b]">
          <p>© {new Date().getFullYear()} Ayre Bienestar. Todos los derechos reservados. Paysandú, Uruguay.</p>
          <p className="flex items-center gap-1">
            <span>Hecho con dedicación & bienestar orgánico</span>
            <Heart className="w-3.5 h-3.5 text-[#b08968] fill-current" />
          </p>
        </div>
      </div>
    </footer>
  );
};
