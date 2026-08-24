import React, { useState } from 'react';
import { Mail, Key, Copy, Check, User, Printer, Download, Eye, EyeOff, Sparkles, Shield } from 'lucide-react';
import { Student } from '../types';
import { playJarvisBeep, playStarkClick } from '../utils/audio';
import { SKMPLogo } from './SKMPLogo';

interface CardPreviewProps {
  student: Student | null;
  onPrintSingle: (student: Student) => void;
}

export const CardPreview: React.FC<CardPreviewProps> = ({ student, onPrintSingle }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(true);

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-cyan-500/20 rounded-2xl w-full h-full min-h-[300px] text-center">
        <div className="w-12 h-12 rounded-full bg-slate-900 border border-cyan-500/30 flex items-center justify-center text-cyan-400/50 mb-3">
          <User className="w-6 h-6" />
        </div>
        <p className="text-xs text-slate-400 font-tech">
          Sila pilih mana-mana pejuang dari senarai sasaran untuk menjana pratonton holographic HUD.
        </p>
      </div>
    );
  }

  const handleCopy = (text: string, type: 'email' | 'password') => {
    if (!text || text.includes('Tiada')) return;
    navigator.clipboard.writeText(text);
    playJarvisBeep();
    if (type === 'email') {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    }
  };

  const isNoEmail = !student.emel || student.emel.includes('Tiada');
  const isNoPassword = !student.password || student.password.includes('Tiada');

  return (
    <div className="w-full flex flex-col justify-between h-full space-y-4">
      {/* The Holographic HUD Card Display */}
      <div className="w-full bg-[#030914] border-2 border-cyan-500/50 rounded-2xl p-5 sm:p-6 shadow-[0_0_30px_rgba(6,182,212,0.25)] relative overflow-hidden font-tech text-left glow-cyan transition-all">
        {/* Animated HUD top scanner beam */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-cyan-400 to-amber-400 animate-pulse"></div>

        {/* Decorative corner brackets */}
        <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-cyan-400 pointer-events-none"></div>
        <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-cyan-400 pointer-events-none"></div>
        <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-cyan-400 pointer-events-none"></div>
        <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-cyan-400 pointer-events-none"></div>

        {/* Head Section: Avatar & Name */}
        <div className="flex items-center gap-4 pb-4 border-b border-cyan-500/20">
          <div className="relative h-16 w-16 rounded-full bg-slate-950 border-2 border-cyan-400 flex items-center justify-center overflow-hidden shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            {student.gambar ? (
              <img
                src={student.gambar}
                alt={student.nama}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <User className="w-8 h-8 text-cyan-400" />
            )}
            <div className="absolute inset-0 border border-dashed border-cyan-400/40 rounded-full spin-slow pointer-events-none"></div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <SKMPLogo size="sm" className="w-4 h-5" withStroke={false} />
              <span className="text-[9px] font-tech text-cyan-400 font-bold tracking-widest uppercase block">
                SK MERBAU PULAS // ID DELIMa KPM
              </span>
            </div>
            <h4 className="font-extrabold text-slate-100 text-base sm:text-lg leading-snug uppercase tracking-wide break-words mt-0.5">
              {student.nama}
            </h4>
            <div className="flex flex-wrap gap-1.5 mt-2 font-tech">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#021d30]/90 text-cyan-300 border border-cyan-500/50">
                KP: {student.kp}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#2a080c]/90 text-red-300 border border-red-500/50 uppercase">
                KELAS: {student.kelas || 'TIADA KELAS'}
              </span>
            </div>
          </div>
        </div>

        {/* Details Section: ID DELIMa & Password */}
        <div className="pt-4 space-y-3">
          {/* Email */}
          <div>
            <label className="flex items-center text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider font-tech">
              <Mail className="w-3.5 h-3.5 mr-1.5 text-cyan-400" /> ID DELIMa (Emel KPM)
            </label>
            <div className="flex items-center justify-between gap-2 bg-[#020617]/95 border border-cyan-500/25 p-3 rounded-xl min-w-0">
              <span className="text-xs sm:text-sm font-bold text-cyan-300 flex-1 break-all select-all font-mono-code">
                {student.emel}
              </span>
              {!isNoEmail && (
                <button
                  type="button"
                  onClick={() => handleCopy(student.emel, 'email')}
                  className="p-1.5 text-cyan-400 hover:text-white hover:bg-cyan-950/80 rounded-lg transition-colors shrink-0 ml-1 border border-cyan-500/30"
                  title="Salin Emel DELIMa"
                >
                  {copiedEmail ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider font-tech">
              <span className="flex items-center">
                <Key className="w-3.5 h-3.5 mr-1.5 text-cyan-400" /> Kata Laluan
              </span>
              {!isNoPassword && (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  {showPassword ? 'Sembunyi' : 'Papar'}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 bg-[#020617]/95 border border-cyan-500/25 p-3 rounded-xl min-w-0">
              <span className="text-xs sm:text-sm font-bold text-cyan-300 flex-1 break-all select-all font-mono-code tracking-wider">
                {isNoPassword
                  ? student.password
                  : showPassword
                  ? student.password
                  : '••••••••••••'}
              </span>
              {!isNoPassword && (
                <button
                  type="button"
                  onClick={() => handleCopy(student.password, 'password')}
                  className="p-1.5 text-cyan-400 hover:text-white hover:bg-cyan-950/80 rounded-lg transition-colors shrink-0 ml-1 border border-cyan-500/30"
                  title="Salin Kata Laluan"
                >
                  {copiedPassword ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action to Print or Download this active card */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => {
            playStarkClick();
            onPrintSingle(student);
          }}
          className="w-full py-3 bg-gradient-to-r from-blue-600/30 to-cyan-600/30 hover:from-blue-600 hover:to-cyan-600 text-cyan-300 hover:text-slate-950 border border-cyan-500/50 hover:border-cyan-400 font-bold uppercase text-xs tracking-wider rounded-xl transition-all duration-200 font-tech flex items-center justify-center gap-2 glow-cyan"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak / Muat Turun Kad Ini</span>
        </button>
      </div>
    </div>
  );
};
