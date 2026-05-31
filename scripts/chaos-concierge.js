const quests = {
  soft: {
    title: "Soft Chaos Walk",
    intro: "Meet in a public cafe, trade color-based drink orders, then turn the city into a tiny movie set.",
    tag: "Duo safe route",
    artifact: "The Case of the Electric Lemonade",
    meetPoint: "Public cafe",
    steps: [
      "Meet at a public cafe and pick drinks for each other using only colors.",
      "Find an object nearby that looks like it has a secret career.",
      "Take three photos: beginning, plot twist, and final scene.",
      "Name the mini-film and let the app generate the poster title."
    ]
  },
  cinematic: {
    title: "Main Character Errand",
    intro: "A bright city route where every ordinary stop becomes a scene from a movie that does not exist.",
    tag: "Cinematic group",
    artifact: "A Very Serious Mission To Buy Gum",
    meetPoint: "Busy public square",
    steps: [
      "Start at a busy public square and choose a soundtrack mood.",
      "Each player invents a fake mission for one normal errand.",
      "Visit two bright public spots and collect one visual clue from each.",
      "End with a dramatic group photo of only hands, shoes, or shadows."
    ]
  },
  absurd: {
    title: "Museum Of Incorrect Objects",
    intro: "Create a fake pop-up museum from ordinary things, then invite nearby players to vote on the rarest artifact.",
    tag: "Absurd public meetup",
    artifact: "The Sacred Receipt Of Tuesday",
    meetPoint: "Indoor food court",
    steps: [
      "Meet in a public indoor place with good lighting.",
      "Each person photographs one harmless object and gives it a museum title.",
      "Write a fake historical description in exactly one dramatic sentence.",
      "Vote for the object most likely to be cursed by paperwork."
    ]
  },
  mystery: {
    title: "Urban Myth Walk",
    intro: "Build a harmless neighborhood legend using cafes, street corners, and suspiciously normal objects.",
    tag: "Mystery route",
    artifact: "The Signal From Table Seven",
    meetPoint: "Cafe window table",
    steps: [
      "Start at a public cafe and choose one object as the first clue.",
      "Walk to a nearby public landmark and invent why it matters.",
      "Ask one friend online to name the villain using only the clue photo.",
      "Return to the start and write a two-line legend recap."
    ]
  }
};

const lowBatterySteps = [
  "Meet in a public place and use a simple hello script from the Social Agent.",
  "Walk side by side and take photos of colors instead of faces.",
  "Do one quiet challenge: name the strangest sign nearby.",
  "End with a no-pressure check-out and optional artifact card."
];

const people = [
  { name: "Mira", vibe: "cinematic walks, coffee, photos", score: 96 },
  { name: "Leo", vibe: "absurd polls, thrift stores, maps", score: 91 },
  { name: "Aya", vibe: "low-key quests, music, cafes", score: 88 },
  { name: "Sam", vibe: "group mode, posters, jokes", score: 84 }
];

const agentNotes = {
  Chaos: "Chaos Agent suggests the strange parts. Safety Agent removes anything risky before the quest goes live.",
  Safety: "Safety Agent keeps meetups in public places, avoids isolated routes, and adds check-ins plus a clean exit button.",
  Social: "Social Agent matches people by comfort level, time, interests, and boundaries before opening a chat.",
  Vibe: "Vibe Agent turns the plan into a scene: cozy, cinematic, neon, mysterious, or delightfully ridiculous."
};

const state = {
  completedSteps: 0,
  savedArtifacts: 0,
  invited: [],
  missionStarted: false,
  currentQuestKey: "soft",
  selectedStop: 0,
  customStop: null
};

const $ = (selector) => document.querySelector(selector);

const questTitle = $("#questTitle");
const questIntro = $("#questIntro");
const questSteps = $("#questSteps");
const questTag = $("#questTag");
const artifactName = $("#artifactName");
const chaosLevel = $("#chaosLevel");
const socialMode = $("#socialMode");
const timeBudget = $("#timeBudget");
const lowBattery = $("#lowBattery");
const toast = $("#toast");
const livePlayers = $("#livePlayers");
const routeCard = $(".route-card strong");
const routeLabel = $("#routeLabel");
const routeDetail = $("#routeDetail");
const interactiveMap = $("#interactiveMap");
const customMapPin = $("#customMapPin");

const routeStops = [
  {
    label: "Meet point",
    name: "Public cafe",
    detail: "Start here and let Safety Agent confirm the public location."
  },
  {
    label: "Clue stop",
    name: "Color corner",
    detail: "Find three objects with the same color and turn them into a tiny plot twist."
  },
  {
    label: "Artifact stop",
    name: "Sidewalk museum",
    detail: "Choose one harmless object and give it a dramatic museum title."
  },
  {
    label: "Finale",
    name: "Bright landmark",
    detail: "End the route with a title, a recap, and an unlocked adventure artifact."
  }
];

function currentSteps() {
  return lowBattery.checked ? lowBatterySteps : quests[chaosLevel.value].steps;
}

function renderQuest() {
  const selectedQuest = quests[chaosLevel.value];
  const socialLabel = socialMode.options[socialMode.selectedIndex].text;
  const timeLabel = timeBudget.options[timeBudget.selectedIndex].text;
  const steps = currentSteps();

  state.currentQuestKey = chaosLevel.value;
  questTitle.textContent = selectedQuest.title;
  questIntro.textContent = `${selectedQuest.intro} Format: ${socialLabel}, ${timeLabel}.`;
  questTag.textContent = lowBattery.checked ? "Low-pressure route" : selectedQuest.tag;
  artifactName.textContent = selectedQuest.artifact;
  routeStops[0].name = selectedQuest.meetPoint;
  questSteps.innerHTML = steps
    .map((step, index) => `<li class="${index < state.completedSteps ? "done" : ""}">${step}</li>`)
    .join("");
  renderMapStop();
  renderMission();
}

function renderMapStop() {
  const stop = state.selectedStop === "custom" ? state.customStop : routeStops[state.selectedStop];
  if (!stop) return;

  routeLabel.textContent = stop.label;
  routeCard.textContent = stop.name;
  routeDetail.textContent = stop.detail;
  document.querySelectorAll(".map-pin").forEach((pin) => {
    pin.classList.toggle("active", pin.dataset.stop === String(state.selectedStop));
  });

  if (state.customStop) {
    customMapPin.classList.remove("hidden");
    customMapPin.style.left = `${state.customStop.x}%`;
    customMapPin.style.top = `${state.customStop.y}%`;
  }
}

function renderPeople() {
  $("#peopleList").innerHTML = people
    .map(
      (person) => `
        <div class="person-row">
          <div class="avatar">${person.name[0]}</div>
          <div>
            <strong>${person.name}</strong>
            <span>${person.vibe}</span>
          </div>
          <span class="match-score">${person.score}%</span>
          <button class="invite-action" data-name="${person.name}">${state.invited.includes(person.name) ? "Invited" : "Invite"}</button>
        </div>
      `
    )
    .join("");
}

function renderMission() {
  const total = currentSteps().length;
  const progress = Math.round((state.completedSteps / total) * 100);
  $("#missionTitle").textContent = state.missionStarted ? quests[state.currentQuestKey].title : "Not started";
  $("#progressFill").style.width = `${progress}%`;
  $("#progressLabel").textContent = `${state.completedSteps} of ${total} steps complete`;
  $("#meetupBadge").textContent = state.missionStarted ? "Live" : "Waiting";
  $("#checkInButton").textContent = state.completedSteps >= total ? "Mission complete" : "Check in step";
  $("#artifactCount").textContent = `${Math.min(state.savedArtifacts, 3)}/3`;
}

function addChat(author, message) {
  const chatLog = $("#chatLog");
  chatLog.insertAdjacentHTML("afterbegin", `<div class="chat-bubble"><strong>${author}</strong>${message}</div>`);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function resetProgress() {
  state.completedSteps = 0;
  state.missionStarted = false;
  state.selectedStop = 0;
  renderQuest();
}

$("#generateQuest").addEventListener("click", () => {
  const keys = Object.keys(quests);
  const next = keys[Math.floor(Math.random() * keys.length)];
  chaosLevel.value = next;
  resetProgress();
  livePlayers.textContent = String(34 + Math.floor(Math.random() * 26));
  $("#matchEnergy").textContent = `${84 + Math.floor(Math.random() * 15)}%`;
  addChat("Chaos Agent", `New quest drafted: ${quests[next].title}.`);
});

$("#partyMode").addEventListener("click", () => {
  socialMode.value = "group";
  chaosLevel.value = "absurd";
  resetProgress();
  showToast("Group quest queued. The Social Agent is finding a public meetup.");
  addChat("Social Agent", "Group mode opened. Invite two people and start the quest.");
});

$("#saveQuest").addEventListener("click", () => {
  state.savedArtifacts += 1;
  renderMission();
  showToast("Quest saved to your summer chaos board.");
});

$("#startQuest").addEventListener("click", () => {
  state.missionStarted = true;
  state.completedSteps = 0;
  renderQuest();
  showToast("Mission started. First check-in is ready.");
  addChat("Safety Agent", `Meet point confirmed: ${quests[state.currentQuestKey].meetPoint}.`);
});

$("#checkInButton").addEventListener("click", () => {
  const total = currentSteps().length;
  if (!state.missionStarted) {
    state.missionStarted = true;
  }
  if (state.completedSteps < total) {
    state.completedSteps += 1;
    if (state.completedSteps === total) {
      state.savedArtifacts += 1;
      showToast("Mission complete. Artifact unlocked.");
      addChat("Vibe Agent", `Artifact unlocked: ${quests[state.currentQuestKey].artifact}.`);
    } else {
      showToast(`Step ${state.completedSteps} checked in.`);
      addChat("Concierge", `Step ${state.completedSteps} complete. Next clue is live.`);
    }
  }
  renderQuest();
});

$("#exitButton").addEventListener("click", () => {
  state.missionStarted = false;
  state.completedSteps = 0;
  renderQuest();
  showToast("Meetup exited. Safety Agent sent a polite cancellation.");
  addChat("Safety Agent", "Exit route activated. No explanation required.");
});

interactiveMap.addEventListener("click", (event) => {
  const pin = event.target.closest(".map-pin");
  const routePanel = event.target.closest(".route-card");

  if (pin) {
    state.selectedStop = pin.dataset.stop === "custom" ? "custom" : Number(pin.dataset.stop);
    renderMapStop();
    showToast(`${routeCard.textContent} selected on the route.`);
    return;
  }

  if (routePanel) return;

  const rect = interactiveMap.getBoundingClientRect();
  const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
  const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
  state.customStop = {
    label: "Bonus stop",
    name: "Dropped pin",
    detail: "A custom stop added by the user. Safety Agent will keep it public and optional.",
    x: Math.min(86, Math.max(10, x)),
    y: Math.min(68, Math.max(12, y))
  };
  state.selectedStop = "custom";
  renderMapStop();
  showToast("Bonus stop dropped on the map.");
});

$("#addMapStop").addEventListener("click", () => {
  const stop = state.selectedStop === "custom" ? state.customStop : routeStops[state.selectedStop];
  addChat("Logistics Agent", `${stop.name} added to the route: ${stop.detail}`);
  showToast(`${stop.name} added to quest feed.`);
});

$("#updatePassport").addEventListener("click", () => {
  $("#passportName").textContent = $("#codenameInput").value.trim() || "Neon Tourist";
  $("#passportBoundary").textContent = $("#boundarySelect").value;
  showToast("Passport updated. Matches recalculated.");
  $("#matchEnergy").textContent = `${88 + Math.floor(Math.random() * 10)}%`;
});

$("#sendChat").addEventListener("click", () => {
  const input = $("#chatInput");
  const text = input.value.trim();
  if (!text) return;
  addChat($("#passportName").textContent, text);
  input.value = "";
});

$("#chatInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    $("#sendChat").click();
  }
});

$("#peopleList").addEventListener("click", (event) => {
  const button = event.target.closest(".invite-action");
  if (!button) return;
  const name = button.dataset.name;
  if (!state.invited.includes(name)) {
    state.invited.push(name);
    addChat("Social Agent", `${name} invited to ${quests[state.currentQuestKey].title}.`);
    showToast(`${name} got a quest invite.`);
  }
  renderPeople();
});

document.querySelectorAll(".agent-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".agent-chip").forEach((item) => item.classList.remove("active"));
    chip.classList.add("active");
    $("#agentNote").textContent = agentNotes[chip.dataset.agent];
    addChat(`${chip.dataset.agent} Agent`, agentNotes[chip.dataset.agent]);
  });
});

[chaosLevel, socialMode, timeBudget, lowBattery].forEach((control) => {
  control.addEventListener("change", resetProgress);
});

renderQuest();
renderPeople();
renderMission();
addChat("Concierge", "Tonight's route is ready. Start solo, invite a match, or switch to Party Mode.");
