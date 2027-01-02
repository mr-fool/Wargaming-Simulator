export interface DemoBattle {
  id: string;
  title: string;
  domainTags: string[];
  summary: string;
  durationSeconds: number;
  scale: string;
  fixturePath: string;
  replayPath: string | null;
}

export const DEMO_BATTLES: DemoBattle[] = [
  {
    id: "iron_corridor",
    title: "Air/Ground SEAD & Swarm Breach",
    domainTags: ["air", "ground", "SEAD", "swarm"],
    summary: "A fighter and drone package pushes through a layered radar and SAM corridor.",
    durationSeconds: 2400,
    scale: "9 aircraft / drones · 5 radar / SAM units",
    fixturePath: "/demos/iron_corridor.json",
    replayPath: null,
  },
  {
    id: "orbital_watch",
    title: "Contested LEO ISR & Shadowing",
    domainTags: ["space", "ISR", "conjunction"],
    summary: "A multi-orbit watch network hands off detections as a shadowing craft maneuvers.",
    durationSeconds: 7200,
    scale: "8 orbital objects · 4 ground sensor sites",
    fixturePath: "/demos/orbital_watch.json",
    replayPath: null,
  },
  {
    id: "kessler_grid",
    title: "Orbital Denial & Debris Cascade",
    domainTags: ["space", "debris", "high-inclination"],
    summary: "Crossing high-inclination tracks pressure a protected station-keeping network.",
    durationSeconds: 10800,
    scale: "7 orbital objects · 3 high-inclination planes",
    fixturePath: "/demos/kessler_grid.json",
    replayPath: null,
  },
  {
    id: "black_sky_jam",
    title: "EW Corridor & Stand-Off Strike",
    domainTags: ["air", "ground", "EW", "stand-off"],
    summary: "Jammer and escort aircraft mask coastal sensors before a long-range strike.",
    durationSeconds: 2400,
    scale: "7 aircraft · 4 coastal sensor / SAM units",
    fixturePath: "/demos/black_sky_jam.json",
    replayPath: null,
  },
  {
    id: "triad_convergence",
    title: "Multi-Domain Escalation",
    domainTags: ["air", "ground", "space", "escalation"],
    summary: "Air, ground, and overhead assets converge on one objective as the balance turns.",
    durationSeconds: 2400,
    scale: "8 aircraft · 2 ground sites · 3 overhead satellites",
    fixturePath: "/demos/triad_convergence.json",
    replayPath: null,
  },
];
