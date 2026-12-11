const STORAGE_KEY = "worldstate-simulator-v1";
const COUNTRY_CODES = "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW XK".split(" ");
COUNTRY_CODES.push("IL");
const COUNTRY_NAMES = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRIES = COUNTRY_CODES
  .map((code) => ({
    code,
    name: code === "XK" ? "Kosovo" : COUNTRY_NAMES.of(code),
  }))
  .sort((left, right) => left.name.localeCompare(right.name));

const GLOBAL_EVENTS = [
  {
    title: "A global energy shock",
    text: "A sudden supply disruption sends energy prices climbing. Governments are looking for ways to steady essential services.",
    options: [
      { id: "reserves", title: "Release strategic reserves", detail: "Use public funds to cushion the immediate price spike.", effects: { treasury: -18, stability: 8 } },
      { id: "efficiency", title: "Accelerate efficiency investment", detail: "Fund long-term savings while accepting a tighter budget today.", effects: { treasury: -24, economy: 5 } },
      { id: "market", title: "Let the market adjust", detail: "Preserve the budget, though public confidence may dip.", effects: { stability: -5, treasury: 8 } },
    ],
  },
  {
    title: "Severe weather emergency",
    text: "Flooding and storms have disrupted communities in several regions. International relief organizations are coordinating support.",
    options: [
      { id: "relief", title: "Send a relief contribution", detail: "Help with recovery and build goodwill abroad.", effects: { treasury: -20, influence: 9, stability: 2 } },
      { id: "domestic", title: "Prioritize domestic preparedness", detail: "Strengthen local resilience and public confidence.", effects: { treasury: -12, stability: 8 } },
      { id: "observe", title: "Conserve resources for now", detail: "Keep funds available for future needs.", effects: { treasury: 8, influence: -3 } },
    ],
  },
  {
    title: "Disruption to international shipping",
    text: "A key shipping corridor is operating below capacity. Importers warn that delays could raise costs around the world.",
    options: [
      { id: "coordinate", title: "Coordinate a diplomatic response", detail: "Spend influence to bring trading partners together.", effects: { influence: -6, economy: 3 } },
      { id: "support", title: "Support affected businesses", detail: "Use the treasury to help keep essential goods moving.", effects: { treasury: -18, stability: 5 } },
      { id: "wait", title: "Wait for conditions to improve", detail: "Avoid new commitments and accept some economic uncertainty.", effects: { economy: -2, treasury: 5 } },
    ],
  },
  {
    title: "A medical research breakthrough",
    text: "Researchers announce a promising medical advance. Countries are discussing how to fund development and share access.",
    options: [
      { id: "research", title: "Invest in research", detail: "Fund local institutions and build economic capacity.", effects: { treasury: -22, economy: 6 } },
      { id: "share", title: "Join an international partnership", detail: "Share expertise and strengthen diplomatic ties.", effects: { treasury: -10, influence: 8, stability: 2 } },
      { id: "monitor", title: "Monitor the results", detail: "Wait for more evidence before committing public funds.", effects: { stability: -2, treasury: 4 } },
    ],
  },
  {
    title: "A regional food shortage",
    text: "Poor harvests and transport delays have left several communities short of staple foods. Aid groups are asking for predictable support.",
    options: [
      { id: "food-aid", title: "Contribute to emergency food aid", detail: "Help relief agencies reach affected communities.", effects: { treasury: -18, influence: 7, stability: 3 } },
      { id: "trade", title: "Open temporary trade channels", detail: "Ease restrictions on essential food imports.", effects: { economy: -2, stability: 7 } },
      { id: "reserves", title: "Protect national reserves", detail: "Keep domestic supplies secure, at a diplomatic cost.", effects: { influence: -4, stability: 2, treasury: 5 } },
    ],
  },
  {
    title: "A breakthrough in clean energy",
    text: "A new clean-energy technology is ready for wider trials. Early investment could improve long-term resilience.",
    options: [
      { id: "pilot", title: "Fund a national pilot", detail: "Invest now to strengthen the economy over time.", effects: { treasury: -20, economy: 7 } },
      { id: "coalition", title: "Join a multinational research group", detail: "Share costs and gain diplomatic influence.", effects: { treasury: -10, influence: 7, economy: 2 } },
      { id: "defer", title: "Defer the investment", detail: "Keep the budget flexible for other priorities.", effects: { treasury: 7, economy: -2 } },
    ],
  },
];

const app = document.querySelector("#app");
const notice = document.querySelector("#notice");
const nav = document.querySelector(".main-nav");
let activeView = "overview";
let targetCode = "";
let noticeTimer;
let state = loadState();

function countryName(code) {
  return COUNTRIES.find((country) => country.code === code)?.name || code;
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

function hash(value) {
  let result = 2166136261;
  for (const character of value) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function initialCountryCode() {
  return "US";
}

function isValidSavedCampaign(campaign) {
  const numericFields = ["treasury", "stability", "influence", "readiness", "economy", "territory"];
  const validCountry = (code) => COUNTRY_CODES.includes(code);
  const validEvent = (event) => event === null || (
    event
    && typeof event.title === "string"
    && typeof event.text === "string"
    && Array.isArray(event.options)
    && event.options.every((option) => (
      typeof option.id === "string"
      && typeof option.title === "string"
      && typeof option.detail === "string"
      && option.effects
      && Object.values(option.effects).every(Number.isFinite)
    ))
  );
  const validCrisis = (crisis) => crisis === null || (
    crisis
    && validCountry(crisis.targetCode)
    && typeof crisis.defendingAlly === "boolean"
  );

  return Boolean(
    campaign
    && campaign.version === 1
    && validCountry(campaign.countryCode)
    && Number.isInteger(campaign.year)
    && Number.isInteger(campaign.actions)
    && campaign.actions >= 0
    && numericFields.every((field) => Number.isFinite(campaign[field]))
    && Array.isArray(campaign.treaties)
    && campaign.treaties.every((treaty) => (
      validCountry(treaty.country)
      && ["alliance", "nonaggression", "trade"].includes(treaty.type)
      && Number.isInteger(treaty.year)
    ))
    && Array.isArray(campaign.tradePartners)
    && campaign.tradePartners.every(validCountry)
    && campaign.relations
    && typeof campaign.relations === "object"
    && !Array.isArray(campaign.relations)
    && Object.entries(campaign.relations).every(([code, value]) => validCountry(code) && Number.isFinite(value))
    && validEvent(campaign.pendingEvent)
    && validCrisis(campaign.crisis)
    && Array.isArray(campaign.feed)
    && campaign.feed.every((entry) => (
      Number.isInteger(entry.year)
      && typeof entry.category === "string"
      && typeof entry.title === "string"
      && typeof entry.text === "string"
    ))
  );
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (!isValidSavedCampaign(parsed)) {
      showNotice("Saved campaign data could not be read. Start a new campaign to continue.");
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

function showNotice(message) {
  if (!notice) return;
  notice.textContent = message;
  notice.hidden = false;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => {
    notice.hidden = true;
  }, 4200);
}

function newCampaign(code) {
  const seed = hash(code);
  state = {
    version: 1,
    countryCode: code,
    year: 2026,
    actions: 2,
    treasury: 75 + (seed % 31),
    stability: 54 + (seed % 21),
    influence: 28 + (seed % 19),
    readiness: 44 + (seed % 25),
    economy: 42 + (seed % 24),
    territory: 4 + (seed % 8),
    treaties: [],
    tradePartners: [],
    relations: {},
    pendingEvent: null,
    crisis: null,
    feed: [{
      year: 2026,
      category: "CAMPAIGN",
      title: `${countryName(code)} begins a new chapter`,
      text: "A new government takes office and sets its priorities for the years ahead.",
    }],
  };
  targetCode = defaultTargetCode();
  activeView = "overview";
  saveState();
  render();
}

function defaultTargetCode() {
  return COUNTRY_CODES.find((code) => code !== state?.countryCode) || "CA";
}

function relationWith(code) {
  if (Number.isFinite(state.relations[code])) return state.relations[code];
  return 25 + (hash(`${state.countryCode}-${code}`) % 56);
}

function nationProfile(code) {
  const seed = hash(code);
  return {
    influence: 20 + (seed % 81),
    economy: 20 + ((seed >>> 7) % 81),
    readiness: 20 + ((seed >>> 14) % 81),
  };
}

function countryOptions(selected) {
  return COUNTRIES
    .filter((country) => country.code !== state?.countryCode)
    .map((country) => `<option value="${country.code}" ${country.code === selected ? "selected" : ""}>${escapeHtml(country.name)}</option>`)
    .join("");
}

function render() {
  nav.hidden = !state;
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === activeView);
  });
  if (!state) {
    app.innerHTML = renderSetup();
    return;
  }
  app.innerHTML = `
    <div class="campaign-bar">
      <div><span class="eyebrow">National strategy simulator</span><strong>${escapeHtml(countryName(state.countryCode))}</strong></div>
      <div class="campaign-meta"><span>YEAR ${state.year}</span><button class="text-button" type="button" data-action="new-campaign">New campaign</button></div>
    </div>
    ${activeView === "overview" ? renderOverview() : ""}
    ${activeView === "diplomacy" ? renderDiplomacy() : ""}
    ${activeView === "world" ? renderWorld() : ""}
    ${activeView === "briefings" ? renderBriefings() : ""}
  `;
}

function renderSetup() {
  const options = COUNTRIES
    .map((country) => `<option value="${country.code}" ${country.code === initialCountryCode() ? "selected" : ""}>${escapeHtml(country.name)}</option>`)
    .join("");
  return `
    <section class="setup-layout">
      <div class="setup-copy">
        <p class="eyebrow">A world in motion · 2026</p>
        <h1>Lead your nation.<br><span>Shape what comes next.</span></h1>
        <p class="lede">Balance your economy, build alliances, negotiate treaties, and guide your country through a changing world. Every turn brings new choices—and consequences.</p>
        <form id="start-form" class="start-form">
          <label for="country-select">Choose a country</label>
          <select id="country-select" name="country" required>${options}</select>
          <button class="primary-button" type="submit">Start new campaign <span aria-hidden="true">→</span></button>
        </form>
        <p class="disclaimer">An alternate-history strategy game. Diplomacy, events, and territorial outcomes are fictional and abstract.</p>
      </div>
      <aside class="setup-aside">
        <span class="aside-kicker">YOUR BRIEFING</span>
        <h2>Steady hands.<br>Long view.</h2>
        <ul>
          <li>Manage your treasury and domestic stability</li>
          <li>Build partnerships with countries worldwide</li>
          <li>Respond to global events and territorial disputes</li>
          <li>Protect your interests and support your allies</li>
        </ul>
      </aside>
    </section>
  `;
}

function renderMetric(label, value, suffix = "") {
  return `<div class="metric-card"><span>${label}</span><strong>${value}${suffix}</strong></div>`;
}

function renderOverview() {
  const actionsLeft = state.actions;
  return `
    <section class="page-heading">
      <div><p class="eyebrow">National dashboard</p><h1>${escapeHtml(countryName(state.countryCode))}</h1></div>
      <div class="turn-badge"><span>GOVERNMENT ACTIONS</span><strong>${actionsLeft} <small>remaining</small></strong></div>
    </section>
    <section class="metrics-grid" aria-label="National indicators">
      ${renderMetric("Treasury", state.treasury, "B")}
      ${renderMetric("Stability", state.stability, "%")}
      ${renderMetric("Influence", state.influence, "%")}
      ${renderMetric("Readiness", state.readiness, "%")}
      ${renderMetric("Economy", state.economy, "%")}
      ${renderMetric("Controlled regions", state.territory)}
    </section>
    ${renderWorldChallenges()}
    <div class="overview-grid">
      <section class="panel action-panel">
        <div class="panel-heading"><div><p class="eyebrow">Choose your priorities</p><h2>Government actions</h2></div><span class="small-copy">${actionsLeft} action${actionsLeft === 1 ? "" : "s"} this year</span></div>
        <div class="action-grid">
          <article class="action-card"><span class="action-icon">01</span><h3>Invest in the economy</h3><p>Fund jobs and infrastructure to raise future revenue.</p><span class="action-cost">Cost: 24B · Economy +6</span><button data-action="invest" ${actionsLeft < 1 || state.treasury < 24 || state.economy >= 100 ? "disabled" : ""}>Invest</button></article>
          <article class="action-card"><span class="action-icon">02</span><h3>Strengthen public services</h3><p>Improve confidence and resilience at home.</p><span class="action-cost">Cost: 16B · Stability +8</span><button data-action="services" ${actionsLeft < 1 || state.treasury < 16 || state.stability >= 100 ? "disabled" : ""}>Fund services</button></article>
          <article class="action-card"><span class="action-icon">03</span><h3>Improve defense readiness</h3><p>Maintain a credible, defensive posture to protect your country and its partners.</p><span class="action-cost">Cost: 20B · Readiness +9</span><button data-action="defense" ${actionsLeft < 1 || state.treasury < 20 || state.readiness >= 100 ? "disabled" : ""}>Fund readiness</button></article>
          <article class="action-card"><span class="action-icon">04</span><h3>Build diplomatic influence</h3><p>Invest in diplomacy and international cooperation.</p><span class="action-cost">Cost: 12B · Influence +8</span><button data-action="diplomacy" ${actionsLeft < 1 || state.treasury < 12 || state.influence >= 100 ? "disabled" : ""}>Fund diplomacy</button></article>
        </div>
        <div class="turn-footer"><p class="small-copy">A new year brings fresh actions, revenue, and a global event.</p><button class="primary-button" data-action="advance-year" ${actionsLeft > 0 || state.pendingEvent || state.crisis ? "disabled" : ""}>Advance to ${state.year + 1} <span aria-hidden="true">→</span></button></div>
      </section>
      <aside class="panel snapshot-panel">
        <p class="eyebrow">Foreign relations</p><h2>Your network</h2>
        <div class="snapshot-row"><span>Mutual defense allies</span><strong>${state.treaties.filter((treaty) => treaty.type === "alliance").length}</strong></div>
        <div class="snapshot-row"><span>Trade partners</span><strong>${state.tradePartners.length}</strong></div>
        <div class="snapshot-row"><span>Active treaties</span><strong>${state.treaties.length}</strong></div>
        <button class="secondary-button" data-view="diplomacy">Open diplomacy desk</button>
      </aside>
    </div>
  `;
}

function renderWorldChallenges() {
  let markup = "";
  if (state.pendingEvent) {
    const event = state.pendingEvent;
    markup += `
      <section class="challenge-card event-card">
        <p class="eyebrow">Global briefing · Action required</p><h2>${escapeHtml(event.title)}</h2><p>${escapeHtml(event.text)}</p>
        <div class="challenge-options">${event.options.map((option) => `<button class="choice-button" data-action="resolve-event" data-option="${option.id}"><strong>${escapeHtml(option.title)}</strong><small>${escapeHtml(option.detail)}</small></button>`).join("")}</div>
      </section>`;
  }
  if (state.crisis) {
    const allyCrisis = state.crisis.defendingAlly;
    markup += `
      <section class="challenge-card crisis-card">
        <p class="eyebrow">${allyCrisis ? "Alliance security · Alternate-history scenario" : "Territorial dispute · Alternate-history scenario"}</p><h2>${allyCrisis ? `Security request from ${escapeHtml(countryName(state.crisis.targetCode))}` : `Dispute with ${escapeHtml(countryName(state.crisis.targetCode))}`}</h2>
        <p>${allyCrisis ? "A mutual defense partner has asked for support during a regional security crisis. Choose whether and how to help; the outcome is resolved abstractly." : "A contested region has become the focus of a bilateral dispute. Choose how to respond; the outcome is resolved abstractly."}</p>
        <div class="challenge-options">
          ${allyCrisis
            ? `<button class="choice-button" data-action="resolve-crisis" data-approach="support"><strong>Provide defensive support</strong><small>Commit resources to help protect your ally.</small></button>
              <button class="choice-button" data-action="resolve-crisis" data-approach="arbitrate"><strong>Urge a peaceful settlement</strong><small>Use diplomatic influence to reduce the risk of escalation.</small></button>
              <button class="choice-button" data-action="resolve-crisis" data-approach="stand-aside"><strong>Stay out of the dispute</strong><small>Preserve resources, but risk weakening the alliance.</small></button>`
            : `<button class="choice-button" data-action="resolve-crisis" data-approach="arbitrate"><strong>Seek international arbitration</strong><small>Use diplomatic influence to pursue a peaceful settlement.</small></button>
              <button class="choice-button" data-action="resolve-crisis" data-approach="defend"><strong>Reinforce a defensive posture</strong><small>Use readiness and treasury to protect your position.</small></button>
              <button class="choice-button" data-action="resolve-crisis" data-approach="settle"><strong>Negotiate a compromise</strong><small>Prioritize stability, with a chance of a border adjustment.</small></button>`}
        </div>
      </section>`;
  }
  return markup;
}

function renderDiplomacy() {
  const selected = COUNTRIES.some((country) => country.code === targetCode && country.code !== state.countryCode)
    ? targetCode
    : defaultTargetCode();
  const treatyMarkup = state.treaties.length
    ? state.treaties.map((treaty) => `<div class="list-row"><span><strong>${escapeHtml(countryName(treaty.country))}</strong><small>${escapeHtml(treatyName(treaty.type))} · signed ${treaty.year}</small></span><span class="status-tag">ACTIVE</span></div>`).join("")
    : `<p class="empty-state">No treaties yet. Start by choosing a partner country.</p>`;
  const tradeMarkup = state.tradePartners.length
    ? state.tradePartners.map((code) => `<div class="list-row"><span><strong>${escapeHtml(countryName(code))}</strong><small>Annual trade income: 7B</small></span><span class="status-tag">TRADING</span></div>`).join("")
    : `<p class="empty-state">No trade agreements yet.</p>`;
  return `
    <section class="page-heading"><div><p class="eyebrow">Foreign affairs</p><h1>Diplomacy desk</h1><p class="lede">Build durable relationships, negotiate formal agreements, and open new markets.</p></div></section>
    <section class="diplomacy-grid">
      <div class="panel diplomacy-panel">
        <p class="eyebrow">Propose an agreement</p><h2>Choose a partner</h2>
        <label class="field-label" for="partner-select">Country</label><select id="partner-select">${countryOptions(selected)}</select>
        <div class="relationship-meter"><span>Current relations</span><strong>${relationWith(selected)} / 100</strong></div>
        <p class="small-copy">A country's response depends on your relationship and diplomatic influence. A proposal uses one government action.</p>
        <label class="field-label" for="treaty-select">Agreement</label>
        <select id="treaty-select">
          <option value="alliance">Mutual defense treaty</option>
          <option value="nonaggression">Non-aggression pact</option>
          <option value="trade">Trade agreement</option>
        </select>
        <button class="primary-button" data-action="propose-treaty" ${state.actions < 1 || state.influence < 5 ? "disabled" : ""}>Send proposal · 5 influence</button>
        <div class="form-divider"></div>
        <p class="eyebrow">Trade and prosperity</p><h2>Open a trade agreement</h2>
        <p class="small-copy">Trade can create recurring revenue and deepen ties. A new deal uses one government action.</p>
        <button class="secondary-button" data-action="propose-trade" ${state.actions < 1 || state.tradePartners.includes(selected) ? "disabled" : ""}>Propose trade with ${escapeHtml(countryName(selected))}</button>
      </div>
      <aside class="diplomacy-aside">
        <section class="panel"><p class="eyebrow">Signed agreements</p><h2>Treaties</h2><div class="list-stack">${treatyMarkup}</div></section>
        <section class="panel"><p class="eyebrow">Economic links</p><h2>Trade partners</h2><div class="list-stack">${tradeMarkup}</div></section>
      </aside>
    </section>
  `;
}

function treatyName(type) {
  return {
    alliance: "Mutual defense treaty",
    nonaggression: "Non-aggression pact",
    trade: "Trade agreement",
  }[type] || "Agreement";
}

function renderWorld() {
  const profiles = COUNTRIES
    .filter((country) => country.code !== state.countryCode)
    .map((country) => ({ ...country, profile: nationProfile(country.code), relation: relationWith(country.code) }))
    .sort((left, right) => right.profile.influence - left.profile.influence);
  const rows = profiles.map((country) => `
    <button class="country-row" data-action="set-target" data-country="${country.code}">
      <span class="country-name">${escapeHtml(country.name)}${state.treaties.some((treaty) => treaty.country === country.code && treaty.type === "alliance") ? '<small class="ally-badge">ALLY</small>' : ""}</span>
      <span class="country-stat"><small>Influence</small>${country.profile.influence}</span>
      <span class="country-stat"><small>Economy</small>${country.profile.economy}</span>
      <span class="country-stat"><small>Relations</small>${country.relation}</span>
      <span class="country-action">Diplomacy →</span>
    </button>`).join("");
  return `
    <section class="page-heading"><div><p class="eyebrow">World overview</p><h1>Countries &amp; relations</h1><p class="lede">Explore the international landscape and choose a country to engage through diplomacy.</p></div></section>
    <section class="panel world-panel">
      <div class="panel-heading"><div><p class="eyebrow">International directory</p><h2>${COUNTRIES.length} countries and territories</h2></div><label class="search-field"><span class="sr-only">Filter countries</span><input id="world-filter" type="search" placeholder="Search countries"></label></div>
      <div class="country-list" id="country-list">${rows}</div>
      <p class="small-copy world-note">Country profiles are generated for gameplay and are not real-world rankings. Borders and crisis outcomes are alternate-history abstractions.</p>
    </section>
  `;
}

function renderBriefings() {
  const entries = state.feed.map((entry) => `
    <article class="briefing-item">
      <div class="briefing-meta"><span>${escapeHtml(entry.category)}</span><time>YEAR ${entry.year}</time></div>
      <h2>${escapeHtml(entry.title)}</h2><p>${escapeHtml(entry.text)}</p>
    </article>`).join("");
  return `
    <section class="page-heading"><div><p class="eyebrow">Situation room</p><h1>Briefings</h1><p class="lede">A record of the decisions, events, and agreements shaping your campaign.</p></div></section>
    <section class="briefing-list">${entries || '<p class="empty-state">No briefings yet.</p>'}</section>
  `;
}

function addBriefing(category, title, text) {
  state.feed.unshift({ year: state.year, category, title, text });
  state.feed = state.feed.slice(0, 60);
}

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

function spendAction() {
  if (state.actions < 1) {
    showNotice("No government actions remain this year.");
    return false;
  }
  state.actions -= 1;
  return true;
}

function applyEffects(effects) {
  for (const [key, amount] of Object.entries(effects)) {
    if (key === "treasury") {
      state.treasury = Math.max(0, state.treasury + amount);
    } else if (Number.isFinite(state[key])) {
      state[key] = clamp(state[key] + amount);
    }
  }
}

function handleAction(action, button) {
  switch (action) {
    case "start": {
      const formData = new FormData(document.querySelector("#start-form"));
      newCampaign(formData.get("country"));
      break;
    }
    case "new-campaign":
      if (window.confirm("Start a new campaign? Your current campaign will be replaced.")) {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
          showNotice("The old campaign could not be removed from browser storage.");
        }
        state = null;
        render();
      }
      break;
    case "invest":
      runInvestment("economy", 24, 6, "economy", "Investment plan approved", "Public investment is expected to strengthen future revenue.");
      break;
    case "services":
      runInvestment("stability", 16, 8, "stability", "Public services strengthened", "New funding supports essential services and public confidence.");
      break;
    case "defense":
      runInvestment("readiness", 20, 9, "readiness", "Defensive readiness improved", "Funding improves the country's ability to protect its people and support its partners.");
      break;
    case "diplomacy":
      runInvestment("influence", 12, 8, "influence", "Diplomatic capacity expanded", "New resources strengthen international engagement.");
      break;
    case "resolve-event":
      resolveEvent(button.dataset.option);
      break;
    case "resolve-crisis":
      resolveCrisis(button.dataset.approach);
      break;
    case "advance-year":
      advanceYear();
      break;
    case "propose-treaty":
      proposeTreaty();
      break;
    case "propose-trade":
      proposeTrade();
      break;
    case "set-target":
      targetCode = button.dataset.country;
      activeView = "diplomacy";
      render();
      break;
    default:
      break;
  }
}

function runInvestment(stat, cost, increase, label, title, text) {
  if (state.actions < 1 || state.treasury < cost || state[stat] >= 100) return;
  if (!spendAction()) return;
  state.treasury -= cost;
  state[stat] = clamp(state[stat] + increase);
  addBriefing(label.toUpperCase(), title, text);
  saveState();
  render();
}

function resolveEvent(optionId) {
  const event = state.pendingEvent;
  const option = event?.options.find((choice) => choice.id === optionId);
  if (!option) return;
  if (option.effects.treasury < 0 && state.treasury < Math.abs(option.effects.treasury)) {
    showNotice("Your treasury cannot cover that response. Choose another option.");
    return;
  }
  applyEffects(option.effects);
  state.pendingEvent = null;
  addBriefing("GLOBAL EVENT", `${event.title}: ${option.title}`, option.detail);
  saveState();
  render();
}

function resolveCrisis(approach) {
  if (!state.crisis) return;
  const crisis = state.crisis;
  if (crisis.defendingAlly) {
    const relation = relationWith(crisis.targetCode);
    let success;
    let result;
    if (approach === "support") {
      if (state.treasury < 14) {
        showNotice("Your treasury needs at least 14B to support this ally.");
        return;
      }
      state.treasury -= 14;
      success = Math.random() < Math.min(0.95, 0.35 + state.readiness / 170);
      if (success) {
        state.influence = clamp(state.influence + 5);
        result = `Your support helps ${countryName(crisis.targetCode)} secure a peaceful resolution.`;
      } else {
        state.stability = clamp(state.stability - 3);
        result = `Your support does not prevent the crisis from worsening for ${countryName(crisis.targetCode)}.`;
      }
    } else if (approach === "arbitrate") {
      state.influence = clamp(state.influence - 3);
      success = Math.random() < 0.56 + state.influence / 400;
      result = success
        ? `Diplomatic efforts help ${countryName(crisis.targetCode)} reach a peaceful settlement.`
        : "Mediation does not resolve the crisis, and your ally is disappointed by the outcome.";
    } else if (approach === "stand-aside") {
      success = false;
      result = `Your government declines to support ${countryName(crisis.targetCode)}. The alliance is under strain.`;
    } else {
      return;
    }
    state.relations[crisis.targetCode] = clamp(relation + (success ? 12 : -15));
    if (!success && approach === "stand-aside") {
      const treatyIndex = state.treaties.findIndex((treaty) => treaty.country === crisis.targetCode && treaty.type === "alliance");
      if (treatyIndex >= 0 && state.relations[crisis.targetCode] < 25) state.treaties.splice(treatyIndex, 1);
    }
    state.crisis = null;
    addBriefing("ALLIANCE SECURITY", `Response to ${countryName(crisis.targetCode)}`, result);
    saveState();
    render();
    return;
  }
  let successChance;
  if (approach === "arbitrate") {
    successChance = 0.56 + state.influence / 400;
    state.influence = clamp(state.influence - 3);
  } else if (approach === "defend") {
    if (state.treasury < 12) {
      showNotice("Your treasury needs at least 12B to support this response.");
      return;
    }
    state.treasury -= 12;
    successChance = 0.38 + state.readiness / 160;
  } else if (approach === "settle") {
    state.stability = clamp(state.stability + 3);
    successChance = 0.48 + state.stability / 350;
  } else {
    return;
  }
  const success = Math.random() < successChance;
  let result;
  if (success) {
    const gainsRegion = approach === "defend" || Math.random() < 0.35;
    if (gainsRegion) state.territory += 1;
    result = gainsRegion
      ? `The settlement favors ${countryName(state.countryCode)}. One region comes under its administration.`
      : "The dispute is contained through a peaceful settlement. No borders change.";
    state.stability = clamp(state.stability + 3);
  } else {
    state.territory = Math.max(1, state.territory - 1);
    state.stability = clamp(state.stability - 5);
    result = "Negotiations break down, and one region is lost from your country's administration.";
  }
  state.relations[crisis.targetCode] = clamp(relationWith(crisis.targetCode) + (success ? 5 : -8));
  state.crisis = null;
  addBriefing("TERRITORIAL DISPUTE", `Dispute with ${countryName(crisis.targetCode)} resolved`, result);
  saveState();
  render();
}

function proposeTreaty() {
  const partner = document.querySelector("#partner-select").value;
  const type = document.querySelector("#treaty-select").value;
  if (state.actions < 1 || state.influence < 5) return;
  if (state.treaties.some((treaty) => treaty.country === partner && treaty.type === type)
    || (type === "trade" && state.tradePartners.includes(partner))) {
    showNotice("That agreement is already active.");
    return;
  }
  if (!spendAction()) return;
  state.influence = clamp(state.influence - 5);
  const relation = relationWith(partner);
  const chance = Math.min(0.9, 0.35 + relation / 150 + state.influence / 400);
  if (Math.random() < chance) {
    state.treaties.push({ country: partner, type, year: state.year });
    if (type === "trade") state.tradePartners.push(partner);
    state.relations[partner] = clamp(relation + 12);
    addBriefing("DIPLOMACY", `${treatyName(type)} signed with ${countryName(partner)}`, "Both governments agree to deepen cooperation through a formal treaty.");
    showNotice(`${countryName(partner)} accepted your proposal.`);
  } else {
    state.relations[partner] = clamp(relation - 4);
    addBriefing("DIPLOMACY", `Proposal declined by ${countryName(partner)}`, "The country declined for now. Consider strengthening relations before making another proposal.");
    showNotice(`${countryName(partner)} declined the proposal.`);
  }
  saveState();
  render();
}

function proposeTrade() {
  const partner = document.querySelector("#partner-select").value;
  if (state.actions < 1 || state.tradePartners.includes(partner)
    || state.treaties.some((treaty) => treaty.country === partner && treaty.type === "trade")) return;
  if (!spendAction()) return;
  const relation = relationWith(partner);
  if (Math.random() < 0.55 + relation / 220) {
    state.tradePartners.push(partner);
    state.treaties.push({ country: partner, type: "trade", year: state.year });
    state.relations[partner] = clamp(relation + 8);
    addBriefing("TRADE", `Trade agreement opened with ${countryName(partner)}`, "The new agreement adds 7B to annual trade revenue.");
    showNotice(`${countryName(partner)} agreed to trade.`);
  } else {
    state.relations[partner] = clamp(relation - 3);
    addBriefing("TRADE", `Trade proposal declined by ${countryName(partner)}`, "Talks can be revisited after relations improve.");
    showNotice(`${countryName(partner)} declined the trade proposal.`);
  }
  saveState();
  render();
}

function advanceYear() {
  if (state.actions > 0 || state.pendingEvent || state.crisis) return;
  const income = 22 + Math.round(state.economy * 0.55) + state.tradePartners.length * 7
    + state.treaties.filter((treaty) => treaty.type === "alliance").length * 2;
  const upkeep = Math.round(state.readiness * 0.32) + state.treaties.length;
  state.treasury = Math.max(0, state.treasury + income - upkeep);
  if (state.treasury === 0) {
    state.readiness = clamp(state.readiness - 4);
    state.stability = clamp(state.stability - 3);
  }
  state.year += 1;
  state.actions = 2;
  state.pendingEvent = JSON.parse(JSON.stringify(GLOBAL_EVENTS[Math.floor(Math.random() * GLOBAL_EVENTS.length)]));
  if (state.territory > 1 && Math.random() < 0.24) {
    const alliedCountries = state.treaties
      .filter((treaty) => treaty.type === "alliance")
      .map((treaty) => treaty.country);
    const defendingAlly = alliedCountries.length > 0 && Math.random() < 0.45;
    const possibleTargets = defendingAlly
      ? alliedCountries
      : COUNTRY_CODES.filter((code) => code !== state.countryCode);
    const target = possibleTargets[Math.floor(Math.random() * possibleTargets.length)];
    state.crisis = { targetCode: target, defendingAlly };
  }
  addBriefing("ANNUAL REVIEW", `Year ${state.year} begins`, `Revenue of ${income}B and commitments of ${upkeep}B were added to the national ledger.`);
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

app.addEventListener("submit", (event) => {
  if (event.target.id !== "start-form") return;
  event.preventDefault();
  handleAction("start");
});

app.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action], [data-view]");
  if (!button || !app.contains(button)) return;
  if (button.dataset.view) {
    activeView = button.dataset.view;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  handleAction(button.dataset.action, button);
});

app.addEventListener("change", (event) => {
  if (event.target.id === "partner-select") {
    targetCode = event.target.value;
    const relationship = app.querySelector(".relationship-meter strong");
    if (relationship) relationship.textContent = `${relationWith(targetCode)} / 100`;
    const tradeButton = app.querySelector('[data-action="propose-trade"]');
    if (tradeButton) {
      tradeButton.textContent = `Propose trade with ${countryName(targetCode)}`;
      tradeButton.disabled = state.actions < 1
        || state.tradePartners.includes(targetCode)
        || state.treaties.some((treaty) => treaty.country === targetCode && treaty.type === "trade");
    }
  }
});

app.addEventListener("input", (event) => {
  if (event.target.id !== "world-filter") return;
  const query = event.target.value.trim().toLocaleLowerCase();
  app.querySelectorAll(".country-row").forEach((row) => {
    row.hidden = !row.querySelector(".country-name").textContent.toLocaleLowerCase().includes(query);
  });
});

document.querySelectorAll(".nav-button").forEach((button) => {
  button.addEventListener("click", () => {
    if (!state) return;
    activeView = button.dataset.view;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

render();
