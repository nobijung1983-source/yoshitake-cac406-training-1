import { PartId, YOSHITAKE_PARTS } from './parts';

export type SimPhase = 'workshop' | 'inspection';

export type DefectType = 'dross' | 'gas' | 'coldShut' | 'erosion' | 'overflow';

export type AlertKey =
  | 'readyToPour'
  | 'goodPour'
  | 'tooHigh'
  | 'basinEmpty'
  | 'tooFast'
  | 'interrupted'
  | 'slagEntering'
  | 'noPreheat'
  | 'tempTooHigh'
  | 'tempTooLow'
  | 'complete';

export interface DefectMarker {
  type: DefectType;
  /** Normalized 0..1 within valve body cavity */
  nx: number;
  ny: number;
  size: number;
}

export interface SimState {
  phase: SimPhase;
  partId: PartId;
  preheated: boolean;
  slagRemaining: number; // 0..100
  temperature: number; // °C (user-selectable before pouring)
  ladleHeight: number; // 0 (close/ideal) .. 100 (very high)
  tiltAngle: number; // 0..75 degrees
  cavityFill: number; // 0..100%
  basinLevel: number; // 0..100%
  wellLevel: number; // 0..100% (Sprue well / sump below ceramic filter)
  filterSlagTrapped: number; // 0..100%
  turbulence: number; // 0..100%
  ladleMetal: number; // 100..0%
  hasStartedPour: boolean;
  interruptedTicks: number;
  defects: DefectMarker[];
  alertKey: AlertKey;
}

export function createInitialSimState(partId: PartId = 'gd30', temperature = 1160): SimState {
  return {
    phase: 'workshop',
    partId,
    preheated: false,
    slagRemaining: 100,
    temperature,
    ladleHeight: 20,
    tiltAngle: 0,
    cavityFill: 0,
    basinLevel: 0,
    wellLevel: 0,
    filterSlagTrapped: 0,
    turbulence: 0,
    ladleMetal: 100,
    hasStartedPour: false,
    interruptedTicks: 0,
    defects: [],
    alertKey: 'readyToPour',
  };
}

function addDefect(
  defects: DefectMarker[],
  type: DefectType,
  fillPct: number,
  maxCount = 8
): DefectMarker[] {
  const existing = defects.filter((d) => d.type === type).length;
  if (existing >= maxCount) return defects;
  const nx = 0.14 + ((existing * 0.23 + fillPct * 0.007) % 0.72);
  const ny = Math.max(0.14, Math.min(0.86, 1 - fillPct / 100 + ((existing % 3) - 1) * 0.08));
  return [...defects, { type, nx, ny, size: type === 'coldShut' ? 14 : 6 + (existing % 4) * 2 }];
}

export function stepPouringSimulation(state: SimState, dt: number): SimState {
  if (state.phase !== 'workshop') return state;

  const isPouring = state.tiltAngle >= 12 && state.ladleMetal > 0;
  if (!isPouring && !state.hasStartedPour) {
    return state;
  }

  const part = YOSHITAKE_PARTS[state.partId];
  let {
    temperature,
    cavityFill,
    basinLevel,
    wellLevel,
    filterSlagTrapped,
    turbulence,
    ladleMetal,
    hasStartedPour,
    interruptedTicks,
    defects,
  } = state;

  // Thin-walled parts (AL-150) cool slightly faster during pouring
  const coolRate = state.partId === 'al150' ? 1.5 : 1.05;
  temperature = Math.max(1020, temperature - dt * coolRate);

  const pourRate = isPouring ? ((state.tiltAngle - 12) / 63) * 34 : 0;

  if (isPouring) {
    hasStartedPour = true;
    interruptedTicks = 0;
  } else if (hasStartedPour && cavityFill < 99) {
    interruptedTicks += dt;
  }

  const metalPoured = Math.min(ladleMetal, pourRate * dt);
  ladleMetal = Math.max(0, ladleMetal - metalPoured * 0.72);
  basinLevel = Math.min(115, basinLevel + metalPoured * 1.45);

  // Flow through Ceramic Foam Filter into Sprue Well (แอ่งพักด้านล่าง), then well up into angled runner -> cavity
  const filterClogFactor = filterSlagTrapped > 60 ? 0.68 : 1.0;
  const drainRate =
    basinLevel > 5 ? 12.5 * filterClogFactor * (temperature < 1100 ? 0.55 : 1.0) : 0;
  const drained = Math.min(basinLevel, drainRate * dt);
  basinLevel = Math.max(0, basinLevel - drained);

  if (drained > 0 && state.slagRemaining > 15) {
    filterSlagTrapped = Math.min(100, filterSlagTrapped + dt * (state.slagRemaining * 0.25));
  }

  // First fill the Sprue Well (แอ่งพักน้ำโลหะ) from bottom up
  wellLevel = Math.min(100, wellLevel + drained * 4.5);

  // Once wellLevel >= 40%, molten metal wells upward into the angled runner & valve cavity
  if (wellLevel >= 40) {
    cavityFill = Math.min(100, cavityFill + drained * 0.96);
  }

  const heightPenalty = state.ladleHeight > 45 ? (state.ladleHeight - 45) * 1.1 : 0;
  const speedPenalty = pourRate > 25 ? (pourRate - 25) * 2.2 : 0;
  // Ceramic foam filter + sprue well dampens turbulence by ~30%
  const targetTurb = isPouring
    ? Math.min(100, (heightPenalty + speedPenalty + 8) * 0.7)
    : Math.max(0, turbulence - dt * 25);
  turbulence = turbulence + (targetTurb - turbulence) * Math.min(1, dt * 4);

  let alertKey: AlertKey = 'goodPour';

  if (!state.preheated && isPouring && Math.random() < dt * 1.4 * part.sensitivity.gas) {
    defects = addDefect(defects, 'gas', cavityFill);
    alertKey = 'noPreheat';
  }

  if (temperature > 1220 && isPouring && Math.random() < dt * 1.2 * part.sensitivity.gas) {
    defects = addDefect(defects, 'gas', cavityFill);
    alertKey = 'tempTooHigh';
  } else if (
    temperature < 1100 &&
    cavityFill > 10 &&
    Math.random() < dt * 1.3 * part.sensitivity.coldShut
  ) {
    defects = addDefect(defects, 'coldShut', cavityFill);
    alertKey = 'tempTooLow';
  }

  if (state.slagRemaining > 25 && isPouring && Math.random() < dt * 1.4 * part.sensitivity.dross) {
    defects = addDefect(defects, 'dross', cavityFill);
    alertKey = 'slagEntering';
  }

  if (state.ladleHeight > 50 && isPouring) {
    if (Math.random() < dt * 1.5 * part.sensitivity.dross) {
      defects = addDefect(defects, 'dross', cavityFill);
      defects = addDefect(defects, 'gas', cavityFill);
    }
    alertKey = 'tooHigh';
  } else if (basinLevel > 102 && isPouring) {
    if (Math.random() < dt * 1.5 * part.sensitivity.erosion) {
      defects = addDefect(defects, 'overflow', cavityFill, 4);
      defects = addDefect(defects, 'erosion', cavityFill, 4);
    }
    alertKey = 'tooFast';
  } else if (hasStartedPour && cavityFill > 18 && basinLevel < 12 && cavityFill < 95) {
    if (Math.random() < dt * 1.4 * part.sensitivity.gas) {
      defects = addDefect(defects, 'gas', cavityFill);
    }
    alertKey = 'basinEmpty';
  } else if (interruptedTicks > 1.4 && cavityFill < 95) {
    if (Math.random() < dt * 1.3 * part.sensitivity.coldShut) {
      defects = addDefect(defects, 'coldShut', cavityFill);
    }
    alertKey = 'interrupted';
  }

  if (cavityFill >= 100) {
    return {
      ...state,
      phase: 'inspection',
      temperature,
      cavityFill: 100,
      basinLevel: Math.min(100, basinLevel),
      wellLevel: 100,
      filterSlagTrapped,
      turbulence,
      ladleMetal,
      hasStartedPour,
      interruptedTicks,
      defects,
      alertKey: 'complete',
    };
  }

  return {
    ...state,
    temperature,
    cavityFill,
    basinLevel,
    wellLevel,
    filterSlagTrapped,
    turbulence,
    ladleMetal,
    hasStartedPour,
    interruptedTicks,
    defects,
    alertKey,
  };
}

export function evaluateInspection(state: SimState): {
  score: number;
  passed: boolean;
  uniqueDefects: DefectType[];
} {
  const counts: Record<DefectType, number> = {
    dross: 0,
    gas: 0,
    coldShut: 0,
    erosion: 0,
    overflow: 0,
  };

  state.defects.forEach((d) => {
    counts[d.type] += 1;
  });

  const uniqueDefects = (Object.keys(counts) as DefectType[]).filter((k) => counts[k] > 0);
  const penalty =
    counts.dross * 8 +
    counts.gas * 7 +
    counts.coldShut * 10 +
    counts.erosion * 9 +
    counts.overflow * 10;

  const score = Math.max(0, Math.min(100, 100 - penalty));
  const passed = score >= 80 && uniqueDefects.length <= 1;

  return { score, passed, uniqueDefects };
}
