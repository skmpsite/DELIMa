import React, { useState, useMemo, useRef } from 'react';
import {
  Users,
  CheckCircle2,
  XCircle,
  Upload,
  FileSpreadsheet,
  RotateCcw,
  ChevronRight,
  Search,
  Download,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { LoginDatabaseMeta, NotificationState, Student } from '../types';
import { standardizeTahun } from '../utils/dataService';
import { playStarkClick, playSuccessSound, playErrorSound } from '../utils/audio';

interface LoginStatusDashboardProps {
  students: Student[];
  loginMeta: LoginDatabaseMeta | null;
  onUploadLoginFile: (file: File) => Promise<{
    totalRows: number;
    loggedInCount: number;
    notLoggedInCount: number;
  }>;
  onResetLoginDatabase: () => void;
  onTriggerNotification: (notif: Partial<NotificationState>) => void;
}

interface ClassLoginSummary {
  classKey: string;
  tahun: string;
  kelas: string;
  total: number;
  loggedInCount: number;
  notLoggedInCount: number;
  percentage: number;
  students: Student[];
}

const TAHUN_SORT_ORDER: Record<string, number> = {
  PRASEKOLAH: 0,
  'TAHUN SATU': 1,
  'TAHUN DUA': 2,
  'TAHUN TIGA': 3,
  'TAHUN EMPAT': 4,
  'TAHUN LIMA': 5,
  'TAHUN ENAM': 6,
};

export const LoginStatusDashboard: React.FC<LoginStatusDashboardProps> = ({
  students,
  loginMeta,
  onUploadLoginFile,
  onResetLoginDatabase,
  onTriggerNotification,
}) => {
  const [selectedTahun, setSelectedTahun] = useState<string>('ALL');
  const [selectedClassKey, setSelectedClassKey] = useState<string | null>(null);
  const [detailFilter, setDetailFilter] = useState<'all' | 'loggedIn' | 'notLoggedIn'>('all');
  const [detailSearch, setDetailSearch] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);

  const totalStats = useMemo(() => {
    const total = students.length;
    const loggedIn = students.filter((s) => Boolean(s.logTerakhir && s.logTerakhir.trim())).length;
    const notLoggedIn = total - loggedIn;
    const percentage = total > 0 ? Math.round((loggedIn / total) * 1000) / 10 : 0;
    return { total, loggedIn, notLoggedIn, percentage };
  }, [students]);

  const classSummaries = useMemo<ClassLoginSummary[]>(() => {
    const groupMap = new Map<string, Student[]>();

    students.forEach((s) => {
      const tahun = standardizeTahun(s.tahun);
      const kelas = (s.kelas || 'TIADA KELAS').toUpperCase().trim();
      const key = `${tahun}|||${kelas}`;
      const list = groupMap.get(key) || [];
      list.push(s);
      groupMap.set(key, list);
    });

    const list: ClassLoginSummary[] = [];
    groupMap.forEach((classStudents, classKey) => {
      const [tahun, kelas] = classKey.split('|||');
      const total = classStudents.length;
      const loggedInCount = classStudents.filter((s) =>
        Boolean(s.logTerakhir && s.logTerakhir.trim())
      ).length;
      const notLoggedInCount = total - loggedInCount;
      const percentage = total > 0 ? Math.round((loggedInCount / total) * 100) : 0;

      const sortedStudents = [...classStudents].sort((a, b) => a.nama.localeCompare(b.nama));

      list.push({
        classKey,
        tahun,
        kelas,
        total,
        loggedInCount,
        notLoggedInCount,
        percentage,
        students: sortedStudents,
      });
    });

    return list.sort((a, b) => {
      const orderA = TAHUN_SORT_ORDER[a.tahun] ?? 99;
      const orderB = TAHUN_SORT_ORDER[b.tahun] ?? 99;
      if (orderA !== orderB) return orderA - orderB;
      return a.kelas.localeCompare(b.kelas);
    });
  }, [students]);

  const filteredClassSummaries = useMemo(() => {
    if (selectedTahun === 'ALL') return classSummaries;
    return classSummaries.filter((c) => c.tahun === selectedTahun);
  }, [classSummaries, selectedTahun]);

  const activeClass = useMemo(() => {
    if (selectedClassKey) {
      const found = classSummaries.find((c) => c.classKey === selectedClassKey);
      if (found) return found;
    }
    return filteredClassSummaries[0] || classSummaries[0] || null;
  }, [selectedClassKey, classSummaries, filteredClassSummaries]);

  const filteredDetailStudents = useMemo(() => {
    if (!activeClass) return [];
    const searchLower = detailSearch.trim().toLowerCase();

    return activeClass.students.filter((s) => {
      const hasLoggedIn = Boolean(s.logTerakhir && s.logTerakhir.trim());
      if (detailFilter === 'loggedIn' && !hasLoggedIn) return false;
      if (detailFilter === 'notLoggedIn' && hasLoggedIn) return false;

      if (searchLower) {
        return (
          s.nama.toLowerCase().includes(searchLower) ||
          (s.emel || '').toLowerCase().includes(searchLower)
        );
      }
      return true;
    });
  }, [activeClass, detailFilter, detailSearch]);

  const handleSelectClass = (
    classKey: string,
    filterMode: 'all' | 'loggedIn' | 'notLoggedIn' = 'all'
  ) => {
    playStarkClick();
    setSelectedClassKey(classKey);
    setDetailFilter(filterMode);
    setDetailSearch('');

    // Scroll smoothly to detail panel on smaller screens
    if (window.innerWidth < 1024 && detailPanelRef.current) {
      setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const processFileUpload = async (file: File) => {
    const ext = file.name.toLowerCase();
    if (!ext.endsWith('.xlsx') && !ext.endsWith('.xls') && !ext.endsWith('.csv')) {
      playErrorSound();
      onTriggerNotification({
        title: 'FORMAT FAIL TIDAK DISOKONG',
        message: 'Sila muat naik fail Excel (.xlsx, .xls) atau fail .csv DELIMa yang sah.',
        type: 'warning',
      });
      return;
    }

    setIsUploading(true);
    try {
      const summary = await onUploadLoginFile(file);
      playSuccessSound();
      onTriggerNotification({
        title: 'DATABASE LOG IN DIKEMASKINI',
        message: `Fail "${file.name}" berjaya diproses (${summary.totalRows} rekod: ${summary.loggedInCount} telah log in, ${summary.notLoggedInCount} belum log in).`,
        type: 'success',
      });
    } catch (err) {
      playErrorSound();
      onTriggerNotification({
        title: 'RALAT MUAT NAIK EXCEL',
        message:
          err instanceof Error
            ? err.message
            : 'Gagal membaca fail Excel. Pastikan fail mengandungi lajur NAMA / ID DELIMa / LOG TERAKHIR.',
        type: 'error',
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFileUpload(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFileUpload(file);
    }
  };

  const handleExportClassCSV = () => {
    if (!activeClass) return;
    playStarkClick();
    const headers = ['BIL', 'NAMA', 'ID_DELIMA', 'TAHUN', 'KELAS', 'STATUS_LOG_IN', 'LOG_TERAKHIR'];
    const rows = filteredDetailStudents.map((s, idx) => {
      const hasLoggedIn = Boolean(s.logTerakhir && s.logTerakhir.trim());
      return [
        `"${idx + 1}"`,
        `"${s.nama}"`,
        `"${s.emel}"`,
        `"${activeClass.tahun}"`,
        `"${activeClass.kelas}"`,
        `"${hasLoggedIn ? 'TELAH LOG IN' : 'BELUM LOG IN'}"`,
        `"${s.logTerakhir || '-'}"`,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `status_login_${activeClass.tahun}_${activeClass.kelas}`.replace(/\s+/g, '_').toLowerCase() +
        '.csv'
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-950/90 border-2 border-cyan-500/30 rounded-2xl p-4 sm:p-5 glow-cyan flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Jumlah Keseluruhan Murid
            </div>
            <div className="text-3xl font-extrabold text-white mt-1">{totalStats.total}</div>
            <div className="text-[11px] text-cyan-400 mt-0.5">
              {classSummaries.length} Kelas Aktif (SKMP)
            </div>
          </div>
          <div className="p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/30 text-cyan-400">
            <Users className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-slate-950/90 border-2 border-emerald-500/30 rounded-2xl p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Murid Telah Log In DELIMa
            </div>
            <div className="text-3xl font-extrabold text-emerald-400 mt-1">
              {totalStats.loggedIn}
            </div>
            <div className="text-[11px] text-emerald-300/80 mt-0.5">
              {totalStats.percentage}% daripada jumlah murid
            </div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/30 text-emerald-400">
            <CheckCircle2 className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-slate-950/90 border-2 border-red-500/30 rounded-2xl p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Murid Belum Log In DELIMa
            </div>
            <div className="text-3xl font-extrabold text-red-400 mt-1">
              {totalStats.notLoggedIn}
            </div>
            <div className="text-[11px] text-red-300/80 mt-0.5">
              {(100 - totalStats.percentage).toFixed(1)}% masih belum log masuk
            </div>
          </div>
          <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/30 text-red-400">
            <XCircle className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Excel Upload Section for Updating Student Login Database */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`bg-slate-950/90 border-2 rounded-2xl p-4 sm:p-5 transition-all ${
          isDragOver
            ? 'border-cyan-400 bg-cyan-950/30 glow-cyan'
            : 'border-cyan-500/30 glow-cyan'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 shrink-0 mt-0.5">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
                MUAT NAIK EXCEL KEMASKINI DATABASE LOG IN MURID
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Muat naik fail Excel (<strong className="text-slate-200">.xlsx / .xls</strong>) atau{' '}
                <strong className="text-slate-200">.csv</strong> eksport DELIMa (mengandungi lajur{' '}
                <span className="text-cyan-300">ID DELIMa, NAMA, KELAS, KOD KELAS, LOG TERAKHIR</span>)
                untuk mengemaskini status log in murid secara automatik.
              </p>
              <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2 pt-0.5">
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  Sumber Aktif:{' '}
                  <strong className="text-emerald-400">
                    {loginMeta?.isCustomUpload
                      ? `${loginMeta.fileName} (Dimuat naik ${loginMeta.updatedAt})`
                      : 'Database DELIMa SKMP (02/12/2026 & Sheet4)'}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              disabled={isUploading}
              onClick={() => {
                playStarkClick();
                fileInputRef.current?.click();
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Memproses Fail...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Muat Naik Fail Excel / CSV</span>
                </>
              )}
            </button>

            {loginMeta?.isCustomUpload && (
              <button
                type="button"
                onClick={() => {
                  playStarkClick();
                  onResetLoginDatabase();
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 text-amber-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                title="Kembali kepada rekod database asal"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Set Semula</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split: Class Summary List (Left) + Student Name Details on Click (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Jumlah Mengikut Kelas */}
        <div className="lg:col-span-5 bg-slate-950/90 border-2 border-cyan-500/30 rounded-2xl p-4 sm:p-5 glow-cyan space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                STATUS LOG IN MENGIKUT KELAS
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Klik mana-mana kelas untuk lihat senarai penuh nama murid.
              </p>
            </div>

            <select
              value={selectedTahun}
              onChange={(e) => {
                playStarkClick();
                setSelectedTahun(e.target.value);
              }}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-cyan-400"
            >
              <option value="ALL">SEMUA TAHUN</option>
              <option value="PRASEKOLAH">PRASEKOLAH</option>
              <option value="TAHUN SATU">TAHUN SATU</option>
              <option value="TAHUN DUA">TAHUN DUA</option>
              <option value="TAHUN TIGA">TAHUN TIGA</option>
              <option value="TAHUN EMPAT">TAHUN EMPAT</option>
              <option value="TAHUN LIMA">TAHUN LIMA</option>
              <option value="TAHUN ENAM">TAHUN ENAM</option>
            </select>
          </div>

          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {filteredClassSummaries.map((cls) => {
              const isSelected = activeClass?.classKey === cls.classKey;
              return (
                <div
                  key={cls.classKey}
                  onClick={() => handleSelectClass(cls.classKey, 'all')}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-cyan-400 bg-slate-900/95 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                      : 'border-slate-800 bg-slate-950/70 hover:bg-slate-900/60 hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                        {cls.tahun}
                      </div>
                      <div className="text-sm font-extrabold text-slate-100 uppercase flex items-center gap-1.5">
                        <span>{cls.kelas}</span>
                        <span className="text-[11px] font-normal text-slate-400">
                          ({cls.total} murid)
                        </span>
                      </div>
                    </div>

                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isSelected ? 'text-cyan-400 translate-x-0.5' : 'text-slate-500'
                      }`}
                    />
                  </div>

                  {/* Clickable Telah Log In / Belum Log In Counts */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectClass(cls.classKey, 'loggedIn');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      title="Klik untuk lihat murid yang telah log in"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Telah Log In: {cls.loggedInCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectClass(cls.classKey, 'notLoggedIn');
                      }}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        cls.notLoggedInCount > 0
                          ? 'bg-red-950/70 hover:bg-red-900/80 border-red-500/40 text-red-300'
                          : 'bg-slate-900/80 border-slate-800 text-slate-500'
                      }`}
                      title="Klik untuk lihat murid yang belum log in"
                    >
                      <XCircle
                        className={`w-3.5 h-3.5 ${
                          cls.notLoggedInCount > 0 ? 'text-red-400' : 'text-slate-600'
                        }`}
                      />
                      <span>Belum Log In: {cls.notLoggedInCount}</span>
                    </button>

                    <span className="ml-auto text-[11px] font-bold text-cyan-300">
                      {cls.percentage}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-2 h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        cls.percentage === 100
                          ? 'bg-emerald-400'
                          : cls.percentage >= 50
                          ? 'bg-cyan-400'
                          : 'bg-amber-400'
                      }`}
                      style={{ width: `${cls.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detail Senarai Nama Murid */}
        <div
          ref={detailPanelRef}
          id="classDetailPanel"
          className="lg:col-span-7 bg-slate-950/90 border-2 border-cyan-500/30 rounded-2xl p-4 sm:p-5 glow-cyan flex flex-col min-h-[540px] max-h-[730px]"
        >
          {activeClass ? (
            <>
              {/* Header */}
              <div className="border-b border-slate-800 pb-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                      DETAIL NAMA MURID // {activeClass.tahun}
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-white uppercase">
                      KELAS {activeClass.kelas} ({activeClass.total} MURID)
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportClassCSV}
                    className="px-3 py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Eksport CSV</span>
                  </button>
                </div>

                {/* Filter Buttons & Search */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playStarkClick();
                        setDetailFilter('all');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                        detailFilter === 'all'
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-900 text-slate-300 border border-slate-700 hover:border-cyan-400'
                      }`}
                    >
                      Semua ({activeClass.total})
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playStarkClick();
                        setDetailFilter('loggedIn');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                        detailFilter === 'loggedIn'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-emerald-950/50 text-emerald-300 border border-emerald-500/30 hover:border-emerald-400'
                      }`}
                    >
                      Telah Log In ({activeClass.loggedInCount})
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playStarkClick();
                        setDetailFilter('notLoggedIn');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                        detailFilter === 'notLoggedIn'
                          ? 'bg-red-500 text-white'
                          : 'bg-red-950/50 text-red-300 border border-red-500/30 hover:border-red-400'
                      }`}
                    >
                      Belum Log In ({activeClass.notLoggedInCount})
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={detailSearch}
                      onChange={(e) => setDetailSearch(e.target.value)}
                      placeholder="Cari nama murid..."
                      className="w-full sm:w-48 bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Student List Table */}
              <div className="flex-1 overflow-y-auto mt-3 pr-1">
                {filteredDetailStudents.length === 0 ? (
                  <div className="text-center py-14 text-slate-400 text-xs">
                    Tiada rekod murid untuk saringan ini.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 bg-slate-950 z-10 border-b border-slate-800 text-slate-400 uppercase text-[11px]">
                      <tr>
                        <th className="py-2.5 px-2 w-10">Bil</th>
                        <th className="py-2.5 px-2">Nama Murid</th>
                        <th className="py-2.5 px-2 text-right">Status Log In</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDetailStudents.map((murid, idx) => {
                        const hasLoggedIn = Boolean(
                          murid.logTerakhir && murid.logTerakhir.trim()
                        );
                        return (
                          <tr
                            key={murid.id || `${murid.emel}-${murid.nama}-${idx}`}
                            className="border-b border-slate-900/90 hover:bg-slate-900/50 transition-colors"
                          >
                            <td className="py-2.5 px-2 text-slate-500 font-mono-code align-top">
                              {idx + 1}.
                            </td>
                            <td className="py-2.5 px-2 align-top">
                              <div className="font-bold text-slate-100 uppercase leading-snug">
                                {murid.nama}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono-code mt-0.5 break-all">
                                {murid.emel}
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-right align-top whitespace-nowrap">
                              {hasLoggedIn ? (
                                <div className="inline-flex flex-col items-end gap-1">
                                  <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold uppercase inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                    Telah Log In
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono-code inline-flex items-center gap-1">
                                    <Clock className="w-2.5 h-2.5 text-slate-500" />
                                    {murid.logTerakhir}
                                  </span>
                                </div>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-red-950/80 border border-red-500/40 text-red-300 text-[10px] font-bold uppercase inline-flex items-center gap-1">
                                  <XCircle className="w-3 h-3 text-red-400" />
                                  Belum Log In
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-xs">
              Klik mana-mana kelas di sebelah kiri untuk melihat senarai murid.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
