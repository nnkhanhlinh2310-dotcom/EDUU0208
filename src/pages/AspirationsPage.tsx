import { useMemo } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Plus,
  Trash2,
} from 'lucide-react';
import { DataErrorBanner } from '../components/DataErrorBanner.tsx';
import { getMajorsForUniversity } from '../lib/scoring.ts';
import { normalizeKey } from '../lib/sheets.ts';
import type {
  AdmissionCombinationRow,
  AspirationSelection,
  Province,
  University,
} from '../types/eduguide.ts';

interface AspirationsPageProps {
  studentName: string;
  provinces: Province[];
  universities: University[];
  admissionRows: AdmissionCombinationRow[];
  aspirations: AspirationSelection[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  onUpdateAspiration: (index: number, next: AspirationSelection) => void;
  onAddAspiration: () => void;
  onRemoveAspiration: (index: number) => void;
  onMoveAspiration: (index: number, direction: 'up' | 'down') => void;
  onNext: () => void;
}

export function AspirationsPage({
  studentName,
  provinces,
  universities,
  admissionRows,
  aspirations,
  loading,
  error,
  onRetry,
  onUpdateAspiration,
  onAddAspiration,
  onRemoveAspiration,
  onMoveAspiration,
  onNext,
}: AspirationsPageProps) {
  const canProceed = Boolean(
    aspirations[0]?.maTruongDH && aspirations[0]?.maNganh
  );

  // Build quick map of university majors for fast selection
  const majorsCache = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getMajorsForUniversity>>();
    universities.forEach((u) => {
      map.set(u.maTruongTuyenSinh, getMajorsForUniversity(admissionRows, u));
    });
    return map;
  }, [universities, admissionRows]);

  return (
    <section className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6 space-y-5">
      {/* Banner gradient xanh dương */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] via-[#1D63ED] to-[#2563EB] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11.5px] font-bold tracking-wider text-blue-100 uppercase">
              Định hướng tuyển sinh đại học
            </p>
            <h1 className="mt-1 text-[24px] font-extrabold tracking-tight sm:text-[28px]">
              Chọn nguyện vọng đại học cho {studentName}
            </h1>
            <p className="mt-1 text-[13.5px] text-blue-100">
              Chọn tối đa 3 nguyện vọng (NV1 bắt buộc, NV2–NV3 tùy chọn) để hệ thống đối
              chiếu tổ hợp xét tuyển chính xác.
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-center backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
              Số lượng
            </p>
            <p className="text-[18px] font-extrabold text-white tabular-nums">
              Đang có: {aspirations.length}/3 nguyện vọng
            </p>
          </div>
        </div>
      </div>

      {error && (
        <DataErrorBanner message={error} onRetry={onRetry} isRetrying={loading} />
      )}

      {/* Danh sách tối đa 3 nguyện vọng */}
      <div className="space-y-4">
        {aspirations.map((asp, idx) => {
          const isNV1 = idx === 0;

          const filteredUniversities = asp.maTinh
            ? universities.filter((u) => {
                const pCode = normalizeKey(asp.maTinh);
                const pName = normalizeKey(asp.tinhThanh);
                return (
                  (pCode && normalizeKey(u.maTinh) === pCode) ||
                  (pName && normalizeKey(u.tinhThanh) === pName) ||
                  (pName && normalizeKey(u.maTinh) === pName) ||
                  (pCode && normalizeKey(u.tinhThanh) === pCode)
                );
              })
            : [];

          const selectedUni = universities.find(
            (u) => u.maTruongTuyenSinh === asp.maTruongDH
          );
          const majors = selectedUni
            ? majorsCache.get(selectedUni.maTruongTuyenSinh) || []
            : [];
          const selectedMajor = majors.find(
            (m) =>
              m.maNganh === asp.maNganh &&
              (!asp.tenNganh || m.tenNganh === asp.tenNganh)
          );

          return (
            <div
              key={asp.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span
                    className={[
                      'inline-flex items-center rounded-lg px-2.5 py-1 text-[12px] font-bold tabular-nums',
                      isNV1
                        ? 'bg-[#1D63ED] text-white'
                        : 'bg-blue-50 text-[#1D63ED] border border-blue-200',
                    ].join(' ')}
                  >
                    NV{idx + 1}
                  </span>
                  <h2 className="text-[15px] font-bold text-slate-900">
                    Nguyện vọng {idx + 1}
                    <span className="ml-2 text-[12.5px] font-medium text-slate-500">
                      {isNV1 ? '(Bắt buộc)' : '(Tùy chọn)'}
                    </span>
                  </h2>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMoveAspiration(idx, 'up')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Lên</span>
                  </button>
                  <button
                    type="button"
                    disabled={idx === aspirations.length - 1}
                    onClick={() => onMoveAspiration(idx, 'down')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xuống</span>
                  </button>
                  {aspirations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveAspiration(idx)}
                      aria-label={`Xóa nguyện vọng ${idx + 1}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[12px] font-semibold text-rose-600 transition-colors hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Xóa</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 3 dropdown ngang hàng */}
              <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
                <div>
                  <label
                    htmlFor={`nv-${idx}-province`}
                    className="mb-1.5 block text-[12.5px] font-semibold text-slate-700"
                  >
                    1. Tỉnh / Thành phố
                  </label>
                  <select
                    id={`nv-${idx}-province`}
                    value={asp.maTinh}
                    onChange={(e) => {
                      const val = e.target.value;
                      const found = provinces.find((p) => p.maTinh === val);
                      onUpdateAspiration(idx, {
                        ...asp,
                        maTinh: val,
                        tinhThanh: found?.tenTinh || '',
                        maTruongDH: '',
                        tenTruongDH: '',
                        maNganh: '',
                        tenNganh: '',
                      });
                    }}
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-[13.5px] text-slate-900 focus:border-[#1D63ED] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">-- Chọn tỉnh / thành phố --</option>
                    {provinces.map((p) => (
                      <option key={p.maTinh} value={p.maTinh}>
                        {p.tenTinh}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`nv-${idx}-uni`}
                    className="mb-1.5 block text-[12.5px] font-semibold text-slate-700"
                  >
                    2. Trường Đại học
                  </label>
                  <select
                    id={`nv-${idx}-uni`}
                    value={asp.maTruongDH}
                    disabled={!asp.maTinh}
                    onChange={(e) => {
                      const val = e.target.value;
                      const found = filteredUniversities.find(
                        (u) => u.maTruongTuyenSinh === val
                      );
                      onUpdateAspiration(idx, {
                        ...asp,
                        maTruongDH: val,
                        tenTruongDH: found?.tenTruong || '',
                        maNganh: '',
                        tenNganh: '',
                      });
                    }}
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-[13.5px] text-slate-900 focus:border-[#1D63ED] focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">
                      {asp.maTinh
                        ? '-- Chọn trường đại học --'
                        : 'Chọn tỉnh / thành phố trước'}
                    </option>
                    {filteredUniversities.map((u) => (
                      <option key={u.maTruongTuyenSinh} value={u.maTruongTuyenSinh}>
                        {u.tenTruong} ({u.maTruongTuyenSinh})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`nv-${idx}-major`}
                    className="mb-1.5 block text-[12.5px] font-semibold text-slate-700"
                  >
                    3. Ngành đào tạo
                  </label>
                  <select
                    id={`nv-${idx}-major`}
                    value={
                      asp.maNganh ? `${asp.maNganh}::${asp.tenNganh}` : ''
                    }
                    disabled={!asp.maTruongDH}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (!raw) {
                        onUpdateAspiration(idx, {
                          ...asp,
                          maNganh: '',
                          tenNganh: '',
                        });
                        return;
                      }
                      const [code, ...rest] = raw.split('::');
                      const name = rest.join('::');
                      onUpdateAspiration(idx, {
                        ...asp,
                        maNganh: code,
                        tenNganh: name,
                      });
                    }}
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-[13.5px] text-slate-900 focus:border-[#1D63ED] focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">
                      {!asp.maTruongDH
                        ? 'Chọn trường đại học trước'
                        : majors.length === 0
                          ? 'Không tìm thấy ngành trong CSDL'
                          : `-- Chọn ngành đào tạo (${majors.length} ngành) --`}
                    </option>
                    {majors.map((m) => (
                      <option
                        key={`${m.maNganh}::${m.tenNganh}`}
                        value={`${m.maNganh}::${m.tenNganh}`}
                      >
                        {m.tenNganh} ({m.maNganh})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Khung xám nhạt tóm tắt ngành và các tổ hợp môn xét tuyển */}
              {selectedMajor && selectedUni && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <p className="text-[14px] font-bold text-slate-900">
                      {selectedMajor.tenNganh}{' '}
                      <span className="ml-1 font-mono text-[12px] font-semibold text-slate-500">
                        Mã ngành: {selectedMajor.maNganh}
                      </span>
                    </p>
                    <p className="text-[12.5px] font-medium text-slate-600">
                      {selectedUni.tenTruong}
                    </p>
                  </div>

                  <p className="mt-2.5 text-[11.5px] font-bold uppercase tracking-wider text-slate-500">
                    Tổ hợp môn xét tuyển ({selectedMajor.toHopList.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedMajor.toHopList.map((row, rIdx) => (
                      <span
                        key={`${row.maToHop}-${rIdx}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[12px] text-blue-900"
                      >
                        <strong className="font-mono font-bold text-[#1D63ED]">
                          {row.maToHop}
                        </strong>
                        {row.monList.length > 0 && (
                          <span className="text-slate-700">
                            {row.monList.join(' – ')}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Thanh nút cuối trang */}
      <div className="flex flex-col items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
        <button
          type="button"
          disabled={aspirations.length >= 3}
          onClick={onAddAspiration}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50/60 px-5 text-[13.5px] font-semibold text-[#1D63ED] transition-colors hover:bg-blue-100/70 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Thêm nguyện vọng ({aspirations.length}/3)</span>
        </button>

        <button
          type="button"
          disabled={!canProceed}
          onClick={onNext}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-6 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap"
        >
          <span>Xem kết quả tư vấn</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
