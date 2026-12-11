import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Thermometer,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Award,
  Sparkles,
  Layers,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { PART_LIST, PartId, YOSHITAKE_PARTS } from '../simulation/parts';
import { drawWorkshopCanvas } from '../simulation/moldRenderer';
import {
  createInitialSimState,
  evaluateInspection,
  SimState,
  stepPouringSimulation,
} from '../simulation/physics';

interface PouringGameProps {
  language: Language;
  onGoToQuiz: () => void;
}

export function PouringGame({ language, onGoToQuiz }: PouringGameProps) {
  const t = TRANSLATIONS[language].sim;
  const [sim, setSim] = useState<SimState>(() => createInitialSimState('gd30', 1160));
  const [isAutoDemo, setIsAutoDemo] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isSkimmingRef = useRef(false);

  const selectedPart = YOSHITAKE_PARTS[sim.partId];

  // Keyboard shortcuts for ladle height (Up/Down) and tilt (Left/Right)
  useEffect(() => {
    if (sim.phase !== 'workshop') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSim((s) => ({ ...s, ladleHeight: Math.min(100, s.ladleHeight + 5) }));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSim((s) => ({ ...s, ladleHeight: Math.max(0, s.ladleHeight - 5) }));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSim((s) => ({ ...s, tiltAngle: Math.min(75, s.tiltAngle + 4) }));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSim((s) => ({ ...s, tiltAngle: Math.max(0, s.tiltAngle - 4) }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sim.phase]);

  // Physics loop during unified workshop phase
  useEffect(() => {
    if (sim.phase !== 'workshop') return;
    let last = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setSim((prev) => stepPouringSimulation(prev, dt));
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [sim.phase]);

  // Auto-Demo scripted ideal pouring sequence
  useEffect(() => {
    if (!isAutoDemo) return;
    if (sim.phase === 'inspection') {
      setIsAutoDemo(false);
      return;
    }

    const startTime = performance.now();
    const timer = window.setInterval(() => {
      const sec = (performance.now() - startTime) / 1000;
      setSim((prev) => {
        if (prev.phase !== 'workshop') return prev;
        if (sec < 0.6) {
          return { ...prev, preheated: true, temperature: 1160 };
        }
        if (sec < 1.6) {
          return { ...prev, preheated: true, slagRemaining: Math.max(0, prev.slagRemaining - 15) };
        }
        if (sec < 2.2) {
          return {
            ...prev,
            slagRemaining: 0,
            ladleHeight: Math.max(15, prev.ladleHeight - 2),
          };
        }
        // Fill basin briskly to 45% first, then hold equilibrium at 65–82%
        const targetTilt =
          prev.basinLevel < 45
            ? 42
            : prev.basinLevel > 82
              ? 24
              : prev.basinLevel < 65
                ? 36
                : 29;
        const nextTilt =
          prev.tiltAngle < targetTilt
            ? Math.min(targetTilt, prev.tiltAngle + 6)
            : Math.max(targetTilt, prev.tiltAngle - 3);
        return {
          ...prev,
          slagRemaining: 0,
          ladleHeight: 15,
          tiltAngle: nextTilt,
        };
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [isAutoDemo, sim.phase]);

  const startAutoDemo = () => {
    setSim(createInitialSimState(sim.partId, 1160));
    setIsAutoDemo(true);
  };

  // Draw 2D X-Ray Workshop Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawWorkshopCanvas(ctx, canvas.width, canvas.height, sim, language);
  }, [sim, language]);

  const handleSkimPointer = () => {
    if (sim.phase !== 'workshop' || sim.hasStartedPour) return;
    setSim((s) => ({ ...s, slagRemaining: Math.max(0, s.slagRemaining - 8) }));
  };

  const handlePartChange = (partId: PartId) => {
    setIsAutoDemo(false);
    setSim((s) => createInitialSimState(partId, s.temperature));
  };

  const inspection = useMemo(() => evaluateInspection(sim), [sim]);

  const tempStatus =
    sim.temperature > 1200
      ? { text: t.tempStatusHigh, color: 'text-rose-400' }
      : sim.temperature < 1120
        ? { text: t.tempStatusLow, color: 'text-sky-400' }
        : { text: t.tempStatusIdeal, color: 'text-emerald-400' };

  const heightBadge =
    sim.ladleHeight <= 25
      ? { text: t.heightLow, color: 'text-emerald-400' }
      : sim.ladleHeight <= 48
        ? { text: t.heightIdeal, color: 'text-amber-300' }
        : { text: t.heightHigh, color: 'text-rose-400' };

  const alertIsGood =
    sim.alertKey === 'readyToPour' ||
    sim.alertKey === 'goodPour' ||
    sim.alertKey === 'complete';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-amber-400 sm:text-2xl">{t.headerTitle}</h2>
          <p className="mt-1 text-sm text-slate-300">{t.headerDesc}</p>
        </div>
        <button
          onClick={() => {
            setIsAutoDemo(false);
            setSim(createInitialSimState(sim.partId, 1160));
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
        >
          <RotateCcw className="h-4 w-4" />
          {t.resetBtn}
        </button>
      </div>

      {/* Part Selector Bar (3 Real Yoshitake CAC406 Parts) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <Layers className="h-4 w-4 text-amber-400" />
          <span>{t.partSelectLabel}</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {PART_LIST.map((p) => {
            const active = sim.partId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handlePartChange(p.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-amber-500 bg-amber-500/15'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-amber-300">{p.code}</span>
                  <span className="font-mono text-[11px] text-slate-400">{p.dimensionsLabel}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-100">
                  {language === 'th' ? p.nameTh : p.nameJp}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {language === 'th' ? p.wallNoteTh : p.wallNoteJp}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left/Center: Unified 2D X-Ray Workshop Canvas */}
        <div className="lg:col-span-2 space-y-3">
          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
            <canvas
              ref={canvasRef}
              width={860}
              height={480}
              onPointerDown={() => {
                isSkimmingRef.current = true;
                handleSkimPointer();
              }}
              onPointerMove={() => {
                if (isSkimmingRef.current) handleSkimPointer();
              }}
              onPointerUp={() => {
                isSkimmingRef.current = false;
              }}
              onPointerLeave={() => {
                isSkimmingRef.current = false;
              }}
              className="h-auto w-full cursor-crosshair"
            />

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-slate-900/70 px-4 py-2 text-[11px] text-slate-300">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-[#451a03] border border-[#92400e]" />
                  {t.greenSandLegend}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-[#d6b48a] border border-[#92400e]" />
                  {t.resinCoreLegend}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-slate-500 border border-slate-300" />
                  {t.ceramicFilterLegend}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-amber-500" />
                  {t.moltenLegend}
                </span>
              </div>
              <span className="text-slate-400">
                {language === 'th' ? selectedPart.coreNoteTh : selectedPart.coreNoteJp}
              </span>
            </div>

            {/* Live Alert Banner */}
            {sim.phase === 'workshop' && (
              <div
                className={`mx-4 my-3 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold sm:text-sm ${
                  alertIsGood
                    ? sim.hasStartedPour
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-sky-500/40 bg-sky-500/10 text-sky-200'
                    : 'border-rose-500/50 bg-rose-500/20 text-rose-200 animate-pulse'
                }`}
              >
                {alertIsGood ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                )}
                <span>{t.alerts[sim.alertKey]}</span>
              </div>
            )}
          </div>

          {/* Live HUD Meters */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <HudCard
              label={t.hudTemp}
              value={`${Math.round(sim.temperature)} °C`}
              highlight={
                sim.temperature >= 1120 && sim.temperature <= 1200
                  ? 'text-emerald-400'
                  : 'text-rose-400'
              }
            />
            <HudCard
              label={t.hudFill}
              value={`${Math.round(sim.cavityFill)}%`}
              highlight="text-amber-400"
            />
            <HudCard
              label={t.hudBasin}
              value={`${Math.min(100, Math.round(sim.basinLevel))}%`}
              highlight={sim.basinLevel >= 30 ? 'text-emerald-400' : 'text-amber-300'}
            />
            <HudCard
              label={t.hudTurbulence}
              value={`${Math.round(sim.turbulence)}%`}
              highlight={sim.turbulence < 30 ? 'text-emerald-400' : 'text-rose-400'}
            />
            <HudCard
              label={t.hudSlag}
              value={`${Math.round(sim.slagRemaining)}%`}
              highlight={sim.slagRemaining <= 10 ? 'text-emerald-400' : 'text-rose-400'}
            />
          </div>
        </div>

        {/* Right: Unified Prep + Pouring Controls OR Inspection Report */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-4">
          {sim.phase === 'workshop' ? (
            <>
              {isAutoDemo && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2.5 text-xs font-semibold text-amber-200">
                  <span>{t.inspection.demoRunning}</span>
                  <button
                    onClick={() => setIsAutoDemo(false)}
                    className="shrink-0 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
                  >
                    {t.inspection.stopDemoBtn}
                  </button>
                </div>
              )}
              {/* Prep Controls (Disabled once pour starts) */}
              <div className="space-y-3">
                {/* 1. Preheat */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{t.preheatLabel}</p>
                    <p
                      className={`text-[11px] ${
                        sim.preheated ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {sim.preheated ? t.preheatDone : t.preheatWarn}
                    </p>
                  </div>
                  <button
                    disabled={sim.hasStartedPour}
                    onClick={() => setSim((s) => ({ ...s, preheated: !s.preheated }))}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
                      sim.preheated
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-orange-500 text-slate-950 hover:bg-orange-400'
                    }`}
                  >
                    <Flame className="mr-1 inline h-3.5 w-3.5" />
                    {sim.preheated ? 'OK' : 'Preheat'}
                  </button>
                </div>

                {/* 2. Skim Slag */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{t.skimLabel}</p>
                    <p className="font-mono text-[11px] text-amber-300">
                      {t.skimRemaining}: {sim.slagRemaining}%
                    </p>
                  </div>
                  <button
                    disabled={sim.hasStartedPour || sim.slagRemaining === 0}
                    onClick={() =>
                      setSim((s) => ({ ...s, slagRemaining: Math.max(0, s.slagRemaining - 25) }))
                    }
                    className="shrink-0 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-40"
                  >
                    <Sparkles className="mr-1 inline h-3.5 w-3.5" />
                    Skim
                  </button>
                </div>

                {/* 3. Temperature Selector */}
                <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 font-semibold text-slate-200">
                      <Thermometer className="h-3.5 w-3.5 text-amber-400" />
                      {t.tempLabel}
                    </span>
                    <span className="font-mono font-bold text-slate-100">
                      {Math.round(sim.temperature)} °C
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1050}
                    max={1270}
                    step={5}
                    disabled={sim.hasStartedPour}
                    value={Math.round(sim.temperature)}
                    onChange={(e) =>
                      setSim((s) => ({ ...s, temperature: Number(e.target.value) }))
                    }
                    className="foundry-slider w-full disabled:opacity-40"
                  />
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={tempStatus.color}>{tempStatus.text}</span>
                    <span className="text-slate-500">1,120–1,200 °C</span>
                  </div>
                </div>
              </div>

              {/* Pouring Controls (Always ready right below!) */}
              <div className="space-y-3 border-t border-slate-800 pt-3">
                <h3 className="text-xs font-bold uppercase tracking-wide text-amber-400">
                  {t.controlsTitle}
                </h3>

                {/* Ladle Height */}
                <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{t.ladleHeightLabel}</span>
                    <span className={`font-semibold ${heightBadge.color}`}>{heightBadge.text}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sim.ladleHeight}
                    onChange={(e) =>
                      setSim((s) => ({ ...s, ladleHeight: Number(e.target.value) }))
                    }
                    className="foundry-slider w-full"
                  />
                </div>

                {/* Tilt Angle */}
                <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{t.tiltAngleLabel}</span>
                    <span className="font-mono font-bold text-amber-400">{sim.tiltAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={75}
                    value={sim.tiltAngle}
                    onChange={(e) =>
                      setSim((s) => ({ ...s, tiltAngle: Number(e.target.value) }))
                    }
                    className="foundry-slider w-full"
                  />
                  <p className="text-[11px] leading-relaxed text-slate-400">{t.tiltHint}</p>
                </div>
              </div>
            </>
          ) : (
            /* Inspection Report */
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-400">
                <Award className="h-5 w-5" />
                <h3 className="text-sm font-bold">{t.inspection.title}</h3>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-center">
                <p className="text-xs text-slate-400">
                  {selectedPart.code} — {t.inspection.scoreLabel}
                </p>
                <p
                  className={`mt-1 font-mono text-4xl font-bold ${
                    inspection.passed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {inspection.score}%
                </p>
                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                    inspection.passed
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {inspection.passed ? t.inspection.passBadge : t.inspection.failBadge}
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {t.inspection.defectsTitle}
                </h4>
                {inspection.uniqueDefects.length === 0 ? (
                  <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs leading-relaxed text-emerald-200">
                    {t.inspection.noDefects}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {inspection.uniqueDefects.map((dt) => (
                      <div
                        key={dt}
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3"
                      >
                        <p className="text-xs font-bold text-rose-300">
                          {t.inspection.defectNames[dt]}
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          {t.inspection.defectDetails[dt]}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={startAutoDemo}
                  className="w-full rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  {t.inspection.autoDemoBtn}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSim(createInitialSimState(sim.partId, 1160))}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    {t.inspection.retryBtn}
                  </button>
                  <button
                    onClick={onGoToQuiz}
                    className="rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                  >
                    {t.inspection.goToQuizBtn}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function HudCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5">
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className={`mt-0.5 font-mono text-base font-bold ${highlight}`}>{value}</p>
    </div>
  );
}
