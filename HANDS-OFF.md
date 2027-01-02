# Hands-off notes — `setupCams()` camera assignment fix

## Status

Ready to apply. Large single-file update of `public/viewer.html` (~250 KB) exceeded the automated push payload limit, so this branch ships the exact replacement and verification notes. Apply the function swap locally (or accept a follow-up commit) and merge.

## What the fix does

`public/viewer.html` → `setupCams()`

**Before:** Always preferred platforms in fixed order (own fighter → enemy fixed → enemy mobile → drone); satellites only as last-resort fallback. Could leave cams duplicated or empty when platform counts were low, and under-used satellites.

**After:**
1. Build `satIds` / `platIds`.
2. `preferSatFirst = R.sats.length >= CAMS || R.platforms.length === 0`
3. Prefer satellites when that flag is true; otherwise keep the original `want[]` priority for the first slots.
4. `pickNext` + `used` Set guarantee no duplicate picks.
5. Last camera still tries a remaining satellite.
6. Guard `if (!sel) continue` if a select is missing.

`$` is still `id => document.getElementById(id)` — no `#` in the selector.

## Exact replacement

Find `function setupCams() { ... }` in `public/viewer.html` and replace the whole function with:

```js
function setupCams() {
  const picks = [];
  const used = new Set();
  const pickNext = (candidates) => {
    for (const id of candidates) {
      if (id && !used.has(id)) {
        used.add(id);
        return id;
      }
    }
    return candidates[0] ?? null;
  };

  const satIds = R.sats.map((_, i) => "s" + i);
  const platIds = R.platforms.map((_, i) => "p" + i);
  const preferSatFirst = R.sats.length >= CAMS || R.platforms.length === 0;

  const want = [
    p => p.side === R.sides[0] && p.icon === "fighter",
    p => p.side !== R.sides[0] && !p.mobile,
    p => p.side !== R.sides[0] && p.mobile,
    p => p.icon === "drone",
  ];

  for (let c = 0; c < CAMS; c++) {
    let pick = null;
    if (preferSatFirst) {
      pick = satIds[c] && !used.has(satIds[c])
        ? (used.add(satIds[c]), satIds[c])
        : pickNext([...satIds, ...platIds]);
    } else {
      const idx = R.platforms.findIndex((p, i) => want[c](p) && !used.has("p" + i));
      if (idx >= 0) {
        pick = "p" + idx;
        used.add(pick);
      } else if (c === CAMS - 1 && satIds.length) {
        pick = pickNext([...satIds, ...platIds]);
      } else {
        pick = pickNext([...platIds, ...satIds]);
      }
    }
    picks.push(pick);

    const sel = $(`cam-${c}-pick`);
    if (!sel) continue;
    sel.replaceChildren();
    R.platforms.forEach((p, i) => sel.add(new Option(p.name, "p" + i)));
    R.sats.forEach((s, i) => sel.add(new Option(s.name + " (satellite)", "s" + i)));
    if (pick) sel.value = pick;
  }
}
```

(Also consider the same change in the package copy at `mini-services/minisim-api/minisim_pkg/minisim/viewer.html` if that path is still used by the Python GUI.)

## How to verify

1. Open `/viewer.html` or run a local replay.
2. Load a mixed platform + satellite scenario (e.g. demos under `public/demos/`).
3. Confirm the four camera selects default to distinct units/sats.
4. Scenario with many sats / few platforms → satellites fill the strip.
5. Pure-ground scenario → only platforms.

## Out of scope

- Persisting user camera picks across replays.
- Automated unit tests for the heuristics.

## Branch hygiene

An earlier branch `fix/setupCams-prefer-sats` accidentally deleted/truncated `viewer.html` while testing the large-file push; ignore or delete that branch. This branch (`fix/setupCams-v2`) only adds documentation.
