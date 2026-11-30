




function el(id) { return document.getElementById(id); }
function setText(id, text) {
  const e = el(id);
  if (e !== null) {
    e.textContent = text;
  }
}





function setupMenu() {
  const button = el("menu-toggle");
  const sidebar = el("sidebar");
  const scrim = el("scrim");
  if (button === null || sidebar === null) {
    return;
  }
  function open() {
    sidebar.classList.add("is-open");
    scrim.classList.add("is-open");
    button.setAttribute("aria-expanded", "true");
    const firstLink = sidebar.querySelector("a");
    if (firstLink !== null) {
      firstLink.focus();
    }
  }
  function close() {
    sidebar.classList.remove("is-open");
    scrim.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
  }
  button.addEventListener("click", function () {
    if (sidebar.classList.contains("is-open")) {
      close();
    } else {
      open();
    }
  });
  scrim.addEventListener("click", close);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
      close();
      button.focus();
    }
  });
}


function setupHome() {

  if (el("home") === null) {
    return;                                   
  }
  
  const hour = new Date().getHours();
  let part = "evening";
  if (hour < 12) {
    part = "morning";
  } else if (hour < 18) {
    part = "afternoon";
  }
  setText("greet-part", "Good " + part + ", ");
  
  const form = el("name-form");
  if (form !== null) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      Progress.setName(el("name-input").value);
      render();
      UI.toast("Saved. Nice to meet you!");
    });
  }

  function render() {
    const s = Progress.stats();
    let name = "Explorer";                    
    if (s.name !== "") {
      name = s.name;
    }
    setText("greet-name", name);
    setText("avatar", name.slice(0, 2).toUpperCase());
    const nameInput = el("name-input");
    if (nameInput !== null) {
      nameInput.value = s.name;
    }
    
    setText("kpi-xp", String(s.xp));
    const change = s.xpThisWeek - s.xpLastWeek;
    const note = el("kpi-xp-note");
    if (change > 0) {
      note.className = "kpi-note up";
      note.textContent = "▲ +" + change + " vs last week";
    } else if (change < 0) {
      note.className = "kpi-note down";
      note.textContent = "▼ " + change + " vs last week";
    } else {
      note.className = "kpi-note";
      note.textContent = "Same as last week";
    }
    setText("kpi-level", s.level.name);
    if (s.nextLevel !== null) {
      setText("kpi-level-note", (s.nextLevel.minXp - s.xp) + " XP to " + s.nextLevel.name);
    } else {
      setText("kpi-level-note", "Top level!");
    }
    setText("kpi-steps", s.doneCount + " / " + s.totalItems);
    let quizText = "–";                       
    if (s.quizBest > 0) {
      quizText = s.quizBest + "%";
    }
    setText("kpi-quiz", quizText);
    let earned = 0;
    for (const b of s.badges) {
      if (b.earned) {
        earned = earned + 1;
      }
    }
    setText("kpi-badges", earned + " / " + s.badges.length);
    setText("kpi-streak", String(s.streak));
    
    drawWeekChart(s.thisWeek, s.lastWeek);
    setText("level-name", s.level.name);
    setText("level-xp", s.xp + " XP");
    setRing("ring-path", s.percent);
    setText("ring-path-value", s.percent + "%");
    setRing("ring-quiz", s.quizBest);
    setText("ring-quiz-value", quizText);
    for (const card of document.querySelectorAll("[data-lesson]")) {
      const n = card.dataset.lesson;
      let pct = 0;
      if (Progress.isComplete("lesson-" + n)) { pct = pct + 50; }
      if (Progress.isComplete("activity-" + n)) { pct = pct + 50; }
      card.querySelector(".bar-fill").style.width = pct + "%";
    }
    renderNextSteps(s);
    UI.refreshHeader();
  }
  render();
}



function setRing(id, pct) {
  const circle = el(id);
  if (circle !== null) {
    circle.setAttribute("stroke-dasharray", (pct * 0.88) + " 88");
  }
}


function drawWeekChart(thisWeek, lastWeek) {
  const svg = el("week-chart");
  if (svg === null) {
    return;
  }
  
  let max = 10;
  for (const v of thisWeek.concat(lastWeek)) {
    if (v > max) { max = v; }
  }
  
  function points(values) {
    const pts = [];
    for (let i = 0; i < values.length; i++) {
      pts.push({ x: 20 + i * 93, y: 180 - (values[i] / max) * 150 });
    }
    return pts;
  }
  
  
  function curve(pts) {
    let d = "M" + pts[0].x + " " + pts[0].y;
    for (let i = 1; i < pts.length; i++) {
      const midX = (pts[i - 1].x + pts[i].x) / 2;
      d = d + " C" + midX + " " + pts[i - 1].y + " " + midX + " " + pts[i].y + " " + pts[i].x + " " + pts[i].y;
    }
    return d;
  }
  const now = points(thisWeek);
  const before = points(lastWeek);
  el("chart-area").setAttribute("d", curve(now) + " L" + now[6].x + " 190 L" + now[0].x + " 190 Z");
  el("chart-this").setAttribute("d", curve(now));
  el("chart-last").setAttribute("d", curve(before));

  
  const labels = el("chart-days");
  labels.innerHTML = "";
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const span = document.createElement("span");
    span.textContent = d.toLocaleDateString("en-US", { weekday: "short" });
    labels.appendChild(span);
  }
  
  let total = 0;
  for (const v of thisWeek) { total = total + v; }
  svg.setAttribute("aria-label", "Line chart of XP earned per day. This week: " + thisWeek.join(", ") + " (total " + total + "). Last week: " + lastWeek.join(", ") + ".");
}


function renderNextSteps(s) {
  const list = el("next-steps");
  list.innerHTML = "";
  const todo = [];
  const done = [];
  for (const item of s.items) {
    if (item.done) { done.push(item); } else { todo.push(item); }
  }
  const shown = todo.slice(0, 3).concat(done.slice(-1));
  for (const item of shown) {
    const li = document.createElement("li");
    const tick = document.createElement("span");
    tick.className = "tick";
    if (item.done) {
      tick.className = "tick done";
    }
    tick.setAttribute("aria-hidden", "true");
    const box = document.createElement("div");
    const link = document.createElement("a");
    link.href = item.url;
    link.textContent = item.title;
    const chip = document.createElement("span");
    if (item.done) {
      chip.className = "chip chip-done";
      chip.textContent = "Done";
    } else {
      chip.className = "chip chip-next";
      chip.textContent = "+" + item.xp + " XP waiting";
    }
    box.appendChild(link);
    box.appendChild(document.createElement("br"));
    box.appendChild(chip);
    li.appendChild(tick);
    li.appendChild(box);
    list.appendChild(li);
  }
  if (shown.length === 0) {
    const li = document.createElement("li");
    li.textContent = "All done. Amazing work!";
    list.appendChild(li);
  }
}

function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    for (const item of items) { item.classList.add("is-visible"); }
    return;
  }
  const observer = new IntersectionObserver(function (entries) {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.1 });
  for (const item of items) {
    observer.observe(item);
  }
}



function setupVideos() {
  for (const button of document.querySelectorAll("[data-video-id]")) {
    button.addEventListener("click", function () {
      const frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + button.dataset.videoId + "?autoplay=1&rel=0";
      frame.title = button.dataset.videoTitle;
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      frame.allowFullscreen = true;
      button.replaceWith(frame);
    });
  }
}



function setupQuickChecks() {
  for (const box of document.querySelectorAll(".quick-check")) {
    const feedback = box.querySelector(".feedback");
    for (const button of box.querySelectorAll("button")) {
      button.addEventListener("click", function () {
        if (button.dataset.correct === "yes") {
          feedback.className = "feedback is-good";
          feedback.textContent = "Correct! " + box.dataset.why;
        } else {
          feedback.className = "feedback is-bad";
          feedback.textContent = "Not quite. " + box.dataset.why;
        }
      });
    }
  }
}


function setupChecklist() {
  for (const tick of document.querySelectorAll("[data-tick]")) {
    if (Progress.isComplete(tick.dataset.tick)) {
      tick.classList.add("done");
    }
  }
}

function refreshChecklist() {
  setupChecklist();
}


function setupReadingProgress() {
  const bar = el("reading-progress");
  if (bar === null) {
    return;
  }
  function update() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    let percent = 0;
    if (scrollable > 0) {
      percent = (window.scrollY / scrollable) * 100;
    }
    bar.style.width = percent + "%";
  }
  window.addEventListener("scroll", update);
  update();
}

function setupPath() {
  if (el("path") === null) {
    return;
  }
  const s = Progress.stats();
  setText("track1-count", s.doneCount + " of " + s.totalItems + " steps");
  setText("track1-pct", s.percent + "%");
  el("track1-bar").style.width = s.percent + "%";
  
  for (const chip of document.querySelectorAll("[data-status-for]")) {
    if (Progress.isComplete(chip.dataset.statusFor)) {
      chip.className = "chip chip-done";
      chip.textContent = "Done";
    } else {
      chip.className = "chip chip-next";
      chip.textContent = "To do";
    }
  }
  
  if (s.percent === 100) {
    el("stop-1").className = "num done";
    el("stop-1-link").className = "link done";
  }
}


document.addEventListener("DOMContentLoaded", function () {
  setupMenu();
  setupHome();
  setupPath();
  setupChecklist();
  setupQuickChecks();
  setupVideos();
  setupReadingProgress();
  setupReveal();
  
  
  
  document.addEventListener("click", refreshChecklist);
});



