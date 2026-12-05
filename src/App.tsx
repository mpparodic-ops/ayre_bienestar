import React, { useState, useEffect } from 'react';
import { AppUser, ServiceItem } from './types';
import { getStoredSessionUser, logoutUser } from './services/sheetsApi';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesList } from './components/ServicesList';
import { BookingSection } from './components/BookingSection';
import { AboutSection } from './components/AboutSection';
import { LocationSection } from './components/LocationSection';
import { ClientPortal } from './components/ClientPortal';
import { AdminPanel } from './components/AdminPanel';
import { BookingModal } from './components/BookingModal';
import { AuthModal } from './components/AuthModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Footer } from './components/Footer';

type TabId = 'inicio' | 'servicios' | 'reservar' | 'nosotros' | 'ubicacion' | 'perfil' | 'admin';

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabId>('inicio');
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => getStoredSessionUser());

  // Modals state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'client' | 'admin'>('client');

  const [selectedServiceToBook, setSelectedServiceToBook] = useState<ServiceItem | null>(null);
  const [bookingPrefillClient, setBookingPrefillClient] = useState<{
    name: string;
    phone: string;
    email?: string;
  } | null>(null);
  const [isFollowUpBooking, setIsFollowUpBooking] = useState(false);
  const [prevReservationId, setPrevReservationId] = useState<string | undefined>(undefined);
  const [initialBookingDate, setInitialBookingDate] = useState<string | undefined>(undefined);
  const [initialBookingSlot, setInitialBookingSlot] = useState<string | undefined>(undefined);
  const [adminRefreshCounter, setAdminRefreshCounter] = useState(0);

  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  const handleOpenBooking = (service?: ServiceItem) => {
    setSelectedServiceToBook(service || null);
    setBookingPrefillClient(null);
    setIsFollowUpBooking(false);
    setPrevReservationId(undefined);
    setInitialBookingDate(undefined);
    setInitialBookingSlot(undefined);
    setBookingModalOpen(true);
  };

  const handleOpenBookingForClient = (
    client: { name: string; phone: string; email?: string },
    isFollowUp: boolean,
    prevResId?: string,
    initialDate?: string,
    initialTimeSlot?: string
  ) => {
    setSelectedServiceToBook(null);
    setBookingPrefillClient(client);
    setIsFollowUpBooking(isFollowUp);
    setPrevReservationId(prevResId);
    setInitialBookingDate(initialDate);
    setInitialBookingSlot(initialTimeSlot);
    setBookingModalOpen(true);
  };

  const handleOpenAuth = (mode: 'client' | 'admin' = 'client') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: AppUser) => {
    setCurrentUser(user);
    setCurrentTab(user.role === 'admin' ? 'admin' : 'perfil');
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    if (currentTab === 'perfil' || currentTab === 'admin') {
      setCurrentTab('inicio');
    }
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] flex flex-col font-sans selection:bg-[#b08968]/20 selection:text-[#2e2620]">
      {/* Main 3-Zone Navigation Header */}
      <Navbar
        currentTab={currentTab}
        onNavigate={(tab) => setCurrentTab(tab as TabId)}
        currentUser={currentUser}
        isAdmin={isAdmin}
        onOpenAuth={(mode) => handleOpenAuth(mode || 'client')}
        onOpenBooking={() => handleOpenBooking()}
        onLogout={handleLogout}
      />

      {/* Page Views */}
      <main className="flex-1">
        {currentTab === 'inicio' && (
          <>
            <Hero
              onOpenBooking={() => handleOpenBooking()}
              onExploreServices={() => setCurrentTab('servicios')}
            />
            <ServicesList onSelectServiceToBook={(service) => handleOpenBooking(service)} />
            <BookingSection
              currentUser={currentUser}
              onUserRegistered={(u) => setCurrentUser(u)}
              onGoToPortal={() => setCurrentTab('perfil')}
            />
            <AboutSection />
            <LocationSection />
          </>
        )}

        {currentTab === 'servicios' && (
          <div className="pt-4">
            <ServicesList onSelectServiceToBook={(service) => handleOpenBooking(service)} />
          </div>
        )}

        {currentTab === 'reservar' && (
          <BookingSection
            currentUser={currentUser}
            onUserRegistered={(u) => setCurrentUser(u)}
            onGoToPortal={() => setCurrentTab('perfil')}
          />
        )}

        {currentTab === 'nosotros' && (
          <div className="pt-4">
            <AboutSection />
          </div>
        )}

        {currentTab === 'ubicacion' && (
          <div className="pt-4">
            <LocationSection />
          </div>
        )}

        {currentTab === 'perfil' && currentUser && (
          <ClientPortal
            currentUser={currentUser}
            onOpenBooking={() => handleOpenBooking()}
            onLogout={handleLogout}
          />
        )}

        {currentTab === 'admin' && isAdmin && currentUser && (
          <AdminPanel
            currentUser={currentUser}
            refreshTrigger={adminRefreshCounter}
            onOpenBookingForClient={handleOpenBookingForClient}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={(tab) => setCurrentTab(tab as TabId)}
        onOpenBooking={() => handleOpenBooking()}
        onOpenAdminAuth={() => {
          if (isAdmin) {
            setCurrentTab('admin');
          } else {
            handleOpenAuth('admin');
          }
        }}
      />

      {/* Floating WhatsApp CTA */}
      <WhatsAppButton />

      {/* Booking Modal */}
      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        selectedServiceInitial={selectedServiceToBook}
        currentUser={currentUser}
        prefillClient={bookingPrefillClient}
        isFollowUp={isFollowUpBooking}
        previousReservationId={prevReservationId}
        initialDate={initialBookingDate}
        initialTimeSlot={initialBookingSlot}
        onUserRegistered={(u) => setCurrentUser(u)}
        onBookingComplete={() => setAdminRefreshCounter((c) => c + 1)}
        onGoToPortal={() => setCurrentTab('perfil')}
      />

      {/* Authentication Modal (Client + Owner Admin) */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
