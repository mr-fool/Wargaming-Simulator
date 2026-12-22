import {
  runEngagement,
  type EngagementUnitSpec,
  type EngagementResult,
} from "./engagementSim";

export const DEFAULT_AIR_TERRAIN = {
  hills: [
    { x: 170, y: 150, height_km: 1.8, radius_km: 14 },
    { x: 175, y: 55, height_km: 1.5, radius_km: 12 },
    { x: 115, y: 100, height_km: 1.0, radius_km: 10 },
  ],
};

export const DEFAULT_AIR_UNITS: EngagementUnitSpec[] = [
  // Blue air
  { name: "Hawk1", side: "blue", kind: "fighter", icon: "fighter", domain: "air", comms_km: 150, mobile: true, x: 20, y: 130, alt: 8, headingDeg: 0, speedKms: 0.28, armed: true, rangeKm: 90 },
  { name: "Hawk2", side: "blue", kind: "fighter", icon: "fighter", domain: "air", comms_km: 150, mobile: true, x: 20, y: 120, alt: 8, headingDeg: 0, speedKms: 0.28, armed: true, rangeKm: 90 },
  { name: "Hawk3", side: "blue", kind: "fighter", icon: "fighter", domain: "air", comms_km: 150, mobile: true, x: 20, y: 70, alt: 8, headingDeg: 0, speedKms: 0.26, armed: true, rangeKm: 90 },
  { name: "Hawk4", side: "blue", kind: "fighter", icon: "fighter", domain: "air", comms_km: 150, mobile: true, x: 20, y: 60, alt: 8, headingDeg: 0, speedKms: 0.26, armed: true, rangeKm: 90 },
  { name: "Owl", side: "blue", kind: "scout", icon: "scout", domain: "air", comms_km: 250, mobile: true, x: 15, y: 100, alt: 10, headingDeg: 0, speedKms: 0.30, armed: false },
  { name: "Crow", side: "blue", kind: "jammer", icon: "jammer", domain: "air", comms_km: 200, mobile: true, x: 15, y: 90, alt: 9, headingDeg: 0, speedKms: 0.22, armed: false },
  { name: "Wasp1", side: "blue", kind: "drone", icon: "drone", domain: "air", comms_km: 150, mobile: true, x: 40, y: 150, alt: 0.5, headingDeg: 0, speedKms: 0.15, armed: false },
  { name: "Wasp2", side: "blue", kind: "drone", icon: "drone", domain: "air", comms_km: 150, mobile: true, x: 40, y: 140, alt: 0.5, headingDeg: 0, speedKms: 0.15, armed: false },
  { name: "Wasp3", side: "blue", kind: "drone", icon: "drone", domain: "air", comms_km: 150, mobile: true, x: 40, y: 50, alt: 0.5, headingDeg: 0, speedKms: 0.15, armed: false },
  { name: "Wasp4", side: "blue", kind: "drone", icon: "drone", domain: "air", comms_km: 150, mobile: true, x: 40, y: 95, alt: 0.5, headingDeg: 0, speedKms: 0.15, armed: false },

  // Red air
  { name: "Viper1", side: "red", kind: "fighter", icon: "fighter", domain: "air", comms_km: 150, mobile: true, x: 280, y: 140, alt: 8, headingDeg: 180, speedKms: 0.28, armed: true, rangeKm: 90 },
  { name: "Viper2", side: "red", kind: "fighter", icon: "fighter", domain: "air", comms_km: 150, mobile: true, x: 280, y: 100, alt: 8, headingDeg: 180, speedKms: 0.28, armed: true, rangeKm: 90 },
  { name: "Viper3", side: "red", kind: "fighter", icon: "fighter", domain: "air", comms_km: 150, mobile: true, x: 280, y: 50, alt: 8, headingDeg: 180, speedKms: 0.26, armed: true, rangeKm: 90 },

  // Red ground
  { name: "Watch", side: "red", kind: "radar", icon: "radar", domain: "ground", comms_km: 200, mobile: false, x: 250, y: 100, alt: 0, headingDeg: 0, speedKms: 0, armed: false },
  { name: "Fang1", side: "red", kind: "launcher", icon: "launcher", domain: "ground", comms_km: 200, mobile: false, x: 225, y: 130, alt: 0, headingDeg: 0, speedKms: 0, armed: true, rangeKm: 100 },
  { name: "Fang2", side: "red", kind: "launcher", icon: "launcher", domain: "ground", comms_km: 200, mobile: false, x: 225, y: 65, alt: 0, headingDeg: 0, speedKms: 0, armed: true, rangeKm: 100 },
];

export interface DefaultAirDemo extends EngagementResult {
  terrain: typeof DEFAULT_AIR_TERRAIN;
}

export function buildDefaultAirDemo(maxEnd?: number): DefaultAirDemo {
  const res = runEngagement(DEFAULT_AIR_UNITS, {
    maxEnd: typeof maxEnd === "number" ? maxEnd : 2308,
  });
  return {
    ...res,
    terrain: DEFAULT_AIR_TERRAIN,
  };
}