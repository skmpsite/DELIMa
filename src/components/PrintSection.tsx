import React from 'react';
import { Student } from '../types';
import { SKMPLogo } from './SKMPLogo';

interface PrintSectionProps {
  studentsToPrint: Student[];
  schoolName?: string;
}

export const PrintSection: React.FC<PrintSectionProps> = ({
  studentsToPrint,
  schoolName = 'SK MERBAU PULAS',
}) => {
  if (studentsToPrint.length === 0) return null;

  return (
    <div id="printSection" className="hidden">
      <div className="print-page-grid">
        {studentsToPrint.map((student, idx) => (
          <div key={`${student.kp}-${idx}`} className="print-badge-card">
            {/* Header: School Logo, Name & Class */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-1.5 mb-1.5 gap-1.5">
              <div className="flex items-center gap-1.5">
                <SKMPLogo size="sm" className="w-6 h-7 shrink-0" withStroke={true} />
                <div>
                  <div className="text-[10px] font-black tracking-wider uppercase leading-none text-slate-900">
                    {schoolName}
                  </div>
                  <div className="text-[7.5px] font-bold text-slate-700 tracking-wider uppercase mt-0.5">
                    KAD AKSES ID DELIMa KPM
                  </div>
                </div>
              </div>
              <div className="border border-slate-900 px-1.5 py-0.5 rounded text-[8.5px] font-extrabold uppercase bg-slate-100 shrink-0">
                {student.kelas || 'TIADA KELAS'}
              </div>
            </div>

            {/* Student Info */}
            <div className="my-1 flex-1 flex flex-col justify-center">
              <div className="text-[10px] font-black uppercase tracking-tight leading-tight line-clamp-2 text-slate-950">
                {student.nama}
              </div>
              <div className="text-[8.5px] font-mono font-semibold text-slate-700 mt-0.5">
                No. KP / MyKid: <strong className="text-black">{student.kp}</strong>
              </div>
              {student.tahun && (
                <div className="text-[7.5px] text-slate-600 uppercase">
                  Aliran: {student.tahun}
                </div>
              )}
            </div>

            {/* DELIMa ID & Password */}
            <div className="border-t border-dashed border-slate-400 pt-1.5 mt-1 space-y-1 bg-slate-50/80 p-1 rounded">
              <div>
                <span className="text-[7px] font-bold uppercase tracking-wider block text-slate-600 leading-none">
                  ID DELIMa (Emel):
                </span>
                <span className="text-[8.5px] font-mono font-bold break-all block leading-tight text-blue-900">
                  {student.emel}
                </span>
              </div>
              <div>
                <span className="text-[7px] font-bold uppercase tracking-wider block text-slate-600 leading-none">
                  Kata Laluan:
                </span>
                <span className="text-[8.5px] font-mono font-bold tracking-wider block leading-tight text-red-900">
                  {student.password}
                </span>
              </div>
            </div>

            {/* Footer Notice */}
            <div className="mt-1 pt-1 border-t border-slate-200 text-[6.5px] text-slate-500 text-center uppercase tracking-wider">
              Simpan kad ini dengan cermat • delima.moe-dl.edu.my
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
