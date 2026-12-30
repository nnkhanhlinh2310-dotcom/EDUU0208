/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { fetchSheetsDatabase, RIASEC_ORDER } from './lib/sheets.ts';
import { AspirationsPage } from './pages/AspirationsPage.tsx';
import { HollandPage, type HollandSubView } from './pages/HollandPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ResultsPage } from './pages/ResultsPage.tsx';
import { SchoolSelectPage } from './pages/SchoolSelectPage.tsx';
import type {
  AspirationSelection,
  HighSchool,
  HollandCareerLookup,
  HollandGroupScore,
  RiasecCode,
  SheetsDatabase,
  StepId,
} from './types/eduguide.ts';

function createEmptyAspiration(index: number): AspirationSelection {
  return {
    id: `asp-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    maTinh: '',
    tinhThanh: '',
    maTruongDH: '',
    tenTruongDH: '',
    maNganh: '',
    tenNganh: '',
  };
}

const EMPTY_CAREER_LOOKUP: Record<RiasecCode, HollandCareerLookup> = {
  R: { nhom: 'R', tenNhom: 'Kỹ thuật', moTa: '', nganhNghe: [] },
  I: { nhom: 'I', tenNhom: 'Nghiên cứu', moTa: '', nganhNghe: [] },
  A: { nhom: 'A', tenNhom: 'Nghệ thuật', moTa: '', nganhNghe: [] },
  S: { nhom: 'S', tenNhom: 'Xã hội', moTa: '', nganhNghe: [] },
  E: { nhom: 'E', tenNhom: 'Quản lý', moTa: '', nganhNghe: [] },
  C: { nhom: 'C', tenNhom: 'Nghiệp vụ', moTa: '', nganhNghe: [] },
};

export default function App() {
  // Always resets to Step 1 on reload (no persistent lock bypass)
  const [currentStep, setCurrentStep] = useState<StepId>(1);
  const [studentName, setStudentName] = useState('');
  const [selectedSchool, setSelectedSchool] = useState<HighSchool | null>(null);
  const [hollandSubView, setHollandSubView] = useState<HollandSubView>('intro');
  const [checkedQuestionIds, setCheckedQuestionIds] = useState<string[]>([]);
  const [hollandCompleted, setHollandCompleted] = useState(false);
  const [strengthSubjects, setStrengthSubjects] = useState<string[]>([]);
  const [aspirations, setAspirations] = useState<AspirationSelection[]>([
    createEmptyAspiration(1),
  ]);

  // Live Google Sheets database state
  const [db, setDb] = useState<SheetsDatabase | null>(null);
  const [dbLoading, setDbLoading] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string>('');

  const loadDatabase = useCallback(async () => {
    setDbLoading(true);
    setDbError('');
    try {
      const data = await fetchSheetsDatabase();
      setDb(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Không thể kết nối tới cơ sở dữ liệu Google Sheets.';
      setDbError(message);
    } finally {
      setDbLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDatabase();
  }, [loadDatabase]);

  // Sequential Step Lock
  const hasName = studentName.trim().length > 0;
  const hasSchool = selectedSchool !== null;
  const hasCompletedHolland = hollandCompleted && checkedQuestionIds.length > 0;
  const hasNV1 = Boolean(
    aspirations[0]?.maTruongDH && aspirations[0]?.maNganh
  );

  const unlockedMaxStep: StepId = useMemo(() => {
    if (!hasName) return 1;
    if (!hasSchool) return 2;
    if (!hasCompletedHolland) return 3;
    if (!hasNV1) return 4;
    return 5;
  }, [hasName, hasSchool, hasCompletedHolland, hasNV1]);

  const navigateToStep = useCallback(
    (step: StepId) => {
      if (step > unlockedMaxStep) return;
      setCurrentStep(step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [unlockedMaxStep]
  );

  // Holland scores calculation
  const top3Scores: HollandGroupScore[] = useMemo(() => {
    const questions = db?.cauHoiHolland || [];
    const checkedSet = new Set(checkedQuestionIds);
    const scoreMap: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    const maxMap: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

    questions.forEach((q) => {
      maxMap[q.nhom] = (maxMap[q.nhom] || 0) + 1;
      if (checkedSet.has(q.maCau)) {
        scoreMap[q.nhom] = (scoreMap[q.nhom] || 0) + 1;
      }
    });

    const ranked = RIASEC_ORDER.map((code, orderIdx) => ({
      code,
      score: scoreMap[code],
      maxScore: maxMap[code] || 18,
      orderIdx,
    })).sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.orderIdx - b.orderIdx;
    });

    return ranked.slice(0, 3).map((item, idx) => ({
      code: item.code,
      score: item.score,
      maxScore: item.maxScore,
      rank: idx + 1,
    }));
  }, [db?.cauHoiHolland, checkedQuestionIds]);

  const hollandCode = useMemo(
    () => top3Scores.map((s) => s.code).join('-'),
    [top3Scores]
  );

  // Handlers
  const handleStartFromHome = (name: string) => {
    setStudentName(name);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSchool = (school: HighSchool) => {
    setSelectedSchool(school);
  };

  const handleToggleQuestion = (maCau: string) => {
    setCheckedQuestionIds((prev) => {
      const next = prev.includes(maCau)
        ? prev.filter((id) => id !== maCau)
        : [...prev, maCau];
      if (next.length === 0) {
        setHollandCompleted(false);
      }
      return next;
    });
  };

  const handleClearQuestions = () => {
    setCheckedQuestionIds([]);
    setHollandCompleted(false);
  };

  const handleCompleteHollandQuiz = () => {
    if (checkedQuestionIds.length === 0) return;
    setHollandCompleted(true);
    setHollandSubView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleStrengthSubject = (tenMon: string) => {
    setStrengthSubjects((prev) =>
      prev.includes(tenMon)
        ? prev.filter((s) => s !== tenMon)
        : [...prev, tenMon]
    );
  };

  const handleUpdateAspiration = (index: number, next: AspirationSelection) => {
    setAspirations((prev) => prev.map((item, idx) => (idx === index ? next : item)));
  };

  const handleAddAspiration = () => {
    setAspirations((prev) => {
      if (prev.length >= 3) return prev;
      return [...prev, createEmptyAspiration(prev.length + 1)];
    });
  };

  const handleRemoveAspiration = (index: number) => {
    setAspirations((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleMoveAspiration = (index: number, direction: 'up' | 'down') => {
    setAspirations((prev) => {
      const targetIdx = direction === 'up' ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        currentStep={currentStep}
        unlockedMaxStep={unlockedMaxStep}
        onNavigate={navigateToStep}
      />

      <main className="flex-1">
        {currentStep === 1 && (
          <HomePage studentName={studentName} onStart={handleStartFromHome} />
        )}

        {currentStep === 2 && (
          <SchoolSelectPage
            studentName={studentName}
            schools={db?.truongTHPT || []}
            selectedSchool={selectedSchool}
            loading={dbLoading}
            error={dbError}
            onRetry={() => void loadDatabase()}
            onSelectSchool={handleSelectSchool}
            onNext={() => navigateToStep(3)}
          />
        )}

        {currentStep === 3 && (
          <HollandPage
            studentName={studentName}
            subView={hollandSubView}
            onChangeSubView={(view) => {
              setHollandSubView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            questions={db?.cauHoiHolland || []}
            careerLookup={db?.nganhNgheHolland || EMPTY_CAREER_LOOKUP}
            subjects={db?.monHoc || []}
            checkedQuestionIds={checkedQuestionIds}
            onToggleQuestion={handleToggleQuestion}
            onClearQuestions={handleClearQuestions}
            onCompleteQuiz={handleCompleteHollandQuiz}
            strengthSubjects={strengthSubjects}
            onToggleStrengthSubject={handleToggleStrengthSubject}
            top3Scores={top3Scores}
            hollandCode={hollandCode}
            loading={dbLoading}
            error={dbError}
            onRetry={() => void loadDatabase()}
            onNext={() => navigateToStep(4)}
          />
        )}

        {currentStep === 4 && (
          <AspirationsPage
            studentName={studentName}
            provinces={db?.tinhThanh || []}
            universities={db?.truongDH || []}
            admissionRows={db?.toHopXetTuyen || []}
            aspirations={aspirations}
            loading={dbLoading}
            error={dbError}
            onRetry={() => void loadDatabase()}
            onUpdateAspiration={handleUpdateAspiration}
            onAddAspiration={handleAddAspiration}
            onRemoveAspiration={handleRemoveAspiration}
            onMoveAspiration={handleMoveAspiration}
            onNext={() => navigateToStep(5)}
          />
        )}

        {currentStep === 5 && selectedSchool && (
          <ResultsPage
            studentName={studentName}
            selectedSchool={selectedSchool}
            schoolCombinations={db?.toHopTHPT || []}
            admissionRows={db?.toHopXetTuyen || []}
            aspirations={aspirations}
            strengthSubjects={strengthSubjects}
            top3Scores={top3Scores}
            hollandCode={hollandCode}
          />
        )}
      </main>

      <Footer
        schools={db?.truongTHPT || []}
        unlockedMaxStep={unlockedMaxStep}
        onNavigate={navigateToStep}
      />
    </div>
  );
}
