import { useState } from 'react';
import { Flame, Film, Gamepad2, ClipboardCheck, Languages } from 'lucide-react';
import { Language, TRANSLATIONS } from './i18n/translations';
import { LessonPlayer } from './components/LessonPlayer';
import { PouringGame } from './components/PouringGame';
import { QuizModule } from './components/QuizModule';

type Tab = 'lesson' | 'simulator' | 'quiz';

export function App() {
  const [language, setLanguage] = useState<Language>('th');
  const [activeTab, setActiveTab] = useState<Tab>('lesson');

  const t = TRANSLATIONS[language];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Industrial Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-300">{t.brand.company}</span>
                <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 border border-amber-500/30">
                  {t.brand.lineBadge}
                </span>
              </div>
              <h1 className="text-sm font-bold text-slate-100 sm:text-base">{t.brand.title}</h1>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {/* Navigation Tabs */}
            <nav className="flex rounded-xl border border-slate-800 bg-slate-900 p-1">
              <button
                onClick={() => setActiveTab('lesson')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  activeTab === 'lesson'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Film className="h-4 w-4" />
                {t.nav.lesson}
              </button>
              <button
                onClick={() => setActiveTab('simulator')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  activeTab === 'simulator'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Gamepad2 className="h-4 w-4" />
                {t.nav.simulator}
              </button>
              <button
                onClick={() => setActiveTab('quiz')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  activeTab === 'quiz'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <ClipboardCheck className="h-4 w-4" />
                {t.nav.quiz}
              </button>
            </nav>

            {/* TH / JP Language Switcher */}
            <button
              onClick={() => setLanguage((l) => (l === 'th' ? 'jp' : 'th'))}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 transition hover:border-amber-500 hover:text-amber-300"
              title="Switch Language (TH / JP)"
            >
              <Languages className="h-4 w-4 text-amber-400" />
              <span>{language === 'th' ? '🇹🇭 TH / JP' : '🇯🇵 JP / TH'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'lesson' && (
          <LessonPlayer language={language} onGoToSimulator={() => setActiveTab('simulator')} />
        )}
        {activeTab === 'simulator' && (
          <PouringGame language={language} onGoToQuiz={() => setActiveTab('quiz')} />
        )}
        {activeTab === 'quiz' && <QuizModule language={language} />}
      </main>
    </div>
  );
}

export default App;
