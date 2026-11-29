export interface Student {
  id?: string;
  nama: string;
  kp: string;
  kelas: string;
  tahun: string;
  emel: string;
  password: string;
  logTerakhir?: string | null;
  gambar?: string | null;
  source?: 'sheet' | 'local' | 'demo';
}

export interface LoginDatabaseMeta {
  fileName: string;
  updatedAt: string;
  totalRows: number;
  loggedInCount: number;
  notLoggedInCount: number;
  isCustomUpload: boolean;
}

export type UserRole = 'none' | 'Ains' | 'Admin';

export interface SheetConfig {
  sheetId: string;
  schoolName: string;
  schoolCode: string;
}

export interface NotificationState {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  onConfirm?: (() => void) | null;
}
