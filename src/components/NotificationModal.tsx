import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { NotificationState } from '../types';
import { playStarkClick } from '../utils/audio';

interface NotificationModalProps {
  notif: NotificationState;
  onClose: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({ notif, onClose }) => {
  if (!notif.isOpen) return null;

  const isError = notif.type === 'error';
  const isWarning = notif.type === 'warning';
  const isSuccess = notif.type === 'success';

  const borderColor = isError
    ? 'border-red-500 glow-red'
    : isWarning
    ? 'border-amber-500 glow-gold'
    : isSuccess
    ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
    : 'border-cyan-500 glow-cyan';

  const titleColor = isError
    ? 'text-red-400'
    : isWarning
    ? 'text-amber-400'
    : isSuccess
    ? 'text-emerald-400'
    : 'text-cyan-400';

  const IconComponent = isError
    ? AlertCircle
    : isWarning
    ? AlertTriangle
    : isSuccess
    ? CheckCircle2
    : Info;

  const handleConfirm = () => {
    playStarkClick();
    if (notif.onConfirm) {
      notif.onConfirm();
    }
    onClose();
  };

  const handleCancel = () => {
    playStarkClick();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4 animate-fade-in">
      <div
        className={`bg-slate-950 border-2 rounded-2xl w-full max-w-md p-6 sm:p-7 shadow-2xl relative text-center font-tech ${borderColor}`}
      >
        <div className="flex justify-center mb-3">
          <div
            className={`p-3 rounded-full border ${
              isError
                ? 'bg-red-950/60 border-red-500/50 text-red-400'
                : isWarning
                ? 'bg-amber-950/60 border-amber-500/50 text-amber-400'
                : isSuccess
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400'
                : 'bg-cyan-950/60 border-cyan-500/50 text-cyan-400'
            }`}
          >
            <IconComponent className="w-7 h-7" />
          </div>
        </div>

        <h4 className={`text-lg font-extrabold tracking-wider uppercase mb-2 ${titleColor}`}>
          {notif.title}
        </h4>

        <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
          {notif.message}
        </p>

        <div className="flex gap-3 justify-center">
          {notif.onConfirm ? (
            <>
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2.5 border border-slate-700 hover:bg-slate-900 rounded-xl text-slate-300 font-tech text-xs uppercase tracking-wider transition-all"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={`px-5 py-2.5 font-bold font-tech text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg ${
                  isError
                    ? 'bg-red-500 hover:bg-red-400 text-white'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                }`}
              >
                Sahkan
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-tech text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg glow-cyan"
            >
              Faham & Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
