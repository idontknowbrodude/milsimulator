const STORAGE_KEY = "worldstate-cold-war-rts-v1";
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_DURATION_MS = 2500;
const SIDES = {
  west: { name: "Western bloc", leader: "United States", start: "USA" },
  soviet: { name: "Soviet bloc", leader: "Soviet Union", start: "RUS" },
  neutral: { name: "Non-aligned", leader: "Non-aligned", start: "" },
};
const WESTERN_BLOC = new Set([
  "USA", "CAN", "GBR", "FRA", "BEL", "NLD", "LUX", "DNK", "NOR", "ISL",
  "ITA", "PRT", "GRC", "TUR", "AUS", "NZL", "PHL", "KOR",
]);
const SOVIET_BLOC = new Set([
  "RUS", "POL", "CZE", "SVK", "HUN", "ROU", "BGR", "ALB", "UKR", "BLR",
  "LTU", "LVA", "EST", "GEO", "ARM", "AZE", "KAZ", "KGZ", "TJK", "TKM",
  "UZB", "PRK", "MNG",
]);
const TIMELINE_EVENTS = [
  { id: "truman-doctrine", year: 1947, month: 3, text: "The Truman Doctrine signals a new US commitment to contain Soviet influence." },
  { id: "berlin-blockade", year: 1948, month: 6, text: "The Berlin Blockade begins, sharpening the division of postwar Europe." },
  { id: "nato", year: 1949, month: 4, text: "The North Atlantic Treaty is signed, formalizing Western collective defense." },
  { id: "korean-war", year: 1950, month: 6, text: "War breaks out on the Korean peninsula, drawing in Cold War powers." },
  { id: "warsaw-pact", year: 1955, month: 5, text: "The Warsaw Pact is established as the Soviet bloc's formal military alliance." },
  { id: "hungary", year: 1956, month: 10, text: "An uprising in Hungary tests the boundaries of Soviet control in Eastern Europe." },
  { id: "berlin-wall", year: 1961, month: 8, text: "Construction of the Berlin Wall makes the division of Europe unmistakable." },
  { id: "cuban-missile-crisis", year: 1962, month: 10, text: "The Cuban Missile Crisis brings the superpowers to the brink of nuclear war." },
  { id: "prague-spring", year: 1968, month: 8, text: "Warsaw Pact forces enter Czechoslovakia to end the Prague Spring reforms." },
  { id: "afghanistan", year: 1979, month: 12, text: "The Soviet invasion of Afghanistan marks a sharp escalation in the late Cold War." },
  { id: "wall-falls", year: 1989, month: 11, text: "The Berlin Wall opens as communist governments across Eastern Europe lose power." },
  { id: "dissolution", year: 1991, month: 12, text: "The Soviet Union dissolves, bringing the Cold War era to a close." },
];

const app = document.querySelector("#app");
const notice = document.querySelector("#notice");
const mapData = window.WORLD_MAP_DATA;
const mapById = new Map(mapData.map((region) => [region.id, region]));
let noticeTimer;
let state = loadState();
let monthProgress = 0;
let lastFrameAt = null;

if (state) {
  state.paused = true;
  saveState();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character]);
}

function regionName(code) {
  return mapById.get(code)?.name || code;
}

function sideName(side) {
  return SIDES[side]?.name || "Unknown";
}

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = false;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => {
    notice.hidden = true;
  }, 4200);
}

function isValidCampaign(candidate) {
  return Boolean(
    candidate
    && candidate.version === 2
    && ["west", "soviet"].includes(candidate.playerSide)
    && Number.isInteger(candidate.year)
    && candidate.year >= 1947
    && candidate.year <= 1991
    && Number.isInteger(candidate.month)
    && candidate.month >= 1
    && candidate.month <= 12
    && [1, 2, 4].includes(candidate.speed)
    && typeof candidate.paused === "boolean"
    && typeof candidate.eraComplete === "boolean"
    && Number.isFinite(candidate.reserves)
    && Number.isFinite(candidate.tension)
    && Number.isInteger(candidate.nextMoveId)
    && candidate.nextMoveId > 0
    && mapById.has(candidate.selectedOrigin)
    && (candidate.selectedTarget === null || mapById.has(candidate.selectedTarget))
    && candidate.regions
    && Object.keys(candidate.regions).length === mapData.length
    && mapData.every(({ id }) => (
      candidate.regions[id]
      && ["west", "soviet", "neutral"].includes(candidate.regions[id].side)
      && Number.isInteger(candidate.regions[id].troops)
      && candidate.regions[id].troops >= 0
    ))
    && Array.isArray(candidate.moves)
    && candidate.moves.every((move) => (
      Number.isInteger(move.id)
      && mapById.has(move.from)
      && mapById.has(move.to)
      && Number.isInteger(move.units)
      && move.units > 0
      && Number.isInteger(move.remainingMonths)
      && move.remainingMonths > 0
      && Number.isInteger(move.totalMonths)
      && move.totalMonths >= move.remainingMonths
      && ["west", "soviet"].includes(move.side)
    ))
    && (candidate.battle === null || (
      candidate.battle
      && mapById.has(candidate.battle.region)
      && mapById.has(candidate.battle.origin)
      && ["west", "soviet"].includes(candidate.battle.attackerSide)
      && ["west", "soviet", "neutral"].includes(candidate.battle.defenderSide)
      && Number.isInteger(candidate.battle.attackers)
      && Number.isInteger(candidate.battle.defenders)
      && Number.isInteger(candidate.battle.months)
      && ["assault", "probe", "hold"].includes(candidate.battle.order)
    ))
    && Array.isArray(candidate.log)
    && candidate.log.every((entry) => (
      Number.isInteger(entry.year)
      && Number.isInteger(entry.month)
      && typeof entry.text === "string"
    ))
    && Array.isArray(candidate.timeline)
    && candidate.timeline.every((eventId) => typeof eventId === "string")
  );
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (!isValidCampaign(parsed)) {
      showNotice("Saved campaign data could not be read. Start a new Cold War campaign.");
      return null;
    }
    return parsed;
  } catch (error) {
    showNotice("Saved campaign data could not be loaded from this browser.");
    return null;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    showNotice("Campaign changes could not be saved in this browser.");
  }
}

function addLog(text) {
  state.log.unshift({ year: state.year, month: state.month, text });
  state.log = state.log.slice(0, 8);
}

function initialSide(code) {
  if (WESTERN_BLOC.has(code)) return "west";
  if (SOVIET_BLOC.has(code)) return "soviet";
  return "neutral";
}

function startCampaign(playerSide) {
  const regions = {};
  for (const { id } of mapData) {
    const side = initialSide(id);
    regions[id] = { side, troops: side === "neutral" ? 0 : 1 };
  }
  regions.USA.troops = 8;
  regions.RUS.troops = 8;
  regions.GBR.troops = 3;
  regions.POL.troops = 2;
  regions.GRC.troops = 2;
  regions.TUR.troops = 2;
  regions.PRK.troops = 2;

  state = {
    version: 2,
    playerSide,
    year: 1947,
    month: 1,
    speed: 1,
    paused: false,
    eraComplete: false,
    reserves: 6,
    tension: 22,
    regions,
    selectedOrigin: SIDES[playerSide].start,
    selectedTarget: null,
    moves: [],
    nextMoveId: 1,
    battle: null,
    log: [],
    timeline: [],
  };
  addLog(`Campaign begins in 1947. You command the ${sideName(playerSide)}.`);
  monthProgress = 0;
  saveState();
  render();
}

function renderSetup() {
  return `
    <section class="setup-screen">
      <div class="setup-copy">
        <p class="eyebrow">Global strategy · 1947–1991</p>
        <h1>A world divided.<br><span>History in your hands.</span></h1>
        <p class="lede">Command a Cold War bloc on an interactive world map. Move divisions across borders, watch them travel, and direct the fighting when they reach the front.</p>
        <p class="era-note">A historically inspired opening; territorial outlines are simplified to present-day map boundaries.</p>
      </div>
      <div class="faction-choices">
        <button class="faction-card west-card" data-action="start" data-side="west" type="button">
          <span class="faction-label">WESTERN BLOC</span>
          <strong>United States</strong>
          <span>Lead the Western alliance and defend its global position.</span>
          <span class="faction-cta">Begin in 1947 <b aria-hidden="true">→</b></span>
        </button>
        <button class="faction-card soviet-card" data-action="start" data-side="soviet" type="button">
          <span class="faction-label">SOVIET BLOC</span>
          <strong>Soviet Union</strong>
          <span>Direct the Soviet sphere and challenge Western influence.</span>
          <span class="faction-cta">Begin in 1947 <b aria-hidden="true">→</b></span>
        </button>
      </div>
      <p class="setup-footnote">Pause and resume at any time. Choose your speed; orders continue while the clock runs.</p>
    </section>
  `;
}

function renderClockControls() {
  return `
    <div class="clock-controls" aria-label="Simulation controls">
      <span class="clock-status ${state.paused ? "is-paused" : ""}">${state.eraComplete ? "ERA COMPLETE" : state.paused ? "PAUSED" : "LIVE"}</span>
      <button class="clock-button primary-control" data-action="toggle-clock" type="button" ${state.eraComplete ? "disabled" : ""}>${state.paused ? "Resume" : "Pause"}</button>
      <span class="speed-label">SPEED</span>
      ${[1, 2, 4].map((speed) => `<button class="speed-button ${state.speed === speed ? "selected" : ""}" data-speed="${speed}" type="button" aria-pressed="${state.speed === speed}" ${state.eraComplete ? "disabled" : ""}>${speed}×</button>`).join("")}
    </div>
  `;
}

function renderCountryPaths() {
  return mapData.map((region) => {
    const territory = state.regions[region.id];
    const playable = region.id !== "ATA";
    const classes = [
      "country-shape",
      playable ? "" : "non-playable",
      `side-${territory.side}`,
      state.selectedOrigin === region.id ? "is-origin" : "",
      state.selectedTarget === region.id ? "is-target" : "",
      state.battle?.region === region.id ? "is-battle" : "",
    ].filter(Boolean).join(" ");
    const label = `${regionName(region.id)} · ${sideName(territory.side)} · ${territory.troops} divisions`;
    return `<path class="${classes}" d="${region.path}" ${playable ? `data-region="${region.id}" tabindex="0" role="button"` : ""} aria-label="${escapeHtml(label)}"><title>${escapeHtml(label)}</title></path>`;
  }).join("");
}

function renderStationedUnits() {
  return Object.entries(state.regions)
    .filter(([code, territory]) => territory.troops >= 2 || code === state.selectedOrigin)
    .map(([code, territory]) => {
      const [x, y] = mapById.get(code).center;
      return `<g class="unit-marker side-${territory.side}" aria-label="${territory.troops} divisions in ${escapeHtml(regionName(code))}"><circle cx="${x}" cy="${y}" r="10"></circle><text x="${x}" y="${y + 3}">${territory.troops}</text></g>`;
    }).join("");
}

function routePath(from, to) {
  const [x1, y1] = mapById.get(from).center;
  const [x2, y2] = mapById.get(to).center;
  return `M${x1} ${y1} L${x2} ${y2}`;
}

function renderMovementRoutes() {
  return state.moves.map((move) => {
    const path = routePath(move.from, move.to);
    const [x, y] = mapById.get(move.from).center;
    return `
      <path class="movement-route side-${move.side}" d="${path}"></path>
      <g class="transit-unit side-${move.side}">
        <circle id="transit-${move.id}" cx="${x}" cy="${y}" r="10"></circle>
        <text id="transit-count-${move.id}" x="${x}" y="${y + 3}">${move.units}</text>
        <title>${move.units} divisions en route from ${escapeHtml(regionName(move.from))} to ${escapeHtml(regionName(move.to))}</title>
      </g>`;
  }).join("");
}

function renderMap() {
  return `
    <section class="map-panel" aria-label="World map command board">
      <div class="map-panel-heading">
        <div><p class="eyebrow">Theaters of operation</p><h2>World map</h2></div>
        <span class="map-hint">Select a friendly territory, then a neighboring region</span>
      </div>
      <div class="map-viewport">
        <svg class="world-map" viewBox="0 0 1200 600" role="group" aria-label="Interactive map of the world">
          <defs><pattern id="map-grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#79908a" stroke-opacity=".09" stroke-width="1"/></pattern></defs>
          <rect class="map-ocean" width="1200" height="600"></rect>
          <rect width="1200" height="600" fill="url(#map-grid)" pointer-events="none"></rect>
          <g class="country-layer">${renderCountryPaths()}</g>
          <g class="movement-layer">${renderMovementRoutes()}</g>
          <g class="stationed-units">${renderStationedUnits()}</g>
          ${state.battle ? `<g class="battle-marker"><circle cx="${mapById.get(state.battle.region).center[0]}" cy="${mapById.get(state.battle.region).center[1]}" r="17"></circle><text x="${mapById.get(state.battle.region).center[0]}" y="${mapById.get(state.battle.region).center[1] + 5}">!</text></g>` : ""}
        </svg>
      </div>
      <div class="map-legend" aria-label="Map legend">
        <span><i class="legend-swatch west-swatch"></i>Western bloc</span>
        <span><i class="legend-swatch soviet-swatch"></i>Soviet bloc</span>
        <span><i class="legend-swatch neutral-swatch"></i>Non-aligned</span>
        <span><i class="legend-unit">3</i>Divisions</span>
        <span><i class="legend-route"></i>Units in transit</span>
      </div>
    </section>
  `;
}

function hasEnemyMovement() {
  return state.moves.some((move) => move.side !== state.playerSide);
}

function canOrderAttack() {
  return !state.battle && !state.moves.some((move) => (
    state.regions[move.to].side !== state.playerSide
  ));
}

function renderBattle() {
  const battle = state.battle;
  const playerAttacking = battle.attackerSide === state.playerSide;
  const playerUnits = playerAttacking ? battle.attackers : battle.defenders;
  const opposingUnits = playerAttacking ? battle.defenders : battle.attackers;
  const withdrawLabel = playerAttacking ? "Withdraw" : "Fall back";
  const fallbackExists = playerAttacking || mapById.get(battle.region).neighbors.some((code) => (
    state.regions[code].side === state.playerSide
  ));
  return `
    <section class="battle-panel">
      <p class="eyebrow battle-eyebrow">Active engagement · ${playerAttacking ? "You are attacking" : "You are defending"}</p>
      <h2>${escapeHtml(regionName(battle.region))}</h2>
      <div class="battle-forces">
        <span><small>Your force</small><strong>${playerUnits}</strong></span>
        <span class="versus">VS</span>
        <span><small>${escapeHtml(sideName(playerAttacking ? battle.defenderSide : battle.attackerSide))}</small><strong>${opposingUnits}</strong></span>
      </div>
      <p class="small-copy">Issue orders as the engagement develops. Current order: <strong>${battle.order.toUpperCase()}</strong></p>
      <div class="battle-orders">
        <button data-battle-order="assault" type="button">${playerAttacking ? "Assault" : "Counterattack"}</button>
        <button data-battle-order="probe" type="button">${playerAttacking ? "Probe" : "Reinforce line"}</button>
        <button data-battle-order="hold" type="button">Hold position</button>
      </div>
      <button class="retreat-button" data-action="withdraw" type="button" ${fallbackExists ? "" : "disabled"}>${withdrawLabel}</button>
    </section>
  `;
}

function renderSelection() {
  const originCode = state.selectedOrigin;
  const targetCode = state.selectedTarget;
  const origin = originCode ? state.regions[originCode] : null;
  const target = targetCode ? state.regions[targetCode] : null;
  const neighbors = origin ? mapById.get(originCode).neighbors : [];
  const isNeighbor = targetCode && neighbors.includes(targetCode);
  const sameSide = target && target.side === state.playerSide;
  const attackAllowed = sameSide || canOrderAttack();
  const maxUnits = origin?.troops || 0;
  const destinationMessage = !target
    ? "Choose a neighboring country on the map as your destination."
    : !isNeighbor
      ? "That territory does not share a border or sea route with your selected origin."
      : sameSide
        ? `Move divisions to ${regionName(targetCode)}.`
        : `Attack ${regionName(targetCode)}. A battle will begin when your units arrive.`;
  return `
    <section class="selection-panel">
      <p class="eyebrow">Unit command</p>
      <h2>${origin ? escapeHtml(regionName(originCode)) : "Select a territory"}</h2>
      ${origin ? `
        <div class="territory-readout">
          <span>Alignment<strong>${escapeHtml(sideName(origin.side))}</strong></span>
          <span>Stationed<strong>${origin.troops} divisions</strong></span>
          <span>Adjacent regions<strong>${neighbors.length}</strong></span>
        </div>
        <div class="reinforce-row">
          <span>Reserves: <strong>${state.reserves}</strong></span>
          <button class="small-button" data-action="reinforce" type="button" ${state.reserves < 1 || origin.side !== state.playerSide ? "disabled" : ""}>Deploy 1 division</button>
        </div>
        <label class="field-label" for="unit-count">Divisions to move</label>
        <input id="unit-count" class="unit-count" type="number" min="1" max="${maxUnits}" value="${maxUnits ? Math.max(1, Math.floor(maxUnits / 2)) : 1}" ${origin.side !== state.playerSide || maxUnits < 1 ? "disabled" : ""}>
        <div class="destination-box ${target && !isNeighbor ? "invalid-destination" : ""}">
          <span class="destination-label">Destination</span>
          <p>${escapeHtml(destinationMessage)}</p>
        </div>
        <button class="order-button" data-action="order-units" type="button" ${!isNeighbor || !maxUnits || origin.side !== state.playerSide || !attackAllowed ? "disabled" : ""}>
          ${target && sameSide ? "Move units" : target ? "Order attack" : "Choose destination"}
        </button>
        ${target && !sameSide && !attackAllowed ? '<p class="small-copy warning-copy">Resolve the current battle or movement before opening another front.</p>' : ""}
      ` : '<p class="small-copy">Click a territory aligned with your bloc to select a force. Then choose a neighboring region.</p>'}
      ${state.moves.length ? `
        <div class="movement-list">
          <h3>Units in transit</h3>
          ${state.moves.map((move) => `<p><strong>${move.units}</strong> divisions · ${escapeHtml(regionName(move.from))} → ${escapeHtml(regionName(move.to))}<small>${move.remainingMonths} month${move.remainingMonths === 1 ? "" : "s"} to arrival</small></p>`).join("")}
        </div>` : ""}
    </section>
  `;
}

function renderSituationLog() {
  return `
    <section class="log-panel">
      <div class="panel-heading"><div><p class="eyebrow">Signals &amp; dispatches</p><h2>Situation log</h2></div><span class="tension-readout">TENSION <strong>${state.tension}</strong></span></div>
      <div class="log-list">${state.log.map((entry) => `<article class="log-entry"><time>${MONTH_NAMES[entry.month - 1]} ${entry.year}</time><p>${escapeHtml(entry.text)}</p></article>`).join("") || '<p class="small-copy">No new reports.</p>'}</div>
    </section>
  `;
}

function render() {
  if (!state) {
    app.innerHTML = renderSetup();
    return;
  }
  const owned = Object.values(state.regions).filter((region) => region.side === state.playerSide).length;
  const stationedUnits = Object.values(state.regions)
    .filter((region) => region.side === state.playerSide)
    .reduce((total, region) => total + region.troops, 0);
  const movingUnits = state.moves
    .filter((move) => move.side === state.playerSide)
    .reduce((total, move) => total + move.units, 0);
  const attackingUnits = state.battle?.attackerSide === state.playerSide ? state.battle.attackers : 0;
  const fieldUnits = stationedUnits + movingUnits + attackingUnits;
  app.innerHTML = `
    <section class="command-header">
      <div class="date-block"><span class="eyebrow">Cold War operations · 1947–1991</span><strong>${MONTH_NAMES[state.month - 1]} ${state.year}</strong><span class="bloc-name">${escapeHtml(sideName(state.playerSide))} · ${escapeHtml(SIDES[state.playerSide].leader)}</span></div>
      ${renderClockControls()}
      <div class="campaign-stats"><span>CONTROLLED<strong>${owned}</strong></span><span>FIELD DIVISIONS<strong>${fieldUnits}</strong></span><span>RESERVES<strong>${state.reserves}</strong></span></div>
      <button class="new-campaign-button" data-action="new-campaign" type="button">New campaign</button>
    </section>
    ${state.eraComplete ? '<div class="era-complete" role="status">The Cold War era has concluded. Start a new campaign to replay history from 1947.</div>' : ""}
    <div class="war-room-layout">
      <div class="map-column">${renderMap()}${renderSituationLog()}</div>
      <aside class="command-sidebar">
        ${state.battle ? renderBattle() : ""}
        ${renderSelection()}
        <div class="historical-note">1947-inspired starting alignments · present-day borders used as simplified game regions.</div>
      </aside>
    </div>
  `;
  updateTransitMarkers(monthProgress);
}

function updateTransitMarkers(progress) {
  for (const move of state?.moves || []) {
    const totalProgress = Math.min(1, (
      move.totalMonths - move.remainingMonths + progress
    ) / move.totalMonths);
    const from = mapById.get(move.from).center;
    const to = mapById.get(move.to).center;
    const x = from[0] + (to[0] - from[0]) * totalProgress;
    const y = from[1] + (to[1] - from[1]) * totalProgress;
    const marker = document.getElementById(`transit-${move.id}`);
    const count = document.getElementById(`transit-count-${move.id}`);
    if (marker) {
      marker.setAttribute("cx", x);
      marker.setAttribute("cy", y);
    }
    if (count) {
      count.setAttribute("x", x);
      count.setAttribute("y", y + 3);
    }
  }
}

function launchOrder() {
  const originCode = state.selectedOrigin;
  const targetCode = state.selectedTarget;
  const origin = state.regions[originCode];
  const target = state.regions[targetCode];
  const units = Number(document.querySelector("#unit-count")?.value);
  if (!origin || !target || !Number.isInteger(units) || units < 1 || units > origin.troops) {
    showNotice("Choose a valid number of divisions for this order.");
    return;
  }
  if (origin.side !== state.playerSide || !mapById.get(originCode).neighbors.includes(targetCode)) {
    showNotice("Orders must begin in your territory and follow a connected route.");
    return;
  }
  const isAttack = target.side !== state.playerSide;
  if (isAttack && !canOrderAttack()) {
    showNotice("Resolve the current battle or movement before opening another front.");
    return;
  }
  const [x1, y1] = mapById.get(originCode).center;
  const [x2, y2] = mapById.get(targetCode).center;
  const travelMonths = Math.max(1, Math.min(5, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 140)));
  origin.troops -= units;
  state.moves.push({
    id: state.nextMoveId++,
    side: state.playerSide,
    from: originCode,
    to: targetCode,
    units,
    totalMonths: travelMonths,
    remainingMonths: travelMonths,
  });
  addLog(`${units} division${units === 1 ? "" : "s"} ordered from ${regionName(originCode)} to ${regionName(targetCode)}.`);
  saveState();
  render();
  showNotice(`${units} division${units === 1 ? "" : "s"} en route to ${regionName(targetCode)}.`);
}

function launchAIOffensive() {
  if (state.battle || hasEnemyMovement()) return;
  const enemySide = state.playerSide === "west" ? "soviet" : "west";
  const fronts = [];
  for (const [origin, force] of Object.entries(state.regions)) {
    if (force.side !== enemySide || force.troops < 2) continue;
    for (const target of mapById.get(origin).neighbors) {
      if (state.regions[target].side === state.playerSide) fronts.push({ origin, target, force });
    }
  }
  if (!fronts.length) return;
  fronts.sort((a, b) => state.regions[a.target].troops - state.regions[b.target].troops);
  const chosen = fronts[Math.floor(Math.random() * Math.min(fronts.length, 4))];
  const units = Math.max(1, Math.floor(chosen.force.troops / 2));
  chosen.force.troops -= units;
  const [x1, y1] = mapById.get(chosen.origin).center;
  const [x2, y2] = mapById.get(chosen.target).center;
  const travelMonths = Math.max(1, Math.min(5, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 140)));
  state.moves.push({
    id: state.nextMoveId++,
    side: enemySide,
    from: chosen.origin,
    to: chosen.target,
    units,
    totalMonths: travelMonths,
    remainingMonths: travelMonths,
  });
  addLog(`${sideName(enemySide)} forces are moving from ${regionName(chosen.origin)} toward ${regionName(chosen.target)}.`);
}

function returnAttackers(battle) {
  const origin = state.regions[battle.origin];
  if (origin?.side === battle.attackerSide) origin.troops += Math.max(0, battle.attackers);
}

function concludeBattle(winner, message) {
  const battle = state.battle;
  const region = state.regions[battle.region];
  if (winner === battle.attackerSide) {
    region.side = battle.attackerSide;
    region.troops = Math.max(0, battle.attackers);
  } else {
    region.side = battle.defenderSide;
    region.troops = Math.max(0, battle.defenders);
    if (battle.attackerSide === state.playerSide) returnAttackers(battle);
  }
  if (winner !== state.playerSide && battle.defenderSide === state.playerSide && region.side !== state.playerSide) {
    state.tension = Math.min(100, state.tension + 8);
  } else if (winner === state.playerSide) {
    state.tension = Math.min(100, state.tension + 3);
  }
  addLog(message);
  state.battle = null;
}

function advanceBattle() {
  const battle = state.battle;
  const playerAttacking = battle.attackerSide === state.playerSide;
  const playerForce = playerAttacking ? battle.attackers : battle.defenders;
  const enemyForce = playerAttacking ? battle.defenders : battle.attackers;
  let enemyLosses = 0;
  let playerLosses = 0;

  if (battle.order === "assault") {
    enemyLosses = Math.max(1, Math.ceil(playerForce * 0.4));
    playerLosses = Math.max(1, Math.ceil(enemyForce * 0.18));
  } else if (battle.order === "probe") {
    enemyLosses = Math.max(1, Math.floor(playerForce * 0.2));
    playerLosses = Math.floor(enemyForce * 0.1);
  } else {
    playerLosses = Math.floor(enemyForce * 0.15);
  }

  if (playerAttacking) {
    battle.attackers = Math.max(0, battle.attackers - playerLosses);
    battle.defenders = Math.max(0, battle.defenders - enemyLosses);
  } else {
    battle.defenders = Math.max(0, battle.defenders - playerLosses);
    battle.attackers = Math.max(0, battle.attackers - enemyLosses);
  }
  if (battle.defenderSide === state.playerSide) {
    state.regions[battle.region].troops = battle.defenders;
  }
  battle.months += 1;

  if (battle.defenders === 0) {
    concludeBattle(battle.attackerSide, `${sideName(battle.attackerSide)} forces take ${regionName(battle.region)}.`);
  } else if (battle.attackers === 0) {
    concludeBattle(battle.defenderSide, `${sideName(battle.defenderSide)} forces hold ${regionName(battle.region)}.`);
  } else if (battle.months >= 12) {
    returnAttackers(battle);
    const region = state.regions[battle.region];
    region.side = battle.defenderSide;
    region.troops = battle.defenders;
    addLog(`The fighting around ${regionName(battle.region)} settles into a stalemate. Attacking forces withdraw.`);
    state.battle = null;
  }
}

function arrive(move) {
  const territory = state.regions[move.to];
  if (territory.side === move.side) {
    territory.troops += move.units;
    addLog(`${move.units} divisions arrive in ${regionName(move.to)}.`);
    return;
  }
  if (state.battle) {
    showNotice("Additional forces cannot join an active battle yet.");
    state.regions[move.from].troops += move.units;
    return;
  }
  state.battle = {
    region: move.to,
    origin: move.from,
    attackerSide: move.side,
    defenderSide: territory.side,
    attackers: move.units,
    defenders: Math.max(1, territory.troops),
    order: "probe",
    months: 0,
  };
  addLog(`Engagement begins in ${regionName(move.to)}. Issue a battlefield order.`);
}

function advanceMonth() {
  if (state.battle) advanceBattle();
  const arrivals = [];
  state.moves = state.moves.filter((move) => {
    move.remainingMonths -= 1;
    if (move.remainingMonths <= 0) {
      arrivals.push(move);
      return false;
    }
    return true;
  });
  for (const move of arrivals) arrive(move);

  state.month += 1;
  if (state.month > 12) {
    state.month = 1;
    state.year += 1;
    state.reserves += 2;
    addLog(`A new year begins. Two reserve divisions are available for deployment.`);
    launchAIOffensive();
  }
  const timelineEvent = TIMELINE_EVENTS.find((event) => (
    event.year === state.year
    && event.month === state.month
    && !state.timeline.includes(event.id)
  ));
  if (timelineEvent) {
    state.timeline.push(timelineEvent.id);
    state.tension = Math.min(100, state.tension + (timelineEvent.id === "cuban-missile-crisis" ? 14 : 4));
    addLog(timelineEvent.text);
  }
  if (state.year === 1991 && state.month === 12) {
    state.paused = true;
    state.eraComplete = true;
    addLog("The 1947–1991 campaign reaches its historical endpoint.");
  }
  saveState();
  render();
}

function reinforce() {
  const territory = state.regions[state.selectedOrigin];
  if (!territory || territory.side !== state.playerSide || state.reserves < 1) return;
  territory.troops += 1;
  state.reserves -= 1;
  addLog(`One reserve division deployed to ${regionName(state.selectedOrigin)}.`);
  saveState();
  render();
}

function retreat() {
  const battle = state.battle;
  if (!battle) return;
  if (battle.attackerSide === state.playerSide) {
    returnAttackers(battle);
    state.regions[battle.region].side = battle.defenderSide;
    state.regions[battle.region].troops = battle.defenders;
    addLog(`Your forces withdraw from ${regionName(battle.region)}.`);
    state.battle = null;
  } else {
    const fallback = mapById.get(battle.region).neighbors
      .filter((code) => state.regions[code].side === state.playerSide)
      .sort((a, b) => state.regions[b].troops - state.regions[a].troops)[0];
    if (!fallback) {
      showNotice("There is no neighboring friendly territory for a safe withdrawal.");
      return;
    }
    state.regions[fallback].troops += battle.defenders;
    state.regions[battle.region].side = battle.attackerSide;
    state.regions[battle.region].troops = battle.attackers;
    addLog(`Your forces fall back to ${regionName(fallback)}; ${regionName(battle.region)} is abandoned.`);
    state.battle = null;
  }
  saveState();
  render();
}

function selectRegion(code) {
  if (!state.regions[code]) return;
  if (state.regions[code].side === state.playerSide) {
    state.selectedOrigin = code;
    state.selectedTarget = null;
  } else if (state.selectedOrigin) {
    state.selectedTarget = code;
  } else {
    state.selectedTarget = code;
    showNotice("Select a friendly territory before choosing a destination.");
  }
  render();
}

function handleAction(action, button) {
  switch (action) {
    case "start":
      startCampaign(button.dataset.side);
      break;
    case "new-campaign":
      if (window.confirm("Start a new Cold War campaign? The current campaign will be replaced.")) {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
          showNotice("The old campaign could not be removed from browser storage.");
        }
        state = null;
        monthProgress = 0;
        render();
      }
      break;
    case "toggle-clock":
      if (!state.eraComplete) {
        state.paused = !state.paused;
        saveState();
        render();
      }
      break;
    case "order-units":
      launchOrder();
      break;
    case "reinforce":
      reinforce();
      break;
    case "withdraw":
      retreat();
      break;
    default:
      break;
  }
}

app.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action], [data-region], [data-speed], [data-battle-order]");
  if (!target || !app.contains(target)) return;
  if (target.dataset.region) {
    selectRegion(target.dataset.region);
  } else if (target.dataset.speed) {
    state.speed = Number(target.dataset.speed);
    saveState();
    render();
  } else if (target.dataset.battleOrder && state.battle) {
    state.battle.order = target.dataset.battleOrder;
    saveState();
    render();
  } else if (target.dataset.action) {
    handleAction(target.dataset.action, target);
  }
});

app.addEventListener("keydown", (event) => {
  if (event.target.dataset.region && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    selectRegion(event.target.dataset.region);
  }
});

function gameFrame(timestamp) {
  if (lastFrameAt === null) lastFrameAt = timestamp;
  const elapsed = Math.min(250, timestamp - lastFrameAt);
  lastFrameAt = timestamp;
  if (state && !state.paused && !state.eraComplete) {
    monthProgress += elapsed * state.speed / MONTH_DURATION_MS;
    while (monthProgress >= 1 && !state.paused) {
      monthProgress -= 1;
      advanceMonth();
    }
    updateTransitMarkers(monthProgress);
  }
  window.requestAnimationFrame(gameFrame);
}

render();
window.requestAnimationFrame(gameFrame);
