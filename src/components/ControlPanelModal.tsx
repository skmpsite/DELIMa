import React, { useState } from 'react';
import { X, ShieldCheck, Lock, AlertCircle, KeyRound, Sparkles } from 'lucide-react';
import { UserRole } from '../types';
import { playRepulsorCharge, playStarkClick, playErrorSound, playSuccessSound } from '../utils/audio';
import { SKMPLogo } from './SKMPLogo';

interface ControlPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessAuth: (role: UserRole) => void;
}

export const ControlPanelModal: React.FC<ControlPanelModalProps> = ({
  isOpen,
  onClose,
  onSuccessAuth,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pass = password.trim();

    if (pass === 'Ains5012') {
      playSuccessSound();
      playRepulsorCharge();
      onSuccessAuth('Ains');
      setPassword('');
      setError(false);
    } else if (pass === 'Admin5012') {
      playSuccessSound();
      playRepulsorCharge();
      onSuccessAuth('Admin');
      setPassword('');
      setError(false);
    } else {
      playErrorSound();
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4 animate-fade-in">
      <div
        className={`bg-slate-950 border-2 border-cyan-500/60 rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-2xl glow-cyan relative transition-all ${
          shake ? 'animate-bounce border-red-500 glow-red' : ''
        }`}
      >
        {/* Close Button */}
        <button
          onClick={() => {
            playStarkClick();
            onClose();
          }}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors p-1"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          {/* SKMP Crest & Mini Arc Reactor Graphic */}
          <div className="flex justify-center mb-2">
            <SKMPLogo size="md" className="w-12 h-14" withStroke={true} />
          </div>

          <span className="text-[10px] font-tech text-cyan-400 font-bold uppercase tracking-widest block">
            SK MERBAU PULAS // KAWALAN AKSES PENTADBIR
          </span>
          <h3 className="text-xl sm:text-2xl font-bold tracking-wider text-slate-100 uppercase font-tech mt-1">
            TERMINAL J.A.R.V.I.S.
          </h3>
          <p className="text-xs text-slate-400 font-tech mt-1.5 max-w-xs mx-auto">
            Masukkan kata laluan kuasa guru (<code className="text-cyan-300 font-bold">Ains5012</code>) atau pentadbir (<code className="text-cyan-300 font-bold">Admin5012</code>) untuk capaian.
          </p>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 font-tech flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-cyan-400" /> Kunci Akses Keselamatan
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              autoFocus
              className="w-full bg-slate-900 border-2 border-cyan-500/40 rounded-xl px-4 py-3.5 text-cyan-300 focus:outline-none focus:ring-4 focus:ring-cyan-500/20 focus:border-cyan-400 tracking-widest font-tech text-center text-lg placeholder-slate-600"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="flex items-center justify-center gap-1.5 text-xs text-red-400 font-tech p-2 bg-red-950/40 border border-red-500/30 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 text-red-400" />
              <span>Kunci akses tidak sah! Sila cuba lagi.</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold uppercase tracking-wider rounded-xl transition-all duration-200 shadow-lg font-tech flex items-center justify-center gap-2 glow-cyan"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>SAHKAN PROTOKOL AKSES</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800 text-center">
            <div className="text-[10px] text-slate-500 font-tech space-y-0.5">
              <div>• Kunci Guru Ains: <span className="text-cyan-400 font-bold">Ains5012</span> (Mod Cetak Kad)</div>
              <div>• Kunci Admin: <span className="text-red-400 font-bold">Admin5012</span> (Semua Kuasa Pangkalan Data)</div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
