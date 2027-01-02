// Drop-in replacement for setupCams() in public/viewer.html
// See HANDS-OFF.md for context and verification steps.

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
