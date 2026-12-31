/**
 * Editor presets: the unit and satellite templates offered in the sidebar.
 *
 * These are notional gameplay values, NOT real systems — the numbers are
 * invented for play and match minisim's own convention. They describe what the
 * editor can create; the engine never reads this file.
 */
export const PRESETS = {
  // Air presets --------------------------------------------------------------
  "mig-29": {
    label: "MiG-29 Fulcrum",
    type: "air",
    kind: "fighter",
    template: {
      kind: "fighter",
      domain: "air",
      symbol: "f",
      icon: "fighter",
      max_speed: 0.28,            // km/s (~1000 km/h gameplay)
      hp: 1,
      comms_km: 150,
      altitude: 9,                // cruise altitude km
      climb_rate: 0.08,
      fuel: 1100,
      burn_per_km: 1.0,
      turnaround_s: 300,
      signature: 1.0,
      sensors: [
        { name: "nose radar", range_km: 70, fov_deg: 120, p_detect: 0.85, scan_s: 4, domains: ["air"] }
      ],
      weapons: [
        { name: "air missile", range_km: 35, speed_kms: 1.0, pk: 0.5, damage: 1, ammo: 4, reload_s: 8, domains: ["air"] },
        { name: "ground missile", range_km: 25, speed_kms: 0.3, pk: 0.7, damage: 2, ammo: 2, reload_s: 6, domains: ["ground"] }
      ],
      behaviors: ["engage", "orders", "retreat", "pursue", "hold"]
    },
    defaults: { speed_kms: 0.28, altitude_km: 9, heading_deg: 90 }
  },
  "f-16": {
    label: "F-16 Fighting Falcon",
    type: "air",
    kind: "fighter",
    template: {
      kind: "fighter", domain: "air", symbol: "f", icon: "fighter",
      max_speed: 0.30, hp: 1, comms_km: 160, altitude: 10, climb_rate: 0.09,
      fuel: 1200, burn_per_km: 0.9, turnaround_s: 300, signature: 0.9,
      sensors: [{ name: "nose radar", range_km: 80, fov_deg: 120, p_detect: 0.88, scan_s: 4, domains: ["air"] }],
      weapons: [
        { name: "air missile", range_km: 40, speed_kms: 1.0, pk: 0.55, damage: 1, ammo: 6, reload_s: 8, domains: ["air"] },
        { name: "ground missile", range_km: 28, speed_kms: 0.3, pk: 0.7, damage: 2, ammo: 2, reload_s: 6, domains: ["ground"] }
      ],
      behaviors: ["engage", "orders", "retreat", "pursue", "hold"]
    },
    defaults: { speed_kms: 0.30, altitude_km: 10, heading_deg: 90 }
  },
  "geran-4": {
    label: "Geran-4 (one-way attack drone)",
    type: "air",
    kind: "drone",
    template: {
      kind: "drone", domain: "air", symbol: "d", icon: "drone",
      max_speed: 0.06,             // slow, loitering
      hp: 1, expendable: true, signature: 0.45, comms_km: 80,
      altitude: 0.6, climb_rate: 0.02, fuel: 600, burn_per_km: 0.4,
      sensors: [{ name: "terminal seeker", range_km: 30, fov_deg: 90, p_detect: 0.7, scan_s: 5, domains: ["ground"] }],
      weapons: [],
      behaviors: ["one_way_attack", "orders", "patrol", "hold"]
    },
    defaults: { speed_kms: 0.06, altitude_km: 0.6, heading_deg: 270 }
  },
  "wasp": {
    label: "Wasp scout drone",
    type: "air",
    kind: "drone",
    template: {
      kind: "drone", domain: "air", symbol: "d", icon: "drone",
      max_speed: 0.05, hp: 1, expendable: true, signature: 0.5, comms_km: 100,
      altitude: 0.5, climb_rate: 0.02, fuel: 500, burn_per_km: 0.3,
      sensors: [{ name: "eo camera", range_km: 25, fov_deg: 90, p_detect: 0.75, scan_s: 5, domains: ["ground"] }],
      weapons: [],
      behaviors: ["patrol", "orders", "hold"]
    },
    defaults: { speed_kms: 0.05, altitude_km: 0.5, heading_deg: 90 }
  },
  "scout": {
    label: "High-altitude scout",
    type: "air",
    kind: "scout",
    template: {
      kind: "scout", domain: "air", symbol: "s", icon: "scout",
      max_speed: 0.15, hp: 1, signature: 1.3, comms_km: 250,
      altitude: 10, climb_rate: 0.04, fuel: 1200, burn_per_km: 1.0, turnaround_s: 300,
      sensors: [{ name: "wide radar", range_km: 140, p_detect: 0.9, scan_s: 6, domains: ["air", "ground"] }],
      behaviors: ["orders", "retreat", "patrol", "hold"]
    },
    defaults: { speed_kms: 0.15, altitude_km: 10, heading_deg: 90 }
  },
  "crow": {
    label: "Crow jammer aircraft",
    type: "air",
    kind: "jammer",
    template: {
      kind: "jammer", domain: "air", symbol: "j", icon: "jammer",
      max_speed: 0.12, hp: 1, comms_km: 200, altitude: 7, climb_rate: 0.04,
      fuel: 1000, burn_per_km: 1.0, turnaround_s: 300,
      sensors: [{ name: "esa", range_km: 90, p_detect: 0.85, scan_s: 6, domains: ["air"] }],
      jammers: [{ name: "noise jammer", range_km: 90, strength: 0.6, on: true }],
      behaviors: ["orders", "retreat", "patrol", "hold"]
    },
    defaults: { speed_kms: 0.12, altitude_km: 7, heading_deg: 90 }
  },
  // Ground presets -----------------------------------------------------------
  "radar": {
    label: "Search radar (ground)",
    type: "ground",
    kind: "radar",
    template: {
      kind: "radar", domain: "ground", symbol: "r", icon: "radar",
      hp: 2, comms_km: 200,
      sensors: [{ name: "search radar", range_km: 110, p_detect: 0.9, scan_s: 6, domains: ["air"] }],
      behaviors: ["hold"]
    },
    defaults: {}
  },
  "launcher": {
    label: "SAM launcher (ground)",
    type: "ground",
    kind: "launcher",
    template: {
      kind: "launcher", domain: "ground", symbol: "l", icon: "launcher",
      hp: 2, signature: 0.6, comms_km: 200,
      sensors: [{ name: "fire radar", range_km: 55, p_detect: 0.8, scan_s: 4, domains: ["air"] }],
      weapons: [{ name: "interceptor", range_km: 40, speed_kms: 0.9, pk: 0.45, damage: 1, ammo: 6, reload_s: 12, domains: ["air"] }],
      behaviors: ["engage", "hold"]
    },
    defaults: {}
  },
  "comm-link": {
    label: "Communications relay (ground)",
    type: "ground",
    kind: "comm",
    template: {
      kind: "comm", domain: "ground", symbol: "c", icon: "radar",
      hp: 1, comms_km: 400,
      sensors: [],
      behaviors: ["hold"]
    },
    defaults: {}
  },
  // Space presets ------------------------------------------------------------
  "leo-sat": {
    label: "LEO surveillance satellite",
    type: "space",
    template: {
      orbit: { alt_km: 1200, inc_deg: 55, raan_deg: 20, u_deg: 0 },
      side: "blue", kind: "satellite",
      signature: 1.0, dv_kms: 0.05, avoid: true,
      payload: { type: "isr", min_elev_deg: 15 },
      sensors: [{ kind: "space", range_km: 600, sigma_km: 0.05, p_detect: 0.95 }]
    },
    defaults: { alt_km: 1200, inc_deg: 55, raan_deg: 20, u_deg: 0 }
  },
  "geo-sat": {
    label: "Geostationary satellite",
    type: "space",
    template: {
      orbit: { alt_km: 35786, inc_deg: 0, raan_deg: 0, u_deg: 0 },
      side: "blue", kind: "satellite", signature: 1.2, dv_kms: 0.5
    },
    defaults: { alt_km: 35786, inc_deg: 0, raan_deg: 0, u_deg: 0 }
  },
  "ground-radar-site": {
    label: "Ground radar site (space watch)",
    type: "space-ground",
    template: {
      side: "blue",
      sensors: [{ kind: "radar", range_km: 3500, min_elev_deg: 10, sigma_km: 0.1, p_detect: 0.9 }]
    },
    defaults: { lat: 60, lon: -150 }
  },
  "ground-optical-site": {
    label: "Ground optical site (space watch)",
    type: "space-ground",
    template: {
      side: "blue",
      sensors: [{ kind: "optical", range_km: 40000, min_elev_deg: 15, sigma_km: 0.05, p_detect: 0.7 }]
    },
    defaults: { lat: 35, lon: -100 }
  }
};
