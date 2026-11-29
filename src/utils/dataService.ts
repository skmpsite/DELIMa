import * as XLSX from 'xlsx';
import { LoginDatabaseMeta, Student } from '../types';

export const DEFAULT_SHEET_ID = '1gPVLWyrWRHtPO9A-e_QAOqP8_aYvU97q4thSyw0KOCw';
export const DEFAULT_SHEET_NAME = 'Sheet4';
export const DEFAULT_LOGIN_CSV_URL =
  '/assets/aistudio/DELIMA-PELAJAR-SEKOLAH_KEBANGSAAN_MERBAU_PULAS-29112026_f518a118.csv';
export const LOCAL_STORAGE_KEY = 'custom_skmp_students';
export const SHEET4_CACHE_KEY = 'skmp_cached_sheet4_students';
export const SHEET_CONFIG_KEY = 'skmp_sheet_id';
export const LOGIN_UPDATES_STORAGE_KEY = 'skmp_login_updates';
export const LOGIN_META_STORAGE_KEY = 'skmp_login_meta';

export const DEFAULT_DEMO_STUDENTS: Student[] = [];

function isMissingFieldValue(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim().toLowerCase();
  return (
    trimmed === '' ||
    trimmed === '#n/a' ||
    trimmed === 'n/a' ||
    trimmed === 'null' ||
    trimmed === '-' ||
    trimmed === 'tidak jumpa' ||
    trimmed === 'tiada maklumat kp' ||
    trimmed === 'tiada emel delima' ||
    trimmed === 'tiada kata laluan' ||
    trimmed === 'tiada kelas' ||
    trimmed === 'tiada tahun'
  );
}

export function isValidKP(kp: string | undefined): boolean {
  if (isMissingFieldValue(kp)) return false;
  const cleaned = cleanKP(kp);
  return (
    cleaned.length >= 4 &&
    !cleaned.toLowerCase().includes('tiada') &&
    !cleaned.toLowerCase().includes('tidakjumpa')
  );
}

export function standardizeTahun(rawTahun: string | undefined): string {
  if (isMissingFieldValue(rawTahun)) return 'TIADA TAHUN';
  const t = rawTahun!.toString().toUpperCase().trim();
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
    .replace(/['’`]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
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

export function getCachedSheet4Students(): Student[] {
  try {
    const raw = localStorage.getItem(SHEET4_CACHE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveCachedSheet4Students(students: Student[]): void {
  try {
    localStorage.setItem(SHEET4_CACHE_KEY, JSON.stringify(students));
  } catch {
    // Ignore storage quota errors
  }
}

export function getUploadedLoginRecords(): Student[] {
  try {
    const raw = localStorage.getItem(LOGIN_UPDATES_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveUploadedLoginRecords(
  records: Student[],
  meta: LoginDatabaseMeta
): void {
  localStorage.setItem(LOGIN_UPDATES_STORAGE_KEY, JSON.stringify(records));
  localStorage.setItem(LOGIN_META_STORAGE_KEY, JSON.stringify(meta));
}

export function clearUploadedLoginRecords(): void {
  localStorage.removeItem(LOGIN_UPDATES_STORAGE_KEY);
  localStorage.removeItem(LOGIN_META_STORAGE_KEY);
}

export function getLoginDatabaseMeta(): LoginDatabaseMeta | null {
  try {
    const raw = localStorage.getItem(LOGIN_META_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function parseCSVRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  const normalizedText = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < normalizedText.length; i++) {
    const ch = normalizedText[i];
    const next = normalizedText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows;
}

function resolveColumnIndices(rawCols: string[]) {
  const findColIndex = (keywords: string[]) => {
    for (const k of keywords) {
      const exactIdx = rawCols.findIndex((c) => c.toLowerCase() === k.toLowerCase());
      if (exactIdx !== -1) return exactIdx;
    }
    for (const k of keywords) {
      const incIdx = rawCols.findIndex((c) => c.toLowerCase().includes(k.toLowerCase()));
      if (incIdx !== -1) return incIdx;
    }
    return -1;
  };

  return {
    idxEmel: findColIndex(['id delima (emel)', 'id delima', 'email', 'emel', 'delima']),
    idxKP: findColIndex(['no. kad pengenalan', 'no. pengenalan', 'no. kp', 'kad pengenalan', 'sijil lahir', 'ic', 'kp']),
    idxNama: findColIndex(['nama murid', 'nama penuh', 'nama', 'name']),
    idxTahun: findColIndex(['tahun/tingkatan', 'tahun/tingk', 'tahun', 'tingkatan', 'tingk', 'kod kelas', 'grade', 'level', 'aliran']),
    idxKelas: findColIndex(['kelas', 'class']),
    idxPassword: findColIndex(['password', 'kata laluan', 'katalaluan', 'pass']),
    idxGambar: findColIndex(['gambar', 'image', 'photo', 'foto']),
    idxLogTerakhir: findColIndex([
      'log terakhir',
      'last login',
      'last_login',
      'tarikh log',
      'log masuk terakhir',
      'status log',
    ]),
  };
}

function sanitizeCell(raw: string | undefined): string {
  if (!raw) return '';
  const cleaned = raw.trim();
  if (isMissingFieldValue(cleaned)) return '';
  return cleaned;
}

function parseTableRowsToStudents(
  allRows: string[][],
  source: 'sheet' | 'local' = 'sheet'
): Student[] {
  if (allRows.length === 0) return [];

  let headerRowIdx = 0;
  let foundHeader = false;
  for (let i = 0; i < Math.min(15, allRows.length); i++) {
    const lowerCols = allRows[i].map((c) => (c || '').toString().trim().toLowerCase());
    if (
      lowerCols.some(
        (t) =>
          t === 'nama' ||
          t.includes('nama murid') ||
          t.includes('pengenalan') ||
          t.includes('emel') ||
          t.includes('id delima') ||
          t === 'no. kp' ||
          t === 'ic'
      )
    ) {
      headerRowIdx = i;
      foundHeader = true;
      break;
    }
  }

  const rawCols = (foundHeader ? allRows[headerRowIdx] : allRows[0]).map((c) =>
    (c || '').toString().trim()
  );
  const dataStartIndex = foundHeader ? headerRowIdx + 1 : 0;
  const {
    idxEmel,
    idxKP,
    idxNama,
    idxTahun,
    idxKelas,
    idxPassword,
    idxGambar,
    idxLogTerakhir,
  } = resolveColumnIndices(rawCols);

  const parsedData: Student[] = [];
  for (let i = dataStartIndex; i < allRows.length; i++) {
    const row = allRows[i];
    if (!row || row.length === 0) continue;

    const getVal = (idx: number) =>
      idx >= 0 && idx < row.length
        ? sanitizeCell(row[idx] != null ? String(row[idx]) : '')
        : '';

    const namaVal = getVal(idxNama);
    if (!namaVal) continue;

    const kpVal = getVal(idxKP);
    const emelVal = getVal(idxEmel);
    const passwordVal = getVal(idxPassword);
    const gambarVal = getVal(idxGambar);
    const kelasVal = getVal(idxKelas);
    const tahunVal = getVal(idxTahun);
    const logVal = getVal(idxLogTerakhir);

    parsedData.push({
      nama: namaVal.toUpperCase(),
      kp: kpVal !== '' ? kpVal : 'Tiada Maklumat KP',
      kelas: kelasVal !== '' ? kelasVal.toUpperCase() : 'TIADA KELAS',
      tahun: standardizeTahun(tahunVal),
      emel: emelVal !== '' ? emelVal : 'Tiada Emel DELIMa',
      password: passwordVal !== '' ? passwordVal : 'Tiada Kata Laluan',
      logTerakhir: logVal !== '' ? logVal : null,
      gambar: gambarVal !== '' ? gambarVal : null,
      source,
    });
  }

  return parsedData;
}

export function parseCSVStudents(
  csvText: string,
  source: 'sheet' | 'local' = 'sheet'
): Student[] {
  const allRows = parseCSVRows(csvText);
  return parseTableRowsToStudents(allRows, source);
}

export async function fetchBundledLoginCsvData(): Promise<Student[]> {
  try {
    const response = await fetch(DEFAULT_LOGIN_CSV_URL, { cache: 'no-store' });
    if (!response.ok) return [];
    const csvText = await response.text();
    return parseCSVStudents(csvText, 'sheet');
  } catch (e) {
    console.warn('Gagal membaca fail CSV log masuk lalai:', e);
    return [];
  }
}

export async function parseExcelOrCsvLoginFile(file: File): Promise<Student[]> {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.csv')) {
    const text = await file.text();
    return parseCSVStudents(text, 'sheet');
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('Fail Excel tidak mengandungi sebarang helaian kerja (sheet).');
  }

  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    raw: false,
    defval: '',
  });

  const normalizedRows: string[][] = rows.map((row) =>
    Array.isArray(row) ? row.map((cell) => (cell != null ? String(cell).trim() : '')) : []
  );

  return parseTableRowsToStudents(normalizedRows, 'sheet');
}

export async function fetchGoogleSheetData(
  sheetId: string = getStoredSheetId(),
  sheetName: string = DEFAULT_SHEET_NAME
): Promise<{ students: Student[]; error: string | null }> {
  const cleanId = sheetId.includes('/')
    ? sheetId.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1] || sheetId
    : sheetId;

  const cacheBuster = Date.now();

  try {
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
      throw new Error(`Tiada baris data dijumpai dalam ${sheetName}.`);
    }

    let rawCols: string[] = [];
    let dataStartIndex = 0;
    let foundHeader = false;

    if (jsonData.table?.cols && jsonData.table.cols.length > 0) {
      rawCols = jsonData.table.cols.map((c: { label?: string }) => c?.label?.trim() || '');
      if (
        rawCols.some((col) => {
          const cLower = col.toLowerCase();
          return (
            cLower.includes('nama') ||
            cLower.includes('emel') ||
            cLower.includes('pengenalan') ||
            cLower.includes('kp')
          );
        })
      ) {
        foundHeader = true;
        dataStartIndex = 0;
      }
    }

    if (!foundHeader) {
      for (let i = 0; i < Math.min(15, rows.length); i++) {
        const rowData = rows[i]?.c;
        if (!rowData) continue;
        const tempText = rowData.map((cell: { v?: unknown }) =>
          cell && cell.v ? cell.v.toString().trim().toLowerCase() : ''
        );
        if (
          tempText.some(
            (t: string) =>
              t === 'nama' ||
              t.includes('pengenalan') ||
              t.includes('emel') ||
              t === 'no. kp' ||
              t === 'ic'
          )
        ) {
          rawCols = rowData.map((cell: { v?: unknown }) =>
            cell && cell.v ? cell.v.toString().trim() : ''
          );
          dataStartIndex = i + 1;
          foundHeader = true;
          break;
        }
      }
    }

    const {
      idxEmel,
      idxKP,
      idxNama,
      idxTahun,
      idxKelas,
      idxPassword,
      idxGambar,
      idxLogTerakhir,
    } = resolveColumnIndices(rawCols);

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
        return sanitizeCell(val);
      };

      const namaVal = getVal(idxNama);
      if (!namaVal) continue;

      const kpVal = getVal(idxKP);
      const emelVal = getVal(idxEmel);
      const passwordVal = getVal(idxPassword);
      const gambarVal = getVal(idxGambar);
      const kelasVal = getVal(idxKelas);
      const tahunVal = getVal(idxTahun);
      const logVal = getVal(idxLogTerakhir);

      parsedData.push({
        nama: namaVal.toUpperCase(),
        kp: kpVal !== '' ? kpVal : 'Tiada Maklumat KP',
        kelas: kelasVal !== '' ? kelasVal.toUpperCase() : 'TIADA KELAS',
        tahun: standardizeTahun(tahunVal),
        emel: emelVal !== '' ? emelVal : 'Tiada Emel DELIMa',
        password: passwordVal !== '' ? passwordVal : 'Tiada Kata Laluan',
        logTerakhir: logVal !== '' ? logVal : null,
        gambar: gambarVal !== '' ? gambarVal : null,
        source: 'sheet',
      });
    }

    if (parsedData.length > 0) {
      return { students: parsedData, error: null };
    }
    throw new Error('Tiada rekod murid sah dijumpai dalam respon JSON.');
  } catch (gvizErr: unknown) {
    // Fallback to Google Sheets direct CSV export endpoint for Sheet4
    try {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${cleanId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}&_cb=${cacheBuster}`;
      const csvRes = await fetch(csvUrl, { cache: 'no-store' });
      if (csvRes.ok) {
        const csvText = await csvRes.text();
        const csvStudents = parseCSVStudents(csvText, 'sheet');
        if (csvStudents.length > 0) {
          return { students: csvStudents, error: null };
        }
      }
    } catch {
      // Ignore secondary error and report primary error below
    }

    const errorMsg =
      gvizErr instanceof Error ? gvizErr.message : 'Ralat sambungan ke Google Sheets.';
    return { students: [], error: errorMsg };
  }
}

export function mergeAllStudentData(
  sheetStudents: Student[],
  localStudents: Student[],
  baseLoginRecords: Student[] = [],
  uploadedLoginRecords: Student[] = []
): Student[] {
  const map = new Map<string, Student>();
  const emailToKey = new Map<string, string>();
  const nameToKey = new Map<string, string>();

  const upsertStudent = (item: Student, prefix: string, index: number) => {
    const kpValid = isValidKP(item.kp);
    const kpClean = cleanKP(item.kp);
    const emailClean = !isMissingFieldValue(item.emel) ? item.emel.trim().toLowerCase() : '';
    const nameClean = cleanName(item.nama);

    // Replace existing record if the same DELIMa email already exists (e.g. local edit overriding sheet)
    if (emailClean && emailToKey.has(emailClean)) {
      const prevKey = emailToKey.get(emailClean)!;
      const existing = map.get(prevKey);
      map.delete(prevKey);
      if (existing?.logTerakhir && !item.logTerakhir) {
        item = { ...item, logTerakhir: existing.logTerakhir };
      }
    }

    const key = kpValid
      ? `kp_${kpClean}`
      : emailClean
      ? `email_${emailClean}`
      : nameClean
      ? `name_${nameClean}`
      : `${prefix}_${index}`;

    if (emailClean) {
      emailToKey.set(emailClean, key);
    }
    if (nameClean) {
      nameToKey.set(nameClean, key);
    }

    map.set(key, {
      ...item,
      id: key,
    });
  };

  const applyLoginRecord = (
    item: Student,
    prefix: string,
    index: number,
    authoritative: boolean
  ) => {
    const kpValid = isValidKP(item.kp);
    const kpClean = cleanKP(item.kp);
    const emailClean = !isMissingFieldValue(item.emel) ? item.emel.trim().toLowerCase() : '';
    const nameClean = cleanName(item.nama);

    let matchKey: string | undefined;
    if (kpValid && map.has(`kp_${kpClean}`)) {
      matchKey = `kp_${kpClean}`;
    } else if (emailClean && emailToKey.has(emailClean)) {
      matchKey = emailToKey.get(emailClean);
    } else if (nameClean && nameToKey.has(nameClean)) {
      matchKey = nameToKey.get(nameClean);
    }

    if (matchKey && map.has(matchKey)) {
      const existing = map.get(matchKey)!;
      map.set(matchKey, {
        ...existing,
        kelas:
          authoritative && item.kelas && item.kelas !== 'TIADA KELAS'
            ? item.kelas
            : existing.kelas,
        tahun:
          authoritative && item.tahun && item.tahun !== 'TIADA TAHUN'
            ? item.tahun
            : existing.tahun,
        logTerakhir: authoritative
          ? item.logTerakhir ?? null
          : item.logTerakhir || existing.logTerakhir || null,
      });
    } else {
      upsertStudent(item, prefix, index);
    }
  };

  sheetStudents.forEach((item, index) => {
    upsertStudent(item, 'sheet', index);
  });

  // Enrich with default DELIMa login CSV records (exact timestamps)
  baseLoginRecords.forEach((item, index) => {
    applyLoginRecord(item, 'loginbase', index, false);
  });

  // Apply Admin-uploaded Excel/CSV login updates authoritatively
  uploadedLoginRecords.forEach((item, index) => {
    applyLoginRecord(item, 'loginupload', index, true);
  });

  localStudents.forEach((item, index) => {
    upsertStudent({ ...item, source: 'local' }, 'local', index);
  });

  return Array.from(map.values());
}
