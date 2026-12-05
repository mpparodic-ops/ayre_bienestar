import React from 'react';
import { AppUser } from '../types';
import { Calendar, LogOut, Menu, Shield, Sparkles, User as UserIcon, X } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  currentUser: AppUser | null;
  isAdmin: boolean;
  onOpenAuth: (mode?: 'client' | 'admin') => void;
  onOpenBooking: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onNavigate,
  currentUser,
  isAdmin,
  onOpenAuth,
  onOpenBooking,
  onLogout
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'reservar', label: 'Reservar' },
    { id: 'nosotros', label: 'Nosotros' },
    { id: 'ubicacion', label: 'Ubicación' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#faf7f2]/95 backdrop-blur-md border-b border-[#e5dcd3] transition-luxury">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => {
            onNavigate('inicio');
            setMobileMenuOpen(false);
          }}
          className="font-editorial text-2xl font-semibold tracking-tight text-[#2e2620] whitespace-nowrap shrink-0 flex items-center gap-2.5 focus:outline-none"
        >
          <span className="w-8 h-8 rounded-full bg-[#f0e7dc] border border-[#d6c4b2] flex items-center justify-center text-[#b08968]">
            <Sparkles className="w-4 h-4" />
          </span>
          <span>Ayre Bienestar</span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#63574e]">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`whitespace-nowrap shrink-0 transition-luxury py-1 relative ${
                currentTab === item.id
                  ? 'text-[#2e2620] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#b08968]'
                  : 'hover:text-[#b08968]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate(isAdmin ? 'admin' : 'perfil')}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#2e2620] bg-[#f5efe6] hover:bg-[#eae0d2] rounded-full transition-luxury border border-[#e0d3c4] whitespace-nowrap"
              >
                {isAdmin ? (
                  <Shield className="w-3.5 h-3.5 text-[#b08968]" />
                ) : (
                  <UserIcon className="w-3.5 h-3.5 text-[#b08968]" />
                )}
                <span className="max-w-[120px] truncate">
                  {isAdmin ? 'Panel Admin' : currentUser.displayName}
                </span>
              </button>
              <button
                onClick={onLogout}
                className="p-2 text-[#8a796b] hover:text-[#b08968] rounded-full hover:bg-[#f5efe6] transition-luxury"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('client')}
              className="px-4 py-2 text-xs font-medium text-[#63574e] hover:text-[#2e2620] whitespace-nowrap transition-luxury"
            >
              Acceso
            </button>
          )}

          <button
            onClick={onOpenBooking}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-full shadow-sm hover:shadow transition-luxury whitespace-nowrap shrink-0"
          >
            <Calendar className="w-4 h-4" />
            <span>Reservar Turno</span>
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={onOpenBooking}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#b08968] rounded-full"
          >
            Reservar
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#2e2620] hover:text-[#b08968]"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#faf7f2] border-b border-[#e5dcd3] px-6 py-5 space-y-4 shadow-lg">
          <div className="flex flex-col space-y-3 text-base font-medium text-[#2e2620]">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`text-left py-2 border-b border-[#f0e7dc] ${
                  currentTab === item.id ? 'text-[#b08968] font-bold' : ''
                }`}
              >
                {item.label}
              </button>
            ))}

            {currentUser && !isAdmin && (
              <button
                onClick={() => {
                  onNavigate('perfil');
                  setMobileMenuOpen(false);
                }}
                className="text-left py-2 border-b border-[#f0e7dc] flex items-center gap-2"
              >
                <UserIcon className="w-4 h-4 text-[#b08968]" />
                <span>Mi Portal de Pacientes</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => {
                  onNavigate('admin');
                  setMobileMenuOpen(false);
                }}
                className="text-left py-2 border-b border-[#f0e7dc] flex items-center gap-2 text-[#b08968] font-semibold"
              >
                <Shield className="w-4 h-4 text-[#c9a96e]" />
                <span>Panel de Administración</span>
              </button>
            )}
          </div>

          <div className="pt-2 flex flex-col gap-3">
            {currentUser ? (
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 text-sm text-[#7a5c42] bg-[#f5efe6] rounded-lg text-center"
              >
                Cerrar Sesión ({currentUser.displayName})
              </button>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth('client');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 text-sm text-[#2e2620] bg-[#f5efe6] rounded-lg text-center font-medium"
              >
                Iniciar Sesión / Crear Cuenta
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
