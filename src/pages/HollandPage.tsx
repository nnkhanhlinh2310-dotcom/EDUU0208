import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Info,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { DataErrorBanner } from '../components/DataErrorBanner.tsx';
import { RIASEC_META, RIASEC_ORDER } from '../lib/sheets.ts';
import type {
  HollandCareerLookup,
  HollandGroupScore,
  HollandQuestion,
  RiasecCode,
  SubjectItem,
} from '../types/eduguide.ts';

export type HollandSubView = 'intro' | 'quiz' | 'result';

interface HollandPageProps {
  studentName: string;
  subView: HollandSubView;
  onChangeSubView: (view: HollandSubView) => void;
  questions: HollandQuestion[];
  careerLookup: Record<RiasecCode, HollandCareerLookup>;
  subjects: SubjectItem[];
  checkedQuestionIds: string[];
  onToggleQuestion: (maCau: string) => void;
  onClearQuestions: () => void;
  onCompleteQuiz: () => void;
  strengthSubjects: string[];
  onToggleStrengthSubject: (tenMon: string) => void;
  top3Scores: HollandGroupScore[];
  hollandCode: string;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onNext: () => void;
}

export function HollandPage({
  studentName,
  subView,
  onChangeSubView,
  questions,
  careerLookup,
  subjects,
  checkedQuestionIds,
  onToggleQuestion,
  onClearQuestions,
  onCompleteQuiz,
  strengthSubjects,
  onToggleStrengthSubject,
  top3Scores,
  hollandCode,
  loading,
  error,
  onRetry,
  onNext,
}: HollandPageProps) {
  const checkedSet = useMemo(() => new Set(checkedQuestionIds), [checkedQuestionIds]);
  const strengthSet = useMemo(() => new Set(strengthSubjects), [strengthSubjects]);

  const groupedQuestions = useMemo(() => {
    const map: Record<RiasecCode, HollandQuestion[]> = {
      R: [],
      I: [],
      A: [],
      S: [],
      E: [],
      C: [],
    };
    questions.forEach((q) => {
      if (map[q.nhom]) {
        map[q.nhom].push(q);
      }
    });
    return map;
  }, [questions]);

  const countByGroup = useMemo(() => {
    const counts: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    questions.forEach((q) => {
      if (checkedSet.has(q.maCau)) {
        counts[q.nhom] = (counts[q.nhom] || 0) + 1;
      }
    });
    return counts;
  }, [questions, checkedSet]);

  const totalChecked = checkedQuestionIds.length;
  const maxQuestions = questions.length || 108;

  // Màn hình 3a: Hướng dẫn ngắn gọn
  if (subView === 'intro') {
    return (
      <section className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[12px] font-semibold text-[#1D63ED]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Trắc nghiệm sở thích nghề nghiệp Holland (RIASEC)</span>
          </div>

          <h1 className="mt-3.5 text-[26px] font-bold tracking-tight text-slate-900 sm:text-[30px]">
            Khám phá bản thân cùng {studentName}
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-slate-600">
            Hoàn thành nhanh 3 bước dưới đây để nhận mã Holland 3 chữ cái nổi trội nhất của
            bạn và danh sách ngành nghề gợi ý riêng cho từng nhóm.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                num: '1',
                title: 'Tích chọn sở thích',
                desc: 'Đọc qua 108 câu hỏi chia thành 6 nhóm R – I – A – S – E – C và tích vào những điều bạn thật sự thích làm.',
              },
              {
                num: '2',
                title: 'Xác định mã Holland',
                desc: 'Hệ thống tự động xếp hạng Top 3 nhóm có số lựa chọn cao nhất và tra cứu ngành nghề gợi ý riêng cho từng nhóm.',
              },
              {
                num: '3',
                title: 'Chọn môn thế mạnh',
                desc: 'Đánh dấu những môn học em tự tin có thế mạnh để EduGuide AI kết hợp chấm điểm tổ hợp phù hợp nhất.',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D63ED] text-[13px] font-bold text-white tabular-nums">
                  {item.num}
                </span>
                <h2 className="mt-3 text-[15px] font-bold text-slate-900">{item.title}</h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onChangeSubView('quiz')}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-6 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap"
            >
              <span>Bắt đầu tích chọn sở thích (108 câu)</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {totalChecked > 0 && (
              <button
                type="button"
                onClick={() => onChangeSubView('result')}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 text-[13.5px] font-semibold text-[#1D63ED] transition-colors hover:bg-blue-100 whitespace-nowrap"
              >
                <span>Xem lại kết quả ({hollandCode})</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Màn hình 3b: 108 câu chia 6 nhóm RIASEC, mỗi nhóm 18 câu lưới 3 cột
  if (subView === 'quiz') {
    return (
      <section className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => onChangeSubView('intro')}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-500 hover:text-[#1D63ED]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quay lại hướng dẫn</span>
            </button>
            <h1 className="mt-1 text-[22px] font-bold tracking-tight text-slate-900 sm:text-[24px]">
              Tích chọn sở thích cá nhân (6 nhóm RIASEC)
            </h1>
            <p className="mt-0.5 text-[13px] text-slate-600">
              Chọn tất cả những hoạt động khiến bạn cảm thấy hứng thú hoặc muốn thử sức.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-[13px] font-bold text-[#1D63ED] tabular-nums">
              Đã chọn: {totalChecked}/{maxQuestions} câu
            </span>
            {totalChecked > 0 && (
              <button
                type="button"
                onClick={onClearQuestions}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Làm lại</span>
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-5">
            <DataErrorBanner message={error} onRetry={onRetry} isRetrying={loading} />
          </div>
        )}

        {loading && questions.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-[14.5px] font-semibold text-slate-700">
              Đang tải bộ 108 câu hỏi Holland từ Google Sheets...
            </p>
          </div>
        ) : questions.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <ClipboardCheck
              className="mx-auto h-10 w-10 text-slate-300"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-[16px] font-bold text-slate-900">
              Chưa có dữ liệu từ sheet BO_108_CAU_HOI
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-[13.5px] leading-relaxed text-slate-600">
              Ứng dụng chỉ sử dụng đúng 108 câu hỏi thực tế từ cơ sở dữ liệu Google Sheets
              (tuyệt đối không tự tạo câu hỏi giả). Vui lòng kiểm tra cấu hình biến môi trường{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12px]">
                APPS_SCRIPT_WEB_APP_URL
              </code>{' '}
              và nhấn tải lại.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1D63ED] px-4 py-2 text-[13px] font-semibold text-white hover:bg-blue-700"
            >
              <span>Tải lại dữ liệu</span>
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {RIASEC_ORDER.map((code) => {
              const items = groupedQuestions[code];
              if (items.length === 0) return null;
              const meta = RIASEC_META[code];
              const lookupName = careerLookup[code]?.tenNhom || meta.name;

              return (
                <div
                  key={code}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1D63ED] text-[15px] font-extrabold text-white">
                        {code}
                      </span>
                      <div>
                        <h2 className="text-[15.5px] font-bold text-slate-900">
                          Nhóm {code} – {lookupName}
                        </h2>
                        <p className="text-[12.5px] text-slate-500">
                          {careerLookup[code]?.moTa || meta.description}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[12px] font-semibold text-slate-700 tabular-nums">
                      {countByGroup[code]}/{items.length} câu đã chọn
                    </span>
                  </div>

                  {/* Lưới 3 cột 18 câu */}
                  <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((q) => {
                      const isChecked = checkedSet.has(q.maCau);
                      return (
                        <label
                          key={q.maCau}
                          className={[
                            'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-[13px] leading-snug transition-colors select-none',
                            isChecked
                              ? 'border-[#1D63ED] bg-blue-50/70 text-slate-900'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50',
                          ].join(' ')}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => onToggleQuestion(q.maCau)}
                            className="sr-only"
                          />
                          <span
                            className={[
                              'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors',
                              isChecked
                                ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                                : 'border-slate-300 bg-white',
                            ].join(' ')}
                            aria-hidden="true"
                          >
                            {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="mr-1.5 font-mono text-[11px] font-semibold text-slate-400">
                              {q.maCau}
                            </span>
                            <span>{q.noiDung}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Thanh hành động đáy */}
            <div className="sticky bottom-3 z-20 flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-5 py-3.5 shadow-lg backdrop-blur sm:flex-row sm:items-center">
              <div className="text-[13.5px] text-slate-700 tabular-nums">
                Tổng đã tích chọn:{' '}
                <strong className="font-bold text-[#1D63ED]">
                  {totalChecked}/{maxQuestions}
                </strong>{' '}
                câu{' '}
                {totalChecked === 0 && (
                  <span className="text-amber-700">
                    (chọn ít nhất 1 câu để xem kết quả)
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={totalChecked === 0}
                onClick={onCompleteQuiz}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-5 text-[13.5px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap"
              >
                <span>Xem kết quả Holland &amp; Chọn môn thế mạnh</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  // Màn hình 3c: Kết quả Holland + Top 3 ngành nghề riêng từng nhóm + Môn thế mạnh
  return (
    <section className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6 space-y-6">
      {/* Banner gradient xanh dương */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] via-[#1D63ED] to-[#2563EB] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-wider text-blue-100 uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kết quả trắc nghiệm sở thích Holland</span>
            </p>
            <h1 className="mt-1.5 text-[28px] font-extrabold tracking-tight sm:text-[32px]">
              Mã Holland của bạn: {hollandCode}
            </h1>
            <p className="mt-1 text-[13.5px] text-blue-100 tabular-nums">
              Tổng điểm toàn bài: {totalChecked}/{maxQuestions} câu đã chọn
            </p>
          </div>

          <div className="flex items-center gap-3">
            {top3Scores.map((item) => (
              <div
                key={item.code}
                className="flex h-[78px] w-[78px] flex-col items-center justify-center rounded-2xl bg-white text-center shadow-sm"
              >
                <span className="text-[28px] font-extrabold leading-none text-[#1D63ED]">
                  {item.code}
                </span>
                <span className="mt-1 text-[11px] font-semibold text-slate-500">
                  Top {item.rank}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lưới 3 cột Top 3 nhóm nổi trội & Ngành nghề gợi ý (riêng biệt từng nhóm) */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-bold text-slate-900">
            Top 3 nhóm nổi trội &amp; Ngành nghề gợi ý
          </h2>
          <button
            type="button"
            onClick={() => onChangeSubView('quiz')}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1D63ED] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Điều chỉnh câu trả lời</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 items-stretch">
          {top3Scores.map((item) => {
            const lookup = careerLookup[item.code];
            const meta = RIASEC_META[item.code];
            const careers = lookup?.nganhNghe || [];

            return (
              <article
                key={item.code}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[18px] font-extrabold text-[#1D63ED] border border-blue-200">
                      {item.code}
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Top {item.rank}
                      </p>
                      <h3 className="text-[15.5px] font-bold text-slate-900 leading-snug">
                        {lookup?.tenNhom || meta.name}
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-[12px] font-bold text-slate-700 tabular-nums">
                    {item.score}/{item.maxScore}
                  </span>
                </div>

                <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
                  {lookup?.moTa || meta.description}
                </p>

                {/* Ngành nghề gợi ý tra cứu riêng đúng mã nhóm từ TRA_CUU_NGANH_NGHE */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex-1 flex flex-col">
                  <p className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500">
                    Ngành nghề gợi ý nhóm {item.code}
                  </p>
                  {careers.length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {careers.map((career) => (
                        <span
                          key={career}
                          className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-slate-700"
                        >
                          {career}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[12.5px] italic text-slate-400">
                      Chưa có danh sách ngành nghề cho nhóm {item.code} trong sheet
                      TRA_CUU_NGANH_NGHE.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Hộp thông báo tham khảo màu xanh nhạt */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/80 p-4 text-[13px] leading-relaxed text-blue-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#1D63ED]" aria-hidden="true" />
        <p>
          <strong>Lưu ý tham khảo:</strong> Kết quả trắc nghiệm Holland phản ánh xu hướng sở
          thích nghề nghiệp ở thời điểm hiện tại. Bạn nên kết hợp thêm năng lực học tập thực
          tế và yêu cầu xét tuyển của trường đại học mục tiêu ở bước tiếp theo để đưa ra lựa
          chọn tổ hợp cân bằng nhất.
        </p>
      </div>

      {/* Tự đánh giá năng lực bản thân – Những môn học em có thế mạnh */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[17px] font-bold text-slate-900">
              Tự đánh giá năng lực bản thân – Những môn học em có thế mạnh
            </h2>
            <p className="mt-0.5 text-[13px] text-slate-600">
              Chọn các môn em học tốt hoặc tự tin nhất (chiếm 25% trọng số chấm điểm tổ hợp).
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-[12.5px] font-bold text-[#1D63ED] tabular-nums">
            Đã chọn: {strengthSubjects.length} môn sở trường
          </span>
        </div>

        {subjects.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {subjects.map((subj) => {
              const isSelected = strengthSet.has(subj.tenMon);
              return (
                <button
                  key={`${subj.maMon}-${subj.tenMon}`}
                  type="button"
                  onClick={() => onToggleStrengthSubject(subj.tenMon)}
                  aria-pressed={isSelected}
                  className={[
                    'flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-semibold transition-colors',
                    isSelected
                      ? 'border-[#1D63ED] bg-blue-50 text-[#1D63ED]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50',
                  ].join(' ')}
                >
                  <span className="truncate">{subj.tenMon}</span>
                  {isSelected && (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#1D63ED]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-[13px] text-slate-500">
            Chưa có danh sách môn học từ sheet DM_MON_HOC.
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-6 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <span>Tiếp tục: Chọn nguyện vọng đại học</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
