import React, { useState } from 'react';
import { ExternalLink, Search, ShieldCheck, Lock } from 'lucide-react';
import { playRepulsorCharge, playStarkClick } from '../utils/audio';
import { SKMPLogo } from './SKMPLogo';

interface HeaderProps {
  activeTab: 'search' | 'admin';
  onSelectTab: (tab: 'search' | 'admin') => void;
  isAdminAuthenticated: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  isAdminAuthenticated,
}) => {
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

      <div className="max-w-6xl mx-auto px-4 py-4 md:py-5 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left Side: Reactor Logo & Title */}
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          {/* Stark Arc Reactor Ring with SKMP Crest */}
          <div
            onClick={handleReactorClick}
            title="Klik untuk cas ARC Reactor SKMP"
            className={`relative p-1.5 rounded-full border-2 border-cyan-400/70 glow-cyan w-16 h-16 md:w-20 md:h-20 flex items-center justify-center overflow-hidden transition-transform duration-300 hover:scale-105 cursor-pointer reactor-pulse bg-slate-950 shrink-0 ${
              pulseClick ? 'scale-110 ring-4 ring-cyan-400/80' : ''
            }`}
          >
            {/* Spinning HUD Rings */}
            <div className="absolute inset-0 border-2 border-dashed border-cyan-400/40 rounded-full spin-slow pointer-events-none"></div>
            <div className="absolute inset-1.5 border border-dotted border-amber-400/40 rounded-full spin-reverse-slow pointer-events-none"></div>

            {/* Official SKMP Crest Logo with Stroke */}
            <div className="relative z-10 flex flex-col items-center justify-center">
              <SKMPLogo size="sm" className="w-10 h-12 md:w-12 md:h-14" withStroke={true} />
            </div>
          </div>

          {/* Title */}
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

            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-wider text-cyan-400 uppercase filter drop-shadow-[0_0_10px_rgba(6,182,212,0.4)] mt-1 font-tech">
              DELIMa <span className="text-red-500 font-bold">SK MERBAU PULAS</span>
            </h1>
          </div>
        </div>

        {/* Right Side: Navigation Tabs & Direct DELIMa 3.0 Portal Link */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {/* Tab Switcher */}
          <div className="flex items-center bg-slate-900/90 border border-slate-800 rounded-xl p-1 gap-1">
            <button
              type="button"
              onClick={() => {
                playStarkClick();
                onSelectTab('search');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-tech font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'search'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-300 hover:text-cyan-300 hover:bg-slate-800/70'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Carian Murid</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playStarkClick();
                onSelectTab('admin');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-tech font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-red-500 text-white shadow-md shadow-red-500/20'
                  : 'text-slate-300 hover:text-red-300 hover:bg-slate-800/70'
              }`}
            >
              {isAdminAuthenticated ? (
                <ShieldCheck className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span>Admin</span>
            </button>
          </div>

          <a
            href="https://d3.delima.edu.my/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playStarkClick()}
            className="px-3.5 py-2.5 text-xs font-tech font-bold text-amber-300 border-2 border-amber-500/50 bg-amber-950/40 hover:bg-amber-900/50 hover:border-amber-400 rounded-xl transition-all duration-200 flex items-center gap-1.5 glow-gold shadow-lg"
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
