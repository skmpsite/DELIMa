import React, { useState } from 'react';
import { Mail, Key, Copy, Check, Eye, EyeOff, Printer, User, Sparkles, ExternalLink } from 'lucide-react';
import { Student } from '../types';
import { playJarvisBeep, playStarkClick } from '../utils/audio';
import { SKMPLogo } from './SKMPLogo';

interface StudentCardProps {
  student: Student;
  onPrintSingle?: (student: Student) => void;
  onSelectForPreview?: (student: Student) => void;
  isHighlighted?: boolean;
}

export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  onPrintSingle,
  onSelectForPreview,
  isHighlighted = false,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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
    <div
      onClick={() => onSelectForPreview && onSelectForPreview(student)}
      className={`group relative bg-slate-950/90 border-2 rounded-2xl shadow-xl transition-all duration-300 overflow-hidden ${
        isHighlighted
          ? 'border-cyan-400 glow-cyan-strong ring-2 ring-cyan-500/50'
          : 'border-cyan-500/30 hover:border-cyan-400/60 glow-cyan'
      }`}
    >
      {/* Top subtle HUD scanning bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent"></div>

      {/* Header section: Avatar, Name, Badges */}
      <div className="p-4 sm:p-5 border-b border-slate-800/80 bg-slate-900/60 flex items-start gap-4">
        {/* Avatar with Stark Reactor frame */}
        <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-slate-950 border-2 border-cyan-400/80 flex items-center justify-center overflow-hidden shrink-0 shadow-[0_0_12px_rgba(6,182,212,0.3)]">
          {student.gambar ? (
            <img
              src={student.gambar}
              alt={student.nama}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-cyan-400">
              <User className="w-7 h-7" />
            </div>
          )}
          {/* Subtle spinning ring */}
          <div className="absolute inset-0 border border-dashed border-cyan-400/30 rounded-full spin-slow pointer-events-none"></div>
        </div>

        {/* Student Name & Badges */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <SKMPLogo size="sm" className="w-4 h-5 inline-block" withStroke={false} />
              <span className="text-[10px] font-tech text-cyan-400 font-bold uppercase tracking-widest">
                SKMP // DELIMa KPM
              </span>
            </div>
            {student.source === 'local' && (
              <span className="px-2 py-0.5 rounded text-[9px] font-tech bg-purple-950/80 text-purple-300 border border-purple-500/40 uppercase">
                Storan Tempatan
              </span>
            )}
          </div>

          <h3 className="font-extrabold text-slate-100 text-base sm:text-lg leading-tight uppercase font-tech break-words mt-0.5">
            {student.nama}
          </h3>

          <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-2 font-tech">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
              KP: {student.kp}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-red-950/80 text-red-300 border border-red-500/40 uppercase">
              {student.kelas}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-950/70 text-amber-300 border border-amber-500/30">
              {student.tahun}
            </span>
          </div>
        </div>
      </div>

      {/* Details: DELIMa ID & Password */}
      <div className="p-4 sm:p-5 space-y-3.5">
        {/* Email */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1.5 uppercase font-tech">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <Mail className="w-3.5 h-3.5" /> ID DELIMa (Emel KPM)
            </span>
            {!isNoEmail && (
              <span className="text-[10px] text-slate-500 font-normal">Klik untuk salin</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-cyan-500/20 p-2.5 sm:p-3 rounded-xl min-w-0 transition-all hover:border-cyan-400/40">
            <span className="text-xs sm:text-sm font-mono-code text-cyan-300 flex-1 break-all select-all font-semibold">
              {student.emel}
            </span>
            {!isNoEmail && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopy(student.emel, 'email');
                }}
                className={`p-2 rounded-lg transition-all shrink-0 flex items-center gap-1 text-xs font-tech font-bold ${
                  copiedEmail
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-800 hover:bg-cyan-500/20 text-cyan-400 border border-slate-700 hover:border-cyan-400'
                }`}
                title="Salin ID DELIMa"
              >
                {copiedEmail ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span className="text-[10px]">{copiedEmail ? 'Disalin' : 'Salin'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1.5 uppercase font-tech">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <Key className="w-3.5 h-3.5" /> Kata Laluan
            </span>
            {!isNoPassword && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playStarkClick();
                  setShowPassword(!showPassword);
                }}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-tech"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3 h-3" /> Sembunyi
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3" /> Papar
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-cyan-500/20 p-2.5 sm:p-3 rounded-xl min-w-0 transition-all hover:border-cyan-400/40">
            <span className="text-xs sm:text-sm font-mono-code text-cyan-300 flex-1 break-all select-all font-semibold tracking-wider">
              {isNoPassword
                ? student.password
                : showPassword
                ? student.password
                : '••••••••••••'}
            </span>
            {!isNoPassword && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopy(student.password, 'password');
                }}
                className={`p-2 rounded-lg transition-all shrink-0 flex items-center gap-1 text-xs font-tech font-bold ${
                  copiedPassword
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-800 hover:bg-cyan-500/20 text-cyan-400 border border-slate-700 hover:border-cyan-400'
                }`}
                title="Salin Kata Laluan"
              >
                {copiedPassword ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span className="text-[10px]">{copiedPassword ? 'Disalin' : 'Salin'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick action bar */}
        <div className="pt-2 flex items-center gap-2">
          {onPrintSingle && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPrintSingle(student);
              }}
              className="flex-1 py-2 px-3 bg-slate-900 hover:bg-cyan-950/80 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 text-xs font-tech font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Kad Ini</span>
            </button>
          )}

          <a
            href="https://delima.moe-dl.edu.my"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              playStarkClick();
            }}
            className="py-2 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white text-xs font-tech font-bold uppercase rounded-xl transition-all flex items-center gap-1"
            title="Buka Portal DELIMa KPM"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>DELIMa</span>
          </a>
        </div>
      </div>
    </div>
  );
};
