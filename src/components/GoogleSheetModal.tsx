import React, { useState } from 'react';
import { X, Database, Check, RefreshCw, AlertCircle, Link2, FileSpreadsheet } from 'lucide-react';
import { DEFAULT_SHEET_ID, getStoredSheetId, setStoredSheetId } from '../utils/dataService';
import { playRepulsorCharge, playStarkClick, playSuccessSound } from '../utils/audio';

interface GoogleSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateSheet: (newSheetId: string) => Promise<void>;
  isLoading: boolean;
}

export const GoogleSheetModal: React.FC<GoogleSheetModalProps> = ({
  isOpen,
  onClose,
  onUpdateSheet,
  isLoading,
}) => {
  const [inputSheetId, setInputSheetId] = useState(getStoredSheetId());
  const [statusText, setStatusText] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = inputSheetId.trim();
    if (!id) return;

    setStatusText('Menyambung ke Google Sheets...');
    setStoredSheetId(id);
    await onUpdateSheet(id);
    playSuccessSound();
    setStatusText('Pangkalan data Google Sheets berjaya diselaraskan!');
    setTimeout(() => {
      onClose();
      setStatusText(null);
    }, 1200);
  };

  const handleResetDefault = () => {
    playStarkClick();
    setInputSheetId(DEFAULT_SHEET_ID);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4 animate-fade-in font-tech">
      <div className="bg-slate-950 border-2 border-cyan-500/60 rounded-2xl w-full max-w-lg p-6 sm:p-7 shadow-2xl glow-cyan relative">
        <button
          onClick={() => {
            playStarkClick();
            onClose();
          }}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100 uppercase tracking-wide">
              Sumber Data Google Sheets
            </h3>
            <p className="text-xs text-slate-400">
              Sambungkan ID Helaian Google Sheet KPM anda
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-cyan-400" /> ID / Pautan Google Sheet
            </label>
            <input
              type="text"
              value={inputSheetId}
              onChange={(e) => setInputSheetId(e.target.value)}
              placeholder="cth: 1gPVLWyrWRHtPO9A-e_QAOqP8_aYvU97q4thSyw0KOCw"
              className="w-full bg-slate-900 border-2 border-slate-700 focus:border-cyan-400 rounded-xl px-4 py-3 text-cyan-200 text-xs sm:text-sm font-mono-code focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            />
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
              Pastikan Google Sheet anda ditetapkan akses kepada: <strong>&quot;Anyone with the link can view&quot; (Sesiapa dengan pautan boleh lihat)</strong>.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="text-cyan-400 font-bold uppercase">Format Lajur yang Disokong:</div>
            <div>• Nama / Nama Murid</div>
            <div>• No. KP / No. Pengenalan / Surat Beranak</div>
            <div>• Kelas / Class</div>
            <div>• Tahun / Tingkatan</div>
            <div>• Emel / ID DELIMa</div>
            <div>• Password / Kata Laluan</div>
          </div>

          {statusText && (
            <div className="p-2.5 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 text-xs text-center flex items-center justify-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{statusText}</span>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleResetDefault}
              className="py-2.5 px-4 border border-slate-700 hover:bg-slate-900 text-slate-300 rounded-xl text-xs uppercase font-bold transition-all"
            >
              Guna Sheet Asal SKMP
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 glow-cyan"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sedang Menyelaraskan...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Simpan & Sambung Data</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
