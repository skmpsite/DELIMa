import { Student } from '../types';

export const DEFAULT_SHEET_ID = '1gPVLWyrWRHtPO9A-e_QAOqP8_aYvU97q4thSyw0KOCw';
export const LOCAL_STORAGE_KEY = 'custom_skmp_students';
export const SHEET_CONFIG_KEY = 'skmp_sheet_id';

export const DEFAULT_DEMO_STUDENTS: Student[] = [
  {
    nama: 'SHAHRIL BIN AHMAD',
    kp: '090101140123',
    kelas: '1 IBNU KHALDUN',
    tahun: 'TAHUN SATU',
    emel: 'm-13159707@moe-dl.edu.my',
    password: 'P@ssword123',
    source: 'demo'
  },
  {
    nama: 'NUR AMINAH BINTI RAZALI',
    kp: '090202140456',
    kelas: '1 IBNU SINA',
    tahun: 'TAHUN SATU',
    emel: 'm-13159708@moe-dl.edu.my',
    password: 'Aminah2024!',
    source: 'demo'
  },
  {
    nama: 'MUHAMMAD DANISH RAYYAN BIN ZULKIFLI',
    kp: '090515140889',
    kelas: '1 IBNU SINA',
    tahun: 'TAHUN SATU',
    emel: 'm-13159709@moe-dl.edu.my',
    password: 'Danish@5012',
    source: 'demo'
  },
  {
    nama: 'NUR AISYAH HUMAIRA BINTI KHAIRUL',
    kp: '091120020334',
    kelas: '2 IBNU KHALDUN',
    tahun: 'TAHUN DUA',
    emel: 'm-13159710@moe-dl.edu.my',
    password: 'Aisyah#2025',
    source: 'demo'
  },
  {
    nama: 'ADAM HARITH BIN MOHD FAIZAL',
    kp: '100412080771',
    kelas: '2 IBNU SINA',
    tahun: 'TAHUN DUA',
    emel: 'm-13159711@moe-dl.edu.my',
    password: 'Harith_Skmp1',
    source: 'demo'
  },
  {
    nama: 'SITI SARAH BINTI ABDUL RAHMAN',
    kp: '100708020992',
    kelas: '3 IBNU SINA',
    tahun: 'TAHUN TIGA',
    emel: 'm-13159712@moe-dl.edu.my',
    password: 'SarahDELIMa9',
    source: 'demo'
  },
  {
    nama: 'MUHAMMAD AMIRUL HAFIZ BIN AZMAN',
    kp: '110325140223',
    kelas: '3 IBNU KHALDUN',
    tahun: 'TAHUN TIGA',
    emel: 'm-13159713@moe-dl.edu.my',
    password: 'Amirul$2024',
    source: 'demo'
  },
  {
    nama: 'NUR QISTINA BATRISYIA BINTI ROSLAN',
    kp: '111005080112',
    kelas: '4 IBNU SINA',
    tahun: 'TAHUN EMPAT',
    emel: 'm-13159714@moe-dl.edu.my',
    password: 'Qistina%889',
    source: 'demo'
  },
  {
    nama: 'MUHAMMAD ZAFRAN BIN IRWAN',
    kp: '120119140555',
    kelas: '4 IBNU KHALDUN',
    tahun: 'TAHUN EMPAT',
    emel: 'm-13159715@moe-dl.edu.my',
    password: 'ZafranSkmp!2',
    source: 'demo'
  },
  {
    nama: 'NURUL FATIHAH BINTI ZAKARIA',
    kp: '120822020664',
    kelas: '5 IBNU SINA',
    tahun: 'TAHUN LIMA',
    emel: 'm-13159716@moe-dl.edu.my',
    password: 'Fatihah*5012',
    source: 'demo'
  },
  {
    nama: 'AMIR FARHAN BIN SHAMSUL',
    kp: '130214140777',
    kelas: '5 IBNU KHALDUN',
    tahun: 'TAHUN LIMA',
    emel: 'm-13159717@moe-dl.edu.my',
    password: 'Farhan_DELIMa',
    source: 'demo'
  },
  {
    nama: 'NUR DAMIA INSYIRAH BINTI HISHAM',
    kp: '130918080888',
    kelas: '6 IBNU SINA',
    tahun: 'TAHUN ENAM',
    emel: 'm-13159718@moe-dl.edu.my',
    password: 'Damia#SKMP24',
    source: 'demo'
  },
  {
    nama: 'MUHAMMAD IRFAN HAZIQ BIN MAZLAN',
    kp: '131230140999',
    kelas: '6 IBNU KHALDUN',
    tahun: 'TAHUN ENAM',
    emel: 'm-13159719@moe-dl.edu.my',
    password: 'Irfan!9922',
    source: 'demo'
  },
  {
    nama: 'PUTERI NUR JANNAH BINTI MEGAT',
    kp: '180315020110',
    kelas: 'PRA BERLIAN',
    tahun: 'PRASEKOLAH',
    emel: 'm-13159720@moe-dl.edu.my',
    password: 'PraBerlian123',
    source: 'demo'
  },
  {
    nama: 'AHMAD MIKHAIL BIN KHAIRUDDIN',
    kp: '180628140442',
    kelas: 'PRA INTAN',
    tahun: 'PRASEKOLAH',
    emel: 'm-13159721@moe-dl.edu.my',
    password: 'PraIntan456!',
    source: 'demo'
  }
];

export function standardizeTahun(rawTahun: string | undefined): string {
  if (!rawTahun) return 'TIADA TAHUN';
  const t = rawTahun.toString().toUpperCase().trim();
  if (t.includes('PRA') || t.includes('BERLIAN') || t.includes('INTAN') || t === 'P' || t === 'PRASEKOLAH') return 'PRASEKOLAH';
  if (t.includes('SATU') || t.includes('1') || t === 'D1' || t === 'T1' || t === 'THN 1' || t === 'TAHUN 1') return 'TAHUN SATU';
  if (t.includes('DUA') || t.includes('2') || t === 'D2' || t === 'T2' || t === 'THN 2' || t === 'TAHUN 2') return 'TAHUN DUA';
  if (t.includes('TIGA') || t.includes('3') || t === 'D3' || t === 'T3' || t === 'THN 3' || t === 'TAHUN 3') return 'TAHUN TIGA';
  if (t.includes('EMPAT') || t.includes('4') || t === 'D4' || t === 'T4' || t === 'THN 4' || t === 'TAHUN 4') return 'TAHUN EMPAT';
  if (t.includes('LIMA') || t.includes('5') || t === 'D5' || t === 'T5' || t === 'THN 5' || t === 'TAHUN 5') return 'TAHUN LIMA';
  if (t.includes('ENAM') || t.includes('6') || t === 'D6' || t === 'T6' || t === 'THN 6' || t === 'TAHUN 6') return 'TAHUN ENAM';
  return t;
}

export function cleanName(str: string | undefined): string {
  if (!str) return '';
  return str
    .replace(/\u00a0/g, ' ')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

export function cleanKP(str: string | undefined): string {
  if (!str) return '';
  return str.replace(/[\s-]/g, '').trim();
}

export function getStoredSheetId(): string {
  return localStorage.getItem(SHEET_CONFIG_KEY) || DEFAULT_SHEET_ID;
}

export function setStoredSheetId(sheetId: string): void {
  localStorage.setItem(SHEET_CONFIG_KEY, sheetId.trim());
}

export function getLocalStudents(): Student[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse local students:', e);
    return [];
  }
}

export function saveLocalStudents(students: Student[]): void {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(students));
}

export async function fetchGoogleSheetData(sheetId: string = getStoredSheetId(), sheetName: string = 'Sheet1'): Promise<{ students: Student[]; error: string | null }> {
  try {
    const cleanId = sheetId.includes('/') 
      ? (sheetId.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1] || sheetId)
      : sheetId;

    const cacheBuster = Date.now();
    const url = `https://docs.google.com/spreadsheets/d/${cleanId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}&headers=1&_cb=${cacheBuster}`;
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Status ${response.status}: Tidak dapat mencapai Google Sheet.`);
    }

    const text = await response.text();
    const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S\w]+)\);/);
    if (!match || !match[1]) {
      throw new Error('Format respon Google Sheets tidak sah.');
    }

    const jsonData = JSON.parse(match[1]);
    const rows = jsonData.table?.rows;
    if (!rows || rows.length === 0) {
      return { students: [], error: 'Tiada baris data dijumpai dalam Sheet1.' };
    }

    let rawCols: string[] = [];
    let dataStartIndex = 0;
    let foundHeader = false;

    // First, check table.cols labels
    if (jsonData.table?.cols && jsonData.table.cols.length > 0) {
      rawCols = jsonData.table.cols.map((c: { label?: string }) => c?.label?.trim() || '');
      if (rawCols.some(col => {
        const cLower = col.toLowerCase();
        return cLower.includes('nama') || cLower.includes('emel') || cLower.includes('pengenalan') || cLower.includes('kp');
      })) {
        foundHeader = true;
        dataStartIndex = 0;
      }
    }

    // If not found in cols, scan first few rows
    if (!foundHeader) {
      for (let i = 0; i < Math.min(15, rows.length); i++) {
        const rowData = rows[i]?.c;
        if (!rowData) continue;
        const tempText = rowData.map((cell: { v?: unknown }) => cell && cell.v ? cell.v.toString().trim().toLowerCase() : '');
        if (tempText.some((t: string) => t === 'nama' || t.includes('pengenalan') || t.includes('emel') || t === 'no. kp' || t === 'ic')) {
          rawCols = rowData.map((cell: { v?: unknown }) => cell && cell.v ? cell.v.toString().trim() : '');
          dataStartIndex = i + 1;
          foundHeader = true;
          break;
        }
      }
    }

    const findColIndex = (keywords: string[]) => {
      // First pass: exact matches
      for (const k of keywords) {
        const exactIdx = rawCols.findIndex(c => c.toLowerCase() === k.toLowerCase());
        if (exactIdx !== -1) return exactIdx;
      }
      // Second pass: includes
      for (const k of keywords) {
        const incIdx = rawCols.findIndex(c => c.toLowerCase().includes(k.toLowerCase()));
        if (incIdx !== -1) return incIdx;
      }
      return -1;
    };

    const idxEmel = findColIndex(['id delima (emel)', 'id delima', 'email', 'emel', 'delima']);
    const idxKP = findColIndex(['no. kad pengenalan', 'no. pengenalan', 'no. kp', 'kad pengenalan', 'sijil lahir', 'ic', 'kp']);
    const idxNama = findColIndex(['nama murid', 'nama penuh', 'nama', 'name']);
    const idxTahun = findColIndex(['tahun/tingkatan', 'tahun/tingk', 'tahun', 'tingkatan', 'tingk', 'grade', 'level', 'aliran']);
    const idxKelas = findColIndex(['kelas', 'class']);
    const idxPassword = findColIndex(['password', 'kata laluan', 'katalaluan', 'pass']);
    const idxGambar = findColIndex(['gambar', 'image', 'photo', 'foto']);

    const parsedData: Student[] = [];
    for (let i = dataStartIndex; i < rows.length; i++) {
      const row = rows[i];
      if (!row || !row.c) continue;

      const getVal = (idx: number) => {
        if (idx === -1 || !row.c[idx]) return '';
        let val = '';
        if (row.c[idx].f != null) {
          val = row.c[idx].f.toString().replace(/,/g, '').trim();
        } else if (row.c[idx].v != null) {
          val = row.c[idx].v.toString().replace(/\.0$/, '').trim();
        }
        if (val === '#N/A' || val.toLowerCase() === 'null' || val === '-') {
          return '';
        }
        return val;
      };

      const namaVal = getVal(idxNama);
      const kpVal = getVal(idxKP);
      const emelVal = getVal(idxEmel);
      const passwordVal = getVal(idxPassword);
      const gambarVal = getVal(idxGambar);
      const kelasVal = getVal(idxKelas);
      const tahunVal = getVal(idxTahun);

      if (namaVal && namaVal !== '') {
        parsedData.push({
          nama: namaVal.toUpperCase(),
          kp: kpVal !== '' ? kpVal : 'Tiada Maklumat KP',
          kelas: kelasVal !== '' ? kelasVal.toUpperCase() : 'TIADA KELAS',
          tahun: standardizeTahun(tahunVal),
          emel: emelVal !== '' ? emelVal : 'Tiada Emel DELIMa',
          password: passwordVal !== '' ? passwordVal : 'Tiada Kata Laluan',
          gambar: gambarVal !== '' ? gambarVal : null,
          source: 'sheet'
        });
      }
    }

    return { students: parsedData, error: null };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Ralat sambungan ke Google Sheets.';
    return { students: [], error: errorMsg };
  }
}

export function mergeAllStudentData(sheetStudents: Student[], localStudents: Student[]): Student[] {
  const map = new Map<string, Student>();

  // If no sheet students, use default demo data as base
  const baseStudents = sheetStudents.length > 0 ? sheetStudents : DEFAULT_DEMO_STUDENTS;

  baseStudents.forEach((item, index) => {
    const kpClean = cleanKP(item.kp);
    const hasValidKP = kpClean && !kpClean.toLowerCase().includes('tiada');
    const nameClean = cleanName(item.nama);
    const key = hasValidKP ? kpClean : (nameClean ? `name_${nameClean}` : `sheet_${index}`);
    map.set(key, item);
  });

  localStudents.forEach((item, index) => {
    const kpClean = cleanKP(item.kp);
    const hasValidKP = kpClean && !kpClean.toLowerCase().includes('tiada');
    const nameClean = cleanName(item.nama);
    const key = hasValidKP ? kpClean : (nameClean ? `name_${nameClean}` : `local_${index}`);
    map.set(key, { ...item, source: 'local' });
  });

  return Array.from(map.values());
}
