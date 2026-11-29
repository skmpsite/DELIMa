import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, AlertTriangle, ShieldCheck, ShieldAlert, CheckCircle2, Lock, RefreshCw, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student } from '../types';
import { StudentCard } from './StudentCard';
import { cleanKP, cleanName, isValidKP } from '../utils/dataService';
import { playStarkClick, speakRobotVoice } from '../utils/audio';
import { SKMPLogo } from './SKMPLogo';

interface StudentSearchProps {
  students: Student[];
  onPrintSingle: (student: Student) => void;
  isLoading: boolean;
  errorMessage: string | null;
  onRefreshData: () => void;
}

export const StudentSearch: React.FC<StudentSearchProps> = ({
  students,
  onPrintSingle,
  isLoading,
  errorMessage,
  onRefreshData,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');

  // Strict search evaluation: Full Name OR Full KP match ONLY based on submitted query
  const searchResults = useMemo(() => {
    const trimmed = submittedQuery.trim();
    if (!trimmed) {
      return [];
    }

    const normSearchKP = cleanKP(trimmed);
    const normSearchName = cleanName(trimmed);

    // Require minimum search length to trigger full search
    if (normSearchName.length < 2 && normSearchKP.length < 4) {
      return [];
    }

    return students.filter((murid) => {
      const muridKP = cleanKP(murid.kp);
      const muridNama = cleanName(murid.nama);
      const hasRealKP = isValidKP(murid.kp);

      // STRICT EXACT MATCH ONLY:
      // Must match EXACT full student name or EXACT full IC/KP
      const isExactNameMatch = muridNama === normSearchName;
      const isExactKPMatch = hasRealKP && muridKP === normSearchKP;

      return isExactNameMatch || isExactKPMatch;
    });
  }, [submittedQuery, students]);

  // Detect if user typed a partial query that matches start or portion of some names
  const isPartialMatchHint = useMemo(() => {
    const trimmed = submittedQuery.trim();
    if (!trimmed || searchResults.length > 0) return false;

    const normSearchName = cleanName(trimmed);
    const normSearchKP = cleanKP(trimmed);

    if (normSearchName.length < 3 && normSearchKP.length < 4) return false;

    return students.some((murid) => {
      const muridNama = cleanName(murid.nama);
      const muridKP = cleanKP(murid.kp);
      const hasRealKP = isValidKP(murid.kp);
      const hasPartialName = muridNama.includes(normSearchName) && muridNama !== normSearchName;
      const hasPartialKP = hasRealKP && muridKP.includes(normSearchKP) && muridKP !== normSearchKP;
      return hasPartialName || hasPartialKP;
    });
  }, [submittedQuery, searchResults, students]);

  const hasSearched = Boolean(submittedQuery.trim());
  const isInitialState = !hasSearched;
  const isNoResults = hasSearched && searchResults.length === 0;

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = inputValue.trim();
    if (!query) return;

    playStarkClick();
    setSubmittedQuery(query);

    // Perform immediate match test for Voice feedback
    const normSearchKP = cleanKP(query);
    const normSearchName = cleanName(query);

    const matches = students.filter((murid) => {
      const muridKP = cleanKP(murid.kp);
      const muridNama = cleanName(murid.nama);
      const hasRealKP = isValidKP(murid.kp);
      return muridNama === normSearchName || (hasRealKP && muridKP === normSearchKP);
    });

    if (matches.length > 0) {
      speakRobotVoice('TAHNIAH MAKLUMAT ANDA TELAH BERJAYA DITEMUI', true);
    } else {
      speakRobotVoice('MAAF MAKLUMAT ANDA TIDAK DITEMUI', false);
    }
  };

  const handleClear = () => {
    playStarkClick();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setInputValue('');
    setSubmittedQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Main Search Bar & Privacy Instructions */}
      <div className="bg-slate-950/90 border-2 border-cyan-500/40 rounded-2xl p-4 sm:p-6 shadow-2xl glow-cyan space-y-4">
        {/* Privacy Notice Banner - Auto collapses/slides up when user types or searches */}
        <AnimatePresence>
          {!inputValue.trim() && !hasSearched && (
            <motion.div
              initial={{ opacity: 1, height: 'auto', scaleY: 1 }}
              animate={{ opacity: 1, height: 'auto', scaleY: 1 }}
              exit={{ opacity: 0, height: 0, scaleY: 0, margin: 0, padding: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="bg-cyan-950/40 border border-cyan-500/30 rounded-xl p-3 text-xs font-tech text-cyan-200 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-bold text-cyan-300 uppercase tracking-wide">
                    SYARAT CARIAN PRIVASI KPM (SK MERBAU PULAS):
                  </div>
                  <p className="text-slate-300 text-[11.5px] leading-relaxed">
                    Sila masukkan <strong>NAMA PENUH</strong> mengikut surat beranak (atau <strong>No. Kad Pengenalan / MyKid</strong> lengkap).
                    <span className="text-amber-300 font-semibold"> Jika kurang satu huruf sekalipun, hasil carian tidak akan dipaparkan</span> bagi melindungi kerahsiaan maklumat murid lain.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Bar & CARI Button */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch gap-2.5">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-cyan-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Taip Nama Penuh Murid (mengikut Surat Beranak) atau No. KP 12 Digit..."
              className="block w-full pl-12 pr-10 py-3.5 sm:py-4 text-base md:text-lg border-2 border-cyan-500/40 rounded-xl bg-slate-900/90 text-cyan-200 placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-cyan-500/20 focus:border-cyan-400 transition-all font-tech uppercase"
            />
            {inputValue && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-cyan-300 transition-colors"
                title="Kosongkan carian"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="px-6 py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-tech font-extrabold text-base tracking-wider uppercase shadow-lg shadow-cyan-500/20 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Search className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            <span>CARI</span>
          </button>
        </form>
      </div>

      {/* Results View Container */}
      <div id="resultsContainer">
        {/* Standby State */}
        {isInitialState && (
          <div className="text-center py-12 px-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-4">
            <div className="flex justify-center">
              <SKMPLogo size="lg" className="w-20 h-24 mb-1" withStroke={true} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-200 font-tech tracking-wider uppercase">
                SEMAKAN ID DELIMa SK MERBAU PULAS
              </h3>
              <p className="text-slate-400 mt-1.5 text-xs sm:text-sm max-w-lg mx-auto font-tech leading-relaxed">
                Sila masukkan <strong className="text-cyan-300">Nama Penuh Murid</strong> (mengikut Surat Beranak / MyKid) atau <strong className="text-cyan-300">No. Kad Pengenalan 12 Digit</strong> untuk mengakses ID DELIMa dan Kata Laluan.
              </p>
            </div>

            {/* Privacy Guarantee Note */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-cyan-300 text-xs font-tech">
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Privasi Terjamin: Hasil carian hanya muncul jika nama penuh ditaip dengan lengkap.</span>
            </div>
          </div>
        )}

        {/* Partial Match or Incomplete Warning */}
        {isNoResults && isPartialMatchHint && (
          <div className="text-center py-10 px-5 bg-slate-950/95 border-2 border-amber-500/50 rounded-2xl shadow-xl glow-gold space-y-3">
            <div className="bg-amber-950/50 h-16 w-16 rounded-full flex items-center justify-center mx-auto border border-amber-500/40 text-amber-400">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-amber-400 tracking-wider uppercase font-tech">
              PERHATIAN: NAMA PENUH DIPERLUKAN
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm font-tech max-w-lg mx-auto leading-relaxed">
              Anda menaip &quot;<strong className="text-white">{submittedQuery}</strong>&quot;. Sistem mengesan nama ini masih belum lengkap.
            </p>
            <div className="p-3 bg-amber-950/30 border border-amber-500/30 rounded-xl text-amber-200 text-xs font-tech max-w-md mx-auto">
              <p>
                <strong>Protokol Privasi SKMP:</strong> Jika kurang satu huruf sekalipun, hasil carian tidak akan dipaparkan untuk mengelakkan maklumat murid lain terdedah kepada pihak ketiga.
              </p>
              <p className="mt-1 text-slate-300 text-[11px]">
                Sila lengkapkan nama penuh murid (termasuk <em>BIN / BINTI</em> mengikut MyKid/Surat Beranak) atau masukkan nombor Kad Pengenalan 12 digit.
              </p>
            </div>
          </div>
        )}

        {/* No Exact Match Alert State (when not a partial hint) */}
        {isNoResults && !isPartialMatchHint && (
          <div className="text-center py-10 px-4 bg-slate-950/90 border-2 border-red-500/40 rounded-2xl shadow-xl glow-red space-y-3">
            <div className="bg-red-950/50 h-16 w-16 rounded-full flex items-center justify-center mx-auto border border-red-500/40 text-red-500">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-red-400 tracking-wider uppercase font-tech">
              TIADA REKOD DIJUMPAI
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm font-tech max-w-md mx-auto leading-relaxed">
              Tiada rekod murid yang sepadan tepat dengan &quot;<span className="text-red-300 font-bold">{submittedQuery}</span>&quot; dalam pangkalan data SK Merbau Pulas.
            </p>
            <div className="text-[11.5px] text-slate-400 font-tech space-y-1 max-w-md mx-auto bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <p>• Pastikan ejaan nama penuh adalah tepat mengikut surat beranak (termasuk BIN / BINTI).</p>
              <p>• Jika guna No. Kad Pengenalan, pastikan 12 digit nombor ditaip dengan betul tanpa sengkang.</p>
            </div>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakRobotVoice('MAAF MAKLUMAT ANDA TIDAK DITEMUI', false)}
                className="px-3.5 py-2 bg-red-950/50 hover:bg-red-900/50 border border-red-500/40 text-red-300 font-tech text-xs uppercase font-bold rounded-xl transition-all inline-flex items-center gap-1.5 cursor-pointer"
                title="Dengar semula suara robot AI"
              >
                <Volume2 className="w-4 h-4 text-red-400" />
                <span>Suara AI</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2 bg-slate-900 border border-slate-700 hover:border-cyan-400 text-cyan-300 font-tech text-xs uppercase font-bold rounded-xl transition-all cursor-pointer"
              >
                Tetapkan Semula Carian
              </button>
            </div>
          </div>
        )}

        {/* Successful Exact Results Grid */}
        {searchResults.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2 text-xs font-tech text-cyan-300">
              <span className="flex items-center gap-1.5 flex-wrap">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Maklumat Murid Berjaya Ditemui:</span>
                <button
                  type="button"
                  onClick={() => speakRobotVoice('TAHNIAH MAKLUMAT ANDA TELAH BERJAYA DITEMUI', true)}
                  className="ml-2 px-2 py-0.5 rounded bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 text-[11px] inline-flex items-center gap-1 cursor-pointer transition-all"
                  title="Dengar semula ucapan robot AI"
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Dengar Suara AI</span>
                </button>
              </span>
              <span className="text-slate-400">
                Tekan butang <strong className="text-cyan-300">&quot;Salin&quot;</strong> atau <strong className="text-cyan-300">&quot;Cetak Kad&quot;</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {searchResults.map((student, idx) => (
                <StudentCard
                  key={`${student.kp}-${student.nama}-${idx}`}
                  student={student}
                  onPrintSingle={onPrintSingle}
                  isHighlighted={true}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Kotak Ruangan Pangkalan Data diletakkan di bawah sekali */}
      <div id="pangkalanDataSection">
        {errorMessage ? (
          <div className="flex items-center justify-between p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-300 font-tech text-xs glow-gold">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Perhatian: {errorMessage} Data sandaran Sheet4 sedia ada diaktifkan secara automatik.
              </span>
            </div>
            <button
              onClick={onRefreshData}
              className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/40 rounded-lg text-amber-200 border border-amber-500/40 uppercase font-bold cursor-pointer"
            >
              Muat Semula
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 py-2.5 rounded-xl bg-slate-950/80 border border-cyan-500/30 glow-cyan text-xs font-tech text-cyan-300 gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>
                SUMBER DATA LANGSUNG (SHEET4): <strong className="text-white">{students.length} REKOD AKTIF</strong> (KOD SEKOLAH: KBA5012)
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold tracking-wider uppercase inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                Auto-Sync Aktif
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playStarkClick();
                  onRefreshData();
                }}
                disabled={isLoading}
                title="Segarkan data daripada Google Sheets sekarang"
                className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/40 text-cyan-300 hover:text-cyan-200 text-[11px] font-tech flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin text-amber-400' : 'text-cyan-400'}`} />
                <span>{isLoading ? 'Menyelaraskan...' : 'Kemaskini'}</span>
              </button>
              <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded border border-emerald-500/30">
                <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="text-[10px] font-bold">Privasi Aktif</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
