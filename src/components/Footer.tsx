import { GraduationCap, Lock } from 'lucide-react';
import { NAV_STEPS } from './Header.tsx';
import type { HighSchool, StepId } from '../types/eduguide.ts';

interface FooterProps {
  schools: HighSchool[];
  unlockedMaxStep: StepId;
  onNavigate: (step: StepId) => void;
}

export function Footer({ schools, unlockedMaxStep, onNavigate }: FooterProps) {
  const featuredSchools = schools.slice(0, 6);

  return (
    <footer className="mt-12 bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-[1220px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-white">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="text-[15px] font-bold text-white">EduGuide AI</p>
                <p className="text-[11.5px] text-slate-400">Hướng nghiệp thông minh</p>
              </div>
            </div>
            <p className="mt-3.5 max-w-xs text-[13px] leading-relaxed text-slate-400">
              Hệ thống đồng hành cùng học sinh trúng tuyển lớp 10 TP. Đà Nẵng lựa chọn tổ hợp
              môn học theo Chương trình GDPT 2018 gắn liền với định hướng nghề nghiệp và xét
              tuyển đại học.
            </p>
          </div>

          <div>
            <h3 className="text-[12px] font-semibold tracking-wider text-white uppercase">
              Điều hướng nhanh
            </h3>
            <ul className="mt-3 space-y-2 text-[13px]">
              {NAV_STEPS.map((step) => {
                const isLocked = step.id > unlockedMaxStep;
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (!isLocked) onNavigate(step.id);
                      }}
                      className={[
                        'inline-flex items-center gap-1.5 transition-colors',
                        isLocked
                          ? 'cursor-not-allowed text-slate-500'
                          : 'text-slate-300 hover:text-white',
                      ].join(' ')}
                    >
                      {isLocked && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
                      <span>{step.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-semibold tracking-wider text-white uppercase">
              Các trường THPT tiêu biểu
            </h3>
            {featuredSchools.length > 0 ? (
              <ul className="mt-3 space-y-2 text-[13px] text-slate-400">
                {featuredSchools.map((school) => (
                  <li key={school.maTruongTHPT} className="truncate">
                    {school.tenTruong}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[13px] leading-relaxed text-slate-400">
                Danh sách 21 trường THPT công lập và chuyên tại TP. Đà Nẵng được cập nhật trực
                tiếp từ cơ sở dữ liệu.
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-5 text-[12px] text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>© 2026 EduGuide AI – Hướng nghiệp thông minh</span>
          <span>Dành cho học sinh lớp 10 TP. Đà Nẵng · Chương trình GDPT 2018</span>
        </div>
      </div>
    </footer>
  );
}
