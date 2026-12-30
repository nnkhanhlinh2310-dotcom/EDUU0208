export type RiasecCode = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export type StepId = 1 | 2 | 3 | 4 | 5;

export interface HighSchool {
  maTruongTHPT: string;
  tenTruong: string;
  tinhThanh: string;
  loaiHinh: string;
  website: string;
  googleMaps: string;
  diaChi: string;
  anhTruongRaw: string;
  logoTruongRaw: string;
  anhTruongUrl: string;
  anhTruongFallbackUrl: string;
  logoTruongUrl: string;
  logoTruongFallbackUrl: string;
}

export interface SchoolCombination {
  maToHopTHPT: string;
  maTruongTHPT: string;
  tenTruongTHPT: string;
  namHoc: string;
  monLuaChon: string[];
  chuyenDe: string[];
}

export interface SubjectItem {
  maMon: string;
  tenMon: string;
  nhomMon: string;
}

export interface HollandQuestion {
  maCau: string;
  nhom: RiasecCode;
  noiDung: string;
}

export interface HollandCareerLookup {
  nhom: RiasecCode;
  tenNhom: string;
  moTa: string;
  nganhNghe: string[];
}

export interface Province {
  maTinh: string;
  tenTinh: string;
}

export interface University {
  maTruongTuyenSinh: string;
  tenTruong: string;
  maTinh: string;
  tinhThanh: string;
}

export interface AdmissionCombinationRow {
  maTruongTuyenSinh: string;
  tenTruong: string;
  maNganh: string;
  tenNganh: string;
  maToHop: string;
  mon1: string;
  mon2: string;
  mon3: string;
  monList: string[];
  phuongThucXetTuyen: string;
  dieuKienGhiChu: string;
}

export interface UniversityMajorGroup {
  maNganh: string;
  tenNganh: string;
  toHopList: AdmissionCombinationRow[];
}

export interface SheetsDatabase {
  truongTHPT: HighSchool[];
  toHopTHPT: SchoolCombination[];
  monHoc: SubjectItem[];
  cauHoiHolland: HollandQuestion[];
  nganhNgheHolland: Record<RiasecCode, HollandCareerLookup>;
  tinhThanh: Province[];
  truongDH: University[];
  toHopXetTuyen: AdmissionCombinationRow[];
  loadedAt: string;
}

export interface AspirationSelection {
  id: string;
  maTinh: string;
  tinhThanh: string;
  maTruongDH: string;
  tenTruongDH: string;
  maNganh: string;
  tenNganh: string;
}

export interface HollandGroupScore {
  code: RiasecCode;
  score: number;
  maxScore: number;
  rank: number;
}

export interface ScoredCombination {
  combination: SchoolCombination;
  totalScore: number;
  nvScore: number;
  nangLucScore: number;
  hollandScore: number;
  matchedNV1: boolean;
  matchedNVCount: number;
  matchedStrengths: string[];
  rankLabel: string;
}

export interface ExamSubjectSlot {
  subject: string;
  role: string;
}

export interface GraduationExamPlan {
  required: ['Toán', 'Ngữ văn'];
  elective1: ExamSubjectSlot;
  elective2: ExamSubjectSlot;
  allFour: string[];
  satisfiedCount: number;
  totalAspirations: number;
}

export interface AspirationMatchResult {
  index: number;
  label: string;
  aspiration: AspirationSelection;
  dbCombinations: AdmissionCombinationRow[];
  thptCombinations: AdmissionCombinationRow[];
  matchedCombinations: AdmissionCombinationRow[];
  hasSupplementalCondition: boolean;
  supplementalNotes: string[];
  status: 'satisfied' | 'satisfied_with_condition' | 'not_satisfied';
}

export interface SaveResultPayload {
  hoTen: string;
  maTruongTHPT: string;
  tenTruongTHPT: string;
  maHolland: string;
  nv1: {
    maTruongDH: string;
    maNganh: string;
    tinhThanh: string;
  };
  toHopTop1: string;
  monTheManh: string[];
  nguyenVong: Array<{
    thuTu: number;
    tinhThanh: string;
    maTruongDH: string;
    tenTruongDH: string;
    maNganh: string;
    tenNganh: string;
  }>;
  bonMonThi: string[];
}
