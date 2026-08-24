import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { playRepulsorCharge, playStarkClick } from '../utils/audio';
import { SKMPLogo } from './SKMPLogo';

interface HeaderProps {
  onOpenLogin?: () => void;
  onOpenSheetConfig?: () => void;
  totalStudents?: number;
  isLoading?: boolean;
}

export const Header: React.FC<HeaderProps> = () => {
  const [pulseClick, setPulseClick] = useState(false);

  const handleReactorClick = () => {
    setPulseClick(true);
    playRepulsorCharge();
    setTimeout(() => setPulseClick(false), 600);
  };

  return (
    <header id="headerArea" className="relative border-b-2 border-cyan-500/30 bg-slate-950/90 backdrop-blur-md sticky top-0 z-30 transition-all">
      {/* Top Tech Gradient Line */}
      <div className="h-1.5 w-full bg-gradient-to-r from-red-600 via-cyan-400 to-amber-400 animate-pulse"></div>

      <div className="max-w-6xl mx-auto px-4 py-4 md:py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Left Side: Reactor Logo & Title */}
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          {/* Stark Arc Reactor Ring with SKMP Crest */}
          <div
            onClick={handleReactorClick}
            title="Klik untuk cas ARC Reactor SKMP"
            className={`relative p-1.5 rounded-full border-2 border-cyan-400/70 glow-cyan w-20 h-20 md:w-24 md:h-24 flex items-center justify-center overflow-hidden transition-transform duration-300 hover:scale-105 cursor-pointer reactor-pulse bg-slate-950 shrink-0 ${
              pulseClick ? 'scale-110 ring-4 ring-cyan-400/80' : ''
            }`}
          >
            {/* Spinning HUD Rings */}
            <div className="absolute inset-0 border-2 border-dashed border-cyan-400/40 rounded-full spin-slow pointer-events-none"></div>
            <div className="absolute inset-1.5 border border-dotted border-amber-400/40 rounded-full spin-reverse-slow pointer-events-none"></div>

            {/* Official SKMP Crest Logo with Stroke */}
            <div className="relative z-10 flex flex-col items-center justify-center">
              <SKMPLogo size="sm" className="w-12 h-14 md:w-14 md:h-16" withStroke={true} />
            </div>
          </div>

          {/* Title & Subtitle */}
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 text-[10px] font-tech font-bold uppercase tracking-widest inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                PORTAL RASMI
              </span>
              <span className="text-slate-400 text-xs font-tech">
                KOD SEKOLAH: <strong className="text-amber-400">KBA5012</strong>
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-wider text-red-500 uppercase filter drop-shadow-[0_0_10px_rgba(239,68,68,0.4)] mt-1 font-tech">
              SK MERBAU PULAS <span className="text-cyan-400 font-bold">DELIMa PORTAL</span>
            </h1>

            <p className="text-slate-400 text-xs font-tech max-w-lg mt-0.5">
              Terminal Akses Carian ID DELIMa, Kata Laluan & Kad Pengenalan Murid
            </p>
          </div>
        </div>

        {/* Right Side: Direct DELIMa 3.0 Portal Link */}
        <div className="flex items-center gap-2.5">
          <a
            href="https://d3.delima.edu.my/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playStarkClick()}
            className="px-4 py-2.5 text-xs sm:text-sm font-tech font-bold text-amber-300 border-2 border-amber-500/50 bg-amber-950/40 hover:bg-amber-900/50 hover:border-amber-400 rounded-xl transition-all duration-200 flex items-center gap-2 glow-gold shadow-lg"
            title="Buka Portal DELIMa 3.0 Kementerian Pendidikan Malaysia"
          >
            <ExternalLink className="w-4 h-4 text-amber-400" />
            <span>Portal DELIMa KPM 3.0</span>
          </a>
        </div>

      </div>
    </header>
  );
};
