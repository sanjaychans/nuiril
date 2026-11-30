


 

function refreshHeader() {
  const chip = document.getElementById("xp-chip");
  if (chip === null) {
    return;                                 
  }
  const s = Progress.stats();
  chip.textContent = "⭐ " + s.xp + " XP · " + s.level.name;
}
 
 



function showToast(message) {
  const area = document.getElementById("toast-area");
  if (area === null) {
    return;
  }
  const box = document.createElement("div");   
  box.className = "toast";
  box.textContent = message;                   
  area.appendChild(box);                       
  setTimeout(function () {                     
    box.remove();                              
  }, 4500);
}
 

function announce(result) {
  if (result.alreadyDone) {
    showToast("Already complete. No extra XP this time.");
    return;
  }
  if (result.failed) {
    return;                                    
  }
  if (result.xpGained > 0) {
    showToast("+" + result.xpGained + " XP!");
  }
  for (const badge of result.newBadges) {
    showToast("New badge: " + badge.icon + " " + badge.name);
  }
  if (result.levelUp !== null) {
    showToast("Level up! You are now " + result.levelUp.name + ".");
  }
  refreshHeader();
}
 

const UI = { refreshHeader: refreshHeader, toast: showToast, announce: announce };
 
document.addEventListener("DOMContentLoaded", function () {
 
  refreshHeader();
 
  



  const buttons = document.querySelectorAll("[data-complete]");
  for (const button of buttons) {
    const id = button.dataset.complete;          
 
    if (Progress.isComplete(id)) {
      markButtonDone(button);                    
    }
 
    button.addEventListener("click", function () {
      const result = Progress.complete(id);
      announce(result);
      markButtonDone(button);
    });
  }
});
 

function markButtonDone(button) {
  button.textContent = "✓ Lesson complete";
  button.setAttribute("aria-disabled", "true");   
  button.classList.add("btn-outline");
}
