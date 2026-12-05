import React, { useState, useEffect } from 'react';
import { AppUser } from '../types';
import { DEFAULT_ADMIN_PASS, loginUser, OWNER_ADMIN_EMAIL, registerUser } from '../services/sheetsApi';
import { AlertCircle, Lock, Mail, Phone, Shield, Sparkles, User as UserIcon, X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'client' | 'admin';
  onClose: () => void;
  onSuccess: (user: AppUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'client',
  onClose,
  onSuccess
}) => {
  const [roleMode, setRoleMode] = useState<'client' | 'admin'>(initialMode);
  const [clientTab, setClientTab] = useState<'login' | 'register'>('login');

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRoleMode(initialMode);
    setError(null);
    if (initialMode === 'admin') {
      setEmail(OWNER_ADMIN_EMAIL);
      setPassword('');
    }
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (roleMode === 'client' && clientTab === 'register') {
        if (!displayName.trim() || !phone.trim()) {
          throw new Error('Por favor completa tu nombre y teléfono.');
        }
        const user = await registerUser({
          displayName,
          phone,
          email,
          password
        });
        onSuccess(user);
        onClose();
      } else {
        const user = await loginUser(email, password);
        if (roleMode === 'admin' && user.role !== 'admin') {
          throw new Error('Esta cuenta no tiene permisos de administración.');
        }
        onSuccess(user);
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || 'Ocurrió un error al autenticar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#faf7f2] rounded-3xl max-w-md w-full border border-[#e5dcd3] shadow-2xl p-6 sm:p-8 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#e5dcd3]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#f0e7dc] flex items-center justify-center text-[#b08968]">
              {roleMode === 'admin' ? <Shield className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-semibold text-[#2e2620]">
                {roleMode === 'admin' ? 'Acceso Propietaria' : 'Portal de Pacientes'}
              </h3>
              <p className="text-[11px] text-[#8a796b]">Ayre Bienestar · Paysandú</p>
            </div>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-[#2e2620] transition-luxury" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Mode Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#ede4d8] rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setRoleMode('client');
              setError(null);
              if (email === OWNER_ADMIN_EMAIL) setEmail('');
            }}
            className={`py-2 rounded-lg transition-luxury ${
              roleMode === 'client' ? 'bg-[#faf7f2] text-[#2e2620] shadow-sm' : 'text-[#63574e]'
            }`}
          >
            Soy Paciente
          </button>
          <button
            type="button"
            onClick={() => {
              setRoleMode('admin');
              setError(null);
              setEmail(OWNER_ADMIN_EMAIL);
              setPassword('');
            }}
            className={`py-2 rounded-lg transition-luxury ${
              roleMode === 'admin' ? 'bg-[#2e2620] text-[#faf7f2] shadow-sm' : 'text-[#63574e]'
            }`}
          >
            Dueña / Admin
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Client Login vs Register toggle */}
        {roleMode === 'client' && (
          <div className="flex items-center justify-center gap-6 border-b border-[#e5dcd3] text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setClientTab('login'); setError(null); }}
              className={`pb-2.5 transition-luxury border-b-2 ${
                clientTab === 'login' ? 'border-[#b08968] text-[#2e2620]' : 'border-transparent text-[#8a796b]'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => { setClientTab('register'); setError(null); }}
              className={`pb-2.5 transition-luxury border-b-2 ${
                clientTab === 'register' ? 'border-[#b08968] text-[#2e2620]' : 'border-transparent text-[#8a796b]'
              }`}
            >
              Crear Cuenta Nueva
            </button>
          </div>
        )}

        {/* Admin quick helper */}
        {roleMode === 'admin' && (
          <div className="p-3 bg-[#f5efe6] border border-[#e0d3c4] rounded-xl text-[11px] text-[#63574e] flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-[#2e2620]">Acceso inicial de la clínica:</p>
              <p>Correo: {OWNER_ADMIN_EMAIL} · Clave: {DEFAULT_ADMIN_PASS}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail(OWNER_ADMIN_EMAIL);
                setPassword(DEFAULT_ADMIN_PASS);
              }}
              className="px-2.5 py-1.5 bg-[#faf7f2] hover:bg-white border border-[#d9ccbe] rounded-lg text-[10px] font-semibold text-[#b08968] shrink-0"
            >
              Completar
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {roleMode === 'client' && clientTab === 'register' && (
            <>
              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">
                  Nombre Completo *
                </label>
                <div className="relative">
                  <UserIcon className="w-3.5 h-3.5 text-[#8a796b] absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ej: Valentina Silveira"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">
                  Teléfono / WhatsApp *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-[#8a796b] absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej: 099 123 456"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-medium text-[#63574e] mb-1">
              Correo Electrónico *
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-[#8a796b] absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#63574e] mb-1">
              Contraseña *
            </label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-[#8a796b] absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 4 caracteres"
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 text-xs font-semibold tracking-wider uppercase text-white bg-[#b08968] hover:bg-[#7a5c42] disabled:opacity-50 rounded-xl shadow-sm transition-luxury"
          >
            {loading
              ? 'Procesando...'
              : roleMode === 'admin'
              ? 'Ingresar al Panel Admin'
              : clientTab === 'register'
              ? 'Crear Mi Cuenta'
              : 'Ingresar a Mi Portal'}
          </button>
        </form>
      </div>
    </div>
  );
};
