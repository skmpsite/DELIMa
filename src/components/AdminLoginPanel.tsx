import React, { useState } from 'react';
import { ShieldCheck, KeyRound, AlertCircle, Lock, Eye, EyeOff } from 'lucide-react';
import { UserRole } from '../types';
import { playRepulsorCharge, playErrorSound, playSuccessSound, playStarkClick } from '../utils/audio';
import { SKMPLogo } from './SKMPLogo';

interface AdminLoginPanelProps {
  onSuccessAuth: (role: UserRole) => void;
}

export const AdminLoginPanel: React.FC<AdminLoginPanelProps> = ({ onSuccessAuth }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pass = password.trim();

    if (pass === '1234567' || pass === 'Admin5012') {
      playSuccessSound();
      playRepulsorCharge();
      setPassword('');
      setError(false);
      onSuccessAuth('Admin');
    } else if (pass === 'Ains5012') {
      playSuccessSound();
      playRepulsorCharge();
      setPassword('');
      setError(false);
      onSuccessAuth('Ains');
    } else {
      playErrorSound();
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 sm:py-12 px-2 animate-fade-in font-tech">
      <div
        className={`bg-slate-950/95 border-2 border-cyan-500/50 rounded-2xl p-6 sm:p-8 shadow-2xl glow-cyan transition-all ${
          shake ? 'animate-bounce border-red-500 glow-red' : ''
        }`}
      >
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div className="relative p-2 rounded-2xl bg-slate-900/80 border border-cyan-500/30">
              <SKMPLogo size="md" className="w-12 h-14" withStroke={true} />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-red-950/70 border border-red-500/40 text-red-400 text-[10px] font-bold uppercase tracking-widest mb-2">
            <Lock className="w-3 h-3" />
            <span>Akses Pentadbir SKMP</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-wider text-slate-100 uppercase">
            LOG MASUK ADMIN
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Sila masukkan kata laluan admin untuk melihat status log in murid mengikut kelas, muat naik Excel kemaskini, dan urusan kad DELIMa.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
              <span>Kata Laluan Admin</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                autoFocus
                placeholder="Masukkan kata laluan..."
                className="w-full bg-slate-900 border-2 border-cyan-500/40 rounded-xl pl-4 pr-11 py-3.5 text-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-500/20 focus:border-cyan-400 tracking-widest text-center text-lg placeholder-slate-600"
              />
              <button
                type="button"
                onClick={() => {
                  playStarkClick();
                  setShowPassword((v) => !v);
                }}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
                title={showPassword ? 'Sembunyikan kata laluan' : 'Tunjukkan kata laluan'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center justify-center gap-1.5 text-xs text-red-400 p-2.5 bg-red-950/40 border border-red-500/30 rounded-xl">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>Kata laluan tidak sah! Sila cuba lagi.</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold uppercase tracking-wider rounded-xl transition-all duration-200 shadow-lg flex items-center justify-center gap-2 glow-cyan cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>LOG MASUK ADMIN</span>
          </button>
        </form>
      </div>
    </div>
  );
};
