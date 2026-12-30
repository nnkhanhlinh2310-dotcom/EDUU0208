import { GraduationCap, Lock } from 'lucide-react';
import type { StepId } from '../types/eduguide.ts';

interface HeaderProps {
  currentStep: StepId;
  unlockedMaxStep: StepId;
  onNavigate: (step: StepId) => void;
}

export const NAV_STEPS: Array<{ id: StepId; label: string }> = [
  { id: 1, label: 'Trang chủ' },
  { id: 2, label: 'Chọn trường THPT' },
  { id: 3, label: 'Khám phá Holland' },
  { id: 4, label: 'Chọn nguyện vọng đại học' },
  { id: 5, label: 'Xem kết quả tư vấn' },
];

export function Header({ currentStep, unlockedMaxStep, onNavigate }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate(1)}
          className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap">
              EduGuide AI
            </span>
            <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
              Hướng nghiệp thông minh
            </span>
          </span>
        </button>

        <nav
          aria-label="Quy trình tư vấn 5 bước"
          className="flex items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {NAV_STEPS.map((step) => {
            const isActive = currentStep === step.id;
            const isLocked = step.id > unlockedMaxStep;

            return (
              <button
                key={step.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (!isLocked) onNavigate(step.id);
                }}
                aria-current={isActive ? 'step' : undefined}
                title={
                  isLocked
                    ? 'Hãy hoàn thành bước trước để mở khóa'
                    : step.label
                }
                className={[
                  'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                  isActive
                    ? 'border-blue-200 bg-blue-50 text-[#1D63ED] font-semibold'
                    : isLocked
                      ? 'cursor-not-allowed border-transparent text-slate-400'
                      : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                ].join(' ')}
              >
                {isLocked && (
                  <Lock className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                <span>{step.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
