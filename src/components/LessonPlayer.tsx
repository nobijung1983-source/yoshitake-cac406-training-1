import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Subtitles,
  CheckCircle2,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { useNarrator } from '../hooks/useNarrator';
import { LessonCanvas } from './LessonCanvas';

interface LessonPlayerProps {
  language: Language;
  onGoToSimulator: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

function estimateSpeechDuration(script: string, lang: Language, rate: number): number {
  const charsPerSec = lang === 'th' ? 12.2 : 6.2;
  return Math.max(8, Math.ceil(script.length / (charsPerSec * rate)));
}

export function LessonPlayer({ language, onGoToSimulator }: LessonPlayerProps) {
  const t = TRANSLATIONS[language].lesson;
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [rate, setRate] = useState(0.92);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [measuredDurations, setMeasuredDurations] = useState<Record<string, number>>({});

  const chapter = t.chapters[chapterIdx];
  const durationKey = `${language}_${chapter.id}_${rate}`;
  const effectiveDuration =
    measuredDurations[durationKey] ??
    (voiceEnabled
      ? estimateSpeechDuration(chapter.narrationScript, language, rate)
      : Math.round(chapter.durationSec / rate));

  const advanceToNextChapter = () => {
    setMeasuredDurations((prev) => ({
      ...prev,
      [durationKey]: Math.max(4, Math.round(elapsed)),
    }));
    setTimeout(() => {
      setChapterIdx((prevIdx) => {
        if (prevIdx < t.chapters.length - 1) {
          const nextIdx = prevIdx + 1;
          const nextChap = t.chapters[nextIdx];
          setElapsed(0);
          speak(nextChap.narrationScript, nextChap.audioUrl);
          return nextIdx;
        }
        setIsPlaying(false);
        return prevIdx;
      });
    }, 600);
  };

  const { speak, stop, isSpeaking } = useNarrator({
    language,
    enabled: voiceEnabled,
    rate,
    onChapterComplete: () => {
      if (isPlaying) {
        advanceToNextChapter();
      }
    },
  });

  // Stop speech when language changes or unmounts
  useEffect(() => {
    stop();
    setIsPlaying(false);
    setElapsed(0);
  }, [language, stop]);

  // Real-time wall-clock timer (accurate 1:1 seconds)
  useEffect(() => {
    if (!isPlaying) return;
    let lastTs = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setElapsed((prev) => {
        const next = prev + dt;
        if (!voiceEnabled && next >= effectiveDuration) {
          if (chapterIdx < t.chapters.length - 1) {
            setChapterIdx((i) => i + 1);
            return 0;
          } else {
            setIsPlaying(false);
            return effectiveDuration;
          }
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, effectiveDuration, chapterIdx, t.chapters, voiceEnabled]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stop();
    } else {
      if (elapsed >= displayDuration) {
        setElapsed(0);
      }
      setIsPlaying(true);
      speak(chapter.narrationScript, chapter.audioUrl);
    }
  };

  const handleSelectChapter = (idx: number) => {
    stop();
    setChapterIdx(idx);
    setElapsed(0);
    if (isPlaying) {
      const target = t.chapters[idx];
      speak(target.narrationScript, target.audioUrl);
    }
  };

  const handleRestart = () => {
    stop();
    setElapsed(0);
    setIsPlaying(true);
    speak(chapter.narrationScript, chapter.audioUrl);
  };

  const displayDuration = Math.max(effectiveDuration, Math.ceil(elapsed));
  const remaining = Math.max(0, displayDuration - elapsed);
  const progress = Math.min(1, elapsed / displayDuration);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-amber-400 sm:text-2xl">{t.headerTitle}</h2>
          <p className="mt-1 text-sm text-slate-300">{t.headerDesc}</p>
        </div>
        <button
          onClick={() => {
            stop();
            setIsPlaying(false);
            onGoToSimulator();
          }}
          className="shrink-0 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
        >
          {t.goToSimulator}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Video Player Stage */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="relative aspect-[16/9] w-full bg-slate-950">
              <LessonCanvas
                scene={chapter.scene}
                progress={progress}
                isPlaying={isPlaying}
                language={language}
              />

              {/* Top-left chapter badge */}
              <div className="absolute left-3 top-3 rounded-lg bg-slate-950/80 px-3 py-1.5 backdrop-blur-sm border border-slate-700/70">
                <p className="text-xs font-semibold text-amber-400">{chapter.title}</p>
              </div>

              {/* Speaking indicator */}
              {isSpeaking && (
                <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-500/40">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  TTS
                </div>
              )}

              {/* Subtitles overlay */}
              {showSubtitles && (
                <div className="absolute inset-x-4 bottom-3 rounded-xl bg-slate-950/85 px-4 py-2.5 text-center backdrop-blur-md border border-slate-700/60">
                  <p className="text-xs leading-relaxed text-slate-100 sm:text-sm">
                    {chapter.narrationScript}
                  </p>
                </div>
              )}
            </div>

            {/* Scrubber & Controls */}
            <div className="space-y-3 border-t border-slate-800 bg-slate-900/95 p-4">
              {/* Timeline bar */}
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-slate-300">
                  {formatTime(elapsed)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={displayDuration}
                  step={0.1}
                  value={Math.min(displayDuration, elapsed)}
                  onChange={(e) => setElapsed(Number(e.target.value))}
                  className="foundry-slider flex-1"
                />
                <span className="font-mono text-xs text-slate-400">
                  -{formatTime(remaining)}
                </span>
              </div>

              {/* Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTogglePlay}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {isPlaying ? t.pause : t.play}
                  </button>
                  <button
                    onClick={handleRestart}
                    title={t.restart}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleSelectChapter(Math.max(0, chapterIdx - 1))}
                    disabled={chapterIdx === 0}
                    title={t.prevChapter}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() =>
                      handleSelectChapter(Math.min(t.chapters.length - 1, chapterIdx + 1))
                    }
                    disabled={chapterIdx === t.chapters.length - 1}
                    title={t.nextChapter}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      const next = !voiceEnabled;
                      setVoiceEnabled(next);
                      if (!next) stop();
                    }}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      voiceEnabled
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-slate-700 bg-slate-800 text-slate-400'
                    }`}
                  >
                    {voiceEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    {voiceEnabled ? t.voiceOn : t.voiceOff}
                  </button>

                  <button
                    onClick={() => setShowSubtitles((s) => !s)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      showSubtitles
                        ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                        : 'border-slate-700 bg-slate-800 text-slate-400'
                    }`}
                  >
                    <Subtitles className="h-3.5 w-3.5" />
                    {showSubtitles ? t.subtitlesOn : t.subtitlesOff}
                  </button>

                  <select
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    aria-label={t.speed}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-200"
                  >
                    <option value={0.8}>0.8x (ช้า/ชัด)</option>
                    <option value={0.92}>0.92x (แนะนำ)</option>
                    <option value={1.05}>1.05x</option>
                    <option value={1.2}>1.2x</option>
                  </select>
                </div>
              </div>
              <p className="text-xs text-slate-400">{t.ttsNote}</p>
            </div>
          </div>
        </div>

        {/* Chapters & Key Points Sidebar */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
              {t.chaptersLabel}
            </h3>
            <div className="space-y-2">
              {t.chapters.map((ch, idx) => {
                const active = idx === chapterIdx;
                return (
                  <button
                    key={ch.id}
                    onClick={() => handleSelectChapter(idx)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-amber-500 bg-amber-500/10 text-amber-200'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{ch.title}</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        ~{estimateSpeechDuration(ch.narrationScript, language, rate)}s
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{ch.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <h3 className="mb-3 text-sm font-semibold text-amber-400">{t.keyTakeaways}</h3>
            <ul className="space-y-2.5">
              {chapter.keyPoints.map((kp, i) => (
                <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{kp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
