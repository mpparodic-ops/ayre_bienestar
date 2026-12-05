import React from 'react';
import { MessageCircle } from 'lucide-react';

export const WhatsAppButton: React.FC = () => {
  const whatsappUrl = 'https://wa.me/59899123456?text=Hola%20Ayre%20Bienestar,%20quisiera%20consultar%20por%20un%20turno%20en%20Paysandú';

  return (
    <aside aria-label="Contacto rápido" className="fixed bottom-6 right-6 z-40">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full shadow-2xl hover:scale-105 transition-luxury focus:outline-none focus:ring-4 focus:ring-[#25D366]/30"
        title="Escríbenos por WhatsApp: +598 99 123 456"
      >
        <MessageCircle className="w-7 h-7" />
        
        {/* Subtle tooltip on hover */}
        <span className="absolute right-16 bg-[#2e2620] text-white text-xs px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-md font-medium border border-[#b08968]/30">
          WhatsApp: +598 99 123 456
        </span>
      </a>
    </aside>
  );
};
