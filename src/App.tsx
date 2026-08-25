import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { StudentSearch } from './components/StudentSearch';
import { AdminSection } from './components/AdminSection';
import { ControlPanelModal } from './components/ControlPanelModal';
import { GoogleSheetModal } from './components/GoogleSheetModal';
import { NotificationModal } from './components/NotificationModal';
import { PrintSection } from './components/PrintSection';
import { Student, UserRole, NotificationState } from './types';
import {
  fetchGoogleSheetData,
  getLocalStudents,
  saveLocalStudents,
  mergeAllStudentData,
  getStoredSheetId,
} from './utils/dataService';
import { playJarvisBeep, playRepulsorCharge } from './utils/audio';

export default function App() {
  const [sheetStudents, setSheetStudents] = useState<Student[]>([]);
  const [localStudents, setLocalStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

  // Re-compile student lists
  const syncStudents = useCallback((sheetData: Student[], localData: Student[]) => {
    const merged = mergeAllStudentData(sheetData, localData);
    setAllStudents(merged);
  }, []);

  // Initial fetch from Google Sheets and LocalStorage
  const loadData = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setErrorMessage(null);
    }

    const locals = getLocalStudents();
    setLocalStudents(locals);

    const sheetId = getStoredSheetId();
    const { students: sheetData, error } = await fetchGoogleSheetData(sheetId);

    if (error) {
      console.warn('Google Sheet fetch error:', error);
      if (!silent) setErrorMessage(error);
    } else {
      setErrorMessage(null);
    }

    setSheetStudents(sheetData);
    syncStudents(sheetData, locals);
    if (!silent) {
      setIsLoading(false);
    }
  }, [syncStudents]);

  useEffect(() => {
    loadData();

    // Auto-refresh when user switches back to the tab/window
    const handleFocus = () => {
      loadData(true);
    };
    window.addEventListener('focus', handleFocus);

    // Auto-polling interval: check Google Sheets every 30 seconds
    const interval = setInterval(() => {
      loadData(true);
    }, 30000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, [loadData]);

  // Handle saving new or edited student in local storage
  const handleSaveStudent = (newStudent: Student) => {
    const existingIndex = localStudents.findIndex((s) => s.kp === newStudent.kp);
    let updated: Student[];
    if (existingIndex > -1) {
      updated = [...localStudents];
      updated[existingIndex] = newStudent;
    } else {
      updated = [newStudent, ...localStudents];
    }
    setLocalStudents(updated);
    saveLocalStudents(updated);
    syncStudents(sheetStudents, updated);
  };

  // Handle deleting student in local storage
  const handleDeleteStudent = (kp: string) => {
    const updated = localStudents.filter((s) => s.kp !== kp);
    setLocalStudents(updated);
    saveLocalStudents(updated);
    syncStudents(sheetStudents, updated);
  };

  // Handle update Google Sheet ID
  const handleUpdateSheet = async (newSheetId: string) => {
    setIsLoading(true);
    const { students: sheetData, error } = await fetchGoogleSheetData(newSheetId);
    if (error) {
      setErrorMessage(error);
    } else {
      setErrorMessage(null);
    }
    setSheetStudents(sheetData);
    syncStudents(sheetData, localStudents);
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
      <Header />

      {/* Main Content Area */}
      <main id="portalApp" className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 md:py-8">
        {activeRole === 'none' ? (
          <StudentSearch
            students={allStudents}
            onPrintSingle={(student) => handleTriggerPrint([student])}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRefreshData={loadData}
          />
        ) : (
          <AdminSection
            activeRole={activeRole}
            onExit={() => {
              playRepulsorCharge();
              setActiveRole('none');
            }}
            students={allStudents}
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
