import { useMemo, useState } from 'react';
import { ArrowRight, Check, MapPin, Search } from 'lucide-react';
import { DataErrorBanner } from '../components/DataErrorBanner.tsx';
import { SchoolLogo, SchoolPhoto } from '../components/SchoolMedia.tsx';
import { normalizeKey } from '../lib/sheets.ts';
import type { HighSchool } from '../types/eduguide.ts';

interface SchoolSelectPageProps {
  studentName: string;
  schools: HighSchool[];
  selectedSchool: HighSchool | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onSelectSchool: (school: HighSchool) => void;
  onNext: () => void;
}

export function SchoolSelectPage({
  studentName,
  schools,
  selectedSchool,
  loading,
  error,
  onRetry,
  onSelectSchool,
  onNext,
}: SchoolSelectPageProps) {
  const [query, setQuery] = useState('');

  const filteredSchools = useMemo(() => {
    const q = normalizeKey(query);
    if (!q) return schools;
    return schools.filter(
      (s) =>
        normalizeKey(s.tenTruong).includes(q) ||
        normalizeKey(s.diaChi).includes(q) ||
        normalizeKey(s.maTruongTHPT).includes(q)
    );
  }, [schools, query]);

  return (
    <section className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-slate-900 sm:text-[26px]">
            Chào {studentName}! Chọn trường THPT mà bạn trúng tuyển
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-600">
            Nhấn chọn một trường để mở khóa bước khám phá sở thích Holland và xem tổ hợp môn
            thực tế của trường.
          </p>
        </div>

        {selectedSchool && (
          <button
            type="button"
            onClick={onNext}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-4 text-[13.5px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <span>Tiếp tục: Khám phá Holland</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Thanh tìm kiếm */}
      <div className="relative mt-5">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <label htmlFor="school-search-input" className="sr-only">
          Tìm trường THPT
        </label>
        <input
          id="school-search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập tên trường THPT của bạn..."
          className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-[14.5px] text-slate-900 shadow-sm placeholder:text-slate-400 transition-colors focus:border-[#1D63ED] focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {error && (
        <div className="mt-5">
          <DataErrorBanner message={error} onRetry={onRetry} isRetrying={loading} />
        </div>
      )}

      {loading && schools.length === 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm animate-pulse"
            >
              <div className="aspect-[16/10] bg-slate-200" />
              <div className="space-y-2.5 p-4">
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-3.5 w-full rounded bg-slate-100" />
                <div className="h-3.5 w-1/3 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredSchools.length > 0 ? (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredSchools.map((school) => {
              const isSelected =
                selectedSchool?.maTruongTHPT === school.maTruongTHPT &&
                selectedSchool?.tenTruong === school.tenTruong;

              return (
                <button
                  key={`${school.maTruongTHPT}-${school.tenTruong}`}
                  type="button"
                  onClick={() => onSelectSchool(school)}
                  aria-pressed={isSelected}
                  className={[
                    'group flex h-full flex-col overflow-hidden rounded-2xl bg-white text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                    isSelected
                      ? 'border-2 border-[#1D63ED] shadow-md ring-2 ring-blue-100'
                      : 'border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md',
                  ].join(' ')}
                >
                  {/* Nửa trên: ảnh cổng trường + logo tròn trái trên + checkmark phải trên */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <SchoolPhoto
                      primaryUrl={school.anhTruongUrl}
                      fallbackUrl={school.anhTruongFallbackUrl}
                      alt={`Cổng trường ${school.tenTruong}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    <div className="absolute left-3 top-3">
                      <SchoolLogo
                        primaryUrl={school.logoTruongUrl}
                        fallbackUrl={school.logoTruongFallbackUrl}
                        schoolName={school.tenTruong}
                        schoolCode={school.maTruongTHPT}
                      />
                    </div>

                    {isSelected && (
                      <span
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#1D63ED] text-white shadow-md"
                        aria-hidden="true"
                      >
                        <Check className="h-4.5 w-4.5 stroke-[2.5]" />
                      </span>
                    )}
                  </div>

                  {/* Nửa dưới: tên trường, địa chỉ, dòng đáy */}
                  <div className="flex flex-1 flex-col p-4">
                    <h2 className="text-[15.5px] font-bold leading-snug text-slate-900">
                      {school.tenTruong}
                    </h2>

                    <div className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-relaxed text-slate-500">
                      <MapPin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span className="line-clamp-2">{school.diaChi}</span>
                    </div>

                    <div className="mt-auto pt-3.5 border-t border-slate-100">
                      <span
                        className={[
                          'inline-flex items-center gap-1 text-[12.5px] font-semibold',
                          isSelected ? 'text-[#1D63ED]' : 'text-slate-500 group-hover:text-[#1D63ED]',
                        ].join(' ')}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Đã chọn trường này</span>
                          </>
                        ) : (
                          <span>Nhấn để chọn</span>
                        )}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedSchool && (
            <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4 sm:flex-row sm:items-center">
              <div className="text-[13.5px] text-slate-800">
                Đã chọn:{' '}
                <strong className="font-bold text-[#1D63ED]">
                  {selectedSchool.tenTruong}
                </strong>
              </div>
              <button
                type="button"
                onClick={onNext}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-5 text-[13.5px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 whitespace-nowrap"
              >
                <span>Khám phá Holland</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      ) : !error ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-[15px] font-semibold text-slate-800">
            Không tìm thấy trường THPT phù hợp với từ khóa “{query}”.
          </p>
          <p className="mt-1 text-[13px] text-slate-500">
            Thử nhập tên ngắn gọn hơn hoặc xóa bộ lọc tìm kiếm.
          </p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100"
            >
              Xóa từ khóa tìm kiếm
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}
