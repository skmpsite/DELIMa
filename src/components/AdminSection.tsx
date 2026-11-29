import React, { useState, useMemo } from 'react';
import {
  Printer,
  PlusCircle,
  Trash2,
  Edit,
  RotateCcw,
  Download,
  Upload,
  Search,
  Filter,
  CheckSquare,
  Square,
  Power,
  Shield,
  FileSpreadsheet,
  Save,
  CheckCircle,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { Student, UserRole, NotificationState, LoginDatabaseMeta } from '../types';
import { CardPreview } from './CardPreview';
import { LoginStatusDashboard } from './LoginStatusDashboard';
import { standardizeTahun, cleanKP } from '../utils/dataService';
import { playRepulsorCharge, playStarkClick, playSuccessSound } from '../utils/audio';

interface AdminSectionProps {
  activeRole: UserRole;
  onExit: () => void;
  students: Student[];
  loginMeta: LoginDatabaseMeta | null;
  onUploadLoginFile: (file: File) => Promise<{
    totalRows: number;
    loggedInCount: number;
    notLoggedInCount: number;
  }>;
  onResetLoginDatabase: () => void;
  onSaveStudent: (student: Student) => void;
  onDeleteStudent: (kp: string) => void;
  onTriggerPrint: (studentsToPrint: Student[]) => void;
  onTriggerNotification: (notif: Partial<NotificationState>) => void;
}

export const AdminSection: React.FC<AdminSectionProps> = ({
  activeRole,
  onExit,
  students,
  loginMeta,
  onUploadLoginFile,
  onResetLoginDatabase,
  onSaveStudent,
  onDeleteStudent,
  onTriggerPrint,
  onTriggerNotification,
}) => {
  const [activeTab, setActiveTab] = useState<'loginStatus' | 'print' | 'manage'>('loginStatus');

  // Filter state for Print Tab
  const [tahunFilter, setTahunFilter] = useState('ALL');
  const [classFilter, setClassFilter] = useState('ALL');
  const [printSearch, setPrintSearch] = useState('');
  const [selectedKPs, setSelectedKPs] = useState<Set<string>>(new Set());
  const [activePreviewKP, setActivePreviewKP] = useState<string>('');

  // Manage Tab Form state
  const [formName, setFormName] = useState('');
  const [formKP, setFormKP] = useState('');
  const [formClass, setFormClass] = useState('');
  const [formTahun, setFormTahun] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [manageSearch, setManageSearch] = useState('');

  // Extract distinct years and classes
  const distinctYears = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.tahun) set.add(standardizeTahun(s.tahun));
    });
    return Array.from(set).sort();
  }, [students]);

  const distinctClasses = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.kelas) set.add(s.kelas);
    });
    return Array.from(set).sort();
  }, [students]);

  // Filtered students for Print Tab
  const filteredPrintStudents = useMemo(() => {
    const searchLower = printSearch.trim().toLowerCase();
    return students.filter((murid) => {
      let classMatch = true;
      if (classFilter !== 'ALL') {
        classMatch = (murid.kelas || '').toUpperCase().includes(classFilter.toUpperCase());
      }

      let tahunMatch = true;
      if (tahunFilter !== 'ALL') {
        tahunMatch = standardizeTahun(murid.tahun) === tahunFilter;
      }

      const nameMatch =
        !searchLower ||
        murid.nama.toLowerCase().includes(searchLower) ||
        cleanKP(murid.kp).includes(cleanKP(searchLower));

      return classMatch && tahunMatch && nameMatch;
    });
  }, [students, classFilter, tahunFilter, printSearch]);

  const getStudentKey = (s: Student) => s.id || `${s.kp}-${s.emel}-${s.nama}`;

  // Active student for Live Preview
  const activeStudent = useMemo(() => {
    if (activePreviewKP) {
      const found = students.find((s) => getStudentKey(s) === activePreviewKP);
      if (found) return found;
    }
    return filteredPrintStudents.length > 0 ? filteredPrintStudents[0] : null;
  }, [students, activePreviewKP, filteredPrintStudents]);

  // Toggle single student check for print
  const handleToggleSelect = (studentKey: string) => {
    playStarkClick();
    const next = new Set(selectedKPs);
    if (next.has(studentKey)) {
      next.delete(studentKey);
    } else {
      next.add(studentKey);
    }
    setSelectedKPs(next);
    setActivePreviewKP(studentKey);
  };

  // Select all / Deselect all
  const handleSelectAll = (select: boolean) => {
    playStarkClick();
    const next = new Set(selectedKPs);
    filteredPrintStudents.forEach((m) => {
      const key = getStudentKey(m);
      if (select) {
        next.add(key);
      } else {
        next.delete(key);
      }
    });
    setSelectedKPs(next);
  };

  // Print Batch
  const handleBatchPrint = () => {
    playRepulsorCharge();
    const toPrint = students.filter((m) => selectedKPs.has(getStudentKey(m)));
    if (toPrint.length === 0) {
      onTriggerNotification({
        title: 'TIADA PILIHAN KAD',
        message: 'Sila tandakan sekurang-kurangnya seorang murid sebelum mencetak kumpulan.',
        type: 'warning',
      });
      return;
    }
    onTriggerPrint(toPrint);
  };

  // Single Print from Preview
  const handlePrintSingle = (student: Student) => {
    playRepulsorCharge();
    onTriggerPrint([student]);
  };

  // Export to CSV
  const handleExportCSV = () => {
    playStarkClick();
    const toExport = selectedKPs.size > 0 
      ? students.filter((m) => selectedKPs.has(getStudentKey(m)))
      : students;

    const headers = ['NAMA', 'NO_KP', 'KELAS', 'TAHUN', 'ID_DELIMA', 'KATA_LALUAN'];
    const rows = toExport.map((s) => [
      `"${s.nama}"`,
      `"${s.kp}"`,
      `"${s.kelas}"`,
      `"${s.tahun}"`,
      `"${s.emel}"`,
      `"${s.password}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `data_delima_skmp_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onTriggerNotification({
      title: 'EKSPORT BERJAYA',
      message: `Sebanyak ${toExport.length} rekod murid telah dieksport ke fail CSV.`,
      type: 'success',
    });
  };

  // Form actions for Tab 2
  const handleEditStudent = (student: Student) => {
    playStarkClick();
    setFormName(student.nama);
    setFormKP(student.kp);
    setFormClass(student.kelas);
    setFormTahun(student.tahun);
    setFormEmail(student.emel);
    setFormPassword(student.password);
    setIsEditing(true);
  };

  const handleClearForm = () => {
    playStarkClick();
    setFormName('');
    setFormKP('');
    setFormClass('');
    setFormTahun('');
    setFormEmail('');
    setFormPassword('');
    setIsEditing(false);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const name = formName.trim().toUpperCase();
    const kp = formKP.trim();
    const kelas = formClass.trim().toUpperCase();
    const tahun = formTahun.trim().toUpperCase();
    const email = formEmail.trim();
    const password = formPassword.trim();

    if (!name || !kp || !kelas) {
      onTriggerNotification({
        title: 'BORANG TIDAK LENGKAP',
        message: 'Nama Penuh, No. KP/MyKid, dan Kelas wajib diisi!',
        type: 'warning',
      });
      return;
    }

    const studentObj: Student = {
      nama: name,
      kp: kp,
      kelas: kelas,
      tahun: standardizeTahun(tahun || kelas),
      emel: email || 'Tiada Emel DELIMa',
      password: password || 'Tiada Kata Laluan',
      source: 'local',
    };

    onSaveStudent(studentObj);
    playSuccessSound();
    handleClearForm();

    onTriggerNotification({
      title: 'REKOD DISIMPAN',
      message: `Data murid ${name} berjaya disimpan ke pangkalan data tempatan.`,
      type: 'success',
    });
  };

  const handleDeleteConfirm = (student: Student) => {
    onTriggerNotification({
      title: 'PENGESAHAN PADAM',
      message: `Adakah anda pasti mahu memadamkan rekod murid ${student.nama} (${student.kp}) dari pangkalan data tempatan?`,
      type: 'error',
      onConfirm: () => {
        onDeleteStudent(student.kp);
        playRepulsorCharge();
      },
    });
  };

  // Filtered students for Manage Tab
  const filteredManageStudents = useMemo(() => {
    const s = manageSearch.trim().toLowerCase();
    if (!s) return students;
    return students.filter(
      (m) =>
        m.nama.toLowerCase().includes(s) ||
        m.kp.includes(s) ||
        m.kelas.toLowerCase().includes(s)
    );
  }, [students, manageSearch]);

  return (
    <div id="adminSection" className="max-w-6xl mx-auto px-4 py-6 font-tech space-y-6 animate-fade-in">
      {/* Top Admin Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b-2 border-slate-800 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 text-xs font-bold tracking-widest rounded-full uppercase border ${
                activeRole === 'Admin'
                  ? 'bg-red-950/80 border-red-500/40 text-red-400 glow-red'
                  : 'bg-cyan-950/80 border-cyan-500/40 text-cyan-400 glow-cyan'
              }`}
            >
              {activeRole === 'Admin' ? 'SISTEM ADMIN PENTADBIR' : 'GURU AINS SKMP'}
            </span>
            <span className="text-xs text-slate-400">
              Jumlah: <strong className="text-white">{students.length} Rekod</strong>
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wider text-slate-100 uppercase mt-1">
            {activeRole === 'Admin' ? 'Pusat Kawalan Pentadbir' : 'Mod Cetakan Kad DELIMa'}
          </h2>
        </div>

        <button
          onClick={() => {
            playRepulsorCharge();
            onExit();
          }}
          className="px-4 py-2 border border-red-500/50 hover:bg-red-500/20 hover:border-red-400 rounded-xl text-red-400 font-bold uppercase text-xs tracking-wider transition-all flex items-center gap-2 glow-red self-end sm:self-auto"
        >
          <Power className="w-4 h-4" />
          <span>Log Keluar Admin</span>
        </button>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 sm:gap-4 border-b border-slate-800">
        <button
          type="button"
          onClick={() => {
            playStarkClick();
            setActiveTab('loginStatus');
          }}
          className={`py-3 px-4 text-sm font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'loginStatus'
              ? 'border-cyan-500 text-cyan-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>STATUS LOG IN MURID</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playStarkClick();
            setActiveTab('print');
          }}
          className={`py-3 px-4 text-sm font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'print'
              ? 'border-cyan-500 text-cyan-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>CETAK KAD DELIMa</span>
        </button>

        {activeRole === 'Admin' && (
          <button
            type="button"
            onClick={() => {
              playStarkClick();
              setActiveTab('manage');
            }}
            className={`py-3 px-4 text-sm font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'manage'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>SISTEM DATA REKOD</span>
          </button>
        )}
      </div>

      {/* TAB 1: STATUS LOG IN DELIMa & MUAT NAIK EXCEL */}
      {activeTab === 'loginStatus' && (
        <LoginStatusDashboard
          students={students}
          loginMeta={loginMeta}
          onUploadLoginFile={onUploadLoginFile}
          onResetLoginDatabase={onResetLoginDatabase}
          onTriggerNotification={onTriggerNotification}
        />
      )}

      {/* TAB 2: CETAK KAD DELIMa */}
      {activeTab === 'print' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left / Middle: Filter and Selection List */}
          <div className="lg:col-span-7 space-y-5">
            {/* Filter Hub */}
            <div className="bg-slate-950/80 border-2 border-cyan-500/30 p-4 sm:p-5 rounded-2xl space-y-4 glow-cyan">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5" /> SARINGAN INDUK CETAKAN
                </h3>
                <span className="text-[11px] text-slate-400">
                  {filteredPrintStudents.length} murid ditemui
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Tahun */}
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">TAHUN / ALIRAN</label>
                  <select
                    value={tahunFilter}
                    onChange={(e) => {
                      playStarkClick();
                      setTahunFilter(e.target.value);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-cyan-400"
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

                {/* Kelas */}
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">KELAS</label>
                  <select
                    value={classFilter}
                    onChange={(e) => {
                      playStarkClick();
                      setClassFilter(e.target.value);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-cyan-400 uppercase"
                  >
                    <option value="ALL">SEMUA KELAS</option>
                    {distinctClasses.map((kls) => (
                      <option key={kls} value={kls}>
                        {kls}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Carian Pantas */}
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">CARIAN CEPAT</label>
                  <input
                    type="text"
                    value={printSearch}
                    onChange={(e) => setPrintSearch(e.target.value)}
                    placeholder="Nama / KP..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Action toggles: Pilih Semua, Batal Semua, Eksport CSV */}
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectAll(true)}
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-xs font-bold tracking-wider text-cyan-300 rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5" /> PILIH SEMUA
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAll(false)}
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold tracking-wider text-slate-300 rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5" /> BATAL SEMUA
                </button>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="py-2 px-3 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-xs font-bold tracking-wider text-emerald-300 rounded-xl transition-all flex items-center gap-1.5"
                  title="Eksport ke CSV"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            {/* Selection Scroll Container */}
            <div className="bg-slate-950/80 border-2 border-cyan-500/30 p-4 sm:p-5 rounded-2xl flex flex-col h-[480px] glow-cyan">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  SASARAN KAD ({filteredPrintStudents.length})
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 text-xs border border-cyan-500/40 font-bold">
                  {selectedKPs.size} Terpilih
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {filteredPrintStudents.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-xs">
                    Tiada rekod murid sepadan dengan saringan ini.
                  </div>
                ) : (
                  filteredPrintStudents.map((murid) => {
                    const studentKey = getStudentKey(murid);
                    const isChecked = selectedKPs.has(studentKey);
                    const isPreviewActive = activeStudent ? getStudentKey(activeStudent) === studentKey : false;

                    return (
                      <div
                        key={studentKey}
                        onClick={() => handleToggleSelect(studentKey)}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${
                          isPreviewActive
                            ? 'border-cyan-400 glow-cyan bg-slate-900 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                            : isChecked
                            ? 'border-cyan-500/30 bg-slate-900/60'
                            : 'border-slate-800/80 bg-slate-950/60 hover:bg-slate-900/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="rounded text-cyan-500 focus:ring-cyan-500 border-slate-700 bg-slate-950 h-4 w-4 pointer-events-none"
                        />
                        <div className="min-w-0 flex-1 text-xs">
                          <div className="font-bold text-slate-200 uppercase truncate">
                            {murid.nama}
                          </div>
                          <div className="text-slate-400 text-[11px] mt-0.5 flex flex-wrap gap-2">
                            <span>KP: {murid.kp}</span>
                            <span className="text-red-400 font-bold">{murid.kelas}</span>
                            <span className="text-amber-400 font-semibold">({murid.tahun})</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Live Holographic HUD Card Preview & Print Triggers */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            <div className="bg-slate-950/90 border-2 border-cyan-500/40 p-5 rounded-2xl flex flex-col h-full justify-between glow-cyan relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3 mb-4">
                <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
                  PRATONTON HUD HOLOGRAFIK
                </h3>
                <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px] border border-cyan-500/40 uppercase">
                  LIVE PRATONTON
                </span>
              </div>

              {/* Card Preview */}
              <div className="flex-1 flex items-center justify-center py-2">
                <CardPreview
                  student={activeStudent}
                  onPrintSingle={handlePrintSingle}
                />
              </div>

              {/* Batch Print Action Button */}
              <div className="pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={handleBatchPrint}
                  className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black uppercase text-xs tracking-widest rounded-xl transition-all duration-200 glow-cyan flex items-center justify-center gap-2 shadow-xl"
                >
                  <Printer className="w-4 h-4" />
                  <span>CETAK KUMPULAN ({selectedKPs.size} KAD DIPILIH)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CIRI KHAS ADMIN (PENGURUSAN DATA REKOD) */}
      {activeTab === 'manage' && activeRole === 'Admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Add / Edit Record Form */}
          <div className="lg:col-span-5 bg-slate-950/80 border-2 border-cyan-500/30 p-5 rounded-2xl space-y-4 glow-cyan">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="w-3.5 h-3.5" />
                {isEditing ? 'KEMASKINI REKOD PEJUANG' : 'TAMBAH PEJUANG BARU'}
              </h3>
              {isEditing && (
                <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded uppercase">
                  Mod Edit
                </span>
              )}
            </div>

            <form onSubmit={handleSaveForm} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 uppercase">NAMA PENUH MURID *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Cth: MUHAMMAD FARHAN BIN KAMARUL"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-400 uppercase font-tech"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 uppercase">NO. KAD PENGENALAN / SIJIL LAHIR *</label>
                <input
                  type="text"
                  required
                  disabled={isEditing}
                  value={formKP}
                  onChange={(e) => setFormKP(e.target.value)}
                  placeholder="Cth: 120512080123"
                  className="w-full bg-slate-900 border border-slate-700 disabled:opacity-60 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-400 font-mono-code"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1 uppercase">KELAS *</label>
                  <input
                    type="text"
                    required
                    value={formClass}
                    onChange={(e) => setFormClass(e.target.value)}
                    placeholder="Cth: 1 IBNU SINA"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-400 uppercase font-tech"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 uppercase">TAHUN / ALIRAN</label>
                  <input
                    type="text"
                    value={formTahun}
                    onChange={(e) => setFormTahun(e.target.value)}
                    placeholder="Cth: TAHUN SATU"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-400 uppercase font-tech"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 uppercase">ID DELIMa (EMEL)</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="Cth: m-13159707@moe-dl.edu.my"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-400 font-mono-code"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 uppercase">KATA LALUAN DELIMa</label>
                <input
                  type="text"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="Cth: Password123!"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-400 font-mono-code"
                />
              </div>

              <div className="pt-2 flex gap-2">
                {isEditing && (
                  <button
                    type="button"
                    onClick={handleClearForm}
                    className="flex-1 py-2.5 border border-slate-700 text-slate-400 hover:text-white rounded-xl uppercase font-bold"
                  >
                    Batal
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl uppercase tracking-wider transition-all shadow-lg glow-cyan flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'KEMASKINI DATA' : 'SIMPAN REKOD'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right: Master Data Table */}
          <div className="lg:col-span-7 bg-slate-950/80 border-2 border-cyan-500/30 p-5 rounded-2xl flex flex-col h-[560px] glow-cyan">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 mb-3 gap-2">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                PANGKALAN DATA GABUNGAN ({filteredManageStudents.length})
              </h3>
              <div className="relative">
                <input
                  type="text"
                  value={manageSearch}
                  onChange={(e) => setManageSearch(e.target.value)}
                  placeholder="Carian pantas..."
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 w-44 font-tech"
                />
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full text-left text-xs font-tech border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3">NAMA</th>
                    <th className="py-2.5 px-2">NO. KP</th>
                    <th className="py-2.5 px-2">KELAS</th>
                    <th className="py-2.5 px-2 text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredManageStudents.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500">
                        Tiada rekod murid ditemui.
                      </td>
                    </tr>
                  ) : (
                    filteredManageStudents.map((murid) => {
                      const isLocal = murid.source === 'local';
                      const studentKey = getStudentKey(murid);

                      return (
                        <tr
                          key={studentKey}
                          className="border-b border-slate-900 hover:bg-slate-900/50 transition-colors"
                        >
                          <td className="py-2.5 px-3 font-bold text-slate-200 uppercase max-w-[160px] truncate" title={murid.nama}>
                            {murid.nama}
                          </td>
                          <td className="py-2.5 px-2 text-slate-400 font-mono-code">{murid.kp}</td>
                          <td className="py-2.5 px-2 text-red-400 font-bold">{murid.kelas}</td>
                          <td className="py-2.5 px-2 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              onClick={() => handleEditStudent(murid)}
                              className="px-2 py-1 bg-cyan-500/20 hover:bg-cyan-500 hover:text-slate-950 text-cyan-400 rounded text-[10px] font-bold transition-all"
                            >
                              EDIT
                            </button>
                            {isLocal ? (
                              <button
                                onClick={() => handleDeleteConfirm(murid)}
                                className="px-2 py-1 bg-red-500/20 hover:bg-red-500 hover:text-white text-red-400 rounded text-[10px] font-bold transition-all"
                              >
                                PADAM
                              </button>
                            ) : (
                              <span className="text-[9px] text-slate-600 px-1 italic">
                                Sheet
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
