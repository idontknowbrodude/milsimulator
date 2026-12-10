
const STORAGE_KEY = "field-notes-simulator-v1";

const BRANCHES = {
  Army: {
    description: "Land service",
    assignment: ["Logistics Specialist", "Communications Specialist", "Medical Support Specialist", "Personnel Specialist"],
    ranks: ["Private", "Private First Class", "Specialist", "Sergeant", "Staff Sergeant", "Sergeant First Class", "Master Sergeant", "Sergeant Major"],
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

const ASSIGNMENT_DETAILS = {
  "Logistics Specialist": "Coordinate supplies, equipment, and the movement of resources that keep teams operating.",
  "Communications Specialist": "Maintain reliable communications and help teams share accurate information.",
  "Medical Support Specialist": "Support qualified medical teams and help coordinate essential care.",
  "Personnel Specialist": "Help service members navigate records, assignments, and personnel support.",
  "Electronics Technician": "Maintain and troubleshoot the electronic systems used across the service.",
  "Aircraft Maintenance Specialist": "Inspect and service aircraft systems with a focus on safe, reliable operations.",
  "Cyber Support Specialist": "Support defensive cyber operations, network reliability, and technical troubleshooting.",
  "Maritime Operations Specialist": "Support maritime missions through operational coordination and watchstanding.",
  "Space Systems Specialist": "Support space-based systems, mission operations, and technical coordination.",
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
      { title: "Volunteer for the assignment", detail: "Take on a challenging tour away from home.", effects: { readiness: 7, leadership: 5, merit: 2, deployment: true }, result: "You volunteer and are selected. The tour is demanding, but you and your team support one another through it." },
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
  {
    title: "A discrepancy in the records",
    text: "While reviewing routine paperwork, you notice a detail that does not match the source record. The deadline is close, but accuracy matters.",
    options: [
      { title: "Verify it with the original source", detail: "Take the time to confirm the facts before submitting.", effects: { conduct: 8, readiness: 4 }, result: "You check the source, correct the discrepancy, and leave a clear note for the next reviewer." },
      { title: "Ask a colleague to review it with you", detail: "Use a second set of eyes and share what you find.", effects: { bonds: 6, conduct: 6 }, result: "Together, you find the mismatch and correct it before the deadline." },
      { title: "Tell your supervisor the deadline may slip", detail: "Raise the issue early rather than submit uncertain information.", effects: { leadership: 5, conduct: 7 }, result: "You explain the issue early. The team adjusts its schedule and submits a verified record." },
    ],
  },
  {
    title: "A teammate needs a hand",
    text: "A colleague is balancing a demanding personal situation with a full workload. You have your own responsibilities, but notice a task that could be shared.",
    options: [
      { title: "Offer specific, practical help", detail: "Agree on one task you can take on without making promises you cannot keep.", effects: { bonds: 8, leadership: 4 }, result: "You agree on a manageable way to help and encourage your teammate to use the support available to them." },
      { title: "Help them speak with the supervisor", detail: "Support an honest conversation about workload and available options.", effects: { bonds: 6, conduct: 5, wellness: 4 }, result: "You help them prepare for a conversation. The supervisor works with them on a realistic plan." },
      { title: "Keep your commitments and check in later", detail: "Protect your own workload while making time to follow up.", effects: { conduct: 5, wellness: 3, bonds: 4 }, result: "You finish your assigned work and check back in. Your teammate appreciates the follow-through." },
    ],
  },
  {
    title: "A chance to learn",
    text: "An experienced service member offers to walk you through a task that is new to you. The work is not urgent, but learning it would make the team more flexible.",
    options: [
      { title: "Set aside time to learn the process", detail: "Build a skill with guidance from someone experienced.", effects: { readiness: 9, conduct: 3 }, result: "You work through the process under supervision and make notes to help you practice it correctly." },
      { title: "Ask questions and take notes", detail: "Focus on understanding the standard before trying it yourself.", effects: { readiness: 6, bonds: 4 }, result: "You ask focused questions and leave with a clear reference for the next time the task comes up." },
      { title: "Offer to teach the basics to the rest of the team", detail: "Share what you learned, while keeping an experienced reviewer involved.", effects: { leadership: 6, bonds: 4 }, result: "You share the basics with your teammates and make sure an experienced colleague checks the details." },
    ],
  },
  {
    title: "A safety concern",
    text: "During routine work, you spot a condition that could cause an avoidable injury or damage. The task can pause while the concern is checked.",
    options: [
      { title: "Pause and report it through the proper channel", detail: "Follow local procedures and let the responsible person assess it.", effects: { conduct: 8, readiness: 4 }, result: "You pause the affected task and report what you observed. The responsible staff assess it before work resumes." },
      { title: "Ask a qualified colleague to verify what you saw", detail: "Get the right expertise before drawing conclusions.", effects: { conduct: 6, bonds: 4 }, result: "A qualified colleague confirms the concern and helps route it to the people responsible for fixing it." },
      { title: "Document the concern and notify your supervisor", detail: "Make the issue visible so it can be tracked to resolution.", effects: { leadership: 5, conduct: 6 }, result: "You document the issue and notify your supervisor, who assigns follow-up through the normal process." },
    ],
  },
  {
    title: "A demanding schedule",
    text: "Several deadlines have landed in the same week. Your team can meet them, but only if everyone has a clear view of priorities and available time.",
    options: [
      { title: "Help the team map out the work", detail: "Make dependencies and realistic time estimates visible.", effects: { leadership: 7, readiness: 5 }, result: "You help list the tasks and dependencies. The team agrees on priorities and flags a conflict early." },
      { title: "Ask your supervisor to confirm priorities", detail: "Clarify what can move instead of letting quality slip.", effects: { conduct: 7, wellness: 3 }, result: "Your supervisor clarifies what is most important and adjusts one deadline before the workload becomes unmanageable." },
      { title: "Coordinate with a teammate", detail: "Share progress and avoid duplicating effort.", effects: { bonds: 6, readiness: 5 }, result: "You coordinate closely, avoid duplicated work, and give the team an accurate progress update." },
    ],
  },
  {
    title: "Community support",
    text: "Your unit has been asked to help with a local community event. Participation is voluntary, and your regular duties still need to be covered.",
    options: [
      { title: "Volunteer after confirming your schedule", detail: "Make sure the commitment fits your assigned duties.", effects: { bonds: 5, conduct: 5, wellness: 2 }, result: "You confirm coverage with your supervisor, volunteer for a shift, and represent your unit professionally." },
      { title: "Help organize the volunteer roster", detail: "Make participation easier for teammates with different schedules.", effects: { leadership: 6, bonds: 4 }, result: "You help organize the roster so volunteers know their times and regular duties remain covered." },
      { title: "Pass this time and support the team at work", detail: "Keep your existing responsibilities on track.", effects: { conduct: 4, readiness: 4 }, result: "You keep essential work moving while colleagues volunteer, and make a note to join another time." },
    ],
  },
  {
    title: "Feedback after a task",
    text: "After a routine team task, your supervisor gives you constructive feedback on one part of your work. You can apply it on the next assignment.",
    options: [
      { title: "Ask for an example and practice", detail: "Turn the feedback into a specific improvement.", effects: { readiness: 7, conduct: 4 }, result: "You ask for a practical example and apply it during your next task." },
      { title: "Discuss how to measure improvement", detail: "Agree on a clear standard and follow-up.", effects: { leadership: 5, conduct: 5 }, result: "You and your supervisor agree on a clear standard and a time to check your progress." },
      { title: "Thank them and reflect before the next task", detail: "Take the feedback seriously without overreacting.", effects: { wellness: 4, conduct: 4 }, result: "You take time to consider the feedback and use it to prepare for the next assignment." },
    ],
  },
];

const ACTIVITIES = [
  {
    id: "formation",
    title: "Keep up with formation and fitness",
    detail: "Make time for regular unit routines and maintain your general fitness.",
    effects: { readiness: 3, wellness: 2, conduct: 1 },
    result: "You stay consistent with the routine and make time to look after your fitness.",
  },
  {
    id: "duties",
    title: "Complete your assigned duties",
    detail: "Handle a normal shift, keep your work organized, and follow up on loose ends.",
    effects: { conduct: 3, readiness: 2, merit: 1 },
    result: "You complete your assigned work carefully and give the team a clear handoff.",
  },
  {
    id: "practice",
    title: "Practice your specialty",
    detail: "Build confidence in a routine, supervised part of your assigned work.",
    effects: { readiness: 6, conduct: 1 },
    result: "You set aside time for deliberate practice and get useful feedback on your progress.",
  },
  {
    id: "course",
    title: "Study for a qualification",
    detail: "Work through professional learning at a sustainable pace.",
    effects: { readiness: 5, merit: 1 },
    result: "You make steady progress on your studies and identify what to work on next.",
  },
  {
    id: "lead",
    title: "Take the lead on a team task",
    detail: "Coordinate a routine project and keep the team informed.",
    effects: { leadership: 5, bonds: 2, merit: 1 },
    result: "You organize the work, share updates, and help the team finish together.",
  },
  {
    id: "mentor",
    title: "Share what you know",
    detail: "Help a teammate learn a task, with an experienced person available for questions.",
    effects: { leadership: 3, bonds: 4, conduct: 1 },
    result: "You share practical tips and make sure your teammate knows where to get reliable guidance.",
  },
  {
    id: "community",
    title: "Volunteer in the community",
    detail: "Make time for a local service activity while keeping your regular duties covered.",
    effects: { conduct: 3, bonds: 2, wellness: 1 },
    result: "You confirm your schedule, volunteer for a shift, and represent your team professionally.",
  },
  {
    id: "rest",
    title: "Rest and reset",
    detail: "Use available downtime to recover and return with a clearer head.",
    effects: { wellness: 7, readiness: 1 },
    result: "You protect some downtime and come back feeling more rested.",
  },
];

const MONTHLY_ENCOUNTERS = [
  { title: "A last-minute schedule change", stat: "leadership", difficulty: 15, success: "You reorganize the plan and help everyone stay on track.", setback: "The change takes longer than expected, but you keep your part of the work moving." },
  { title: "A teammate needs backup", stat: "bonds", difficulty: 14, success: "You coordinate support and make the workload easier for the whole team.", setback: "You offer what help you can while keeping your own commitments realistic." },
  { title: "A detail that does not add up", stat: "conduct", difficulty: 16, success: "You catch the issue early and help the team correct it.", setback: "You flag the uncertainty so it can be checked before it causes trouble." },
  { title: "A new skill to learn", stat: "readiness", difficulty: 15, success: "You pick up the new process quickly and earn a chance to use it again.", setback: "The new process takes practice, so you ask for feedback and keep working at it." },
  { title: "A demanding week", stat: "wellness", difficulty: 15, success: "You pace yourself, make room to recover, and finish the week in good shape.", setback: "The week is draining, but you notice the strain and make a plan to reset." },
  { title: "A handoff with missing details", stat: "readiness", difficulty: 14, success: "You ask the right questions and leave the next person a clear handoff.", setback: "You identify what is still unclear and make sure it gets followed up." },
  { title: "An unexpected chance to lead", stat: "leadership", difficulty: 17, success: "You step up, bring people together, and deliver a strong result.", setback: "You take on a manageable piece and learn what you would do differently next time." },
  { title: "A disagreement in the team", stat: "bonds", difficulty: 16, success: "You help the group hear each other and agree on a way forward.", setback: "You keep the conversation respectful and give the team time to work it out." },
  { title: "Recognition for steady work", stat: "conduct", difficulty: 15, success: "Your consistency earns notice and a little more trust from the team.", setback: "The recognition is modest, but you get useful feedback for next time." },
  { title: "A small win lifts morale", stat: "wellness", difficulty: 14, success: "You build on the good momentum and help the team enjoy the progress.", setback: "You take the win in stride and keep your focus on what comes next." },
];

const ACTIVITIES_PER_YEAR = 12;
const PROMOTION_TIME_REQUIREMENT = 1;
const PROMOTION_DEVELOPMENT_REQUIREMENT = 1;
const PROMOTION_MERIT_REQUIREMENT = 2;
const CONTACT_NAMES = ["Avery", "Morgan", "Jordan", "Casey", "Taylor", "Riley", "Cameron", "Sam", "Jamie", "Drew"];
const CONTACT_ROLES = ["Teammate", "Supervisor", "Mentor", "Unit colleague"];
const INITIAL_RELATIONSHIPS = [28, 47, 64, 78];
const CONVERSATION_OPTIONS = [
  {
    title: "Ask how they've been doing",
    detail: "Give them room to talk and listen without rushing to fix things.",
    effects: { bonds: 4, wellness: 2 },
    result: "You make time to listen. They appreciate being asked and heard.",
  },
  {
    title: "Share something about your own life",
    detail: "Be open about what's been on your mind and invite an honest conversation.",
    effects: { bonds: 5, wellness: 3 },
    result: "You share what's been on your mind. The conversation feels more mutual.",
  },
  {
    title: "Talk through a challenge together",
    detail: "Compare perspectives and agree on a practical next step.",
    effects: { bonds: 3, leadership: 2, conduct: 2 },
    result: "You talk through the challenge together and agree on a practical next step.",
  },
];

const initialState = () => ({ active: null, records: [] });
let state = loadState();
let selectedBranch = "";
let selectedGender = "";
let selectedAssignment = "";
let selectedConversationContactId = null;
let activeView = "career";
let noticeTimer;

const careerView = document.querySelector("#career-view");
const careerPathsView = document.querySelector("#career-paths-view");
const recordsView = document.querySelector("#records-view");
const newsView = document.querySelector("#news-view");
const recordCount = document.querySelector("#record-count");
const notice = document.querySelector("#notice");

const WORLD_FACTIONS = ["Northern League", "Coastal Compact", "Meridian Republic", "Highland Union", "Eastern Federation", "Riverland Coalition"];
const WORLD_REGIONS = ["the Ardent Strait", "the Vesper borderlands", "the Kestrel corridor", "the Sable Coast", "the Orin Valley"];
const POLITICAL_DEVELOPMENTS = [
  { headline: "A disputed election strains regional ties", text: "The result has prompted demonstrations and competing claims of legitimacy. Neighboring governments are urging restraint.", tension: 10 },
  { headline: "Trade restrictions spark a diplomatic dispute", text: "New restrictions have disrupted cross-border commerce. Officials are discussing a negotiated review, though public criticism is growing.", tension: 8 },
  { headline: "Talks offer a path to de-escalation", text: "Regional representatives have agreed to resume talks and establish a channel for resolving future disputes.", tension: -12 },
  { headline: "A border incident raises tensions", text: "A confusing incident near a disputed crossing has drawn sharp statements from both sides. Independent observers are calling for an investigation.", tension: 14 },
  { headline: "A regional accord is signed", text: "Several governments have agreed to new rules for cooperation and a forum to resolve disputes peacefully.", tension: -16 },
];
const BATTLE_REPORTS = [
  "A clash near {region} has damaged infrastructure and displaced nearby residents. Relief agencies are seeking safe access.",
  "Fighting around {region} has intensified. Both sides report losses, while mediators press for a pause in hostilities.",
  "A brief battle near {region} ended without a decisive change. Local services are strained and civilians are being assisted.",
  "After days of clashes around {region}, a temporary pause has allowed aid to reach affected communities.",
];
const PROCEDURAL_SITUATIONS = [
  { subject: "a sudden change to the unit schedule", challenge: "Several teams have conflicting commitments and need a workable plan.", stat: "leadership" },
  { subject: "a new teammate joining your section", challenge: "They have useful experience but need help learning how this team works.", stat: "bonds" },
  { subject: "an unexpected equipment delay", challenge: "The team needs to adjust its routine while the issue is handled through the proper channels.", stat: "readiness" },
  { subject: "a disagreement over shared responsibilities", challenge: "People have different ideas about what was agreed, and the work still needs to get done.", stat: "conduct" },
  { subject: "a demanding stretch of work", challenge: "The pace is starting to affect morale, so the team needs a sustainable way forward.", stat: "wellness" },
  { subject: "a handoff between shifts", challenge: "A few important details could be missed unless someone makes the handoff clear.", stat: "readiness" },
];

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
  careerPathsView.hidden = activeView !== "career-paths";
  recordsView.hidden = activeView !== "records";
  newsView.hidden = activeView !== "news";
  document.querySelectorAll(".nav-button").forEach((button) => {
    const active = button.dataset.view === activeView;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  if (activeView === "career") renderCareer();
  else if (activeView === "career-paths") renderCareerPaths();
  else if (activeView === "records") renderRecords();
  else renderNews();
}

function renderNews() {
  const career = state.active;
  if (career) normalizeCareer(career);
  const world = career?.world;
  const entries = world?.news || [];
  newsView.innerHTML = `
    <div class="records-heading">
      <p class="eyebrow">World desk / ${career ? `Year ${career.year}` : "Awaiting a new story"}</p>
      <h1>News &amp; affairs</h1>
      <p>Follow political developments, conflicts, and ceasefires shaping the world around your service.</p>
    </div>
    ${career ? `<section class="world-status">
      <div><span class="world-label">Regional tension</span><strong>${world.tension} / 100</strong><div class="meter" role="progressbar" aria-label="Regional tension" aria-valuenow="${world.tension}" aria-valuemin="0" aria-valuemax="100"><span style="width:${world.tension}%"></span></div></div>
      <div><span class="world-label">Conflict status</span><strong class="${world.war ? "war-active" : "war-peace"}">${world.war ? `Active: ${escapeHtml(world.war.name)}` : "No active war"}</strong>${world.war ? `<small>${escapeHtml(world.war.parties.join(" and "))} / Year ${world.war.years + 1}</small>` : "<small>Diplomatic developments may change the situation.</small>"}</div>
    </section>` : ""}
    ${entries.length ? `<div class="news-list">${entries.slice().reverse().map((entry) => `
      <article class="news-item news-${escapeHtml(entry.type)}">
        <div class="news-meta"><span>${escapeHtml(entry.type)}</span><span>${entry.year === 0 ? "Enlistment" : `Year ${entry.year}`}</span></div>
        <h2>${escapeHtml(entry.headline)}</h2>
        <p>${escapeHtml(entry.text)}</p>
      </article>`).join("")}</div>` : `<div class="empty-records"><h2>No headlines yet.</h2><p>Begin a career to follow the changing political climate and world events.</p></div>`}`;
}

function renderCareer() {
  if (!state.active) {
    renderEnlistment();
    return;
  }
  const career = state.active;
  normalizeCareer(career);
  if (career.status === "retired" || career.status === "kia") {
    careerView.innerHTML = renderTerminal(career);
    careerView.querySelector("#start-another")?.addEventListener("click", () => {
      state.active = null;
      saveState();
      render();
    });
    careerView.querySelector("#restart-career")?.addEventListener("click", restartCareer);
    return;
  }
  careerView.innerHTML = renderActiveCareer(career);
  careerView.querySelectorAll("[data-option]").forEach((button) => {
    button.addEventListener("click", () => chooseOption(Number(button.dataset.option)));
  });
  careerView.querySelector("#continue-career")?.addEventListener("click", continueCareer);
  careerView.querySelector("#retire-career")?.addEventListener("click", retireCareer);
  careerView.querySelector("#restart-career")?.addEventListener("click", restartCareer);
  careerView.querySelectorAll("[data-activity]").forEach((button) => {
    button.addEventListener("click", () => chooseActivity(button.dataset.activity));
  });
  careerView.querySelectorAll("[data-contact-action]").forEach((button) => {
    button.addEventListener("click", () => openConversation(button.dataset.contactAction));
  });
  careerView.querySelectorAll("[data-conversation-option]").forEach((button) => {
    button.addEventListener("click", () => chooseConversation(
      button.dataset.personId,
      Number(button.dataset.conversationOption),
    ));
  });
  careerView.querySelectorAll("[data-conversation-cancel]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedConversationContactId = null;
      render();
    });
  });
  careerView.querySelector("#advance-year")?.addEventListener("click", advanceYear);
  careerView.querySelector("#request-promotion")?.addEventListener("click", requestPromotion);
}

function normalizeCareer(career) {
  let changed = false;
  if (!career.phase) {
    career.phase = career.status === "training" ? "training" : "event";
    career.legacyNextYear = career.status === "active";
    changed = true;
  }
  if (!Number.isInteger(career.actionsThisYear)) {
    career.actionsThisYear = 0;
    changed = true;
  }
  if (!Number.isInteger(career.timeInGradeYears)) {
    career.timeInGradeYears = 0;
    changed = true;
  }
  if (career.status === "deployed" && !career.deployment) {
    career.deployment = createDeploymentState();
    changed = true;
  }
  if (!Array.isArray(career.relationships)) {
    career.relationships = generateRelationships();
    changed = true;
  }
  if (!career.name) {
    career.name = generateMemberName(career.relationships);
    changed = true;
  }
  if (!career.world || typeof career.world !== "object") {
    career.world = createWorldState();
    changed = true;
  } else {
    if (!Array.isArray(career.world.news)) {
      career.world.news = [];
      changed = true;
    }
    if (!Number.isFinite(career.world.tension)) {
      career.world.tension = 25;
      changed = true;
    }
    if (!Number.isInteger(career.world.warYears)) {
      career.world.warYears = 0;
      changed = true;
    }
  }
  if (changed) saveState();
}

function generateRelationships() {
  const names = shuffle(CONTACT_NAMES).slice(0, INITIAL_RELATIONSHIPS.length);
  const roles = shuffle(CONTACT_ROLES);
  const values = shuffle(INITIAL_RELATIONSHIPS);
  return names.map((name, index) => ({
    id: `contact-${index}`,
    name,
    role: roles[index],
    value: values[index],
  }));
}

function generateMemberName(relationships) {
  const availableNames = CONTACT_NAMES.filter((name) => !relationships.some((person) => person.name === name));
  return randomItem(availableNames.length ? availableNames : CONTACT_NAMES);
}

function renderEnlistment() {
  const branches = Object.entries(BRANCHES).map(([name, branch]) => `
    <button class="select-card ${selectedBranch === name ? "selected" : ""}" type="button" data-branch="${escapeHtml(name)}" aria-pressed="${selectedBranch === name}">
      <strong>${escapeHtml(name)}</strong><span>${escapeHtml(branch.description)}</span>
    </button>`).join("");
  const assignments = selectedBranch
    ? BRANCHES[selectedBranch].assignment.map((assignment) => `
      <button class="select-card ${selectedAssignment === assignment ? "selected" : ""}" type="button" data-assignment="${escapeHtml(assignment)}" aria-pressed="${selectedAssignment === assignment}">
        <strong>${escapeHtml(assignment)}</strong><span>${escapeHtml(ASSIGNMENT_DETAILS[assignment])}</span>
      </button>`).join("")
    : `<p class="small-copy">Choose a branch first, or browse all roles on the Career paths page.</p>`;
  const genders = ["Woman", "Man", "Nonbinary"].map((gender) => `
    <button class="select-card ${selectedGender === gender ? "selected" : ""}" type="button" data-gender="${gender}" aria-pressed="${selectedGender === gender}">
      <strong>${gender}</strong>
    </button>`).join("");
  careerView.innerHTML = `
    <div class="enlistment">
      <div class="enlistment-copy">
        <p class="eyebrow">A life in service, one decision at a time</p>
        <h1>Your story begins<br><span>with a choice.</span></h1>
        <p class="lede">Choose your branch, specialty, and gender. After training, shape your service through decisions about work, relationships, and how you spend your time.</p>
        <div class="choice-group">
          <span class="choice-label">01 / Choose your branch</span>
          <div class="choice-grid">${branches}</div>
        </div>
        <div class="choice-group">
          <span class="choice-label">02 / Choose your specialty</span>
          <div class="choice-grid specialty-grid">${assignments}</div>
          <button id="browse-career-paths" class="text-button career-paths-link" type="button">Compare all career paths →</button>
        </div>
        <div class="choice-group">
          <span class="choice-label">03 / Choose your gender</span>
          <div class="choice-grid gender-grid">${genders}</div>
        </div>
        <button id="begin-career" class="primary-button" type="button" ${selectedBranch && selectedAssignment && selectedGender ? "" : "disabled"}>Begin your service <span aria-hidden="true">→</span></button>
      </div>
      <aside class="enlistment-aside">
        <span class="aside-number">A PERSONAL HISTORY</span>
        <h2>Every choice leaves a mark.</h2>
        <p class="small-copy">Build a career through training, everyday work, friendships, and the moments that test your judgment. Promotions and decorations follow the record you build.</p>
        <div class="aside-rule"></div>
        <div class="aside-list">
          <span>Choose one of six services and a specialty</span>
          <span>Make up to twelve choices each service year</span>
          <span>Build relationships with a changing cast</span>
          <span>Keep each finished story in your records</span>
        </div>
      </aside>
    </div>`;
  careerView.querySelectorAll("[data-branch]").forEach((button) => button.addEventListener("click", () => {
    selectedBranch = button.dataset.branch;
    if (!BRANCHES[selectedBranch].assignment.includes(selectedAssignment)) selectedAssignment = "";
    renderCareer();
  }));
  careerView.querySelectorAll("[data-assignment]").forEach((button) => button.addEventListener("click", () => {
    selectedAssignment = button.dataset.assignment;
    renderCareer();
  }));
  careerView.querySelectorAll("[data-gender]").forEach((button) => button.addEventListener("click", () => {
    selectedGender = button.dataset.gender;
    renderCareer();
  }));
  careerView.querySelector("#browse-career-paths").addEventListener("click", () => {
    activeView = "career-paths";
    render();
  });
  careerView.querySelector("#begin-career").addEventListener("click", beginCareer);
}

function renderCareerPaths() {
  const selectingPath = !state.active;
  const paths = Object.entries(BRANCHES).map(([branchName, branch]) => `
    <article class="career-path-card">
      <div class="career-path-heading"><div><p class="eyebrow">${escapeHtml(branch.description)}</p><h2>${escapeHtml(branchName)}</h2></div><span>${branch.assignment.length} specialties</span></div>
      <div class="career-path-specialties">${branch.assignment.map((assignment) => {
        const selected = selectingPath && selectedBranch === branchName && selectedAssignment === assignment;
        const current = state.active?.branch === branchName && state.active?.assignment === assignment;
        return `<button class="career-path-choice ${selected || current ? "selected" : ""}" type="button" data-path-branch="${escapeHtml(branchName)}" data-path-assignment="${escapeHtml(assignment)}" aria-pressed="${selected || current}" ${selectingPath ? "" : "disabled"}>
          <strong>${escapeHtml(assignment)}</strong>
          <small>${escapeHtml(ASSIGNMENT_DETAILS[assignment] || "Support the mission through this service specialty.")}</small>
          <span>${current ? "Your current specialty" : selected ? "Selected" : selectingPath ? "Choose this specialty →" : "Available at enlistment"}</span>
        </button>`;
      }).join("")}</div>
    </article>`).join("");

  careerPathsView.innerHTML = `
    <div class="career-paths-heading">
      <p class="eyebrow">Service specialties / Find your direction</p>
      <h1>Career paths</h1>
      <p class="lede">${selectingPath
        ? "Compare the six services and choose the specialty you want to pursue. Your choice determines your initial assignment."
        : `You are serving as a ${escapeHtml(state.active.assignment)} in the ${escapeHtml(state.active.branch)}. Browse other specialties here; a new path can be chosen when starting another career.`}</p>
    </div>
    <div class="career-path-grid">${paths}</div>`;

  if (selectingPath) {
    careerPathsView.querySelectorAll("[data-path-branch]").forEach((button) => button.addEventListener("click", () => {
      selectedBranch = button.dataset.pathBranch;
      selectedAssignment = button.dataset.pathAssignment;
      activeView = "career";
      render();
    }));
  }
}

function beginCareer() {
  if (!BRANCHES[selectedBranch]
    || !BRANCHES[selectedBranch].assignment.includes(selectedAssignment)
    || !["Woman", "Man", "Nonbinary"].includes(selectedGender)) return;
  const assignment = selectedAssignment;
  state.active = {
    id: `${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    branch: selectedBranch,
    gender: selectedGender,
    assignment,
    status: "training",
    phase: "training",
    currentActivity: null,
    trainingStep: 0,
    trainingOrder: shuffle(TRAINING_EVENTS.map((_, index) => index)),
    year: 0,
    timeInGradeYears: 0,
    actionsThisYear: 0,
    rankIndex: 0,
    merit: 0,
    developmentXp: 0,
    developmentLevel: 0,
    stats: { readiness: 50, leadership: 35, conduct: 50, bonds: 35, wellness: 70 },
    relationships: generateRelationships(),
    deployments: 0,
    medals: [],
    history: [{ year: 0, title: "Enlisted", text: `Began initial training as a ${assignment} in the ${selectedBranch}.` }],
    currentEvent: null,
    recentEventIds: [],
    lastOutcome: "",
    world: createWorldState(),
  };
  selectedBranch = "";
  selectedGender = "";
  selectedAssignment = "";
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function currentEvent(career) {
  if (career.status === "training") {
    const trainingIndex = career.trainingOrder?.[career.trainingStep] ?? career.trainingStep;
    return TRAINING_EVENTS[trainingIndex];
  }
  if (career.status === "deployed") return deploymentEvent(career);
  if (career.currentEvent && typeof career.currentEvent === "object") return career.currentEvent;
  if (typeof career.currentEvent === "number") return CAREER_EVENTS[career.currentEvent] || CAREER_EVENTS[0];
  career.currentEvent = generateCareerEvent(career);
  return career.currentEvent;
}

function shuffle(items) {
  const shuffled = items.slice();
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function randomInteger(minimum, maximum) {
  return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

function createWorldState() {
  const development = randomItem(POLITICAL_DEVELOPMENTS);
  return {
    tension: randomInteger(18, 38),
    war: null,
    news: [{ year: 0, type: "politics", headline: development.headline, text: development.text }],
  };
}

function addNews(career, type, headline, text) {
  career.world.news.push({ year: career.year, type, headline, text });
  career.world.news = career.world.news.slice(-60);
}

function startWar(career) {
  if (career.world.war) return;
  const parties = shuffle(WORLD_FACTIONS).slice(0, 2);
  const name = `${parties[0]}-${parties[1]} Conflict`;
  career.world.war = { name, parties, startedYear: career.year, years: 0 };
  addNews(career, "war", `War begins: ${name}`, `After tensions around ${randomItem(WORLD_REGIONS)} escalated, ${parties[0]} and ${parties[1]} have entered open conflict. International mediators are calling for restraint.`);
}

function endWar(career, reason) {
  const war = career.world.war;
  if (!war) return;
  addNews(career, "peace", `War ends: ${war.name}`, `${war.parties.join(" and ")} have agreed to ${reason}. The agreement ends active fighting, though recovery and negotiations will continue.`);
  career.world.war = null;
  career.world.tension = Math.min(career.world.tension, 35);
}

function advanceWorldState(career) {
  const world = career.world;
  if (world.war) {
    world.war.years += 1;
    const region = randomItem(WORLD_REGIONS);
    const report = randomItem(BATTLE_REPORTS).replace("{region}", region);
    addNews(career, "battle", `Battle reported near ${region}`, report);
    if (world.war.years >= 5 || (world.war.years >= 2 && Math.random() < 0.35)) {
      endWar(career, randomItem(["a negotiated ceasefire", "a peace agreement", "an internationally monitored truce"]));
    }
    return;
  }
  const development = randomItem(POLITICAL_DEVELOPMENTS);
  world.tension = Math.max(0, Math.min(100, world.tension + development.tension + randomInteger(-4, 4)));
  addNews(career, "politics", development.headline, development.text);
  if (world.tension >= 72) startWar(career);
}

function generatePoliticalEvent(career) {
  const region = randomItem(WORLD_REGIONS);
  const faction = randomItem(WORLD_FACTIONS);
  if (career.world.war) {
    const otherParty = randomItem(career.world.war.parties);
    return {
      title: randomItem(["Ceasefire talks", "A diplomatic opening", "Pressure for a truce"]),
      text: `Mediators have opened a channel between ${otherParty} and its opponent in the ${career.world.war.name}. The parties are weighing a pause in fighting around ${region}.`,
      political: { headline: "Mediators seek a ceasefire", type: "politics" },
      options: [
        { title: "Support the proposed ceasefire", detail: "Encourage a pause and continued negotiations.", effects: { conduct: 5, bonds: 3, worldTension: -35 }, result: "The call for a ceasefire gains support, and negotiators return to the table." },
        { title: "Prioritize a stable, monitored agreement", detail: "Ask mediators to secure protections and verification first.", effects: { leadership: 6, conduct: 4, worldTension: -22 }, result: "Mediators add monitoring and civilian protections to the draft agreement." },
        { title: "Maintain pressure while talks continue", detail: "Keep negotiations open without accepting an immediate pause.", effects: { readiness: 4, leadership: 4, worldTension: 12 }, result: "Talks continue, but neither side is ready to reduce its posture." },
      ],
    };
  }
  const incident = randomItem([
    { title: "A contested vote", text: `A close election in ${faction} has sparked protests and competing claims. Regional observers are asking neighboring governments to avoid inflaming the dispute.`, tension: 19 },
    { title: "A border investigation", text: `Officials disagree about an incident near ${region}. ${faction} has requested an independent review, while local communities want reassurance.`, tension: 16 },
    { title: "A sanctions debate", text: `A proposed package of trade restrictions against ${faction} has divided regional partners. Diplomats warn that a rushed response could close off negotiations.`, tension: 13 },
    { title: "A fragile diplomatic summit", text: `Delegates meeting near ${region} have made limited progress on a long-running dispute. A public show of support could strengthen the talks or harden opposition.`, tension: 10 },
    { title: "A humanitarian corridor proposal", text: `Aid groups have proposed a protected route through ${region}. Neighboring governments disagree on how the arrangement should be supervised.`, tension: 8 },
  ]);
  return {
    title: incident.title,
    text: incident.text,
    political: { headline: incident.title, type: "politics" },
    options: [
      { title: "Back independent mediation", detail: "Support fact-finding and a negotiated response.", effects: { conduct: 5, bonds: 4, worldTension: -incident.tension }, result: "The call for independent mediation is heard, creating room for further talks." },
      { title: "Coordinate a measured regional response", detail: "Work with partners while keeping diplomatic channels open.", effects: { leadership: 6, readiness: 3, worldTension: Math.round(incident.tension / 2) }, result: "Regional partners agree on a measured response and keep a channel open for negotiation." },
      { title: "Call for a firm public stance", detail: "Signal support for a stronger response to the dispute.", effects: { leadership: 4, readiness: 5, worldTension: incident.tension }, result: "The firm statement draws attention to the dispute, but raises concern that tensions may grow." },
    ],
  };
}

function generateProceduralEvent(career) {
  const situation = randomItem(PROCEDURAL_SITUATIONS);
  const setting = randomItem(["during a routine shift", "ahead of an inspection", "while preparing a team handoff", "during a busy training period", "as the unit adjusts to a new schedule"]);
  const teamAction = randomItem(["check in with the people involved", "make a short plan and confirm responsibilities", "ask an experienced colleague to review the next steps"]);
  const title = randomItem(["A changing routine", "A team challenge", "An unexpected adjustment", "A chance to steady the team"]);
  return {
    title,
    text: `While working as a ${career.assignment} in the ${career.branch}, you encounter ${situation.subject} ${setting}. ${situation.challenge}`,
    options: [
      { title: "Help the team make a clear plan", detail: "Coordinate responsibilities and keep everyone informed.", effects: { [situation.stat]: 8, leadership: 3 }, result: `You ${teamAction}. The team agrees on practical next steps and keeps the work moving.` },
      { title: "Ask for guidance before acting", detail: "Check the relevant process and confirm the right point of contact.", effects: { conduct: 7, readiness: 4 }, result: "You confirm the proper process with an experienced colleague, then help the team follow it." },
      { title: "Offer practical support to a teammate", detail: "Take on a manageable part of the work and stay in touch.", effects: { bonds: 7, wellness: 3 }, result: "You offer focused help and check that the workload stays manageable for everyone." },
    ],
  };
}

function generateMediaBriefingEvent(career) {
  const roleDetail = career.rankIndex < 4
    ? "Your role is to verify routine details through your supervisor, not speak for the service."
    : "You help prepare verified details through your chain of command while the designated spokesperson handles questions.";
  return {
    id: `briefing-${randomInteger(1, 1000000000)}`,
    title: "Senior leadership briefs the press",
    text: `After a policy announcement, a senior service leader meets with reporters. ${roleDetail}`,
    publicAffairs: {
      headline: "Senior service leadership briefs the press",
      text: "A designated senior spokesperson answered reporters' questions following a policy announcement. Unit personnel supported the briefing through established channels.",
    },
    options: [
      { title: "Route questions to public affairs", detail: "Keep media requests with the designated spokesperson.", effects: { conduct: 6, bonds: 2 }, result: "You direct questions to the public affairs office and keep the chain of command informed." },
      { title: "Verify routine details with your supervisor", detail: "Pass along confirmed information without speculation.", effects: { readiness: 5, conduct: 4 }, result: "You check the details with your supervisor before they are passed to the briefing team." },
      { title: "Stay focused on your assigned duties", detail: "Let the designated team handle public statements.", effects: { wellness: 2, conduct: 3 }, result: "You remain focused on your work while the designated spokesperson handles the interview." },
    ],
  };
}

function generateCareerEvent(career) {
  const recent = career.recentEventIds || [];
  const activeWar = career.world.war;
  const activeWarId = activeWar && conflictIdentity(activeWar);
  if (career.year >= 2 && activeWar
    && career.deploymentOfferConflict !== activeWarId
    && career.lastDeploymentConflict !== activeWarId) {
    return generateConflictDeploymentEvent(career, activeWar);
  }
  if (Math.random() < 0.3) {
    const event = generatePoliticalEvent(career);
    event.id = `political-${randomInteger(1, 1000000000)}`;
    return event;
  }
  if (Math.random() < 0.1) return generateMediaBriefingEvent(career);
  if (Math.random() < 0.4) {
    const event = generateProceduralEvent(career);
    event.id = `procedural-${randomInteger(1, 1000000000)}`;
    return event;
  }
  const available = CAREER_EVENTS
    .map((event, index) => ({ event, id: `event-${index}` }))
    .filter(({ event, id }) => !recent.includes(id)
      && !(event.title === "Deployment opportunity" && (career.year < 2 || career.deployments > 0)));
  const pool = available.length ? available : CAREER_EVENTS.map((event, index) => ({ event, id: `event-${index}` }));
  const selected = pool[Math.floor(Math.random() * pool.length)];
  career.recentEventIds = [...recent, selected.id].slice(-3);
  return { ...selected.event, id: selected.id };
}

function generateConflictDeploymentEvent(career, war) {
  career.deploymentOfferConflict = conflictIdentity(war);
  return {
    id: `conflict-deployment-${war.startedYear}`,
    title: "Conflict deployment opportunity",
    text: `The ${war.name} has prompted your unit to organize an overseas rotation. After ${career.year} years of service, you are eligible to volunteer for a deployment supporting the mission.`,
    options: [
      { title: "Volunteer for the conflict rotation", detail: "Accept an overseas assignment supporting the active mission.", effects: { readiness: 7, leadership: 5, merit: 2, deployment: true }, result: "You volunteer and are selected for the conflict rotation. Your team begins preparing for the overseas assignment." },
      { title: "Ask your supervisor about timing and readiness", detail: "Discuss the assignment and what your team needs before deciding.", effects: { conduct: 6, bonds: 4 }, result: "You discuss the rotation with your supervisor and decide to remain with your unit for now." },
      { title: "Stay with your current unit", detail: "Continue supporting the service from your current assignment.", effects: { readiness: 4, conduct: 5 }, result: "You remain with your unit and continue supporting its work at home station." },
    ],
  };
}

function conflictIdentity(war) {
  return `${war.name}:${war.startedYear ?? "unknown"}`;
}

const DEPLOYMENT_ORDERS = [
  {
    id: "relief-supplies",
    title: "Relief supply coordination",
    directive: "Coordinate the staging and delivery of essential supplies with local relief staff.",
    options: [
      { title: "Verify the manifest with relief partners", detail: "Confirm priorities and delivery details before the team moves.", effects: { conduct: 6, readiness: 3, wellness: 2 }, deploymentImpact: { trust: 8, readiness: 8, fatigue: -5 }, result: "The partners confirm the priorities. Your team departs with a clear, shared plan." },
      { title: "Coordinate staging with local staff", detail: "Share the workload and keep local coordinators involved.", effects: { bonds: 7, leadership: 3 }, deploymentImpact: { trust: 12, readiness: 2, fatigue: 2 }, partnerFocus: true, result: "Local staff help organize the handoff, and the supplies reach the right teams." },
      { title: "Move once the essential details are confirmed", detail: "Keep the schedule moving while tracking any unresolved questions.", effects: { readiness: 8, leadership: 2 }, deploymentImpact: { trust: -3, readiness: 8, fatigue: 8 }, result: "The team moves quickly and completes the delivery, though follow-up is needed on a few details." },
    ],
  },
  {
    id: "essential-services",
    title: "Essential services support",
    directive: "Support local teams restoring access to essential community services.",
    options: [
      { title: "Agree on priorities with local coordinators", detail: "Work from the needs identified by qualified local staff.", effects: { conduct: 6, readiness: 5 }, deploymentImpact: { trust: 8, readiness: 7, fatigue: -2 }, partnerFocus: true, result: "Local coordinators set the priorities, and your team provides support where it is most useful." },
      { title: "Set predictable support windows", detail: "Give community teams a reliable schedule and time to recover.", effects: { bonds: 5, wellness: 3 }, deploymentImpact: { trust: 8, readiness: 2, fatigue: -5 }, recoveryFocus: true, result: "A steady schedule makes it easier for local staff to coordinate the work." },
      { title: "Review progress and adjust the plan", detail: "Check what has changed before assigning the next task.", effects: { leadership: 5, conduct: 4 }, deploymentImpact: { trust: 3, readiness: 7, fatigue: 2 }, result: "The team adjusts its support to match the latest verified information." },
    ],
  },
  {
    id: "community-clinic",
    title: "Community clinic support",
    directive: "Assist clinic staff with logistics and non-clinical support during a busy period.",
    options: [
      { title: "Coordinate supplies with clinic staff", detail: "Let qualified staff set needs while your team handles the handoff.", effects: { bonds: 6, conduct: 4 }, deploymentImpact: { trust: 9, readiness: 5, fatigue: 2 }, partnerFocus: true, result: "Clinic staff identify the immediate needs, and your team organizes a clear supply handoff." },
      { title: "Check inventory and accessibility needs", detail: "Confirm what is available and what visitors need to reach services.", effects: { conduct: 7, readiness: 3 }, deploymentImpact: { trust: 5, readiness: 5, fatigue: 0 }, result: "The inventory and access needs are documented for the clinic team to review." },
      { title: "Take on a practical bottleneck", detail: "Ask the clinic lead where your team can safely free up time.", effects: { leadership: 6, readiness: 4 }, deploymentImpact: { trust: 3, readiness: 7, fatigue: 5 }, result: "Your team takes on a support task chosen by the clinic lead, easing the pressure on staff." },
    ],
  },
  {
    id: "civilian-transit",
    title: "Community transit coordination",
    directive: "Help local partners coordinate safe, orderly transport to available services.",
    options: [
      { title: "Confirm passenger and accessibility needs", detail: "Reconcile the latest lists with local coordinators before departure.", effects: { conduct: 7, bonds: 3 }, deploymentImpact: { trust: 9, readiness: 5, fatigue: 2 }, partnerFocus: true, result: "The updated lists help local partners organize transport around people's needs." },
      { title: "Keep the schedule open for updates", detail: "Give local staff time to confirm changes before the next departure.", effects: { bonds: 5, wellness: 2 }, deploymentImpact: { trust: 7, readiness: 2, fatigue: -4 }, recoveryFocus: true, result: "The extra coordination time prevents confusion and keeps the team on a sustainable pace." },
      { title: "Use the available staging capacity", detail: "Move the confirmed group while keeping a channel open for changes.", effects: { leadership: 5, readiness: 5 }, deploymentImpact: { trust: -4, readiness: 8, fatigue: 8 }, result: "The confirmed group moves on schedule, with local partners following up on later changes." },
    ],
  },
  {
    id: "public-facilities",
    title: "Public facility assessment support",
    directive: "Assist qualified local staff as they assess damage and prioritize service restoration.",
    options: [
      { title: "Join a coordinated assessment", detail: "Support the qualified team and share findings through its process.", effects: { conduct: 6, leadership: 3 }, deploymentImpact: { trust: 10, readiness: 5, fatigue: 2 }, partnerFocus: true, result: "The joint team records its findings and agrees on which services need attention first." },
      { title: "Document outstanding questions", detail: "Make uncertainties visible for qualified reviewers to resolve.", effects: { conduct: 7, readiness: 4 }, deploymentImpact: { trust: 5, readiness: 5, fatigue: -3 }, result: "The open questions are documented and passed to the qualified reviewers." },
      { title: "Support a temporary service point", detail: "Help local staff keep basic services accessible during the assessment.", effects: { bonds: 5, leadership: 3 }, deploymentImpact: { trust: 5, readiness: 6, fatigue: 4 }, result: "Your team helps keep a temporary service point organized while assessment continues." },
    ],
  },
];

function createDeploymentState() {
  return {
    step: 0,
    orderIds: shuffle(DEPLOYMENT_ORDERS.map((order) => order.id)).slice(0, 3),
    location: randomItem(WORLD_REGIONS),
    trust: 50,
    readiness: 50,
    fatigue: 25,
  };
}

function deploymentEvent(career) {
  const operation = career.deployment;
  const order = DEPLOYMENT_ORDERS.find((item) => item.id === operation.orderIds[operation.step]) || DEPLOYMENT_ORDERS[0];
  let context = "This is the first order in the assignment. Confirm priorities and keep your team informed.";
  if (operation.step > 0 && operation.fatigue >= 60) {
    context = "Your team is showing signs of fatigue after earlier orders. Protecting a sustainable pace may matter as much as speed.";
  } else if (operation.step > 0 && operation.trust >= 65) {
    context = "Your earlier coordination has built local trust. Partners are sharing updates sooner and are ready to work with your team.";
  } else if (operation.step > 0 && operation.trust <= 35) {
    context = "Coordination is still cautious after earlier decisions. Local partners need clear communication before committing resources.";
  } else if (operation.step > 0) {
    context = "The previous order is complete. Your team and local partners are adjusting to the results as this new task begins.";
  }
  const options = order.options.map((option) => {
    const adjusted = { ...option, effects: { ...option.effects }, deploymentImpact: { ...option.deploymentImpact } };
    if (option.partnerFocus && operation.trust >= 65) {
      adjusted.detail += " The trust you have built gives this approach a head start.";
      adjusted.effects.bonds = (adjusted.effects.bonds || 0) + 2;
      adjusted.deploymentImpact.trust += 4;
    } else if (option.partnerFocus && operation.trust <= 35) {
      adjusted.detail += " Local confidence is low, so clear follow-through will be important.";
    }
    if (option.recoveryFocus && operation.fatigue >= 60) {
      adjusted.detail += " Your tired team will benefit from protecting recovery time.";
      adjusted.effects.wellness = (adjusted.effects.wellness || 0) + 3;
      adjusted.deploymentImpact.fatigue -= 8;
    }
    return adjusted;
  });
  return {
    title: `Orders: ${order.title}`,
    text: `${order.directive} Your team is assigned to ${operation.location}. ${context}`,
    options,
  };
}

function applyDeploymentImpact(career, impact = {}) {
  const operation = career.deployment;
  if (!operation) return;
  operation.trust = Math.max(0, Math.min(100, operation.trust + (impact.trust || 0)));
  operation.readiness = Math.max(0, Math.min(100, operation.readiness + (impact.readiness || 0)));
  operation.fatigue = Math.max(0, Math.min(100, operation.fatigue + (impact.fatigue || 0)));
}

function renderDeploymentTracker(operation) {
  const meters = [
    ["Local trust", operation.trust],
    ["Team readiness", operation.readiness],
    ["Team fatigue", operation.fatigue],
  ];
  return `<section class="deployment-tracker" aria-label="Deployment operation status">
    <div class="deployment-tracker-heading"><span>Operation status</span><strong>Order ${operation.step + 1} / ${operation.orderIds.length}</strong></div>
    <div class="deployment-meters">${meters.map(([label, value]) => `<div><div class="deployment-meter-label"><span>${label}</span><strong>${value}</strong></div><div class="meter" role="progressbar" aria-label="${label}" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100"><span style="width:${value}%"></span></div></div>`).join("")}</div>
  </section>`;
}

function rankName(career) {
  return BRANCHES[career.branch].ranks[Math.min(career.rankIndex, BRANCHES[career.branch].ranks.length - 1)];
}

function personnelContext(career) {
  if (career.status === "training") {
    return { label: "Initial training", detail: `Training phase ${career.trainingStep + 1} of ${TRAINING_EVENTS.length}` };
  }
  if (career.status === "deployed") {
    const operation = career.deployment;
    const order = DEPLOYMENT_ORDERS.find((item) => item.id === operation?.orderIds[operation.step]);
    return { label: "Overseas deployment", detail: `${operation?.location || "Field assignment"} / ${order?.title || "Current operation"}` };
  }
  const event = typeof career.currentEvent === "object"
    ? career.currentEvent
    : Number.isInteger(career.currentEvent) ? CAREER_EVENTS[career.currentEvent] : null;
  if (career.phase === "event" && /course|qualification|professional development/i.test(event?.title || "")) {
    return { label: "Professional development", detail: event.title };
  }
  const activity = ACTIVITIES.find((item) => item.id === career.currentActivity);
  if (career.phase === "activities" && activity) {
    return { label: "Current activity", detail: activity.title };
  }
  return { label: "Assigned unit", detail: career.assignment };
}

function personnelOutfit(career) {
  if (career.status === "training") return "training";
  if (career.status === "deployed") return "field";
  if (career.currentActivity === "rest") return "casual";
  if (career.currentActivity === "formation") return "training";
  if (career.currentActivity === "practice") return "work";
  return "service";
}

function renderPersonnelProfile(career) {
  const context = personnelContext(career);
  const outfit = personnelOutfit(career);
  const outfitLabels = {
    training: "training clothes",
    field: "field gear",
    work: "work clothes",
    service: "service uniform",
    casual: "casual clothes",
  };
  return `<section class="info-card personnel-profile">
    <h3>Personnel profile</h3>
    <div class="personnel-portrait-frame">
      <svg class="personnel-portrait outfit-${outfit}" viewBox="0 0 100 130" role="img" aria-label="Portrait of ${escapeHtml(career.name)} wearing ${outfitLabels[outfit]}">
        <rect class="portrait-backdrop" x="1" y="1" width="98" height="128" rx="5"/>
        <circle class="portrait-halo" cx="50" cy="43" r="31"/>
        <path class="portrait-uniform" d="M12 129c1-24 13-38 32-41h12c19 3 31 17 32 41z"/>
        <path class="portrait-collar" d="m37 88 13 13 13-13 9 7-10 34H38L28 95z"/>
        <path class="portrait-tie" d="m46 98 4 4 4-4 5 31H45z"/>
        <path class="portrait-vest" d="M28 92 20 99l5 30h18V99zm44 0 8 7-5 30H57V99z"/>
        <path class="portrait-neck" d="M42 70h16v20c-4 6-12 6-16 0z"/>
        <path class="portrait-face" d="M50 18c-13 0-20 10-19 25l2 18c1 12 9 20 17 20s16-8 17-20l2-18c1-15-6-25-19-25z"/>
        <path class="portrait-hair" d="M30 46c-2-19 5-31 20-31 16 0 23 12 20 31l-4-9c-10 1-19-2-25-8-2 6-6 10-11 12z"/>
        <path class="portrait-features" d="M41 54h3m12 0h3m-9 5-1 6h3m-8 7c3 2 7 2 10 0"/>
        <path class="portrait-shoulder-mark" d="M25 97h9v4h-9zm41 0h9v4h-9z"/>
      </svg>
    </div>
    <div class="personnel-identity"><strong>${escapeHtml(career.name)}</strong><span>${escapeHtml(career.gender || "Service member")}</span></div>
    <div class="personnel-context"><span>${escapeHtml(context.label)}</span><strong>${escapeHtml(context.detail)}</strong></div>
  </section>`;
}

function renderActiveCareer(career) {
  if (career.status === "active" && career.phase === "activities") return renderActivityDashboard(career);
  const event = currentEvent(career);
  const deployed = career.status === "deployed";
  const options = career.lastOutcome ? "" : event.options.map((option, index) => `
    <button class="decision-button" type="button" data-option="${index}">
      <span><strong>${escapeHtml(option.title)}</strong><small>${escapeHtml(option.detail)}</small>${renderEffectPreview(option.effects)}</span><span class="decision-arrow" aria-hidden="true">→</span>
    </button>`).join("");
  const eventContent = career.lastOutcome
    ? `<div class="outcome-card"><p class="eyebrow">Decision recorded</p><p>${escapeHtml(career.lastOutcome)}</p><button id="continue-career" class="continue-button" type="button">${career.status === "deployed" ? "Continue deployment" : "Continue your career"} →</button></div>`
    : `<div class="options">${options}</div>`;
  const canRetire = career.year >= 20 && !deployed;
  const displayYear = career.year + (career.legacyNextYear ? 1 : 0);
  return `
    <div class="sim-console"><span><i aria-hidden="true"></i> FIELD NOTES / PERSONNEL DESK</span><span>CAREER RECORD ${escapeHtml(career.id.slice(-6))}</span></div>
    <div class="career-layout">
      <div class="career-main">
        <div class="career-header">
          <div><p class="eyebrow">${escapeHtml(career.branch)} / ${career.status === "training" ? "Initial training" : `Year ${displayYear}`}</p><h1>Career dashboard</h1></div>
          <span class="status-pill ${deployed ? "deployed" : ""}">${deployed ? "Deployed" : escapeHtml(career.status)}</span>
        </div>
        <article class="event-card">
          <p class="eyebrow">${career.status === "training" ? `Training / ${career.trainingStep + 1} of ${TRAINING_EVENTS.length}` : deployed ? "Overseas assignment" : `Year ${displayYear} / A decision`}</p>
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
      ${renderCareerSidebar(career, canRetire, deployed)}
    </div>`;
}

function renderActivityDashboard(career) {
  const canRetire = career.year >= 20;
  const actionsLeft = Math.max(0, ACTIVITIES_PER_YEAR - career.actionsThisYear);
  const activities = actionsLeft ? `<div class="activity-options">${ACTIVITIES.map((activity) => `
    <button class="decision-button activity-button" type="button" data-activity="${activity.id}">
      <span><strong>${escapeHtml(activity.title)}</strong><small>${escapeHtml(activity.detail)}</small>${renderEffectPreview(activity.effects)}</span><span class="decision-arrow" aria-hidden="true">→</span>
    </button>`).join("")}</div>` : `<p class="activity-full">Your 12 actions for this year are used. Advance the year to unlock the next set.</p>`;
  const advanceButton = career.actionsThisYear
    ? `<button id="advance-year" class="secondary-button" type="button">${career.actionsThisYear >= ACTIVITIES_PER_YEAR ? "Wrap up the year and see what happens" : "Wrap up the year early"} →</button>`
    : "";
  return `
    <div class="sim-console"><span><i aria-hidden="true"></i> FIELD NOTES / PERSONNEL DESK</span><span>CAREER RECORD ${escapeHtml(career.id.slice(-6))}</span></div>
    <div class="career-layout">
      <div class="career-main">
        <div class="career-header">
          <div><p class="eyebrow">${escapeHtml(career.branch)} / Year ${career.year + 1}</p><h1>Career dashboard</h1></div>
          <span class="status-pill">Activity period</span>
        </div>
        <section class="event-card activity-hub">
          <p class="eyebrow">Your time / Your choice</p>
          <h2>What would you like to do?</h2>
          <p>Choose up to 12 activities and conversations in any order. Each activity can bring a new encounter; wrap up the year early or use all 12 actions first.</p>
          <div class="activity-progress"><span>Actions this year</span><strong>${career.actionsThisYear} / ${ACTIVITIES_PER_YEAR}</strong></div>
          <div class="meter" role="progressbar" aria-label="Actions completed this year" aria-valuenow="${career.actionsThisYear}" aria-valuemin="0" aria-valuemax="${ACTIVITIES_PER_YEAR}"><span style="width:${career.actionsThisYear / ACTIVITIES_PER_YEAR * 100}%"></span></div>
          ${activities}
          ${advanceButton}
        </section>
        <section class="info-card timeline-card">
          <h3>Recent history</h3>
          ${renderTimeline(career.history.slice(-5).reverse(), career.year)}
        </section>
      </div>
      ${renderCareerSidebar(career, canRetire, false)}
    </div>`;
}

function renderCareerSidebar(career, canRetire, deployed) {
  return `<aside class="side-column">
    ${renderPersonnelProfile(career)}
    <section class="info-card">
      <h3>Service profile</h3>
      <div class="rank-name">${escapeHtml(rankName(career))}</div>
      <div class="assignment-name">${escapeHtml(career.assignment)}<br>${escapeHtml(career.branch)}</div>
      <div class="aside-rule"></div>
      <div class="career-facts">
        <div class="fact"><strong>${career.year}</strong><span>Years served</span></div>
        <div class="fact"><strong>${career.deployments}</strong><span>Deployments</span></div>
      </div>
      <div class="time-in-grade"><span>Time in grade</span><strong>${career.timeInGradeYears} years</strong></div>
    </section>
    ${renderPromotionProgress(career)}
    <section class="info-card">
      <h3>Personal record</h3>
      ${renderStat("Readiness", career.stats.readiness)}
      ${renderStat("Leadership", career.stats.leadership)}
      ${renderStat("Conduct", career.stats.conduct)}
      ${renderStat("Team bonds", career.stats.bonds)}
      ${renderStat("Wellbeing", career.stats.wellness)}
    </section>
    ${renderDevelopment(career)}
    ${renderRelationships(career)}
    <section class="info-card medal-card">
      <h3>Decorations</h3>
      ${career.medals.length ? `<div class="medal-list">${career.medals.map((medal) => `<div class="medal-item"><span class="medal-icon">✦</span><span>${escapeHtml(medal)}</span></div>`).join("")}</div>` : `<p class="empty-medals">No decorations recorded yet. They are earned through service.</p>`}
    </section>
    <section class="info-card restart-card">
      <h3>Run controls</h3>
      <p class="small-copy">Discard this career and start over without adding it to your records.</p>
      <button id="restart-career" class="restart-button" type="button">Restart without saving</button>
    </section>
    ${canRetire && !deployed ? `<section class="info-card"><h3>Next chapter</h3><p class="small-copy">You have completed 20 years of service and are eligible to retire.</p><button id="retire-career" class="retire-button" type="button">Retire and save this story</button></section>` : ""}
  </aside>`;
}

function renderPromotionProgress(career) {
  const atTopRank = career.rankIndex >= BRANCHES[career.branch].ranks.length - 1;
  const eligible = !atTopRank
    && career.timeInGradeYears >= PROMOTION_TIME_REQUIREMENT
    && (career.developmentLevel || 0) >= PROMOTION_DEVELOPMENT_REQUIREMENT
    && career.merit >= PROMOTION_MERIT_REQUIREMENT;
  const requirements = [
    { label: "Time in grade", value: career.timeInGradeYears, required: PROMOTION_TIME_REQUIREMENT, unit: "years" },
    { label: "Development level", value: career.developmentLevel || 0, required: PROMOTION_DEVELOPMENT_REQUIREMENT, unit: "" },
    { label: "Service merit", value: career.merit, required: PROMOTION_MERIT_REQUIREMENT, unit: "" },
  ];
  const progress = requirements.map(({ label, value, required, unit }) => {
    const percent = Math.min(100, Math.round((value / required) * 100));
    return `<div class="promotion-requirement">
      <div><span>${label}</span><strong>${Math.min(value, required)} / ${required}${unit ? ` ${unit}` : ""}</strong></div>
      <div class="meter" role="progressbar" aria-label="${label}" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div>
    </div>`;
  }).join("");
  const message = atTopRank
    ? "You have reached the highest rank in this simulator."
    : eligible
      ? `Requirements met. Request review for ${escapeHtml(BRANCHES[career.branch].ranks[career.rankIndex + 1])} during the activity period.`
      : `Promotion review opens after ${[
        career.timeInGradeYears < PROMOTION_TIME_REQUIREMENT ? `${PROMOTION_TIME_REQUIREMENT} year in grade` : "",
        (career.developmentLevel || 0) < PROMOTION_DEVELOPMENT_REQUIREMENT ? `${PROMOTION_DEVELOPMENT_REQUIREMENT} development milestone` : "",
        career.merit < PROMOTION_MERIT_REQUIREMENT ? `${PROMOTION_MERIT_REQUIREMENT} merit` : "",
      ].filter(Boolean).join(", ")}.`;
  const disabled = !eligible || career.status !== "active" || career.phase !== "activities";
  return `<section class="info-card promotion-card">
    <h3>Promotion progress</h3>
    ${progress}
    <p class="small-copy">${message}</p>
    ${atTopRank ? "" : `<button id="request-promotion" class="promotion-button" type="button" ${disabled ? "disabled" : ""}>Request promotion review</button>`}
  </section>`;
}

function renderRelationships(career) {
  const people = career.relationships.map((person) => {
    const value = Math.max(0, Math.min(100, Math.round(person.value)));
    const sentiment = value >= 60 ? "positive" : value < 40 ? "negative" : "neutral";
    const sentimentLabel = sentiment === "positive" ? "Likes you" : sentiment === "negative" ? "Dislikes you" : "Neutral";
    const disabled = career.status !== "active" || career.phase !== "activities"
      || career.actionsThisYear >= ACTIVITIES_PER_YEAR
      || value >= 100
      || person.lastTalkedYear === career.year;
    const conversation = selectedConversationContactId === person.id
      ? `<div class="conversation-panel">
          <p>Choose what to say. Each person is available once a year, and conversations use one of your 12 actions.</p>
          <div class="conversation-options">${CONVERSATION_OPTIONS.map((option, index) => `
            <button class="conversation-choice" type="button" data-person-id="${escapeHtml(person.id)}" data-conversation-option="${index}">
              <strong>${escapeHtml(option.title)}</strong><small>${escapeHtml(option.detail)}</small>${renderEffectPreview(option.effects)}
            </button>`).join("")}</div>
          <button class="conversation-cancel" type="button" data-conversation-cancel>Cancel</button>
        </div>`
      : "";
    const actionLabel = value >= 100
      ? "Rapport at maximum"
      : person.lastTalkedYear === career.year
        ? "Talked this year"
        : "Talk";
    return `<article class="relationship-person">
      <div class="relationship-heading"><strong>${escapeHtml(person.name)}</strong><span>${escapeHtml(person.role)}</span></div>
      <div class="relationship-status ${sentiment}">${sentimentLabel}<span>${value} / 100</span></div>
      <div class="relationship-meter" role="progressbar" aria-label="${escapeHtml(person.name)} rapport" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100"><span class="${sentiment}" style="width:${value}%"></span></div>
      <button class="relationship-action" type="button" data-contact-action="${escapeHtml(person.id)}" ${disabled ? "disabled" : ""}>${actionLabel}</button>
      ${conversation}
    </article>`;
  }).join("");
  return `<section class="info-card relationships-card"><h3>Your people</h3><p class="relationship-intro">Talk with each person once per service year. Conversations use one of your 12 yearly actions; speaking with someone at 70+ rapport can earn +1 merit when you wrap up.</p><div class="relationship-list">${people}</div></section>`;
}

function renderEffectPreview(effects = {}) {
  const labels = {
    readiness: "Readiness",
    leadership: "Leadership",
    conduct: "Conduct",
    bonds: "Team bonds",
    wellness: "Wellbeing",
    merit: "Merit",
    deployment: "Deployment",
    worldTension: "Regional tension",
  };
  const gains = Object.entries(effects)
    .filter(([key, value]) => key in labels && (key === "worldTension" ? value !== 0 : value > 0))
    .map(([key, value]) => key === "deployment"
      ? labels[key]
      : `${labels[key]} ${value > 0 ? "+" : ""}${value}`);
  return gains.length ? `<small class="effect-preview">Impact: ${escapeHtml(gains.join(" · "))}</small>` : "";
}

function renderStat(label, value) {
  const score = Math.max(0, Math.min(100, Math.round(value)));
  return `<div class="stat-row"><span>${label}</span><span>${score}</span></div><div class="meter" aria-label="${label}: ${score} out of 100"><span style="width:${score}%"></span></div>`;
}

function renderDevelopment(career) {
  const xp = career.developmentXp || 0;
  const level = career.developmentLevel || 0;
  return `<section class="info-card development-card">
    <h3>Professional development</h3>
    <div class="development-level">Level ${level + 1}<span>${xp} / 100 progress</span></div>
    <div class="meter" role="progressbar" aria-label="Progress to next attribute improvement" aria-valuenow="${xp}" aria-valuemin="0" aria-valuemax="100"><span style="width:${xp}%"></span></div>
    <p class="small-copy">Activities and story decisions build experience. Milestones improve an attribute shaped by your choices.</p>
  </section>`;
}

function renderTimeline(items, currentYear) {
  if (!items.length) return `<p class="empty-medals">Your story is just beginning.</p>`;
  return `<div class="timeline">${items.map((item) => `<div class="timeline-item"><div class="timeline-year">${item.year === 0 ? "Enlistment" : `Year ${item.year}${item.year > currentYear ? " / Career milestone" : ""}`}</div><div class="timeline-title">${escapeHtml(item.title)} — ${escapeHtml(item.text)}</div></div>`).join("")}</div>`;
}

function applyCareerEffects(career, effects = {}) {
  Object.entries(effects).forEach(([key, value]) => {
    if (key === "deployment") return;
    if (key in career.stats) career.stats[key] = Math.max(0, Math.min(100, career.stats[key] + value));
    else if (key === "merit") career.merit += value;
  });
}

function awardDevelopment(career, points, preferredStat) {
  career.developmentXp = (career.developmentXp || 0) + points;
  career.developmentLevel = career.developmentLevel || 0;
  let improvedAttributes = [];
  while (career.developmentXp >= 100) {
    career.developmentXp -= 100;
    career.developmentLevel += 1;
    const focus = preferredStat || "conduct";
    career.stats[focus] = Math.min(100, career.stats[focus] + 2);
    improvedAttributes.push(focus === "bonds" ? "team bonds" : focus === "wellness" ? "wellbeing" : focus);
  }
  return improvedAttributes.length ? `Development milestone: ${improvedAttributes.join(", ")} improved.` : "";
}

function chooseActivity(activityId) {
  const career = state.active;
  const activity = ACTIVITIES.find((item) => item.id === activityId);
  if (!career || career.status !== "active" || career.phase !== "activities"
    || career.actionsThisYear >= ACTIVITIES_PER_YEAR || !activity) return;
  career.currentActivity = activityId;
  const primaryGain = Object.entries(activity.effects)
    .filter(([key, value]) => key in career.stats && value > 0)
    .sort((left, right) => right[1] - left[1])[0]?.[0];
  const encounter = randomItem(MONTHLY_ENCOUNTERS);
  const roll = randomInteger(1, 20);
  const modifier = Math.floor(career.stats[encounter.stat] / 10);
  const total = roll + modifier;
  const critical = roll === 20;
  const succeeded = critical || total >= encounter.difficulty;
  applyCareerEffects(career, activity.effects);
  if (succeeded) {
    applyCareerEffects(career, { [encounter.stat]: critical ? 4 : 2, merit: critical ? 2 : 1 });
  }
  const milestone = awardDevelopment(career, 10 + (critical ? 5 : 0), primaryGain);
  const check = `D20 ${roll} + ${modifier} ${encounter.stat} = ${total} vs. DC ${encounter.difficulty}: ${critical ? "critical success" : succeeded ? "success" : "setback"}.`;
  const outcome = [activity.result, encounter[succeeded ? "success" : "setback"], check, milestone].filter(Boolean).join(" ");
  career.actionsThisYear += 1;
  career.history.push({ year: career.year, title: `${activity.title} / ${encounter.title}`, text: outcome });
  saveState();
  showNotice(outcome);
  render();
}

function openConversation(personId) {
  const career = state.active;
  const person = career?.relationships.find((contact) => contact.id === personId);
  if (!career || career.status !== "active" || career.phase !== "activities"
    || career.actionsThisYear >= ACTIVITIES_PER_YEAR || !person || person.value >= 100
    || person.lastTalkedYear === career.year) return;
  selectedConversationContactId = personId;
  render();
}

function chooseConversation(personId, optionIndex) {
  const career = state.active;
  const person = career?.relationships.find((contact) => contact.id === personId);
  const option = CONVERSATION_OPTIONS[optionIndex];
  if (!career || career.status !== "active" || career.phase !== "activities"
    || career.actionsThisYear >= ACTIVITIES_PER_YEAR || !person || person.value >= 100
    || person.lastTalkedYear === career.year || !option) return;
  person.value = Math.min(100, person.value + 6);
  person.lastTalkedYear = career.year;
  applyCareerEffects(career, option.effects);
  const milestone = awardDevelopment(career, 10, "bonds");
  const outcome = `${option.result} Your rapport improves. ${milestone}`.trim();
  career.actionsThisYear += 1;
  career.history.push({ year: career.year, title: `Conversation with ${person.name}`, text: outcome });
  selectedConversationContactId = null;
  saveState();
  showNotice(outcome);
  render();
}

function advanceYear() {
  const career = state.active;
  if (!career || career.status !== "active" || career.phase !== "activities" || !career.actionsThisYear) return;
  const activeWar = career.world.war;
  const earnedRecommendation = career.relationships.some((person) => person.value >= 70 && person.lastTalkedYear === career.year);
  career.year += 1;
  career.timeInGradeYears += 1;
  career.actionsThisYear = 0;
  career.currentActivity = null;
  career.phase = "event";
  career.legacyNextYear = false;
  career.currentEvent = null;
  selectedConversationContactId = null;
  career.history.push({ year: career.year, title: `Year ${career.year} begins`, text: "A new year of service begins, bringing fresh opportunities and challenges." });
  if (earnedRecommendation) {
    career.merit += 1;
    career.history.push({ year: career.year, title: "Trusted colleague recommendation", text: "A strong working relationship earned a positive recommendation and 1 merit." });
    showNotice("Trusted colleague recommendation earned: +1 merit.");
  }
  advanceWorldState(career);
  if (activeWar && career.year >= 2
    && career.deploymentOfferConflict !== conflictIdentity(activeWar)
    && career.lastDeploymentConflict !== conflictIdentity(activeWar)) {
    career.currentEvent = generateConflictDeploymentEvent(career, activeWar);
  }
  if (career.year % 5 === 0) career.stats.wellness = Math.min(100, career.stats.wellness + 3);
  saveState();
  render();
}

function requestPromotion() {
  const career = state.active;
  if (!career || career.status !== "active" || career.phase !== "activities"
    || career.rankIndex >= BRANCHES[career.branch].ranks.length - 1
    || career.timeInGradeYears < PROMOTION_TIME_REQUIREMENT
    || (career.developmentLevel || 0) < PROMOTION_DEVELOPMENT_REQUIREMENT
    || career.merit < PROMOTION_MERIT_REQUIREMENT) return;
  career.rankIndex += 1;
  career.timeInGradeYears = 0;
  career.merit -= PROMOTION_MERIT_REQUIREMENT;
  const title = `Promoted to ${rankName(career)}`;
  const text = `Completed the simulator's time-in-grade, development, and merit requirements for advancement.`;
  career.history.push({ year: career.year, title, text });
  saveState();
  showNotice(title);
  render();
}

function chooseOption(index) {
  const career = state.active;
  if (!career || career.lastOutcome) return;
  if (career.status === "active" && career.phase !== "event") return;
  const event = currentEvent(career);
  const option = event.options[index];
  if (!option) return;
  const serviceYear = career.status === "training" ? 0 : career.year + (career.legacyNextYear ? 1 : 0);
  const attributeGains = Object.entries(option.effects || {})
    .filter(([key, value]) => key in career.stats && value > 0)
    .sort((left, right) => right[1] - left[1]);

  applyCareerEffects(career, option.effects);
  if (Number.isFinite(option.effects?.worldTension)) {
    career.world.tension = Math.max(0, Math.min(100, career.world.tension + option.effects.worldTension));
    addNews(career, event.political.type, event.political.headline, `${option.result} Regional tension is now ${career.world.tension} out of 100.`);
    if (career.world.war && career.world.tension <= 18) {
      endWar(career, "a negotiated ceasefire");
    } else if (!career.world.war && career.world.tension >= 72) {
      startWar(career);
    }
  }
  if (event.publicAffairs) {
    addNews(career, "briefing", event.publicAffairs.headline, event.publicAffairs.text);
  }
  const milestone = awardDevelopment(career, 20, attributeGains[0]?.[0]);
  const outcome = [option.result, milestone].filter(Boolean).join(" ");
  career.lastOutcome = outcome;
  if (option.effects?.deployment) {
    career.lastDeploymentConflict = career.world.war
      ? conflictIdentity(career.world.war)
      : career.deploymentOfferConflict;
    career.status = "deployed";
    career.deployments += 1;
  }
  career.history.push({ year: serviceYear, title: event.title, text: outcome });
  if (career.stats.conduct >= 78 && !career.medals.includes(BRANCHES[career.branch].achievement)) {
    career.medals.push(BRANCHES[career.branch].achievement);
    career.history.push({ year: serviceYear, title: "Decoration awarded", text: `Received the ${BRANCHES[career.branch].achievement} for commendable service.` });
  }
  if (career.deployments >= 1 && !career.medals.includes("Overseas Service Ribbon")) {
    career.medals.push("Overseas Service Ribbon");
  }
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
      career.phase = "activities";
      showNotice(`Training complete. Your assigned specialty is ${career.assignment}.`);
    }
  } else {
    if (career.status === "deployed") {
      career.status = "active";
      career.lastOutcome = "";
      career.currentActivity = null;
      career.year += 1;
      career.timeInGradeYears += 1;
      career.history.push({ year: career.year, title: "Deployment completed", text: "Returned from an overseas assignment and rejoined the unit." });
      career.actionsThisYear = 0;
      career.phase = "activities";
      career.legacyNextYear = false;
    } else if (career.phase === "event") {
      if (career.legacyNextYear) {
        career.year += 1;
        career.timeInGradeYears += 1;
      }
      career.legacyNextYear = false;
      career.phase = "activities";
    }
    career.currentEvent = null;
    career.lastOutcome = "";
  }
  saveState();
  render();
}

function restartCareer() {
  const career = state.active;
  if (!career) return;
  const alreadySaved = state.records.some((record) => record.id === career.id);
  const confirmation = alreadySaved
    ? "This career is already in Service records. Restarting will permanently remove its record and discard the run. Continue?"
    : "This will permanently discard the current career without saving it to Service records. Start a new career?";
  if (!window.confirm(confirmation)) return;
  state.records = state.records.filter((record) => record.id !== career.id);
  state.active = null;
  selectedBranch = "";
  selectedGender = "";
  selectedAssignment = "";
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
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
      <button id="restart-career" class="restart-button terminal-restart" type="button">Remove this run from records and restart without saving</button>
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
