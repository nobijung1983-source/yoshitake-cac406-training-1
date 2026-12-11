import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';

interface QuizModuleProps {
  language: Language;
}

export function QuizModule({ language }: QuizModuleProps) {
  const t = TRANSLATIONS[language].quiz;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = t.questions[currentIdx];

  const handleSelect = (optIdx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(optIdx);
    if (optIdx === q.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < t.questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
    } else {
      setFinished(true);
    }
  };

  const handleRetry = () => {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const passed = score >= 5;
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl">
        <Award
          className={`mx-auto h-14 w-14 ${passed ? 'text-emerald-400' : 'text-amber-400'}`}
        />
        <h2 className="mt-4 text-2xl font-bold text-slate-100">{t.scoreTitle}</h2>
        <p
          className={`mt-3 font-mono text-5xl font-bold ${
            passed ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {score} / {t.questions.length}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          {passed ? t.passMsg : t.failMsg}
        </p>
        <button
          onClick={handleRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
        >
          <RotateCcw className="h-4 w-4" />
          {t.retryBtn}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-amber-400 sm:text-2xl">{t.headerTitle}</h2>
        <p className="mt-1 text-sm text-slate-300">{t.headerDesc}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between text-xs font-semibold text-slate-400">
          <span>
            {t.questionOf} {currentIdx + 1} / {t.questions.length}
          </span>
          <div className="flex gap-1.5">
            {t.questions.map((item, i) => (
              <span
                key={item.id}
                className={`h-2 w-6 rounded-full ${
                  i < currentIdx
                    ? 'bg-emerald-500'
                    : i === currentIdx
                      ? 'bg-amber-400'
                      : 'bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>

        <h3 className="text-base font-bold leading-relaxed text-slate-100 sm:text-lg">
          {q.question}
        </h3>

        <div className="mt-5 space-y-3">
          {q.options.map((opt, idx) => {
            const isChosen = selectedIdx === idx;
            const isCorrect = idx === q.correctIndex;
            let style =
              'border-slate-700 bg-slate-950/70 text-slate-200 hover:border-amber-500/60';
            if (selectedIdx !== null) {
              if (isCorrect) {
                style = 'border-emerald-500 bg-emerald-500/15 text-emerald-200';
              } else if (isChosen) {
                style = 'border-rose-500 bg-rose-500/15 text-rose-200';
              } else {
                style = 'border-slate-800 bg-slate-950/40 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={selectedIdx !== null}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm transition ${style}`}
              >
                <span>{opt}</span>
                {selectedIdx !== null && isCorrect && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                )}
                {selectedIdx !== null && isChosen && !isCorrect && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {selectedIdx !== null && (
          <div className="mt-5 space-y-4">
            <div
              className={`rounded-xl border p-4 text-xs leading-relaxed sm:text-sm ${
                selectedIdx === q.correctIndex
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              <p className="font-bold">
                {selectedIdx === q.correctIndex ? t.correctLabel : t.wrongLabel}
              </p>
              <p className="mt-1 text-slate-200">{q.explanation}</p>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                {currentIdx < t.questions.length - 1 ? t.nextBtn : t.finishBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
