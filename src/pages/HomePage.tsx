import { type FormEvent, useState } from 'react';
import { ArrowRight, Bot } from 'lucide-react';

const HERO_IMAGE = '/src/assets/images/hero_danang_students_1798639706557.jpg';

interface HomePageProps {
  studentName: string;
  onStart: (name: string) => void;
}

export function HomePage({ studentName, onStart }: HomePageProps) {
  const [nameInput, setNameInput] = useState(studentName);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setError('Bạn vui lòng nhập họ và tên để bắt đầu hành trình tư vấn nhé.');
      return;
    }
    setError('');
    onStart(cleaned);
  };

  return (
    <section className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Cột trái */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[12px] font-medium text-[#1D63ED]">
            <span className="h-2 w-2 rounded-full bg-[#1D63ED]" aria-hidden="true" />
            <span>Chương trình GDPT 2018 • Dành cho tân học sinh lớp 10 Đà Nẵng</span>
          </div>

          <h1 className="mt-4 text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.15] tracking-tight text-slate-900">
            Chọn đúng tổ hợp –{' '}
            <span className="text-[#1D63ED]">Vững bước tương lai</span>
          </h1>

          <p className="mt-3.5 max-w-xl text-[14.5px] leading-relaxed text-slate-600">
            EduGuide AI giúp bạn khám phá sở thích nghề nghiệp theo mô hình Holland, kết nối
            nguyện vọng đại học và đề xuất tổ hợp môn học lớp 10 thực tế tại trường THPT bạn
            đã trúng tuyển ở TP. Đà Nẵng.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1D63ED] text-white shadow-sm">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-wider text-[#1D63ED] uppercase">
                  Trợ lý EduGuide AI
                </p>
                <p className="mt-0.5 text-[14px] font-medium leading-snug text-slate-800">
                  Chào bạn! Bạn tên gì để EduGuide AI cùng đồng hành và tư vấn nhé?
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <label htmlFor="student-name-input" className="sr-only">
                Họ và tên học sinh
              </label>
              <input
                id="student-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Nhập tên của bạn (ví dụ: Minh Anh)..."
                className="h-11 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-[14px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#1D63ED] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-5 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <span>Bắt đầu tư vấn</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {error && (
              <p className="mt-2.5 text-[12.5px] font-medium text-rose-600" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>

        {/* Cột phải */}
        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm lg:min-h-[420px]">
            <img
              src={HERO_IMAGE}
              alt="Học sinh THPT tại TP Đà Nẵng trao đổi và định hướng nghề nghiệp"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6 pt-20"
            >
              <p className="text-[17px] font-bold leading-tight text-white">
                Học sinh THPT tại TP Đà Nẵng
              </p>
              <p className="mt-1 text-[13.5px] text-slate-200">
                Trao đổi &amp; định hướng tương lai vững chắc
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
