/**
 * Deterministic air/ground engagement simulation used by the default demo.
 *
 * Behaviour:
 * - Units advance once toward the enemy until reaching standoff range.
 * - Units stop at standoff, face the target, and fire on cooldown.
 * - Kills are resolved after missile flight delay.
 * - Simulation stops immediately when one side has 0 alive units (or when
 *   neither side has armed units left), returning winner, losses, and trimmed
 *   frames/end time.
 */

export type Side = "blue" | "red";
export type Domain = "air" | "ground";

export interface EngagementUnitSpec {
  name: string;
  side: Side;
  kind: string;
  icon: string;
  domain: Domain;
  comms_km: number;
  mobile: boolean;

  // initial kinematics
  x: number;
  y: number;
  alt: number;
  headingDeg: number;
  speedKms: number;

  armed: boolean;
  rangeKm?: number;
}

export interface EngagementOptions {
  dt?: number;
  maxEnd?: number;
  detectRangeKm?: number;
}

export interface EngagementResult {
  platforms: Array<{
    name: string;
    side: Side;
    kind: string;
    icon: string;
    domain: Domain;
    comms_km: number;
    mobile: boolean;
  }>;
  frames: any[];
  events: any[];
  shots: any[];
  winner: Side | null;
  losses: Record<Side, number>;
  end: number;
}

interface RuntimeUnit extends EngagementUnitSpec {
  idx: number;
  x: number;
  y: number;
  headingDeg: number;
  alive: boolean;
  cooldown: number;
  target: number | null;
  rangeKm: number;
}

function chooseTarget(
  u: RuntimeUnit,
  units: RuntimeUnit[],
  doomed: Set<number>,
): number | null {
  let enemies = units.filter(
    (v) => v.alive && v.side !== u.side && !doomed.has(v.idx),
  );
  if (!enemies.length) return null;

  if (u.armed) {
    const armedAir = enemies.filter((e) => e.armed && e.domain === "air");
    if (armedAir.length) {
      enemies = armedAir;
    } else {
      const armed = enemies.filter((e) => e.armed);
      if (armed.length) enemies = armed;
      else {
        const air = enemies.filter((e) => e.domain === "air");
        if (air.length) enemies = air;
      }
    }
  } else {
    const air = enemies.filter((e) => e.domain === "air");
    if (air.length) enemies = air;
  }

  let best = enemies[0];
  let bestD = Infinity;
  for (const e of enemies) {
    const d = Math.hypot(e.x - u.x, e.y - u.y);
    if (d < bestD) {
      bestD = d;
      best = e;
    }
  }
  return best.idx;
}

export function runEngagement(
  specs: EngagementUnitSpec[],
  opts: EngagementOptions = {},
): EngagementResult {
  const DT = opts.dt ?? 10;
  const maxEnd = Math.max(60, opts.maxEnd ?? 2308);
  const detectRange = opts.detectRangeKm ?? 150;

  const units: RuntimeUnit[] = specs.map((s, idx) => ({
    ...s,
    idx,
    x: s.x,
    y: s.y,
    headingDeg: s.headingDeg,
    alive: true,
    cooldown: 0,
    target: null,
    rangeKm: s.rangeKm ?? (s.domain === "ground" ? 100 : 90),
  }));

  const doomed = new Set<number>();
  const pendingKills: { t: number; target: number; shooter: number }[] = [];
  const events: any[] = [];
  const shots: any[] = [];
  const detected = new Set<string>();
  const frames: any[] = [];

  let winner: Side | null = null;
  let simEnd = maxEnd;

  const emit = (t: number, kind: string, text: string) => {
    events.push([t, kind, text]);
  };

  const fire = (u: RuntimeUnit, tgt: RuntimeUnit, t: number, dist: number) => {
    u.cooldown = 60;
    emit(t, "FIRE", `${u.name} fires air missile at ${tgt.name}`);
    shots.push([t, +dist.toFixed(1), u.idx, tgt.idx, "kill"]);
    const delay = u.domain === "ground" ? 20 : 10;
    pendingKills.push({ t: t + delay, target: tgt.idx, shooter: u.idx });
    doomed.add(tgt.idx);
  };

  for (let t = 0; t <= maxEnd + 1e-6; t += DT) {
    // Resolve scheduled kills for this tick.
    for (let i = pendingKills.length - 1; i >= 0; i--) {
      const pk = pendingKills[i];
      if (pk.t <= t + 1e-6) {
        const target = units[pk.target];
        const shooter = units[pk.shooter];
        if (target && target.alive) {
          target.alive = false;
          emit(t, "KILL", `${shooter.name} destroys ${target.name}`);
        }
        doomed.delete(pk.target);
        pendingKills.splice(i, 1);
      }
    }

    // Advance / engage.
    for (const u of units) {
      if (!u.alive) continue;
      if (u.cooldown > 0) u.cooldown = Math.max(0, u.cooldown - DT);

      if (
        u.target == null ||
        !units[u.target]?.alive ||
        doomed.has(u.target)
      ) {
        u.target = chooseTarget(u, units, doomed);
      }

      if (u.target != null) {
        const tgt = units[u.target];
        const dx = tgt.x - u.x;
        const dy = tgt.y - u.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= detectRange) {
          const key = `${u.idx}->${tgt.idx}`;
          if (!detected.has(key)) {
            detected.add(key);
            emit(t, "DETECT", `${u.name} detects ${tgt.name}`);
          }
        }

        if (u.domain === "ground") {
          if (
            u.armed &&
            dist <= u.rangeKm &&
            u.cooldown <= 0 &&
            !doomed.has(tgt.idx)
          ) {
            fire(u, tgt, t, dist);
          }
        } else {
          u.headingDeg =
            ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;

          const standoff = u.armed ? u.rangeKm : 80;
          if (dist > standoff) {
            const step = u.speedKms * DT;
            const move = Math.min(step, Math.max(0, dist - standoff));
            if (move > 0) {
              const rad = (u.headingDeg * Math.PI) / 180;
              u.x += Math.cos(rad) * move;
              u.y += Math.sin(rad) * move;
            }
          } else if (
            u.armed &&
            u.cooldown <= 0 &&
            !doomed.has(tgt.idx)
          ) {
            fire(u, tgt, t, dist);
          }
        }
      }
    }

    // Record frame.
    const p = units.map((u) => {
      const alive = u.alive ? 1 : 0;
      const phase = u.alive ? (u.domain === "ground" ? 2 : 1) : 0;
      const sig = u.domain === "ground" ? -1 : 0.995;
      return [
        +u.x.toFixed(2),
        +u.y.toFixed(2),
        u.alt,
        +u.headingDeg.toFixed(1),
        alive,
        0,
        phase,
        sig,
      ];
    });

    frames.push({ t, p, d: [], s: [] });

    // Elimination / stalemate check (after pending kills applied at t).
    const blueAlive = units.filter((u) => u.alive && u.side === "blue").length;
    const redAlive = units.filter((u) => u.alive && u.side === "red").length;
    const blueArmed = units.filter((u) => u.alive && u.side === "blue" && u.armed).length;
    const redArmed = units.filter((u) => u.alive && u.side === "red" && u.armed).length;

    if (blueAlive === 0 || redAlive === 0) {
      winner = blueAlive === 0 && redAlive > 0 ? "red" : redAlive === 0 && blueAlive > 0 ? "blue" : null;
      simEnd = t;
      break;
    }

    // If no armed units remain on either side and no pending kills, stop.
    if (
      pendingKills.length === 0 &&
      blueArmed === 0 &&
      redArmed === 0
    ) {
      winner = null;
      simEnd = t;
      break;
    }
  }

  const losses: Record<Side, number> = { blue: 0, red: 0 };
  for (const u of units) {
    if (!u.alive) losses[u.side]++;
  }

  const platforms = specs.map((s) => ({
    name: s.name,
    side: s.side,
    kind: s.kind,
    icon: s.icon,
    domain: s.domain,
    comms_km: s.comms_km,
    mobile: s.mobile,
  }));

  return {
    platforms,
    frames,
    events,
    shots,
    winner,
    losses,
    end: simEnd,
  };
}