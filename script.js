// Change dialogue, pacing, and the drawing cadence here without editing the timeline.
const CONFIG = {
  timing: {
    blank: 1600,
    stroke: 950,
    partPause: 300,
    drawingPause: 1400,
    realization: 1100,
    thoughtPause: 1600,
    linePause: 3000,
    lineTransition: 450,
    endingPause: 3600,
    captionDuration: 2200
  },
  dialogue: {
    realization: ["Gudda…", "🥺"],
    speech: [
      "Gudda…",
      "I'm really sorry 🥺",
      "Mujhse galti ho gayi…",
      "Ab se nahi hoga.",
      "Pakka promise. 🥺👉👈"
    ],
    serious: ["Ek chance aur de do na…", "Please Gudda 🥺❤️"],
    happy: ["YAYYYYY 😭❤️", "Thank you Guddaaa 🥹", "Ab sach mein… ab se nahi hoga. 🤞🥺"],
    finale: ["Sorry Gudda ❤️", "I really mean it."]
  },
  colors: {
    particles: ["#ee9cab", "#c5a5df", "#f5c56b", "#9dced2", "#fff"]
  },
  parts: ["sketch", "head", "ears", "eyes", "nose", "body", "paws", "tail", "details"],
  particleCount: 34
};

const film = document.querySelector("#film");
const cat = document.querySelector("#cat");
const dialogue = document.querySelector("#dialogue");
const particles = document.querySelector("#sky-particles");
const decisionControls = document.querySelector("#decision-controls");
const yesButton = document.querySelector("#yes-button");
const noButton = document.querySelector("#no-button");
const dodgeCaption = document.querySelector("#dodge-caption");
const skipButton = document.querySelector("#skip-button");
const replayButton = document.querySelector("#replay-button");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let runId = 0;
let resolved = false;
let runawayDodged = false;
let captionTimer;

const wait = (ms, id = runId) => new Promise(resolve => {
  // Keep the story's breathing room for everyone; reduced motion affects only the visual transitions.
  window.setTimeout(() => resolve(id === runId), ms);
});

function showText(text, bubble = false) {
  dialogue.classList.toggle("bubble", bubble);
  dialogue.textContent = text;
  dialogue.classList.add("show");
}

function clearText() {
  dialogue.classList.remove("show");
  dialogue.classList.remove("bubble");
}

function seedParticles() {
  particles.replaceChildren();
  for (let i = 0; i < CONFIG.particleCount; i += 1) {
    const particle = document.createElement("span");
    const sparkle = i % 3 === 0;
    particle.className = `particle${sparkle ? " sparkle" : ""}`;
    particle.textContent = sparkle ? "✦" : (i % 2 ? "♡" : "✧");
    particle.style.setProperty("--x", `${Math.random() * 100}%`);
    particle.style.setProperty("--y", `${Math.random() * 100}%`);
    particle.style.setProperty("--size", `${10 + Math.random() * 15}px`);
    particle.style.setProperty("--duration", `${7 + Math.random() * 9}s`);
    particle.style.setProperty("--delay", `${-Math.random() * 14}s`);
    particle.style.setProperty("--sway", `${Math.round(Math.random() * 70 - 35)}px`);
    particle.style.setProperty("--color", CONFIG.colors.particles[i % CONFIG.colors.particles.length]);
    particles.append(particle);
  }
}

function setUpDrawPaths() {
  document.querySelectorAll(".draw-path").forEach(path => {
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
  });
}

function sparkleAt(element) {
  const bounds = element.getBoundingClientRect();
  const sparkle = document.createElement("span");
  sparkle.className = "particle sparkle";
  sparkle.textContent = "✦";
  sparkle.style.setProperty("--x", `${bounds.left / window.innerWidth * 100 + bounds.width / window.innerWidth * 50}%`);
  sparkle.style.setProperty("--y", `${bounds.top / window.innerHeight * 100 + bounds.height / window.innerHeight * 30}%`);
  sparkle.style.setProperty("--size", "25px");
  sparkle.style.setProperty("--duration", "1.5s");
  sparkle.style.setProperty("--delay", "0s");
  sparkle.style.setProperty("--color", "#fff6b8");
  particles.append(sparkle);
  window.setTimeout(() => sparkle.remove(), 1600);
}

async function drawPart(id, run) {
  const part = document.getElementById(id);
  part.classList.add("drawn");
  cat.classList.add("visible");
  sparkleAt(part);
  const paths = [...part.querySelectorAll(".draw-path")];
  const duration = reducedMotion.matches ? Math.max(300, CONFIG.timing.stroke * 0.6) : CONFIG.timing.stroke;
  paths.forEach(path => {
    path.style.transition = `stroke-dashoffset ${duration}ms cubic-bezier(.45,0,.2,1)`;
    path.style.strokeDashoffset = "0";
  });
  if (!await wait(duration + CONFIG.timing.partPause, run)) return false;
  return true;
}

function blink() {
  cat.classList.add("blink");
  window.setTimeout(() => cat.classList.remove("blink"), reducedMotion.matches ? 100 : 180);
}

async function drawCat(run) {
  // Keep the first frame empty, then reveal one SVG group at a time like a pencil sketch.
  if (!await wait(CONFIG.timing.blank, run)) return false;
  cat.classList.add("visible");
  for (const id of CONFIG.parts) {
    if (!await drawPart(id, run)) return false;
    if (id === "head") document.querySelector("#sketch").classList.add("erased");
  }
  // Pause after the finishing details before the cat comes to life.
  return wait(CONFIG.timing.drawingPause, run);
}

async function say(text, run, bubble = false, duration = CONFIG.timing.linePause) {
  if (run !== runId) return false;
  if (dialogue.classList.contains("show")) {
    dialogue.classList.remove("show");
    if (!await wait(CONFIG.timing.lineTransition, run)) return false;
  }
  showText(text, bubble);
  return wait(duration, run);
}

async function realizationAndSpeech(run) {
  // First blink and react, then let the handwritten thoughts land with a little breathing room.
  blink();
  cat.classList.add("sad");
  if (!await wait(CONFIG.timing.realization, run)) return false;
  cat.classList.add("look-down");
  for (const thought of CONFIG.dialogue.realization) {
    if (!await say(thought, run, false, CONFIG.timing.thoughtPause)) return false;
  }
  cat.classList.remove("look-down");
  cat.classList.add("embarrassed");
  for (let i = 0; i < CONFIG.dialogue.speech.length; i += 1) {
    if (i === 0) blink();
    if (i === 4) cat.classList.add("hopeful");
    if (!await say(CONFIG.dialogue.speech[i], run, true)) return false;
  }
  return true;
}

function positionRunaway(random = true) {
  const buttonRect = noButton.getBoundingClientRect();
  const yesRect = yesButton.getBoundingClientRect();
  const margin = 14;
  const maxLeft = Math.max(margin, window.innerWidth - buttonRect.width - margin);
  const maxTop = Math.max(margin, window.innerHeight - buttonRect.height - margin);
  if (!random) {
    const gap = 12;
    const groupWidth = yesRect.width + gap + buttonRect.width;
    const groupLeft = Math.max(margin, (window.innerWidth - groupWidth) / 2);
    const top = Math.max(margin, Math.min(yesRect.top, maxTop));
    yesButton.style.left = `${groupLeft}px`;
    yesButton.style.top = `${top}px`;
    yesButton.style.bottom = "auto";
    yesButton.style.transform = "none";
    noButton.style.left = `${Math.min(groupLeft + yesRect.width + gap, maxLeft)}px`;
    noButton.style.top = `${top}px`;
    return;
  }
  const catRect = cat.getBoundingClientRect();
  const avoidCat = {
    left: catRect.left - 20, right: catRect.right + 20,
    top: catRect.top - 20, bottom: catRect.bottom + 20
  };
  const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  let candidate;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const left = margin + Math.random() * (maxLeft - margin);
    const top = margin + Math.random() * (maxTop - margin);
    candidate = { left, top, right: left + buttonRect.width, bottom: top + buttonRect.height };
    if (!overlaps(candidate, avoidCat) && !overlaps(candidate, {
      left: yesRect.left - 14, right: yesRect.right + 14,
      top: yesRect.top - 14, bottom: yesRect.bottom + 14
    })) break;
  }
  noButton.style.left = `${Math.max(margin, Math.min(candidate.left, maxLeft))}px`;
  noButton.style.top = `${Math.max(margin, Math.min(candidate.top, maxTop))}px`;
}

async function seriousScene(run) {
  // Warm the palette, lift the floating hearts, and bring the two choices in only for this scene.
  film.classList.add("warm");
  cat.classList.remove("sad", "embarrassed");
  cat.classList.add("hopeful");
  for (const line of CONFIG.dialogue.serious) {
    if (!await say(line, run, false, CONFIG.timing.linePause)) return false;
  }
  decisionControls.classList.add("show");
  decisionControls.setAttribute("aria-hidden", "false");
  runawayDodged = false;
  positionRunaway(false);
  return true;
}

async function storySequence(run) {
  if (!await drawCat(run)) return;
  blink();
  if (!await realizationAndSpeech(run)) return;
  if (!await seriousScene(run)) return;
}

async function happyEnding() {
  if (resolved) return;
  resolved = true;
  runId += 1;
  const run = runId;
  decisionControls.classList.remove("show");
  decisionControls.setAttribute("aria-hidden", "true");
  dodgeCaption.classList.remove("show");
  skipButton.hidden = true;
  film.classList.remove("warm");
  film.classList.add("bright");
  cat.classList.remove("sad", "embarrassed", "hopeful", "pout");
  cat.classList.add("joyful");
  clearText();
  seedParticles();
  for (const line of CONFIG.dialogue.happy) {
    if (!await say(line, run, false, CONFIG.timing.linePause)) return;
  }
  cat.classList.remove("joyful");
  cat.classList.add("waving");
  for (const line of CONFIG.dialogue.finale) {
    if (!await say(line, run, false, CONFIG.timing.endingPause)) return;
  }
  replayButton.hidden = false;
  // The final scene intentionally holds its last line over the gently looping ambient sky.
}

function dodge() {
  if (!decisionControls.classList.contains("show")) return;
  runawayDodged = true;
  positionRunaway();
  cat.classList.add("pout");
  dodgeCaption.classList.add("show");
  window.clearTimeout(captionTimer);
  captionTimer = window.setTimeout(() => dodgeCaption.classList.remove("show"), CONFIG.timing.captionDuration);
}

function skipToChoices() {
  if (resolved || decisionControls.classList.contains("show")) return;
  runId += 1;
  const run = runId;
  // Skip finishes the drawing rather than showing a pre-drawn cat.
  for (const id of CONFIG.parts) {
    const part = document.getElementById(id);
    part.classList.add("drawn");
    part.querySelectorAll(".draw-path").forEach(path => {
      path.style.transition = "none";
      path.style.strokeDashoffset = "0";
    });
  }
  document.querySelector("#sketch").classList.add("erased");
  cat.classList.add("visible", "hopeful");
  film.classList.add("warm");
  clearText();
  void seriousScene(run);
}

function replay() {
  runId += 1;
  resolved = false;
  dialogue.textContent = "";
  clearText();
  cat.className.baseVal = "cat";
  cat.classList.remove("visible");
  film.classList.remove("warm", "bright");
  decisionControls.classList.remove("show");
  decisionControls.setAttribute("aria-hidden", "true");
  noButton.style.left = "50%";
  noButton.style.top = "50%";
  yesButton.removeAttribute("style");
  runawayDodged = false;
  replayButton.hidden = true;
  skipButton.hidden = false;
  document.querySelectorAll(".cat-part").forEach(part => part.classList.remove("drawn", "erased"));
  setUpDrawPaths();
  seedParticles();
  void storySequence(runId);
}

noButton.addEventListener("pointerenter", dodge);
noButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  dodge();
});
noButton.addEventListener("touchstart", event => {
  event.preventDefault();
  dodge();
}, { passive: false });
yesButton.addEventListener("click", happyEnding);
skipButton.addEventListener("click", skipToChoices);
replayButton.addEventListener("click", replay);
window.addEventListener("resize", () => {
  if (decisionControls.classList.contains("show")) positionRunaway(runawayDodged);
});

setUpDrawPaths();
seedParticles();
void storySequence(runId);
