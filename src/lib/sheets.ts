import { resolveDriveImageUrls } from './drive.ts';
import type {
  AdmissionCombinationRow,
  HighSchool,
  HollandCareerLookup,
  HollandQuestion,
  Province,
  RiasecCode,
  SaveResultPayload,
  SchoolCombination,
  SheetsDatabase,
  SubjectItem,
  University,
} from '../types/eduguide.ts';

export const RIASEC_ORDER: RiasecCode[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export const RIASEC_META: Record<
  RiasecCode,
  { name: string; shortLabel: string; description: string; colorClass: string }
> = {
  R: {
    name: 'Kỹ thuật (Realistic)',
    shortLabel: 'Kỹ thuật',
    description:
      'Thích làm việc với máy móc, công cụ, vật liệu thực tế, vận hành thiết bị và giải quyết vấn đề cụ thể bằng hành động.',
    colorClass: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  I: {
    name: 'Nghiên cứu (Investigative)',
    shortLabel: 'Nghiên cứu',
    description:
      'Yêu thích tìm hiểu nguyên lý, phân tích dữ liệu, đặt câu hỏi logic, thí nghiệm khoa học và tư duy trừu tượng.',
    colorClass: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  A: {
    name: 'Nghệ thuật (Artistic)',
    shortLabel: 'Nghệ thuật',
    description:
      'Ưa sáng tạo, thẩm mỹ, thiết kế, ngôn ngữ biểu đạt và môi trường làm việc linh hoạt, ít gò bó khuôn mẫu.',
    colorClass: 'text-violet-700 bg-violet-50 border-violet-200',
  },
  S: {
    name: 'Xã hội (Social)',
    shortLabel: 'Xã hội',
    description:
      'Thích giao tiếp, hỗ trợ, lắng nghe, giảng dạy, chăm sóc cộng đồng và phối hợp hiệu quả trong tập thể.',
    colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  E: {
    name: 'Quản lý (Enterprising)',
    shortLabel: 'Quản lý',
    description:
      'Tự tin dẫn dắt, thuyết phục, lập kế hoạch kinh doanh, khởi xướng ý tưởng và hướng tới mục tiêu kết quả rõ ràng.',
    colorClass: 'text-amber-700 bg-amber-50 border-amber-200',
  },
  C: {
    name: 'Nghiệp vụ (Conventional)',
    shortLabel: 'Nghiệp vụ',
    description:
      'Cẩn thận, ngăn nắp, làm việc bài bản với số liệu, hồ sơ, quy trình, tiêu chuẩn và hệ thống tổ chức.',
    colorClass: 'text-slate-700 bg-slate-100 border-slate-300',
  },
};

type RawRow = Record<string, unknown>;

function normalizeKey(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function cleanStr(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\s+/g, ' ').trim();
}

function cleanMultilineStr(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

function getField(row: RawRow, candidates: string[]): string {
  const keys = Object.keys(row);
  const normalizedCandidates = candidates.map(normalizeKey);

  // Exact normalized match first
  for (const cand of normalizedCandidates) {
    for (const k of keys) {
      if (normalizeKey(k) === cand) {
        const val = cleanStr(row[k]);
        if (val) return val;
      }
    }
  }

  // Substring match fallback
  for (const cand of normalizedCandidates) {
    for (const k of keys) {
      const nk = normalizeKey(k);
      if (nk.includes(cand) || (cand.length >= 5 && cand.includes(nk))) {
        const val = cleanStr(row[k]);
        if (val) return val;
      }
    }
  }

  return '';
}

function getFieldRaw(row: RawRow, candidates: string[]): string {
  const keys = Object.keys(row);
  const normalizedCandidates = candidates.map(normalizeKey);

  for (const cand of normalizedCandidates) {
    for (const k of keys) {
      if (normalizeKey(k) === cand) {
        const val = cleanMultilineStr(row[k]);
        if (val) return val;
      }
    }
  }

  for (const cand of normalizedCandidates) {
    for (const k of keys) {
      const nk = normalizeKey(k);
      if (nk.includes(cand)) {
        const val = cleanMultilineStr(row[k]);
        if (val) return val;
      }
    }
  }

  return '';
}

function findSheetRows(sheets: Record<string, unknown>, targetNames: string[]): RawRow[] {
  const sheetKeys = Object.keys(sheets);
  const normalizedTargets = targetNames.map(normalizeKey);

  let matchedKey = '';
  for (const target of normalizedTargets) {
    const exact = sheetKeys.find((k) => normalizeKey(k) === target);
    if (exact) {
      matchedKey = exact;
      break;
    }
  }

  if (!matchedKey) {
    for (const target of normalizedTargets) {
      const partial = sheetKeys.find((k) => {
        const nk = normalizeKey(k);
        return nk.includes(target) || target.includes(nk);
      });
      if (partial) {
        matchedKey = partial;
        break;
      }
    }
  }

  if (!matchedKey) return [];
  const raw = sheets[matchedKey];
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is RawRow => Boolean(item && typeof item === 'object'));
}

function parseRiasecLetter(val: string): RiasecCode | null {
  const s = cleanStr(val);
  if (!s) return null;
  const upper = s.toUpperCase();

  if (RIASEC_ORDER.includes(upper as RiasecCode)) {
    return upper as RiasecCode;
  }

  const norm = normalizeKey(s);
  const directPrefixMatch = norm.match(/^nhom([riasec])$/);
  if (directPrefixMatch?.[1]) {
    return directPrefixMatch[1].toUpperCase() as RiasecCode;
  }

  // Match "R - Kỹ thuật", "R: ...", "Nhóm R - ...", "R (Realistic)"
  const tokenMatch = s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .match(/^(?:(?:NHOM|MA|GROUP)\s*)?([RIASEC])(?:\s*[-–:|()/.]|\s*$)/);
  if (tokenMatch?.[1]) {
    return tokenMatch[1] as RiasecCode;
  }

  // Fallback by Vietnamese/English keywords
  if (norm.includes('realistic') || norm.includes('kythuat') || norm.includes('thucte')) return 'R';
  if (norm.includes('investigative') || norm.includes('nghiencuu')) return 'I';
  if (norm.includes('artistic') || norm.includes('nghethuat')) return 'A';
  if (norm.includes('social') || norm.includes('xahoi')) return 'S';
  if (norm.includes('enterprising') || norm.includes('quanly') || norm.includes('kinhdoanh')) return 'E';
  if (norm.includes('conventional') || norm.includes('nghiepvu') || norm.includes('quytac')) return 'C';

  return null;
}

function splitCareerTags(rawText: string): string[] {
  if (!rawText) return [];
  const results: string[] = [];
  let buffer = '';
  let parenDepth = 0;

  for (let i = 0; i < rawText.length; i++) {
    const ch = rawText[i];
    if (ch === '(') parenDepth++;
    if (ch === ')' && parenDepth > 0) parenDepth--;

    const isSep =
      parenDepth === 0 && (ch === ',' || ch === ';' || ch === '\n' || ch === '\r' || ch === '•' || ch === '|');

    if (isSep) {
      const cleaned = buffer.replace(/^[-•*\d.\s]+/, '').trim();
      if (cleaned.length >= 2) results.push(cleaned);
      buffer = '';
    } else {
      buffer += ch;
    }
  }

  const last = buffer.replace(/^[-•*\d.\s]+/, '').trim();
  if (last.length >= 2) results.push(last);

  // Deduplicate preserving order
  const seen = new Set<string>();
  return results.filter((tag) => {
    const key = normalizeKey(tag);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function parseHighSchools(sheets: Record<string, unknown>): HighSchool[] {
  const rows = findSheetRows(sheets, ['DM_TRUONG_THPT', 'TRUONG_THPT']);
  return rows
    .map((row) => {
      const maTruongTHPT = getField(row, ['MaTruongTHPT', 'MaTruong', 'ID']);
      const tenTruong = getField(row, ['TenTruong', 'TenTruongTHPT', 'Name']);
      if (!tenTruong) return null;

      const anhTruongRaw = getField(row, ['AnhTruong', 'HinhAnh', 'AnhCongTruong', 'Image']);
      const logoTruongRaw = getField(row, ['LogoTruong', 'Logo']);
      const anhUrls = resolveDriveImageUrls(anhTruongRaw);
      const logoUrls = resolveDriveImageUrls(logoTruongRaw);

      return {
        maTruongTHPT: maTruongTHPT || tenTruong,
        tenTruong,
        tinhThanh: getField(row, ['TinhThanh', 'Tinh']) || 'Đà Nẵng',
        loaiHinh: getField(row, ['LoaiHinh', 'Loai']) || 'Công lập',
        website: getField(row, ['Website', 'Web']),
        googleMaps: getField(row, ['GoogleMaps', 'Maps', 'BanDo']),
        diaChi: getField(row, ['DiaChi', 'Address']) || 'TP. Đà Nẵng',
        anhTruongRaw,
        logoTruongRaw,
        anhTruongUrl: anhUrls.primary,
        anhTruongFallbackUrl: anhUrls.fallback,
        logoTruongUrl: logoUrls.primary,
        logoTruongFallbackUrl: logoUrls.fallback,
      };
    })
    .filter((item): item is HighSchool => item !== null);
}

function parseSchoolCombinations(sheets: Record<string, unknown>): SchoolCombination[] {
  const rows = findSheetRows(sheets, ['TO_HOP_THPT', 'TOHOP_THPT']);
  return rows
    .map((row) => {
      const maToHopTHPT = getField(row, ['MaToHopTHPT', 'MaToHop']);
      const maTruongTHPT = getField(row, ['MaTruongTHPT', 'MaTruong']);
      const tenTruongTHPT = getField(row, ['TenTruongTHPT', 'TenTruong']);
      const monLuaChon = [
        getField(row, ['MonLuaChon1', 'Mon1']),
        getField(row, ['MonLuaChon2', 'Mon2']),
        getField(row, ['MonLuaChon3', 'Mon3']),
        getField(row, ['MonLuaChon4', 'Mon4']),
      ].filter(Boolean);

      if (!maToHopTHPT && monLuaChon.length === 0) return null;

      const chuyenDe = [
        getField(row, ['ChuyenDe1', 'CD1']),
        getField(row, ['ChuyenDe2', 'CD2']),
        getField(row, ['ChuyenDe3', 'CD3']),
      ].filter(Boolean);

      return {
        maToHopTHPT,
        maTruongTHPT,
        tenTruongTHPT,
        namHoc: getField(row, ['NamHoc']),
        monLuaChon,
        chuyenDe,
      };
    })
    .filter((item): item is SchoolCombination => item !== null);
}

function parseSubjects(sheets: Record<string, unknown>): SubjectItem[] {
  const rows = findSheetRows(sheets, ['DM_MON_HOC', 'MON_HOC']);
  return rows
    .map((row) => {
      const tenMon = getField(row, ['TenMon', 'TenMonHoc', 'MonHoc']);
      if (!tenMon) return null;
      return {
        maMon: getField(row, ['MaMon', 'MaMonHoc']) || tenMon,
        tenMon,
        nhomMon: getField(row, ['NhomMon', 'Nhom']),
      };
    })
    .filter((item): item is SubjectItem => item !== null);
}

function parseHollandQuestions(sheets: Record<string, unknown>): HollandQuestion[] {
  const rows = findSheetRows(sheets, ['BO_108_CAU_HOI', 'CAU_HOI_HOLLAND', 'HOLLAND_108', 'BO108CAUHOI']);
  const parsed: HollandQuestion[] = [];

  rows.forEach((row, index) => {
    const codeCandidate = getField(row, ['MaCau', 'MaCauHoi', 'STT', 'ID', 'Code']);
    const groupCandidate = getField(row, [
      'Nhom',
      'MaNhom',
      'NhomRIASEC',
      'RIASEC',
      'NhomHolland',
      'Loai',
      'Group',
    ]);

    let content = getField(row, [
      'NoiDungCauHoi',
      'NoiDung',
      'CauHoi',
      'MoTa',
      'TenCauHoi',
      'Question',
      'Content',
      'Text',
    ]);

    // Flexible fallback: longest text cell in the row (excluding URLs/codes)
    if (!content || content.length < 6) {
      let longest = '';
      for (const [k, v] of Object.entries(row)) {
        const nk = normalizeKey(k);
        if (nk === 'macau' || nk === 'macauhoi' || nk === 'nhom' || nk === 'manhom' || nk === 'stt') {
          continue;
        }
        const s = cleanStr(v);
        if (s.length > longest.length && !/^https?:\/\//i.test(s)) {
          longest = s;
        }
      }
      if (longest.length >= 6) content = longest;
    }

    if (!content) return;

    let group = parseRiasecLetter(groupCandidate);
    if (!group) {
      // Check all columns for a clean RIASEC indicator
      for (const v of Object.values(row)) {
        const s = cleanStr(v);
        if (s.length <= 24) {
          const maybe = parseRiasecLetter(s);
          if (maybe) {
            group = maybe;
            break;
          }
        }
      }
    }

    if (!group) {
      const bucket = Math.min(5, Math.floor(parsed.length / 18));
      group = RIASEC_ORDER[bucket];
    }

    parsed.push({
      maCau: codeCandidate || `H${String(index + 1).padStart(3, '0')}`,
      nhom: group,
      noiDung: content,
    });
  });

  return parsed;
}

function parseHollandCareers(sheets: Record<string, unknown>): Record<RiasecCode, HollandCareerLookup> {
  const result: Record<RiasecCode, HollandCareerLookup> = {
    R: { nhom: 'R', tenNhom: RIASEC_META.R.name, moTa: RIASEC_META.R.description, nganhNghe: [] },
    I: { nhom: 'I', tenNhom: RIASEC_META.I.name, moTa: RIASEC_META.I.description, nganhNghe: [] },
    A: { nhom: 'A', tenNhom: RIASEC_META.A.name, moTa: RIASEC_META.A.description, nganhNghe: [] },
    S: { nhom: 'S', tenNhom: RIASEC_META.S.name, moTa: RIASEC_META.S.description, nganhNghe: [] },
    E: { nhom: 'E', tenNhom: RIASEC_META.E.name, moTa: RIASEC_META.E.description, nganhNghe: [] },
    C: { nhom: 'C', tenNhom: RIASEC_META.C.name, moTa: RIASEC_META.C.description, nganhNghe: [] },
  };

  const rows = findSheetRows(sheets, ['TRA_CUU_NGANH_NGHE', 'NGANH_NGHE_HOLLAND', 'TRA_CUU_HOLLAND']);

  rows.forEach((row) => {
    const rawGroup = getField(row, [
      'MaNhom',
      'Nhom',
      'NhomRIASEC',
      'MaHolland',
      'RIASEC',
      'KyHieu',
      'Group',
    ]);
    let code = parseRiasecLetter(rawGroup);
    if (!code) {
      // Try scanning any short value in the row
      for (const v of Object.values(row)) {
        const s = cleanStr(v);
        if (s.length <= 36) {
          const maybe = parseRiasecLetter(s);
          if (maybe) {
            code = maybe;
            break;
          }
        }
      }
    }
    if (!code) return;

    const tenNhom = getField(row, ['TenNhom', 'NhomNghe', 'TenNhomHolland']);
    const moTa = getField(row, ['MoTa', 'DacDiem', 'DienGiai']);
    const rawCareers = getFieldRaw(row, [
      'NganhNgheGoiY',
      'NganhNghe',
      'DanhSachNganh',
      'GoiYNganhNghe',
      'NganhTieuBieu',
      'NgheNghiep',
      'Nganh',
      'Careers',
    ]);

    if (tenNhom && !tenNhom.match(/^[RIASEC]$/i)) {
      result[code].tenNhom = tenNhom;
    }
    if (moTa) {
      result[code].moTa = moTa;
    }

    let careerSource = rawCareers;
    if (!careerSource) {
      // Fallback: pick longest string field that is not MoTa
      let longest = '';
      for (const [k, v] of Object.entries(row)) {
        const nk = normalizeKey(k);
        if (nk.includes('mota') || nk.includes('dacdiem') || nk.includes('tennhom')) continue;
        const s = cleanMultilineStr(v);
        if (s.length > longest.length) longest = s;
      }
      careerSource = longest;
    }

    const tags = splitCareerTags(careerSource);
    const merged = [...result[code].nganhNghe, ...tags];
    const seen = new Set<string>();
    result[code].nganhNghe = merged.filter((t) => {
      const k = normalizeKey(t);
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  });

  return result;
}

function parseProvinces(sheets: Record<string, unknown>): Province[] {
  const rows = findSheetRows(sheets, ['DM_TINH_THANH', 'TINH_THANH']);
  const seen = new Set<string>();
  return rows
    .map((row) => {
      const maTinh = getField(row, ['MaTinh', 'MaTinhThanh', 'ID']);
      const tenTinh = getField(row, ['TenTinh', 'TenTinhThanh', 'TinhThanh', 'Name']);
      if (!tenTinh) return null;
      const key = normalizeKey(maTinh || tenTinh);
      if (seen.has(key)) return null;
      seen.add(key);
      return {
        maTinh: maTinh || tenTinh,
        tenTinh,
      };
    })
    .filter((item): item is Province => item !== null);
}

function parseUniversities(sheets: Record<string, unknown>): University[] {
  const rows = findSheetRows(sheets, ['DM_TRUONG_DH', 'TRUONG_DH', 'DM_TRUONG_DAI_HOC']);
  return rows
    .map((row) => {
      const maTruongTuyenSinh = getField(row, ['MaTruongTuyenSinh', 'MaTruongDH', 'MaTruong', 'ID']);
      const tenTruong = getField(row, ['TenTruong', 'TenTruongDH', 'TenTruongTuyenSinh', 'Name']);
      if (!tenTruong) return null;
      return {
        maTruongTuyenSinh: maTruongTuyenSinh || tenTruong,
        tenTruong,
        maTinh: getField(row, ['MaTinh', 'MaTinhThanh']),
        tinhThanh: getField(row, ['TinhThanh', 'TenTinh', 'DiaPhuong']),
      };
    })
    .filter((item): item is University => item !== null);
}

function parseAdmissionCombinations(sheets: Record<string, unknown>): AdmissionCombinationRow[] {
  const rows = findSheetRows(sheets, ['TO_HOP_XET_TUYEN', 'TOHOP_XET_TUYEN', 'XET_TUYEN']);
  return rows
    .map((row) => {
      const maTruongTuyenSinh = getField(row, ['MaTruongTuyenSinh', 'MaTruongDH', 'MaTruong']);
      const tenTruong = getField(row, ['TenTruong', 'TenTruongDH', 'TenTruongTuyenSinh']);
      const maNganh = getField(row, ['MaNganh', 'MaNganhDaoTao']);
      const tenNganh = getField(row, ['TenNganh', 'TenNganhDaoTao', 'Nganh']);
      const maToHop = getField(row, ['MaToHop', 'MaKhoi', 'ToHop']);

      if (!maNganh && !tenNganh) return null;

      const mon1 = getField(row, ['Mon1', 'MonThi1']);
      const mon2 = getField(row, ['Mon2', 'MonThi2']);
      const mon3 = getField(row, ['Mon3', 'MonThi3']);
      const monList = [mon1, mon2, mon3].filter(Boolean);

      return {
        maTruongTuyenSinh,
        tenTruong,
        maNganh: maNganh || tenNganh,
        tenNganh: tenNganh || maNganh,
        maToHop: maToHop || 'Khác',
        mon1,
        mon2,
        mon3,
        monList,
        phuongThucXetTuyen: getField(row, ['PhuongThucXetTuyen', 'PhuongThuc']),
        dieuKienGhiChu: getField(row, ['DieuKienGhiChu', 'GhiChu', 'DieuKien']),
      };
    })
    .filter((item): item is AdmissionCombinationRow => item !== null);
}

export function parseSheetsPayload(payload: unknown): SheetsDatabase {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Dữ liệu từ Google Sheets API không đúng định dạng JSON.');
  }

  const obj = payload as Record<string, unknown>;
  if (obj.ok === false) {
    throw new Error(typeof obj.error === 'string' ? obj.error : 'Google Sheets API trả về lỗi.');
  }

  const candidateData =
    obj.data && typeof obj.data === 'object'
      ? (obj.data as Record<string, unknown>)
      : obj;

  const truongTHPT = parseHighSchools(candidateData);
  const toHopTHPT = parseSchoolCombinations(candidateData);
  const monHoc = parseSubjects(candidateData);
  const cauHoiHolland = parseHollandQuestions(candidateData);
  const nganhNgheHolland = parseHollandCareers(candidateData);
  let tinhThanh = parseProvinces(candidateData);
  const truongDH = parseUniversities(candidateData);
  const toHopXetTuyen = parseAdmissionCombinations(candidateData);

  // If DM_TINH_THANH is empty, derive unique provinces from DM_TRUONG_DH
  if (tinhThanh.length === 0 && truongDH.length > 0) {
    const map = new Map<string, Province>();
    truongDH.forEach((u) => {
      if (u.tinhThanh || u.maTinh) {
        const key = normalizeKey(u.maTinh || u.tinhThanh);
        if (!map.has(key)) {
          map.set(key, {
            maTinh: u.maTinh || u.tinhThanh,
            tenTinh: u.tinhThanh || u.maTinh,
          });
        }
      }
    });
    tinhThanh = Array.from(map.values());
  }

  return {
    truongTHPT,
    toHopTHPT,
    monHoc,
    cauHoiHolland,
    nganhNgheHolland,
    tinhThanh,
    truongDH,
    toHopXetTuyen,
    loadedAt: new Date().toISOString(),
  };
}

export async function fetchSheetsDatabase(): Promise<SheetsDatabase> {
  const clientUrl = (import.meta.env.VITE_APPS_SCRIPT_WEB_APP_URL || '').trim();

  // Prefer server proxy first if no VITE_ URL is embedded, or fallback cleanly
  if (clientUrl) {
    try {
      const res = await fetch(clientUrl, {
        method: 'GET',
        redirect: 'follow',
      });
      if (res.ok) {
        const json = await res.json();
        return parseSheetsPayload(json);
      }
    } catch {
      // Fallback to server proxy below (handles CORS issues gracefully)
    }
  }

  const proxyRes = await fetch('/api/sheets', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const json = await proxyRes.json();
  if (!proxyRes.ok || (json && typeof json === 'object' && json.ok === false)) {
    const errMsg =
      (json && typeof json === 'object' && typeof json.error === 'string' && json.error) ||
      'Không thể tải dữ liệu từ Google Sheets API.';
    throw new Error(errMsg);
  }

  return parseSheetsPayload(json);
}

export async function submitConsultationResult(
  payload: SaveResultPayload
): Promise<{ sent: boolean; method: 'direct' | 'proxy' | 'none' }> {
  const clientUrl = (import.meta.env.VITE_APPS_SCRIPT_WEB_APP_URL || '').trim();

  if (clientUrl) {
    try {
      await fetch(clientUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      return { sent: true, method: 'direct' };
    } catch {
      // Fall back to server proxy
    }
  }

  try {
    const res = await fetch('/api/save-result', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return { sent: true, method: 'proxy' };
    }
  } catch {
    // Silent failure when endpoint unavailable
  }

  return { sent: false, method: 'none' };
}

export { normalizeKey };
