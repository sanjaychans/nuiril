




























 



 


const STORAGE_KEY = "sandboxTrail.progress.v3";
 


const ITEMS = [
  { id: "lesson-1",   type: "lesson",   title: "Lesson 1: What is AI (and what isn't)?", xp: 10, url: "lesson-1.html" },
  { id: "activity-1", type: "activity", title: "Activity: AI or not?",                    xp: 15, url: "lesson-1.html#activity" },
  { id: "lesson-2",   type: "lesson",   title: "Lesson 2: How machines learn",           xp: 10, url: "lesson-2.html" },
  { id: "activity-2", type: "activity", title: "Activity: Train a tiny model",            xp: 15, url: "lesson-2.html#activity" },
  { id: "lesson-3",   type: "lesson",   title: "Lesson 3: How chatbots write",           xp: 10, url: "lesson-3.html" },
  { id: "activity-3", type: "activity", title: "Activity: Predict the next word",         xp: 15, url: "lesson-3.html#activity" },
  { id: "quiz",       type: "quiz",     title: "Track quiz",                              xp: 25, url: "quiz.html" }
];
 

const TRACK_BONUS = 50;
 

const PASS_PERCENT = 70;
 

const LEVELS = [
  { name: "Rookie",   minXp: 0 },
  { name: "Explorer", minXp: 25 },
  { name: "Builder",  minXp: 60 },
  { name: "Expert",   minXp: 100 },
  { name: "Master",   minXp: 150 }
];
 


const BADGES = [
  { id: "first-step",     icon: "👣", name: "First Step",     how: "Finish any one lesson." },
  { id: "hands-on",       icon: "🛠️", name: "Hands-On",       how: "Complete any activity." },
  { id: "quiz-whiz",      icon: "🧠", name: "Quiz Whiz",      how: "Pass the track quiz." },
  { id: "perfect",        icon: "💯", name: "Perfect Score",  how: "Get every quiz question right." },
  { id: "track-complete", icon: "🏆", name: "Track Complete", how: "Finish every lesson, activity and the quiz." }
];





 

function freshState() {
  return {
    done: {},        
    quizBest: 0,     
    daily: {},       
    name: ""         
  };
}
 



function loadState() {
 
    const text = localStorage.getItem(STORAGE_KEY);   
    if (text === null) {
      return freshState();
    }
    const data = JSON.parse(text);                    
    if (!data || typeof data.done !== "object") {
      return freshState();                            
    }
    return {
      done: data.done,
      quizBest: Number(data.quizBest) || 0,
      daily: (data.daily && typeof data.daily === "object") ? data.daily : {},
      name: typeof data.name === "string" ? data.name : ""
    };
  
  
  
}
 

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));  
  } catch (error) {
    
    
  }
}
 

function isDone(state, id) {
  return state.done[id] === true;
}
 

function allDone(state) {
  for (const item of ITEMS) {
    if (!isDone(state, item.id)) {
      return false;          
    }
  }
  return true;
}




 
function calcXp(state) {
  let total = 0;
  for (const item of ITEMS) {
    if (isDone(state, item.id)) {
      total = total + item.xp;
    }
  }
  if (allDone(state)) {
    total = total + TRACK_BONUS;   
  }
  return total;
}
 

function calcLevel(xp) {
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.minXp) {
      current = level;
    }
  }
  return current;
}
 

function calcNextLevel(xp) {
  for (const level of LEVELS) {
    if (level.minXp > xp) {
      return level;
    }
  }
  return null;
}
 

function isBadgeEarned(state, badgeId) {
  if (badgeId === "first-step") {
    return isDone(state, "lesson-1") || isDone(state, "lesson-2") || isDone(state, "lesson-3");
  }
  if (badgeId === "hands-on") {
    return isDone(state, "activity-1") || isDone(state, "activity-2") || isDone(state, "activity-3");
  }
  if (badgeId === "quiz-whiz") {
    return isDone(state, "quiz");
  }
  if (badgeId === "perfect") {
    return state.quizBest === 100;
  }
  if (badgeId === "track-complete") {
    return allDone(state);
  }
  return false;   
}



function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");   
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}
 

function dayBefore(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
}
 


function weekXp(state, startDaysAgo) {
  const values = [];
  for (let i = startDaysAgo; i > startDaysAgo - 7; i--) {
    const key = dateKey(dayBefore(i));
    values.push(state.daily[key] || 0);
  }
  return values;
}
 


function calcStreak(state) {
  let start = 0;
  if (!state.daily[dateKey(dayBefore(0))]) {
    start = 1;
  }
  let streak = 0;
  for (let i = start; i < 365; i++) {
    if (state.daily[dateKey(dayBefore(i))]) {
      streak = streak + 1;
    } else {
      break;
    }
  }
  return streak;
}
 
function sum(values) {
  let total = 0;
  for (const v of values) {
    total = total + v;
  }
  return total;
}


function getStats() {
  const state = loadState();
  const xp = calcXp(state);
 
  let doneCount = 0;
  let maxXp = TRACK_BONUS;
  const items = [];
  for (const item of ITEMS) {
    const done = isDone(state, item.id);
    if (done) {
      doneCount = doneCount + 1;
    }
    maxXp = maxXp + item.xp;
    items.push({ id: item.id, title: item.title, xp: item.xp, url: item.url, done: done });
  }
 
  const badges = [];
  for (const badge of BADGES) {
    badges.push({
      id: badge.id, icon: badge.icon, name: badge.name, how: badge.how,
      earned: isBadgeEarned(state, badge.id)
    });
  }
 
  return {
    xp: xp,
    maxXp: maxXp,
    level: calcLevel(xp),
    nextLevel: calcNextLevel(xp),
    doneCount: doneCount,
    totalItems: ITEMS.length,
    percent: Math.round((doneCount / ITEMS.length) * 100),
    quizBest: state.quizBest,
    badges: badges,
    items: items,
    name: state.name,
    thisWeek: weekXp(state, 6),      
    lastWeek: weekXp(state, 13),     
    xpThisWeek: sum(weekXp(state, 6)),
    xpLastWeek: sum(weekXp(state, 13)),
    streak: calcStreak(state)
  };
}




 


function completeItem(id) {
  const before = getStats();
  const state = loadState();
 
  if (isDone(state, id)) {
    return { alreadyDone: true, xpGained: 0, newBadges: [], levelUp: null };
  }
 
  state.done[id] = true;
  saveState(state);
  const after = getStats();
 
  
  const gained = after.xp - before.xp;
  const withDaily = loadState();
  const today = dateKey(new Date());
  withDaily.daily[today] = (withDaily.daily[today] || 0) + gained;
  saveState(withDaily);
 
  
  const newBadges = [];
  for (let i = 0; i < after.badges.length; i++) {
    if (after.badges[i].earned && !before.badges[i].earned) {
      newBadges.push(after.badges[i]);
    }
  }
 
  let levelUp = null;
  if (after.level.name !== before.level.name) {
    levelUp = after.level;
  }
 
  return {
    alreadyDone: false,
    xpGained: after.xp - before.xp,   
    newBadges: newBadges,
    levelUp: levelUp
  };
}
 


function recordQuiz(percent) {
  const state = loadState();
  if (percent > state.quizBest) {
    state.quizBest = percent;
    saveState(state);
  }
  if (percent >= PASS_PERCENT) {
    return completeItem("quiz");
  }
  return { alreadyDone: false, xpGained: 0, newBadges: [], levelUp: null, failed: true };
}
 

function resetProgress() {
  const fresh = freshState();
  fresh.name = loadState().name;
  saveState(fresh);
}
 

function setName(name) {
  const state = loadState();
  state.name = String(name).trim().slice(0, 20);
  saveState(state);
}
 



const Progress = {
  stats: getStats,
  complete: completeItem,
  recordQuiz: recordQuiz,
  reset: resetProgress,
  setName: setName,
  isComplete: function (id) { return isDone(loadState(), id); },
  PASS_PERCENT: PASS_PERCENT
};
