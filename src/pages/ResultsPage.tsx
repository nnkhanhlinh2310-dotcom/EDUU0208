import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  GraduationCap,
  Info,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import {
  buildGraduationExamPlan,
  isSpecializedSchoolWithoutFixedCombos,
  MANDATORY_THPT_SUBJECTS,
  matchAspirationsWithExamPlan,
  scoreSchoolCombinations,
} from '../lib/scoring.ts';
import { submitConsultationResult } from '../lib/sheets.ts';
import type {
  AdmissionCombinationRow,
  AspirationSelection,
  HighSchool,
  HollandGroupScore,
  SaveResultPayload,
  SchoolCombination,
} from '../types/eduguide.ts';

interface ResultsPageProps {
  studentName: string;
  selectedSchool: HighSchool;
  schoolCombinations: SchoolCombination[];
  admissionRows: AdmissionCombinationRow[];
  aspirations: AspirationSelection[];
  strengthSubjects: string[];
  top3Scores: HollandGroupScore[];
  hollandCode: string;
}

export function ResultsPage({
  studentName,
  selectedSchool,
  schoolCombinations,
  admissionRows,
  aspirations,
  strengthSubjects,
  top3Scores,
  hollandCode,
}: ResultsPageProps) {
  const activeAspirations = useMemo(
    () => aspirations.filter((a) => a.maTruongDH && a.maNganh),
    [aspirations]
  );

  const scoredTop3 = useMemo(
    () =>
      scoreSchoolCombinations(
        selectedSchool.maTruongTHPT,
        selectedSchool.tenTruong,
        schoolCombinations,
        activeAspirations,
        admissionRows,
        strengthSubjects,
        top3Scores
      ),
    [
      selectedSchool,
      schoolCombinations,
      activeAspirations,
      admissionRows,
      strengthSubjects,
      top3Scores,
    ]
  );

  const [activeComboIdx, setActiveComboIdx] = useState(0);

  useEffect(() => {
    setActiveComboIdx(0);
  }, [selectedSchool.maTruongTHPT]);

  const activeScoredCombo = scoredTop3[activeComboIdx] || scoredTop3[0] || null;
  const top1ScoredCombo = scoredTop3[0] || null;

  const isSpecializedNoFixed = isSpecializedSchoolWithoutFixedCombos(
    selectedSchool.maTruongTHPT,
    selectedSchool.tenTruong,
    scoredTop3.length
  );

  const examPlan = useMemo(
    () =>
      buildGraduationExamPlan(
        activeScoredCombo?.combination || null,
        activeAspirations,
        admissionRows,
        strengthSubjects,
        top3Scores
      ),
    [activeScoredCombo, activeAspirations, admissionRows, strengthSubjects, top3Scores]
  );

  const aspirationMatches = useMemo(
    () => matchAspirationsWithExamPlan(activeAspirations, admissionRows, examPlan),
    [activeAspirations, admissionRows, examPlan]
  );

  // Build exact 13-column POST payload & auto-save once per snapshot when opening Page 5
  const saveSentRef = useRef<string>('');

  const payload = useMemo<SaveResultPayload>(() => {
    const nv1 = activeAspirations[0];
    return {
      hoTen: studentName,
      maTruongTHPT: selectedSchool.maTruongTHPT,
      tenTruongTHPT: selectedSchool.tenTruong,
      maHolland: hollandCode,
      nv1: {
        maTruongDH: nv1?.maTruongDH || '',
        maNganh: nv1?.maNganh || '',
        tinhThanh: nv1?.tinhThanh || '',
      },
      toHopTop1: top1ScoredCombo?.combination.maToHopTHPT || (isSpecializedNoFixed ? 'LOP_CHUYEN' : ''),
      monTheManh: strengthSubjects,
      nguyenVong: activeAspirations.map((asp, i) => ({
        thuTu: i + 1,
        tinhThanh: asp.tinhThanh,
        maTruongDH: asp.maTruongDH,
        tenTruongDH: asp.tenTruongDH,
        maNganh: asp.maNganh,
        tenNganh: asp.tenNganh,
      })),
      bonMonThi: examPlan.allFour,
    };
  }, [
    studentName,
    selectedSchool,
    hollandCode,
    activeAspirations,
    top1ScoredCombo,
    isSpecializedNoFixed,
    strengthSubjects,
    examPlan.allFour,
  ]);

  useEffect(() => {
    const signature = JSON.stringify(payload);
    if (saveSentRef.current === signature) return;
    saveSentRef.current = signature;
    void submitConsultationResult(payload);
  }, [payload]);

  const supplementalExists = aspirationMatches.some((m) => m.hasSupplementalCondition);

  return (
    <section className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6 space-y-6">
      {/* Phần 1 – Banner hồ sơ */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] via-[#1D63ED] to-[#2563EB] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-blue-100">
              Báo cáo tư vấn hướng nghiệp
            </p>
            <h1 className="mt-1 text-[26px] font-extrabold tracking-tight sm:text-[30px]">
              Hồ sơ tư vấn: {studentName}
            </h1>
            <p className="mt-1 text-[14px] text-blue-100">
              Trường: <strong className="font-semibold text-white">{selectedSchool.tenTruong}</strong>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="min-w-[124px] rounded-2xl border border-white/25 bg-white/15 px-4 py-3 text-center backdrop-blur">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-blue-100">
                Nhóm Holland
              </p>
              <p className="mt-0.5 text-[22px] font-extrabold tracking-wide text-white">
                {hollandCode}
              </p>
            </div>
            <div className="min-w-[124px] rounded-2xl border border-white/25 bg-white/15 px-4 py-3 text-center backdrop-blur">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-blue-100">
                Nguyện vọng
              </p>
              <p className="mt-0.5 text-[22px] font-extrabold text-white tabular-nums">
                {activeAspirations.length}/3
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Phần 2 – Tổ hợp môn học tại trường (Lưới 3 cột ngang bằng nhau) */}
      <div>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[19px] font-bold text-slate-900">
            Tổ hợp môn học tại trường {selectedSchool.tenTruong}
          </h2>
          {scoredTop3.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[12px] font-bold text-[#1D63ED]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>TOP {scoredTop3.length} Tổ hợp đề xuất</span>
            </span>
          )}
        </div>

        {isSpecializedNoFixed ? (
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 text-blue-950">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#1D63ED]" aria-hidden="true" />
              <div className="space-y-1.5">
                <h3 className="text-[15.5px] font-bold">
                  Hướng dẫn chọn tổ hợp theo lớp chuyên tại {selectedSchool.tenTruong}
                </h3>
                <p className="text-[13.5px] leading-relaxed text-blue-900">
                  Trường THPT chuyên Lê Quý Đôn hiện chưa áp dụng tổ hợp môn cố định đại trà
                  trong cơ sở dữ liệu mà sắp xếp môn học lựa chọn linh hoạt theo từng lớp
                  chuyên em trúng tuyển. Em hãy đối chiếu khung 04 môn thi tốt nghiệp dự kiến
                  và bảng tổ hợp xét tuyển đại học bên dưới để chọn các môn lựa chọn tương
                  thích khi nhập học.
                </p>
              </div>
            </div>
          </div>
        ) : scoredTop3.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-[13.5px] text-slate-600 shadow-sm">
            Hiện chưa có danh sách tổ hợp cố định cho {selectedSchool.tenTruong} trong sheet
            TO_HOP_THPT. Bạn vẫn có thể tham khảo 04 môn thi tốt nghiệp dự kiến và bảng đối
            chiếu nguyện vọng đại học bên dưới.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 items-stretch">
            {scoredTop3.map((item, idx) => {
              const isTop1 = idx === 0;
              const isViewing = activeComboIdx === idx;
              const combo = item.combination;

              return (
                <article
                  key={`${combo.maToHopTHPT}-${idx}`}
                  className={[
                    'flex h-full flex-col rounded-2xl bg-white p-5 transition-shadow',
                    isTop1
                      ? 'border-2 border-amber-400 shadow-md ring-2 ring-amber-100'
                      : isViewing
                        ? 'border-2 border-[#1D63ED] shadow-md'
                        : 'border border-slate-200 shadow-sm',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p
                        className={[
                          'text-[12.5px] font-bold',
                          isTop1 ? 'text-amber-700' : 'text-slate-600',
                        ].join(' ')}
                      >
                        {item.rankLabel}
                      </p>
                      <p className="mt-0.5 font-mono text-[13px] font-bold text-slate-900">
                        {combo.maToHopTHPT}
                      </p>
                    </div>

                    {isTop1 ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800 border border-amber-300">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                        <span>Đề xuất nổi bật</span>
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[11.5px] font-bold text-slate-700 tabular-nums">
                        {item.totalScore.toFixed(1)} đ
                      </span>
                    )}
                  </div>

                  {/* Khung 4 môn học lựa chọn (10–12) lưới 2x2 */}
                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                      4 môn học lựa chọn (10–12)
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {combo.monLuaChon.map((mon) => (
                        <div
                          key={mon}
                          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-800"
                        >
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-emerald-600 stroke-[2.5]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{mon}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chuyên đề học tập */}
                  <div className="mt-3.5 text-[12.5px] leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">• Chuyên đề học tập: </span>
                    <span>
                      {combo.chuyenDe.length > 0
                        ? combo.chuyenDe.join(', ')
                        : 'Theo phân phối chương trình nhà trường'}
                    </span>
                  </div>

                  {/* Điểm thành phần */}
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-slate-500 tabular-nums">
                    <span>NV: {item.nvScore.toFixed(0)}</span>
                    <span>·</span>
                    <span>Năng lực: {item.nangLucScore.toFixed(0)}</span>
                    <span>·</span>
                    <span>Holland: {item.hollandScore.toFixed(0)}</span>
                    {isTop1 && (
                      <>
                        <span>·</span>
                        <strong className="text-amber-700">
                          Tổng: {item.totalScore.toFixed(1)}
                        </strong>
                      </>
                    )}
                  </div>

                  {/* Nút trạng thái đáy thẻ */}
                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveComboIdx(idx)}
                      className={[
                        'inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-[13px] font-semibold transition-colors',
                        isViewing
                          ? isTop1
                            ? 'bg-amber-500 text-white hover:bg-amber-600'
                            : 'bg-[#1D63ED] text-white hover:bg-blue-700'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#1D63ED]',
                      ].join(' ')}
                    >
                      {isViewing ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {isTop1 ? 'Đang xem đề xuất Top 1' : 'Đang xem tổ hợp này'}
                          </span>
                        </>
                      ) : (
                        <span>Xem đối chiếu với tổ hợp này</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Phần 3 – Tổng hợp cơ cấu môn học THPT & 04 môn thi tốt nghiệp dự kiến (Lưới 3 cột) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-[18px] font-bold text-slate-900">
          Tổng hợp cơ cấu môn học THPT &amp; 04 môn thi tốt nghiệp dự kiến
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3 items-stretch">
          {/* Cột 1: Môn bắt buộc THPT (CHỈ ĐÚNG 5 MÔN) */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[12px] font-bold text-white">
                1
              </span>
              <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-slate-800">
                Môn bắt buộc THPT:
              </h3>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {MANDATORY_THPT_SUBJECTS.map((subj) => (
                <span
                  key={subj}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-slate-800"
                >
                  {subj}
                </span>
              ))}
            </div>

            <p className="mt-auto pt-4 text-[12px] leading-relaxed text-slate-500">
              Toán &amp; Ngữ văn là 2 môn thi tốt nghiệp bắt buộc. Ngoại ngữ &amp; Lịch sử
              học đến lớp 12 và có thể chọn làm môn thi tự chọn.
            </p>
          </div>

          {/* Cột 2: 4 môn lựa chọn (Đề xuất Top 1 / đang xem) */}
          <div className="flex flex-col rounded-2xl border border-blue-200 bg-blue-50/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-[12px] font-bold text-white">
                  2
                </span>
                <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-slate-800">
                  4 môn lựa chọn ({activeComboIdx === 0 ? 'Đề xuất Top 1' : `Top ${activeComboIdx + 1}`}):
                </h3>
              </div>
            </div>

            {activeScoredCombo ? (
              <>
                <span className="mt-2 inline-flex w-fit rounded-md border border-blue-200 bg-white px-2 py-0.5 font-mono text-[11.5px] font-bold text-[#1D63ED]">
                  {activeScoredCombo.combination.maToHopTHPT}
                </span>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeScoredCombo.combination.monLuaChon.map((mon) => (
                    <span
                      key={mon}
                      className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-blue-900"
                    >
                      {mon}
                    </span>
                  ))}
                </div>
                <p className="mt-auto pt-4 text-[12px] leading-relaxed text-slate-600">
                  <strong className="text-slate-800">Chuyên đề:</strong>{' '}
                  {activeScoredCombo.combination.chuyenDe.length > 0
                    ? activeScoredCombo.combination.chuyenDe.join(', ')
                    : 'Theo kế hoạch nhà trường'}
                </p>
              </>
            ) : (
              <p className="mt-3 text-[12.5px] leading-relaxed text-slate-600">
                Chọn 4 môn lựa chọn theo lớp chuyên tại trường và đối chiếu tổ hợp đại học ở
                bảng bên dưới.
              </p>
            )}
          </div>

          {/* Cột 3: 04 môn thi tốt nghiệp dự kiến */}
          <div className="flex flex-col rounded-2xl border-2 border-[#1D63ED] bg-blue-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-[12px] font-bold text-white">
                3
              </span>
              <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-blue-950">
                04 môn thi tốt nghiệp dự kiến:
              </h3>
            </div>

            {/* Hàng trên: 2 thẻ ngang Bắt buộc Toán & Ngữ văn */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-blue-200 bg-white px-3 py-2 text-center text-[12.5px] font-semibold text-slate-800">
                Bắt buộc: <strong className="text-[#1D63ED]">Toán</strong>
              </div>
              <div className="rounded-xl border border-blue-200 bg-white px-3 py-2 text-center text-[12.5px] font-semibold text-slate-800">
                Bắt buộc: <strong className="text-[#1D63ED]">Ngữ văn</strong>
              </div>
            </div>

            {/* Hàng dưới: 2 ô lớn Tự chọn 1 & Tự chọn 2 */}
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="flex flex-col justify-between rounded-xl border border-blue-300 bg-white p-3 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Tự chọn 1
                </span>
                <span className="my-1 text-[16px] font-extrabold text-[#1D63ED]">
                  {examPlan.elective1.subject}
                </span>
                <span className="text-[11px] font-medium text-slate-600 leading-tight">
                  {examPlan.elective1.role}
                </span>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-blue-300 bg-white p-3 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Tự chọn 2
                </span>
                <span className="my-1 text-[16px] font-extrabold text-[#1D63ED]">
                  {examPlan.elective2.subject}
                </span>
                <span className="text-[11px] font-medium text-slate-600 leading-tight">
                  {examPlan.elective2.role}
                </span>
              </div>
            </div>

            <div className="mt-auto pt-3 flex items-center gap-1.5 text-[12.5px] font-bold text-emerald-700 tabular-nums">
              <Check className="h-4 w-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
              <span>
                Đáp ứng yêu cầu môn thi cho {examPlan.satisfiedCount}/
                {examPlan.totalAspirations} nguyện vọng
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Phần 4 – Bảng đối chiếu tổ hợp xét tuyển theo từng nguyện vọng đại học */}
      <div className="space-y-4">
        <h2 className="text-[19px] font-bold text-slate-900">
          Bảng đối chiếu tổ hợp xét tuyển theo từng nguyện vọng đại học
        </h2>

        {aspirationMatches.map((match) => {
          const badgeConfig =
            match.status === 'satisfied'
              ? {
                  cls: 'border-emerald-200 bg-emerald-50 text-emerald-800',
                  icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />,
                  text: 'Đáp ứng yêu cầu về môn thi',
                }
              : match.status === 'satisfied_with_condition'
                ? {
                    cls: 'border-amber-200 bg-amber-50 text-amber-800',
                    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />,
                    text: 'Đáp ứng yêu cầu về môn thi, còn điều kiện bổ sung',
                  }
                : {
                    cls: 'border-rose-200 bg-rose-50 text-rose-800',
                    icon: <XCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />,
                    text: 'Chưa đáp ứng yêu cầu về môn thi',
                  };

          return (
            <article
              key={match.aspiration.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              {/* Header ngang */}
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex shrink-0 items-center rounded-lg bg-[#1D63ED] px-2.5 py-1 text-[12px] font-bold text-white tabular-nums">
                    {match.label}
                  </span>
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-900">
                      {match.aspiration.tenNganh}
                    </h3>
                    <p className="text-[13px] text-slate-500">
                      {match.aspiration.tenTruongDH} · Mã ngành:{' '}
                      <span className="font-mono font-semibold text-slate-600">
                        {match.aspiration.maNganh}
                      </span>
                    </p>
                  </div>
                </div>

                <span
                  className={[
                    'inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold',
                    badgeConfig.cls,
                  ].join(' ')}
                >
                  {badgeConfig.icon}
                  <span>{badgeConfig.text}</span>
                </span>
              </div>

              {/* Nội dung 2 cột */}
              <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Cột trái: Các tổ hợp dùng điểm thi trong CSDL */}
                <div>
                  <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Các tổ hợp dùng điểm thi trong CSDL
                  </p>
                  {match.thptCombinations.length > 0 ? (
                    <div className="space-y-2">
                      {match.thptCombinations.map((row, idx) => (
                        <div
                          key={`${row.maToHop}-${idx}`}
                          className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-[13px]"
                        >
                          <span className="w-16 shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-center font-mono text-[12px] font-bold text-slate-800">
                            {row.maToHop}
                          </span>
                          <span className="min-w-0 flex-1 text-slate-700">
                            {row.monList.join(' – ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[13px] italic text-slate-500">
                      Ngành này không có tổ hợp dùng điểm thi tốt nghiệp THPT tiêu chuẩn (đã
                      loại trừ mã bài thi riêng Q00, Q21, K00).
                    </p>
                  )}
                </div>

                {/* Cột phải: Tổ hợp đáp ứng yêu cầu môn thi */}
                <div>
                  <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#1D63ED]">
                    Tổ hợp đáp ứng yêu cầu môn thi
                  </p>
                  {match.matchedCombinations.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {match.matchedCombinations.map((row, idx) => (
                        <div
                          key={`${row.maToHop}-matched-${idx}`}
                          className="rounded-xl border border-blue-200 bg-white p-3"
                        >
                          <p className="font-mono text-[13px] font-bold text-[#1D63ED]">
                            {row.maToHop}
                          </p>
                          <p className="mt-1 text-[12.5px] text-slate-700 leading-snug">
                            {row.monList.join(' – ')}
                          </p>
                          <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-emerald-700">
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                            <span>Đáp ứng đủ môn thi</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 text-[13px] text-rose-800">
                      04 môn thi dự kiến hiện tại ({examPlan.allFour.join(', ')}) chưa bao
                      phủ trọn vẹn tổ hợp môn nào của nguyện vọng này. Bạn có thể cân nhắc
                      chuyển sang tổ hợp Top 2 hoặc Top 3 phía trên để so sánh.
                    </div>
                  )}

                  {match.supplementalNotes.length > 0 && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[12px] leading-relaxed text-amber-900">
                      <strong>Điều kiện bổ sung cần lưu ý:</strong>{' '}
                      {match.supplementalNotes.join(' • ')}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}

        {/* Lời nhắn từ EduGuide AI */}
        <div className="rounded-2xl border border-teal-200 bg-[#F0FDFA] p-5 text-slate-800 shadow-sm sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <h3 className="flex items-center gap-1.5 text-[15.5px] font-bold text-teal-950">
                <span>Lời nhắn từ EduGuide AI</span>
                <Sparkles className="h-4 w-4 text-teal-600" aria-hidden="true" />
              </h3>
              <p className="text-[13.5px] leading-relaxed text-teal-900/90">
                Chúc mừng {studentName} đã hoàn thành lộ trình định hướng ban đầu! Đề xuất
                tổ hợp trên được tính toán dựa trên sự cân bằng giữa nguyện vọng đại học,
                môn học thế mạnh và nhóm tính cách nghề nghiệp <strong>{hollandCode}</strong>
                . Hãy trao đổi thêm cùng gia đình và giáo viên chủ nhiệm để chọn tổ hợp phù
                hợp nhất
                {supplementalExists
                  ? ', đồng thời chuẩn bị sớm cho các điều kiện bổ sung (năng khiếu hoặc chứng chỉ nếu ngành yêu cầu).'
                  : '.'}{' '}
                Chúc em luôn tự tin, bền bỉ và gặt hái thật nhiều thành công trong hành trình
                3 năm THPT tại {selectedSchool.tenTruong}!
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
