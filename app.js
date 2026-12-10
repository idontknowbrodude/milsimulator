"use strict";

const STORAGE_KEY = "field-notes-simulator-v1";

const BRANCHES = {
  Army: {
    description: "Land service",
    assignment: ["Logistics Specialist", "Communications Specialist", "Medical Support Specialist", "Personnel Specialist"],
    ranks: ["Private", "Private Second Class", "Private First Class", "Specialist", "Sergeant", "Staff Sergeant", "Sergeant First Class", "Master Sergeant", "Sergeant Major"],
    achievement: "Army Achievement Medal",
  },
  Navy: {
    description: "Sea service",
    assignment: ["Logistics Specialist", "Electronics Technician", "Medical Support Specialist", "Personnel Specialist"],
    ranks: ["Seaman Recruit", "Seaman Apprentice", "Seaman", "Petty Officer Third Class", "Petty Officer Second Class", "Petty Officer First Class", "Chief Petty Officer", "Senior Chief Petty Officer", "Master Chief Petty Officer"],
    achievement: "Navy and Marine Corps Achievement Medal",
  },
  "Air Force": {
    description: "Air service",
    assignment: ["Aircraft Maintenance Specialist", "Cyber Support Specialist", "Medical Support Specialist", "Personnel Specialist"],
    ranks: ["Airman Basic", "Airman", "Airman First Class", "Senior Airman", "Staff Sergeant", "Technical Sergeant", "Master Sergeant", "Senior Master Sergeant", "Chief Master Sergeant"],
    achievement: "Air and Space Achievement Medal",
  },
  "Marine Corps": {
    description: "Expeditionary service",
    assignment: ["Logistics Specialist", "Communications Specialist", "Medical Support Specialist", "Personnel Specialist"],
    ranks: ["Private", "Private First Class", "Lance Corporal", "Corporal", "Sergeant", "Staff Sergeant", "Gunnery Sergeant", "Master Sergeant", "Sergeant Major"],
    achievement: "Navy and Marine Corps Achievement Medal",
  },
  "Coast Guard": {
    description: "Maritime service",
    assignment: ["Maritime Operations Specialist", "Electronics Technician", "Medical Support Specialist", "Personnel Specialist"],
    ranks: ["Seaman Recruit", "Seaman Apprentice", "Seaman", "Petty Officer Third Class", "Petty Officer Second Class", "Petty Officer First Class", "Chief Petty Officer", "Senior Chief Petty Officer", "Master Chief Petty Officer"],
    achievement: "Coast Guard Achievement Medal",
  },
  "Space Force": {
    description: "Space service",
    assignment: ["Space Systems Specialist", "Cyber Support Specialist", "Logistics Specialist", "Personnel Specialist"],
    ranks: ["Specialist 1", "Specialist 2", "Specialist 3", "Specialist 4", "Sergeant", "Technical Sergeant", "Master Sergeant", "Senior Master Sergeant", "Chief Master Sergeant"],
    achievement: "Air and Space Achievement Medal",
  },
};

const TRAINING_EVENTS = [
  {
    title: "First formation",
    text: "The first days are a blur of names, instructions, and unfamiliar routines. Someone in your group is struggling to keep up. How do you respond?",
    options: [
      { title: "Take time to help them", detail: "Build trust early, even if it costs you some rest.", effects: { bonds: 12, conduct: 3 }, result: "You stay behind to go over the routine together. The two of you start looking out for each other." },
      { title: "Keep your focus on your own progress", detail: "Learn the routine and make sure you meet the standard.", effects: { readiness: 9, conduct: 5 }, result: "You keep your head down and learn the routine. Your attention to detail is noticed." },
      { title: "Ask the instructor for guidance", detail: "Get clear direction before the group falls further behind.", effects: { leadership: 8, conduct: 7 }, result: "You ask for a demonstration. The whole group benefits from the extra explanation." },
    ],
  },
  {
    title: "A difficult week",
    text: "A demanding week of training has left the group tired. Your instructor asks for volunteers to organize tomorrow's shared tasks.",
    options: [
      { title: "Volunteer to coordinate", detail: "Take responsibility for a team effort.", effects: { leadership: 12, readiness: 5 }, result: "You make a simple plan, listen to the others, and get the group organized." },
      { title: "Offer practical help where needed", detail: "Support the team without taking charge.", effects: { bonds: 9, conduct: 6 }, result: "You pitch in wherever there is a gap. People remember that you were dependable." },
      { title: "Ask for a clear assignment", detail: "Do your part well and avoid confusion.", effects: { conduct: 10, readiness: 5 }, result: "You clarify your responsibilities and complete them carefully." },
    ],
  },
  {
    title: "Standards and accountability",
    text: "You notice a small mistake in a shared task just before inspection. There is still time to correct it, but it means speaking up.",
    options: [
      { title: "Own the mistake and fix it", detail: "Be accountable and make the correction yourself.", effects: { conduct: 13, leadership: 4 }, result: "You bring it forward and correct it. The instructor values your honesty." },
      { title: "Bring the group together to correct it", detail: "Make sure everyone understands what went wrong.", effects: { leadership: 9, bonds: 6 }, result: "The group works through the correction together and learns from it." },
      { title: "Quietly check the instructions again", detail: "Confirm the standard before deciding what to do.", effects: { readiness: 8, conduct: 6 }, result: "You verify the instructions, then make the correction with confidence." },
    ],
  },
];

const CAREER_EVENTS = [
  {
    title: "A new colleague",
    text: "Someone new has arrived at your unit and seems unsure of the local routine. You have a busy day ahead.",
    options: [
      { title: "Show them the ropes", detail: "Make time to help a new teammate settle in.", effects: { bonds: 10, leadership: 5 }, result: "You walk them through the basics. Before long, they are contributing to the team." },
      { title: "Invite them to join your team", detail: "Make space for them in the work already underway.", effects: { bonds: 8, readiness: 4 }, result: "They get to know the team over the course of the day and find their footing." },
      { title: "Point them to the right resources", detail: "Help them find accurate answers and keep your own work on track.", effects: { conduct: 6, readiness: 5 }, result: "You connect them with the right people and finish your own responsibilities on time." },
    ],
  },
  {
    title: "A chance to lead",
    text: "Your supervisor asks you to coordinate a routine team project while they handle other priorities.",
    options: [
      { title: "Take the lead", detail: "Coordinate the work and keep everyone informed.", effects: { leadership: 11, readiness: 5 }, result: "You set expectations, check in with the team, and deliver the project on schedule." },
      { title: "Share responsibility with a colleague", detail: "Ask an experienced teammate to work alongside you.", effects: { leadership: 6, bonds: 7 }, result: "You share the workload and learn a useful approach from your colleague." },
      { title: "Ask for clear priorities first", detail: "Confirm what matters most before committing the team.", effects: { conduct: 8, readiness: 5 }, result: "You confirm the priorities and keep the team's effort focused." },
    ],
  },
  {
    title: "Work-life balance",
    text: "Several busy weeks have taken a toll. A teammate notices and asks how you are doing.",
    options: [
      { title: "Talk honestly and ask for support", detail: "Check in with someone you trust.", effects: { wellness: 11, bonds: 7 }, result: "You have a frank conversation and make a plan to take better care of yourself." },
      { title: "Make time to rest and reset", detail: "Use available downtime to recover.", effects: { wellness: 12, readiness: 3 }, result: "A little time away from the routine helps you return with a clearer head." },
      { title: "Check in on your teammate too", detail: "Make the conversation mutual and supportive.", effects: { bonds: 10, wellness: 5 }, result: "You listen to each other. It feels easier to face a hard week as a team." },
    ],
  },
  {
    title: "A professional development course",
    text: "A short course related to your assigned specialty is available. It would mean rearranging a few personal plans.",
    options: [
      { title: "Apply for the course", detail: "Invest time in your professional skills.", effects: { readiness: 10, leadership: 4, merit: 2 }, result: "You complete the course and return with skills that help the whole team." },
      { title: "Ask your supervisor how it fits your goals", detail: "Get advice before committing.", effects: { conduct: 6, leadership: 4 }, result: "Your supervisor helps you make a development plan that fits your current responsibilities." },
      { title: "Pass this time and focus on your current workload", detail: "Keep your attention on the commitments already made.", effects: { conduct: 5, wellness: 3 }, result: "You complete your current work to a high standard and keep the course in mind for next time." },
    ],
  },
  {
    title: "Deployment opportunity",
    text: "Your unit is preparing for an overseas assignment. Volunteers are being considered, and the decision will affect your family and your team.",
    options: [
      { title: "Volunteer for the assignment", detail: "Take on a challenging tour away from home. There is some added uncertainty.", effects: { readiness: 7, leadership: 5, merit: 2, deployment: true }, risk: 0.025, result: "You volunteer and are selected. The tour is demanding, but you and your team support one another through it.", riskResult: "You volunteer and are selected. During the tour, you are killed in the line of duty. Your service and the people you supported are recorded with honor." },
      { title: "Ask your family and supervisor before deciding", detail: "Take time to understand what the assignment would mean.", effects: { conduct: 6, bonds: 4 }, result: "After thoughtful conversations, you decide this is not the right time. Your supervisor respects the care you took with the decision." },
      { title: "Stay with your current unit", detail: "Continue the work your team is doing at home station.", effects: { readiness: 4, conduct: 5 }, result: "You remain with your unit and help keep its day-to-day work running smoothly." },
    ],
  },
  {
    title: "Recognition for your work",
    text: "A supervisor tells you that your steady work has made a difference to the unit. They ask whether you would like to take on a little more responsibility.",
    options: [
      { title: "Accept the added responsibility", detail: "Stretch yourself and support the team's goals.", effects: { leadership: 8, merit: 2, readiness: 4 }, result: "You take on the extra responsibility and earn the trust of your team." },
      { title: "Accept, with a plan to share the workload", detail: "Step up while making sure the team has what it needs.", effects: { leadership: 7, bonds: 5, merit: 1 }, result: "You take on the role and help a colleague grow by sharing what you know." },
      { title: "Thank them and focus on your current duties", detail: "Keep building consistency before taking on more.", effects: { conduct: 6, wellness: 3 }, result: "You thank your supervisor and continue to deliver reliable work." },
    ],
  },
];

const initialState = () => ({ active: null, records: [] });
let state = loadState();
let selectedBranch = "";
let selectedGender = "";
let activeView = "career";
let noticeTimer;

const careerView = document.querySelector("#career-view");
const recordsView = document.querySelector("#records-view");
const recordCount = document.querySelector("#record-count");
const notice = document.querySelector("#notice");

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState();
    const parsed = JSON.parse(saved);
    if (!parsed || !Array.isArray(parsed.records) || (parsed.active !== null && typeof parsed.active !== "object")) {
      throw new Error("Saved career data has an unexpected format.");
    }
    return parsed;
  } catch (error) {
    console.error("Could not load saved career data:", error);
    return initialState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error("Could not save career data:", error);
    showNotice("Progress could not be saved on this device. Check your browser's storage settings.");
    return false;
  }
}

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = false;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => { notice.hidden = true; }, 5000);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function render() {
  recordCount.textContent = String(state.records.length);
  careerView.hidden = activeView !== "career";
  recordsView.hidden = activeView !== "records";
  document.querySelectorAll(".nav-button").forEach((button) => {
    const active = button.dataset.view === activeView;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  if (activeView === "career") renderCareer();
  else renderRecords();
}

function renderCareer() {
  if (!state.active) {
    renderEnlistment();
    return;
  }
  const career = state.active;
  if (career.status === "retired" || career.status === "kia") {
    careerView.innerHTML = renderTerminal(career);
    careerView.querySelector("#start-another")?.addEventListener("click", () => {
      state.active = null;
      saveState();
      render();
    });
    return;
  }
  careerView.innerHTML = renderActiveCareer(career);
  careerView.querySelectorAll("[data-option]").forEach((button) => {
    button.addEventListener("click", () => chooseOption(Number(button.dataset.option)));
  });
  careerView.querySelector("#continue-career")?.addEventListener("click", continueCareer);
  careerView.querySelector("#retire-career")?.addEventListener("click", retireCareer);
}

function renderEnlistment() {
  const branches = Object.entries(BRANCHES).map(([name, branch]) => `
    <button class="select-card ${selectedBranch === name ? "selected" : ""}" type="button" data-branch="${escapeHtml(name)}" aria-pressed="${selectedBranch === name}">
      <strong>${escapeHtml(name)}</strong><span>${escapeHtml(branch.description)}</span>
    </button>`).join("");
  const genders = ["Woman", "Man", "Nonbinary"].map((gender) => `
    <button class="select-card ${selectedGender === gender ? "selected" : ""}" type="button" data-gender="${gender}" aria-pressed="${selectedGender === gender}">
      <strong>${gender}</strong>
    </button>`).join("");
  careerView.innerHTML = `
    <div class="enlistment">
      <div class="enlistment-copy">
        <p class="eyebrow">A life in service, one decision at a time</p>
        <h1>Your story begins<br><span>with a choice.</span></h1>
        <p class="lede">Choose a branch and your gender. Your training, specialty, relationships, deployments, and reputation will take shape through the decisions you make along the way.</p>
        <div class="choice-group">
          <span class="choice-label">01 / Choose your branch</span>
          <div class="choice-grid">${branches}</div>
        </div>
        <div class="choice-group">
          <span class="choice-label">02 / Choose your gender</span>
          <div class="choice-grid gender-grid">${genders}</div>
        </div>
        <button id="begin-career" class="primary-button" type="button" ${selectedBranch && selectedGender ? "" : "disabled"}>Begin your service <span aria-hidden="true">→</span></button>
        <p class="small-copy">No background or specialty to pick. Your first assignment is determined by the service.</p>
      </div>
      <aside class="enlistment-aside">
        <span class="aside-number">A PERSONAL HISTORY</span>
        <h2>Every choice leaves a mark.</h2>
        <p class="small-copy">Build a career through training, everyday work, friendships, and the moments that test your judgment. Promotions and decorations follow the record you build.</p>
        <div class="aside-rule"></div>
        <div class="aside-list">
          <span>Make decisions that shape your reputation</span>
          <span>Serve in a specialty assigned to you</span>
          <span>Retire or complete a life of service</span>
          <span>Keep each finished story in your records</span>
        </div>
      </aside>
    </div>`;
  careerView.querySelectorAll("[data-branch]").forEach((button) => button.addEventListener("click", () => {
    selectedBranch = button.dataset.branch;
    renderCareer();
  }));
  careerView.querySelectorAll("[data-gender]").forEach((button) => button.addEventListener("click", () => {
    selectedGender = button.dataset.gender;
    renderCareer();
  }));
  careerView.querySelector("#begin-career").addEventListener("click", beginCareer);
}

function beginCareer() {
  if (!BRANCHES[selectedBranch] || !["Woman", "Man", "Nonbinary"].includes(selectedGender)) return;
  const branch = BRANCHES[selectedBranch];
  const assignment = branch.assignment[Math.floor(Math.random() * branch.assignment.length)];
  state.active = {
    id: `${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    branch: selectedBranch,
    gender: selectedGender,
    assignment,
    status: "training",
    trainingStep: 0,
    year: 0,
    rankIndex: 0,
    merit: 0,
    stats: { readiness: 50, leadership: 35, conduct: 50, bonds: 35, wellness: 70 },
    deployments: 0,
    medals: [],
    history: [{ year: 0, title: "Enlisted", text: `Began initial training in the ${selectedBranch}.` }],
    currentEvent: 0,
    lastOutcome: "",
  };
  selectedBranch = "";
  selectedGender = "";
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function currentEvent(career) {
  if (career.status === "training") return TRAINING_EVENTS[career.trainingStep];
  if (career.status === "deployed") return deploymentEvent();
  if (!career.currentEvent) career.currentEvent = Math.floor(Math.random() * CAREER_EVENTS.length);
  return CAREER_EVENTS[career.currentEvent];
}

function deploymentEvent() {
  return {
    title: "A demanding tour",
    text: "The assignment is underway. The work is tiring, and the people around you are relying on one another to get through it.",
    options: [
      { title: "Look after your team", detail: "Check in with the people around you and ask for help when you need it.", effects: { bonds: 11, wellness: 5, merit: 2 }, result: "You make time to check on your teammates. The tour is hard, but the team comes through it together.", risk: 0.015, riskResult: "While supporting your team, you are killed in the line of duty. Your service is remembered with honor." },
      { title: "Stay steady and follow the plan", detail: "Keep routines clear and communicate carefully.", effects: { conduct: 9, readiness: 7, merit: 1 }, result: "You stay focused, follow established guidance, and help your team maintain a steady routine.", risk: 0.01, riskResult: "You are killed in the line of duty during the tour. Your service is remembered with honor." },
      { title: "Speak up about a concern", detail: "Raise a concern through the appropriate channels.", effects: { leadership: 7, conduct: 9 }, result: "Your concern is heard and addressed. Speaking up helps the team make a safer, clearer plan.", risk: 0.005, riskResult: "You are killed in the line of duty during the tour. Your service is remembered with honor." },
    ],
  };
}

function rankName(career) {
  return BRANCHES[career.branch].ranks[Math.min(career.rankIndex, BRANCHES[career.branch].ranks.length - 1)];
}

function renderActiveCareer(career) {
  const event = currentEvent(career);
  const deployed = career.status === "deployed";
  const options = career.lastOutcome ? "" : event.options.map((option, index) => `
    <button class="decision-button" type="button" data-option="${index}">
      <span><strong>${escapeHtml(option.title)}</strong><small>${escapeHtml(option.detail)}</small></span><span class="decision-arrow" aria-hidden="true">→</span>
    </button>`).join("");
  const eventContent = career.lastOutcome
    ? `<div class="outcome-card"><p class="eyebrow">Decision recorded</p><p>${escapeHtml(career.lastOutcome)}</p><button id="continue-career" class="continue-button" type="button">${career.status === "deployed" ? "Continue deployment" : "Continue your career"} →</button></div>`
    : `<div class="options">${options}</div>`;
  const canRetire = career.year >= 20 && !deployed;
  return `
    <div class="career-layout">
      <div class="career-main">
        <div class="career-header">
          <div><p class="eyebrow">${escapeHtml(career.branch)} / ${career.status === "training" ? "Initial training" : `Year ${career.year + 1}`}</p><h1>Your service</h1></div>
          <span class="status-pill ${deployed ? "deployed" : ""}">${deployed ? "Deployed" : escapeHtml(career.status)}</span>
        </div>
        <article class="event-card">
          <p class="eyebrow">${career.status === "training" ? `Training / ${career.trainingStep + 1} of ${TRAINING_EVENTS.length}` : deployed ? "Overseas assignment" : `Year ${career.year + 1} / A decision`}</p>
          <h2>${escapeHtml(event.title)}</h2>
          <p>${escapeHtml(event.text)}</p>
          <div class="event-meta"><span>${escapeHtml(career.branch)}</span><span>${career.status === "training" ? "Initial training" : escapeHtml(career.assignment)}</span></div>
          ${eventContent}
        </article>
        <section class="info-card timeline-card">
          <h3>Recent history</h3>
          ${renderTimeline(career.history.slice(-5).reverse(), career.year)}
        </section>
      </div>
      <aside class="side-column">
        <section class="info-card">
          <h3>Service profile</h3>
          <div class="rank-name">${escapeHtml(rankName(career))}</div>
          <div class="assignment-name">${escapeHtml(career.assignment)}<br>${escapeHtml(career.branch)}</div>
          <div class="aside-rule"></div>
          <div class="career-facts">
            <div class="fact"><strong>${career.year}</strong><span>Years served</span></div>
            <div class="fact"><strong>${career.deployments}</strong><span>Deployments</span></div>
          </div>
        </section>
        <section class="info-card">
          <h3>Personal record</h3>
          ${renderStat("Readiness", career.stats.readiness)}
          ${renderStat("Leadership", career.stats.leadership)}
          ${renderStat("Conduct", career.stats.conduct)}
          ${renderStat("Team bonds", career.stats.bonds)}
          ${renderStat("Wellbeing", career.stats.wellness)}
        </section>
        <section class="info-card medal-card">
          <h3>Decorations</h3>
          ${career.medals.length ? `<div class="medal-list">${career.medals.map((medal) => `<div class="medal-item"><span class="medal-icon">✦</span><span>${escapeHtml(medal)}</span></div>`).join("")}</div>` : `<p class="empty-medals">No decorations recorded yet. They are earned through service.</p>`}
        </section>
        ${canRetire ? `<section class="info-card"><h3>Next chapter</h3><p class="small-copy">You have completed 20 years of service and are eligible to retire.</p><button id="retire-career" class="retire-button" type="button">Retire and save this story</button></section>` : ""}
      </aside>
    </div>`;
}

function renderStat(label, value) {
  const score = Math.max(0, Math.min(100, Math.round(value)));
  return `<div class="stat-row"><span>${label}</span><span>${score}</span></div><div class="meter" aria-label="${label}: ${score} out of 100"><span style="width:${score}%"></span></div>`;
}

function renderTimeline(items, currentYear) {
  if (!items.length) return `<p class="empty-medals">Your story is just beginning.</p>`;
  return `<div class="timeline">${items.map((item) => `<div class="timeline-item"><div class="timeline-year">${item.year === 0 ? "Enlistment" : `Year ${item.year}${item.year > currentYear ? " / Career milestone" : ""}`}</div><div class="timeline-title">${escapeHtml(item.title)} — ${escapeHtml(item.text)}</div></div>`).join("")}</div>`;
}

function chooseOption(index) {
  const career = state.active;
  if (!career || career.lastOutcome) return;
  const event = currentEvent(career);
  const option = event.options[index];
  if (!option) return;
  const serviceYear = career.year + (career.status === "training" ? 0 : 1);

  Object.entries(option.effects || {}).forEach(([key, value]) => {
    if (key === "deployment") return;
    if (key in career.stats) career.stats[key] = Math.max(0, Math.min(100, career.stats[key] + value));
    else if (key === "merit") career.merit += value;
  });
  career.lastOutcome = option.result;
  if (option.effects?.deployment) {
    career.status = "deployed";
    career.deployments += 1;
    career.lastOutcome = option.result;
  }
  if (option.risk && Math.random() < option.risk) {
    career.year = serviceYear;
    career.status = "kia";
    career.lastOutcome = option.riskResult;
    finishCareer("kia");
    render();
    return;
  }
  career.history.push({ year: serviceYear, title: event.title, text: option.result });
  if (career.status !== "deployed") career.lastOutcome = option.result;
  if (serviceYear > 0 && serviceYear % 3 === 0 && career.rankIndex < 8 && career.merit >= career.rankIndex) {
    career.rankIndex += 1;
    career.merit = Math.max(0, career.merit - career.rankIndex);
    career.history.push({ year: serviceYear, title: "Promotion", text: `Promoted to ${rankName(career)}.` });
  }
  if (career.stats.conduct >= 78 && !career.medals.includes(BRANCHES[career.branch].achievement)) {
    career.medals.push(BRANCHES[career.branch].achievement);
    career.history.push({ year: serviceYear, title: "Decoration awarded", text: `Received the ${BRANCHES[career.branch].achievement} for commendable service.` });
  }
  if (career.deployments >= 1 && !career.medals.includes("Overseas Service Ribbon")) {
    career.medals.push("Overseas Service Ribbon");
  }
  if (career.status === "deployed") career.status = "deployed";
  saveState();
  render();
}

function continueCareer() {
  const career = state.active;
  if (!career || !career.lastOutcome) return;
  if (career.status === "training") {
    career.trainingStep += 1;
    career.lastOutcome = "";
    if (career.trainingStep >= TRAINING_EVENTS.length) {
      career.status = "active";
      const completion = `Completed initial training and received an assignment as a ${career.assignment}.`;
      career.history.push({ year: 0, title: "Training completed", text: completion });
      showNotice(`Training complete. Your assigned specialty is ${career.assignment}.`);
    }
  } else {
    if (career.status === "deployed") {
      career.status = "active";
      career.lastOutcome = "";
      career.year += 1;
      career.history.push({ year: career.year, title: "Deployment completed", text: "Returned from an overseas assignment and rejoined the unit." });
    } else {
      career.year += 1;
      career.lastOutcome = "";
    }
    career.currentEvent = Math.floor(Math.random() * CAREER_EVENTS.length);
    if (career.year % 5 === 0 && career.year > 0) {
      career.stats.wellness = Math.min(100, career.stats.wellness + 3);
    }
  }
  saveState();
  render();
}

function retireCareer() {
  const career = state.active;
  if (!career || career.year < 20 || career.status === "deployed") return;
  career.status = "retired";
  career.history.push({ year: career.year, title: "Retired", text: `Retired after ${career.year} years of service as a ${rankName(career)}.` });
  finishCareer("retired");
  render();
}

function finishCareer(status) {
  const career = state.active;
  if (!career) return;
  career.status = status;
  career.finishedAt = new Date().toISOString();
  if (status === "kia") {
    career.history.push({ year: career.year, title: "Killed in the line of duty", text: "The service member's story is preserved in the service record." });
  }
  state.records.unshift(career);
  state.active = career;
  saveState();
}

function renderTerminal(career) {
  const retired = career.status === "retired";
  return `
    <div class="terminal-panel">
      <p class="eyebrow">${retired ? "A career completed" : "A life remembered"}</p>
      <h2>${retired ? "Your service is complete." : "Your service is remembered."}</h2>
      <p>${retired
        ? `After ${career.year} years in the ${escapeHtml(career.branch)}, you retired as a ${escapeHtml(rankName(career))}. This chapter is saved in Service records.`
        : `Your story in the ${escapeHtml(career.branch)} has been saved in Service records. Your service and the people you stood beside will not be forgotten.`}</p>
      <div class="terminal-actions">
        <button id="start-another" class="primary-button" type="button">Begin a new story <span aria-hidden="true">→</span></button>
        <span class="small-copy">Your previous story remains saved.</span>
      </div>
    </div>`;
}

function renderRecords() {
  const records = state.records;
  recordsView.innerHTML = `
    <div class="records-heading">
      <p class="eyebrow">Your archive</p>
      <h1>Service records</h1>
      <p>Every completed career is kept here: the branch they served, the work they did, the recognition they earned, and the choices that shaped their story.</p>
    </div>
    ${records.length ? `<div class="record-grid">${records.map(renderRecordCard).join("")}</div>` : `
      <div class="empty-records"><h2>No completed stories yet.</h2><p>When a career ends in retirement or loss, its service record will be saved here.</p></div>`}`;
}

function renderRecordCard(career) {
  const kia = career.status === "kia";
  const summary = kia
    ? `Killed in the line of duty during year ${career.year}. Their service is preserved with honor.`
    : `Retired after ${career.year} years of service as a ${rankName(career)}.`;
  const date = career.finishedAt ? new Date(career.finishedAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";
  return `<article class="record-card">
    <div class="record-top">
      <div><div class="record-date">${escapeHtml(date)}</div><h2>${escapeHtml(career.branch)}</h2></div>
      <div class="record-status ${kia ? "kia" : ""}">${kia ? "In memoriam" : "Retired"}</div>
    </div>
    <p class="record-summary">${summary}</p>
    <div class="record-stats">
      <span>${career.year} YEARS</span>
      <span>${career.deployments} DEPLOYMENTS</span>
      <span>${career.medals.length} DECORATIONS</span>
    </div>
    <details class="record-details"><summary>Read full service history</summary>
      <div class="timeline">${career.history.slice().reverse().map((item) => `<div class="timeline-item"><div class="timeline-year">${item.year === 0 ? "Enlistment" : `Year ${item.year}`}</div><div class="timeline-title">${escapeHtml(item.title)} — ${escapeHtml(item.text)}</div></div>`).join("")}</div>
      ${career.medals.length ? `<div class="medal-list">${career.medals.map((medal) => `<div class="medal-item"><span class="medal-icon">✦</span><span>${escapeHtml(medal)}</span></div>`).join("")}</div>` : ""}
    </details>
  </article>`;
}

document.querySelectorAll(".nav-button").forEach((button) => {
  button.addEventListener("click", () => {
    activeView = button.dataset.view;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

render();
