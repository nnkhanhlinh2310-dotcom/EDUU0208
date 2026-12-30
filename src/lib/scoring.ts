import { normalizeKey } from './sheets.ts';
import type {
  AdmissionCombinationRow,
  AspirationMatchResult,
  AspirationSelection,
  GraduationExamPlan,
  HollandGroupScore,
  RiasecCode,
  SchoolCombination,
  ScoredCombination,
  University,
  UniversityMajorGroup,
} from '../types/eduguide.ts';

export const MANDATORY_THPT_SUBJECTS: string[] = [
  'Toán',
  'Ngữ văn',
  'Ngoại ngữ',
  'Lịch sử',
  'Giáo dục thể chất',
];

const EXCLUDED_SEPARATE_EXAM_CODES = new Set(['Q00', 'Q21', 'K00']);

export function canonicalizeSubject(raw: string): string {
  const n = normalizeKey(raw);
  if (!n) return '';

  if (n === 'toan' || n === 'toanhoc') return 'toan';
  if (n === 'nguvan' || n === 'van' || n === 'vanhoc') return 'nguvan';
  if (
    n === 'ngoaingu' ||
    n === 'tienganh' ||
    n === 'anh' ||
    n === 'anhvan' ||
    n === 'tiengphap' ||
    n === 'tiengnhat' ||
    n === 'tiengtrung' ||
    n === 'tienghan' ||
    n === 'tiengduc' ||
    n === 'tiengnga' ||
    n.startsWith('tieng') ||
    n.startsWith('ngoaingu')
  ) {
    return 'ngoaingu';
  }
  if (n === 'lichsu' || n === 'su') return 'lichsu';
  if (n === 'diali' || n === 'dialy' || n === 'dia') return 'diali';
  if (n === 'vatli' || n === 'vatly' || n === 'li' || n === 'ly') return 'vatli';
  if (n === 'hoahoc' || n === 'hoa') return 'hoahoc';
  if (n === 'sinhhoc' || n === 'sinh') return 'sinhhoc';
  if (n === 'tinhoc' || n === 'tin') return 'tinhoc';
  if (n.includes('congnghe') || n === 'cn') return 'congnghe';
  if (
    n.includes('gdktpl') ||
    n.includes('kinhtevaphapluat') ||
    n.includes('gdkt') ||
    n === 'gdcd' ||
    n.includes('giaoduccongdan')
  ) {
    return 'gdktpl';
  }
  if (n.includes('amnhac')) return 'amnhac';
  if (n.includes('mithuat') || n.includes('mythuat')) return 'mithuat';
  if (n.includes('thechat') || n === 'gdtc') return 'thechat';

  return n;
}

export function displaySubjectName(raw: string): string {
  const c = canonicalizeSubject(raw);
  switch (c) {
    case 'toan':
      return 'Toán';
    case 'nguvan':
      return 'Ngữ văn';
    case 'ngoaingu':
      return 'Ngoại ngữ';
    case 'lichsu':
      return 'Lịch sử';
    case 'diali':
      return 'Địa lí';
    case 'vatli':
      return 'Vật lí';
    case 'hoahoc':
      return 'Hóa học';
    case 'sinhhoc':
      return 'Sinh học';
    case 'tinhoc':
      return 'Tin học';
    case 'congnghe':
      return raw.trim() || 'Công nghệ';
    case 'gdktpl':
      return 'GDKT&PL';
    case 'amnhac':
      return 'Âm nhạc';
    case 'mithuat':
      return 'Mĩ thuật';
    case 'thechat':
      return 'Giáo dục thể chất';
    default:
      return raw.trim();
  }
}

export function isSeparateExamCode(maToHop: string): boolean {
  const clean = String(maToHop || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
  if (!clean) return false;
  if (EXCLUDED_SEPARATE_EXAM_CODES.has(clean)) return true;
  // Also guard if prefixed/suffixed directly like "Q00 - ..."
  for (const code of EXCLUDED_SEPARATE_EXAM_CODES) {
    if (clean.startsWith(code)) return true;
  }
  return false;
}

export function isAptitudeOrSpecialSubject(raw: string): boolean {
  const n = normalizeKey(raw);
  const words = String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  return (
    n.includes('nangkhieu') ||
    words.includes('ve') ||
    n.includes('hinhhoa') ||
    n.includes('bocuc') ||
    n.includes('trangtri') ||
    words.includes('hat') ||
    words.includes('mua') ||
    n.includes('xuyengam') ||
    n.includes('docdiencam') ||
    n.includes('thamam') ||
    n.includes('nangkhieutdtt') ||
    n.includes('batxa') ||
    n.includes('bieudien')
  );
}

export function hasSupplementalConditionText(text: string): boolean {
  const n = normalizeKey(text);
  if (!n) return false;
  return (
    n.includes('nangkhieu') ||
    n.includes('chungchi') ||
    n.includes('ielts') ||
    n.includes('toefl') ||
    n.includes('hsk') ||
    n.includes('jlpt') ||
    n.includes('topik') ||
    n.includes('sotuyen') ||
    n.includes('phongvan') ||
    n.includes('dieukien') ||
    n.includes('chieucao') ||
    n.includes('cannang') ||
    n.includes('thiluc') ||
    n.includes('diemtoithieu') ||
    n.includes('ngoaingubang') ||
    n.includes('kynang')
  );
}

export function getMajorsForUniversity(
  allRows: AdmissionCombinationRow[],
  university: University | undefined
): UniversityMajorGroup[] {
  if (!university) return [];
  const targetCode = normalizeKey(university.maTruongTuyenSinh);
  const targetName = normalizeKey(university.tenTruong);

  const filtered = allRows.filter((row) => {
    const rCode = normalizeKey(row.maTruongTuyenSinh);
    const rName = normalizeKey(row.tenTruong);
    if (targetCode && rCode && rCode === targetCode) return true;
    if (targetName && rName && rName === targetName) return true;
    return false;
  });

  const groupMap = new Map<string, UniversityMajorGroup>();
  filtered.forEach((row) => {
    const key = `${normalizeKey(row.maNganh)}::${normalizeKey(row.tenNganh)}`;
    if (!groupMap.has(key)) {
      groupMap.set(key, {
        maNganh: row.maNganh,
        tenNganh: row.tenNganh,
        toHopList: [],
      });
    }
    const existing = groupMap.get(key)!;
    const dup = existing.toHopList.some(
      (x) =>
        normalizeKey(x.maToHop) === normalizeKey(row.maToHop) &&
        normalizeKey(x.monList.join('|')) === normalizeKey(row.monList.join('|'))
    );
    if (!dup) {
      existing.toHopList.push(row);
    }
  });

  return Array.from(groupMap.values()).sort((a, b) =>
    a.tenNganh.localeCompare(b.tenNganh, 'vi')
  );
}

export function getAdmissionRowsForAspiration(
  allRows: AdmissionCombinationRow[],
  asp: AspirationSelection
): AdmissionCombinationRow[] {
  if (!asp.maTruongDH || !asp.maNganh) return [];
  const tCode = normalizeKey(asp.maTruongDH);
  const tName = normalizeKey(asp.tenTruongDH);
  const mCode = normalizeKey(asp.maNganh);
  const mName = normalizeKey(asp.tenNganh);

  const rows = allRows.filter((row) => {
    const matchUni =
      (tCode && normalizeKey(row.maTruongTuyenSinh) === tCode) ||
      (tName && normalizeKey(row.tenTruong) === tName);
    if (!matchUni) return false;
    return (
      (mCode && normalizeKey(row.maNganh) === mCode) ||
      (mName && normalizeKey(row.tenNganh) === mName)
    );
  });

  const seen = new Set<string>();
  return rows.filter((row) => {
    const key = `${normalizeKey(row.maToHop)}::${normalizeKey(row.monList.join('|'))}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Holland affinity map per subject (canonical keys)
const SUBJECT_HOLLAND_AFFINITY: Record<string, RiasecCode[]> = {
  vatli: ['R', 'I'],
  hoahoc: ['I', 'R'],
  sinhhoc: ['I', 'S'],
  tinhoc: ['I', 'R', 'C'],
  congnghe: ['R', 'I', 'E'],
  diali: ['S', 'E', 'I'],
  gdktpl: ['E', 'C', 'S'],
  amnhac: ['A', 'S'],
  mithuat: ['A', 'R'],
  lichsu: ['S', 'A', 'I'],
  ngoaingu: ['S', 'E', 'A', 'C'],
  toan: ['I', 'C', 'R'],
  nguvan: ['A', 'S', 'E'],
};

function computeHollandScoreForCombo(
  combo: SchoolCombination,
  top3: HollandGroupScore[]
): number {
  if (top3.length === 0 || combo.monLuaChon.length === 0) return 0;
  const weights: Record<RiasecCode, number> = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0,
  };
  top3.forEach((item, idx) => {
    weights[item.code] = idx === 0 ? 1 : idx === 1 ? 0.72 : 0.48;
  });

  let sum = 0;
  combo.monLuaChon.forEach((m) => {
    const c = canonicalizeSubject(m);
    const aff = SUBJECT_HOLLAND_AFFINITY[c] || [];
    let best = 0;
    aff.forEach((code) => {
      if (weights[code] > best) best = weights[code];
    });
    sum += best;
  });

  return Math.min(100, (sum / combo.monLuaChon.length) * 100);
}

function getAvailableSubjectSetForCombo(combo: SchoolCombination): Set<string> {
  // Mandatory THPT exam-capable subjects: Toán, Ngữ văn, Ngoại ngữ, Lịch sử
  const set = new Set<string>(['toan', 'nguvan', 'ngoaingu', 'lichsu']);
  combo.monLuaChon.forEach((m) => {
    const c = canonicalizeSubject(m);
    if (c) set.add(c);
  });
  return set;
}

function isRowFullyCoveredBySubjects(
  row: AdmissionCombinationRow,
  available: Set<string>
): boolean {
  if (isSeparateExamCode(row.maToHop)) return false;
  if (row.monList.length === 0) return false;
  return row.monList.every((m) => {
    if (isAptitudeOrSpecialSubject(m)) return true; // checked separately as supplemental condition
    const c = canonicalizeSubject(m);
    return available.has(c);
  });
}

function computeAspirationScoreForCombo(
  combo: SchoolCombination,
  aspirations: AspirationSelection[],
  allAdmissionRows: AdmissionCombinationRow[]
): { nvScore: number; matchedNV1: boolean; matchedNVCount: number } {
  const activeAsp = aspirations.filter((a) => a.maTruongDH && a.maNganh);
  if (activeAsp.length === 0) {
    return { nvScore: 0, matchedNV1: false, matchedNVCount: 0 };
  }

  const available = getAvailableSubjectSetForCombo(combo);
  const nvWeights = activeAsp.length === 1 ? [1.0] : activeAsp.length === 2 ? [0.65, 0.35] : [0.55, 0.27, 0.18];

  let weightedScore = 0;
  let matchedNV1 = false;
  let matchedNVCount = 0;

  activeAsp.forEach((asp, idx) => {
    const rows = getAdmissionRowsForAspiration(allAdmissionRows, asp).filter(
      (r) => !isSeparateExamCode(r.maToHop) && r.monList.length > 0
    );

    if (rows.length === 0) return;

    const fullMatches = rows.filter((r) => isRowFullyCoveredBySubjects(r, available));
    if (fullMatches.length > 0) {
      if (idx === 0) matchedNV1 = true;
      matchedNVCount++;
      // Small bonus for covering more valid admission blocks of the same major
      const coverageBonus = Math.min(0.15, (fullMatches.length - 1) * 0.04);
      weightedScore += nvWeights[idx] * Math.min(1, 0.85 + coverageBonus);
    } else {
      // Partial coverage score based on max ratio of matched subjects
      let maxRatio = 0;
      rows.forEach((r) => {
        const academicMons = r.monList.filter((m) => !isAptitudeOrSpecialSubject(m));
        if (academicMons.length === 0) return;
        const hit = academicMons.filter((m) => available.has(canonicalizeSubject(m))).length;
        maxRatio = Math.max(maxRatio, hit / academicMons.length);
      });
      weightedScore += nvWeights[idx] * (maxRatio * 0.45);
    }
  });

  return {
    nvScore: Math.min(100, weightedScore * 100),
    matchedNV1,
    matchedNVCount,
  };
}

export function scoreSchoolCombinations(
  schoolCode: string,
  schoolName: string,
  allSchoolCombos: SchoolCombination[],
  aspirations: AspirationSelection[],
  allAdmissionRows: AdmissionCombinationRow[],
  strengthSubjects: string[],
  top3Holland: HollandGroupScore[]
): ScoredCombination[] {
  const sCodeNorm = normalizeKey(schoolCode);
  const sNameNorm = normalizeKey(schoolName);

  const schoolCombos = allSchoolCombos.filter((c) => {
    if (sCodeNorm && normalizeKey(c.maTruongTHPT) === sCodeNorm) return true;
    if (sNameNorm && normalizeKey(c.tenTruongTHPT) === sNameNorm) return true;
    return false;
  });

  if (schoolCombos.length === 0) return [];

  const strengthCanon = new Set(strengthSubjects.map(canonicalizeSubject).filter(Boolean));

  const scored = schoolCombos.map((combo) => {
    const { nvScore, matchedNV1, matchedNVCount } = computeAspirationScoreForCombo(
      combo,
      aspirations,
      allAdmissionRows
    );

    const matchedStrengths = combo.monLuaChon.filter((m) =>
      strengthCanon.has(canonicalizeSubject(m))
    );
    const nangLucScore =
      strengthCanon.size > 0
        ? Math.min(100, (matchedStrengths.length / Math.max(1, combo.monLuaChon.length)) * 100)
        : 0;

    const hollandScore = computeHollandScoreForCombo(combo, top3Holland);

    // Exact formula: 0.60 * NguyenVong + 0.25 * NangLuc + 0.15 * Holland
    const totalScore = 0.6 * nvScore + 0.25 * nangLucScore + 0.15 * hollandScore;

    return {
      combination: combo,
      totalScore: Math.round(totalScore * 10) / 10,
      nvScore: Math.round(nvScore * 10) / 10,
      nangLucScore: Math.round(nangLucScore * 10) / 10,
      hollandScore: Math.round(hollandScore * 10) / 10,
      matchedNV1,
      matchedNVCount,
      matchedStrengths,
      rankLabel: '',
    };
  });

  // Always prioritize combinations that satisfy NV1 first, then by totalScore
  scored.sort((a, b) => {
    if (a.matchedNV1 !== b.matchedNV1) return a.matchedNV1 ? -1 : 1;
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.matchedNVCount !== a.matchedNVCount) return b.matchedNVCount - a.matchedNVCount;
    return b.nangLucScore - a.nangLucScore;
  });

  const labels = ['Top 1: Phù hợp nhất', 'Top 2: Thay thế', 'Top 3: Dự phòng'];
  return scored.slice(0, 3).map((item, idx) => ({
    ...item,
    rankLabel: labels[idx] || `Top ${idx + 1}`,
  }));
}

export function buildGraduationExamPlan(
  combo: SchoolCombination | null,
  aspirations: AspirationSelection[],
  allAdmissionRows: AdmissionCombinationRow[],
  strengthSubjects: string[],
  top3Holland: HollandGroupScore[]
): GraduationExamPlan {
  const activeAsp = aspirations.filter((a) => a.maTruongDH && a.maNganh);
  const candidateCanonSet = new Set<string>(['ngoaingu', 'lichsu']);
  const displayMap = new Map<string, string>([
    ['ngoaingu', 'Ngoại ngữ'],
    ['lichsu', 'Lịch sử'],
  ]);

  if (combo) {
    combo.monLuaChon.forEach((m) => {
      const c = canonicalizeSubject(m);
      if (c && c !== 'toan' && c !== 'nguvan' && c !== 'thechat') {
        candidateCanonSet.add(c);
        if (!displayMap.has(c)) {
          displayMap.set(c, displaySubjectName(m));
        }
      }
    });
  }

  const candidates = Array.from(candidateCanonSet);
  const strengthSet = new Set(strengthSubjects.map(canonicalizeSubject).filter(Boolean));
  const hollandWeights: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  top3Holland.forEach((h, i) => {
    hollandWeights[h.code] = i === 0 ? 3 : i === 1 ? 2 : 1;
  });

  const aspRowsList = activeAsp.map((asp) =>
    getAdmissionRowsForAspiration(allAdmissionRows, asp).filter(
      (r) => !isSeparateExamCode(r.maToHop) && r.monList.length > 0
    )
  );

  // Evaluate all unordered pairs of elective subjects (s1, s2)
  let bestPair: [string, string] = [
    candidates[0] || 'ngoaingu',
    candidates[1] || 'lichsu',
  ];
  let bestMeta = {
    satisfiedNV1: false,
    satisfiedCount: -1,
    totalMatchedCombos: -1,
    strengthHits: -1,
    hollandHits: -1,
  };

  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      const s1 = candidates[i];
      const s2 = candidates[j];
      const available = new Set(['toan', 'nguvan', s1, s2]);

      let satisfiedCount = 0;
      let satisfiedNV1 = false;
      let totalMatchedCombos = 0;

      aspRowsList.forEach((rows, idx) => {
        const matches = rows.filter((r) => isRowFullyCoveredBySubjects(r, available));
        if (matches.length > 0) {
          satisfiedCount++;
          if (idx === 0) satisfiedNV1 = true;
          totalMatchedCombos += matches.length;
        }
      });

      const strengthHits = (strengthSet.has(s1) ? 1 : 0) + (strengthSet.has(s2) ? 1 : 0);
      const getHol = (s: string) =>
        (SUBJECT_HOLLAND_AFFINITY[s] || []).reduce((acc, c) => Math.max(acc, hollandWeights[c]), 0);
      const hollandHits = getHol(s1) + getHol(s2);

      const better =
        (satisfiedNV1 && !bestMeta.satisfiedNV1) ||
        (satisfiedNV1 === bestMeta.satisfiedNV1 && satisfiedCount > bestMeta.satisfiedCount) ||
        (satisfiedNV1 === bestMeta.satisfiedNV1 &&
          satisfiedCount === bestMeta.satisfiedCount &&
          totalMatchedCombos > bestMeta.totalMatchedCombos) ||
        (satisfiedNV1 === bestMeta.satisfiedNV1 &&
          satisfiedCount === bestMeta.satisfiedCount &&
          totalMatchedCombos === bestMeta.totalMatchedCombos &&
          strengthHits > bestMeta.strengthHits) ||
        (satisfiedNV1 === bestMeta.satisfiedNV1 &&
          satisfiedCount === bestMeta.satisfiedCount &&
          totalMatchedCombos === bestMeta.totalMatchedCombos &&
          strengthHits === bestMeta.strengthHits &&
          hollandHits > bestMeta.hollandHits);

      if (better) {
        bestPair = [s1, s2];
        bestMeta = {
          satisfiedNV1,
          satisfiedCount,
          totalMatchedCombos,
          strengthHits,
          hollandHits,
        };
      }
    }
  }

  // Order elective 1 & elective 2 nicely and assign accurate roles
  const [a, b] = bestPair;
  const countFrequencyInAsp = (subj: string) => {
    let freq = 0;
    let inNV1 = false;
    aspRowsList.forEach((rows, idx) => {
      const hit = rows.some((r) =>
        r.monList.some((m) => canonicalizeSubject(m) === subj)
      );
      if (hit) {
        freq++;
        if (idx === 0) inNV1 = true;
      }
    });
    return { freq, inNV1 };
  };

  const infoA = countFrequencyInAsp(a);
  const infoB = countFrequencyInAsp(b);

  let first = a;
  let second = b;
  if (!infoA.inNV1 && infoB.inNV1) {
    first = b;
    second = a;
  } else if (infoA.inNV1 === infoB.inNV1 && infoB.freq > infoA.freq) {
    first = b;
    second = a;
  }

  const firstInfo = countFrequencyInAsp(first);
  const secondInfo = countFrequencyInAsp(second);

  const role1 = firstInfo.inNV1
    ? 'Bắt buộc theo nguyện vọng'
    : firstInfo.freq > 0
      ? 'Theo nguyện vọng ưu tiên'
      : 'Đề xuất bổ trợ';

  const role2 =
    secondInfo.freq >= 2
      ? 'Giao thoa nguyện vọng'
      : secondInfo.inNV1
        ? 'Bắt buộc theo nguyện vọng'
        : 'Đề xuất bổ trợ';

  const name1 = displayMap.get(first) || displaySubjectName(first);
  const name2 = displayMap.get(second) || displaySubjectName(second);

  return {
    required: ['Toán', 'Ngữ văn'],
    elective1: { subject: name1, role: role1 },
    elective2: { subject: name2, role: role2 },
    allFour: ['Toán', 'Ngữ văn', name1, name2],
    satisfiedCount: Math.max(0, bestMeta.satisfiedCount),
    totalAspirations: activeAsp.length,
  };
}

export function matchAspirationsWithExamPlan(
  aspirations: AspirationSelection[],
  allAdmissionRows: AdmissionCombinationRow[],
  examPlan: GraduationExamPlan
): AspirationMatchResult[] {
  const activeAsp = aspirations.filter((a) => a.maTruongDH && a.maNganh);
  const available = new Set(examPlan.allFour.map(canonicalizeSubject));

  return activeAsp.map((asp, idx) => {
    const dbCombinations = getAdmissionRowsForAspiration(allAdmissionRows, asp);
    const thptCombinations = dbCombinations.filter(
      (r) => !isSeparateExamCode(r.maToHop) && r.monList.length > 0
    );

    const matchedCombinations = thptCombinations.filter((r) =>
      isRowFullyCoveredBySubjects(r, available)
    );

    const supplementalNotesSet = new Set<string>();
    const checkList = matchedCombinations.length > 0 ? matchedCombinations : thptCombinations;
    checkList.forEach((r) => {
      const hasAptitudeMon = r.monList.some((m) => isAptitudeOrSpecialSubject(m));
      if (hasAptitudeMon) {
        supplementalNotesSet.add('Có môn thi năng khiếu kèm theo.');
      }
      if (r.dieuKienGhiChu && hasSupplementalConditionText(r.dieuKienGhiChu)) {
        supplementalNotesSet.add(r.dieuKienGhiChu);
      }
      if (r.phuongThucXetTuyen && hasSupplementalConditionText(r.phuongThucXetTuyen)) {
        supplementalNotesSet.add(r.phuongThucXetTuyen);
      }
    });

    const hasSupplementalCondition = supplementalNotesSet.size > 0;
    const status =
      matchedCombinations.length === 0
        ? 'not_satisfied'
        : hasSupplementalCondition
          ? 'satisfied_with_condition'
          : 'satisfied';

    return {
      index: idx,
      label: `NV${idx + 1}`,
      aspiration: asp,
      dbCombinations,
      thptCombinations,
      matchedCombinations,
      hasSupplementalCondition,
      supplementalNotes: Array.from(supplementalNotesSet),
      status,
    };
  });
}

export function isSpecializedSchoolWithoutFixedCombos(
  schoolCode: string,
  schoolName: string,
  combosCount: number
): boolean {
  const nCode = normalizeKey(schoolCode);
  const nName = normalizeKey(schoolName);
  return (
    combosCount === 0 &&
    (nCode === 'thpt016' || nName.includes('lequydon') || nName.includes('chuyen'))
  );
}
