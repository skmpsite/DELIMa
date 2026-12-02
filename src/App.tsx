import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { StudentSearch } from './components/StudentSearch';
import { AdminSection } from './components/AdminSection';
import { AdminLoginPanel } from './components/AdminLoginPanel';
import { ControlPanelModal } from './components/ControlPanelModal';
import { GoogleSheetModal } from './components/GoogleSheetModal';
import { NotificationModal } from './components/NotificationModal';
import { PrintSection } from './components/PrintSection';
import { Student, UserRole, NotificationState, LoginDatabaseMeta } from './types';
import {
  DEFAULT_SHEET_NAME,
  fetchGoogleSheetData,
  fetchBundledLoginCsvData,
  parseExcelOrCsvLoginFile,
  getCachedSheet4Students,
  saveCachedSheet4Students,
  getLocalStudents,
  saveLocalStudents,
  getUploadedLoginRecords,
  saveUploadedLoginRecords,
  clearUploadedLoginRecords,
  getLoginDatabaseMeta,
  mergeAllStudentData,
  getStoredSheetId,
} from './utils/dataService';
import { playJarvisBeep, playRepulsorCharge } from './utils/audio';

export default function App() {
  const [sheetStudents, setSheetStudents] = useState<Student[]>([]);
  const [localStudents, setLocalStudents] = useState<Student[]>(() => getLocalStudents());
  const sheetStudentsRef = useRef<Student[]>([]);
  const localStudentsRef = useRef<Student[]>(localStudents);
  const baseLoginRef = useRef<Student[]>([]);
  const uploadedLoginRef = useRef<Student[]>(getUploadedLoginRecords());
  const isUploadingRef = useRef<boolean>(false);
  const lastUploadAtRef = useRef<number>(0);
  const [loginMeta, setLoginMeta] = useState<LoginDatabaseMeta | null>(() =>
    getLoginDatabaseMeta()
  );
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'search' | 'admin'>('search');
  const [activeRole, setActiveRole] = useState<UserRole>('none');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSheetModalOpen, setIsSheetModalOpen] = useState(false);

  const [studentsToPrint, setStudentsToPrint] = useState<Student[]>([]);

  const [notification, setNotification] = useState<NotificationState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
  });

  // Re-compile student lists (Sheet4 + Login CSV/Excel + LocalStorage)
  const syncStudents = useCallback(
    (
      sheetData: Student[],
      localData: Student[],
      baseLoginData: Student[] = baseLoginRef.current,
      uploadedLoginData: Student[] = uploadedLoginRef.current
    ) => {
      const merged = mergeAllStudentData(
        sheetData,
        localData,
        baseLoginData,
        uploadedLoginData
      );
      setAllStudents(merged);
    },
    []
  );

  // Fetch directly from Google Sheets (Sheet4), bundled DELIMa login CSV, and LocalStorage
  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) {
        setIsLoading(true);
        setErrorMessage(null);
      }

      const locals = getLocalStudents();
      localStudentsRef.current = locals;
      setLocalStudents(locals);

      if (baseLoginRef.current.length === 0) {
        const bundledLogin = await fetchBundledLoginCsvData();
        if (bundledLogin.length > 0) {
          baseLoginRef.current = bundledLogin;
        }
      }

      // Load cached Sheet4 data immediately on initial load for instant readiness
      let activeCached: Student[] = [];
      if (!silent) {
        const cached = getCachedSheet4Students();
        if (cached.length > 0) {
          activeCached = cached;
          sheetStudentsRef.current = cached;
          setSheetStudents(cached);
          syncStudents(
            cached,
            localStudentsRef.current,
            baseLoginRef.current,
            uploadedLoginRef.current
          );
        }
      }

      const sheetId = getStoredSheetId();
      const { students: liveData, error } = await fetchGoogleSheetData(
        sheetId,
        DEFAULT_SHEET_NAME
      );

      // Always read the latest uploaded login records AFTER awaits so concurrent Excel uploads are never overwritten
      const latestUploaded = uploadedLoginRef.current;
      const latestLocals = localStudentsRef.current;

      if (!error && liveData.length > 0) {
        saveCachedSheet4Students(liveData);
        setErrorMessage(null);
        sheetStudentsRef.current = liveData;
        setSheetStudents(liveData);
        syncStudents(liveData, latestLocals, baseLoginRef.current, latestUploaded);
      } else {
        console.warn('Google Sheet4 fetch error:', error);
        if (activeCached.length === 0) {
          const fallbackSheet =
            sheetStudentsRef.current.length > 0
              ? sheetStudentsRef.current
              : getCachedSheet4Students();
          if (fallbackSheet.length > 0) {
            sheetStudentsRef.current = fallbackSheet;
            setSheetStudents(fallbackSheet);
            syncStudents(fallbackSheet, latestLocals, baseLoginRef.current, latestUploaded);
          } else {
            syncStudents([], latestLocals, baseLoginRef.current, latestUploaded);
          }
        }
        if (!silent && error) {
          setErrorMessage(error);
        }
      }

      if (!silent) {
        setIsLoading(false);
      }
    },
    [syncStudents]
  );

  useEffect(() => {
    loadData();

    // Auto-refresh when user switches back to the tab/window (skip right after Excel upload)
    const handleFocus = () => {
      if (isUploadingRef.current || Date.now() - lastUploadAtRef.current < 3000) {
        return;
      }
      loadData(true);
    };
    window.addEventListener('focus', handleFocus);

    // Auto-polling interval: check Google Sheets every 30 seconds
    const interval = setInterval(() => {
      if (isUploadingRef.current) return;
      loadData(true);
    }, 30000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, [loadData]);

  // Handle saving new or edited student in local storage
  const handleSaveStudent = (newStudent: Student) => {
    const currentLocals = localStudentsRef.current;
    const existingIndex = currentLocals.findIndex((s) => s.kp === newStudent.kp);
    let updated: Student[];
    if (existingIndex > -1) {
      updated = [...currentLocals];
      updated[existingIndex] = newStudent;
    } else {
      updated = [newStudent, ...currentLocals];
    }
    localStudentsRef.current = updated;
    setLocalStudents(updated);
    saveLocalStudents(updated);
    syncStudents(
      sheetStudentsRef.current,
      updated,
      baseLoginRef.current,
      uploadedLoginRef.current
    );
  };

  // Handle deleting student in local storage
  const handleDeleteStudent = (kp: string) => {
    const updated = localStudentsRef.current.filter((s) => s.kp !== kp);
    localStudentsRef.current = updated;
    setLocalStudents(updated);
    saveLocalStudents(updated);
    syncStudents(
      sheetStudentsRef.current,
      updated,
      baseLoginRef.current,
      uploadedLoginRef.current
    );
  };

  // Handle Excel/CSV login status upload
  const handleUploadLoginFile = async (file: File) => {
    isUploadingRef.current = true;
    try {
      const parsedRecords = await parseExcelOrCsvLoginFile(file);
      if (parsedRecords.length === 0) {
        throw new Error(
          'Tiada rekod murid sah dijumpai dalam fail tersebut. Pastikan lajur NAMA dan ID DELIMa / LOG TERAKHIR wujud.'
        );
      }

      const loggedInCount = parsedRecords.filter((r) =>
        Boolean(r.logTerakhir && r.logTerakhir.trim())
      ).length;
      const notLoggedInCount = parsedRecords.length - loggedInCount;
      const meta: LoginDatabaseMeta = {
        fileName: file.name,
        updatedAt: new Date().toLocaleString('ms-MY', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        totalRows: parsedRecords.length,
        loggedInCount,
        notLoggedInCount,
        isCustomUpload: true,
      };

      uploadedLoginRef.current = parsedRecords;
      lastUploadAtRef.current = Date.now();
      setLoginMeta(meta);

      const baseSheetData =
        sheetStudentsRef.current.length > 0
          ? sheetStudentsRef.current
          : getCachedSheet4Students();
      syncStudents(
        baseSheetData,
        localStudentsRef.current,
        baseLoginRef.current,
        parsedRecords
      );

      saveUploadedLoginRecords(parsedRecords, meta);

      return {
        totalRows: parsedRecords.length,
        loggedInCount,
        notLoggedInCount,
      };
    } finally {
      isUploadingRef.current = false;
      lastUploadAtRef.current = Date.now();
    }
  };

  // Reset uploaded Excel login database back to default
  const handleResetLoginDatabase = () => {
    clearUploadedLoginRecords();
    uploadedLoginRef.current = [];
    lastUploadAtRef.current = Date.now();
    setLoginMeta(null);
    const baseSheetData =
      sheetStudentsRef.current.length > 0
        ? sheetStudentsRef.current
        : getCachedSheet4Students();
    syncStudents(baseSheetData, localStudentsRef.current, baseLoginRef.current, []);
    handleTriggerNotification({
      title: 'DATABASE DISET SEMULA',
      message: 'Status log in murid telah dikembalikan kepada pangkalan data asal.',
      type: 'info',
    });
  };

  // Handle update Google Sheet ID (fetches Sheet4 directly)
  const handleUpdateSheet = async (newSheetId: string) => {
    setIsLoading(true);
    const { students, error } = await fetchGoogleSheetData(newSheetId, DEFAULT_SHEET_NAME);
    if (error) {
      setErrorMessage(error);
    } else {
      setErrorMessage(null);
      if (students.length > 0) {
        saveCachedSheet4Students(students);
      }
    }
    sheetStudentsRef.current = students;
    setSheetStudents(students);
    syncStudents(
      students,
      localStudentsRef.current,
      baseLoginRef.current,
      uploadedLoginRef.current
    );
    setIsLoading(false);
  };

  // Trigger Print (single or batch)
  const handleTriggerPrint = (students: Student[]) => {
    setStudentsToPrint(students);
    playJarvisBeep();

    setTimeout(() => {
      window.print();
    }, 300);
  };

  // Notification trigger helper
  const handleTriggerNotification = (notif: Partial<NotificationState>) => {
    playJarvisBeep();
    setNotification({
      isOpen: true,
      title: notif.title || 'NOTIFIKASI STARK',
      message: notif.message || '',
      type: notif.type || 'info',
      onConfirm: notif.onConfirm || null,
    });
  };

  const handleCloseNotification = () => {
    setNotification((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 bg-tech-grid scanline-overlay flex flex-col selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        isAdminAuthenticated={activeRole !== 'none'}
      />

      {/* Main Content Area */}
      <main id="portalApp" className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 md:py-8">
        {activeTab === 'search' ? (
          <StudentSearch
            students={allStudents}
            onPrintSingle={(student) => handleTriggerPrint([student])}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRefreshData={loadData}
          />
        ) : activeRole === 'none' ? (
          <AdminLoginPanel
            onSuccessAuth={(role) => {
              setActiveRole(role);
            }}
          />
        ) : (
          <AdminSection
            activeRole={activeRole}
            onExit={() => {
              playRepulsorCharge();
              setActiveRole('none');
              setActiveTab('search');
            }}
            students={allStudents}
            loginMeta={loginMeta}
            onUploadLoginFile={handleUploadLoginFile}
            onResetLoginDatabase={handleResetLoginDatabase}
            onSaveStudent={handleSaveStudent}
            onDeleteStudent={handleDeleteStudent}
            onTriggerPrint={handleTriggerPrint}
            onTriggerNotification={handleTriggerNotification}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/80 bg-slate-950/80 py-5 text-center text-xs font-tech text-slate-500">
        <div className="max-w-4xl mx-auto px-4 space-y-1">
          <p>
            PORTAL SEMAKAN ID DELIMa • SK MERBAU PULAS (KBA5012) • STARK TECH HUD EDITION
          </p>
          <p className="text-[10px] text-slate-600">
            Kementerian Pendidikan Malaysia • Memudahkan Guru & Murid Mengakses Pembelajaran Digital
          </p>
        </div>
      </footer>

      {/* Modal Dialogs */}
      <ControlPanelModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccessAuth={(role) => {
          setActiveRole(role);
          setActiveTab('admin');
          setIsLoginModalOpen(false);
        }}
      />

      <GoogleSheetModal
        isOpen={isSheetModalOpen}
        onClose={() => setIsSheetModalOpen(false)}
        onUpdateSheet={handleUpdateSheet}
        isLoading={isLoading}
      />

      <NotificationModal
        notif={notification}
        onClose={handleCloseNotification}
      />

      {/* Hidden Print Section for Badge Layout */}
      <PrintSection studentsToPrint={studentsToPrint} />
    </div>
  );
}
