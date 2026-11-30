











function setupSorter() {
  if (document.getElementById("sorter") === null) {
    return;                                       
  }

  
  
  const items = [
    {
      text: "A spam filter that learns from emails you mark as junk", isAI: true,
      why: "It learns patterns from many labeled examples, so it improves with data."
    },
    {
      text: "A calculator adding 482 + 519", isAI: false,
      why: "A calculator follows fixed arithmetic rules. Nothing is learned."
    },
    {
      text: "A phone grouping photos by the same person's face", isAI: true,
      why: "It learned to recognize faces from huge numbers of example photos."
    },
    {
      text: "A hallway light on a simple timer", isAI: false,
      why: "It just follows a rule a person typed in: on at 7, off at 9. No learning."
    },
    {
      text: "A music app suggesting songs based on what you play", isAI: true,
      why: "Recommendation systems find patterns in what people listen to."
    },
    {
      text: "A vending machine that gives change", isAI: false,
      why: "Fixed if-then rules, like: if the coins add up to the price, release the snack."
    },
    {
      text: "A voice assistant turning your speech into text", isAI: true,
      why: "Speech recognition models learn from thousands of hours of recorded speech."
    },
    {
      text: "A chatbot that writes a paragraph when you ask a question", isAI: true,
      why: "It is a machine learning model trained on huge amounts of text."
    }
  ];

  let index = 0;       
  let correct = 0;     

  const itemEl = document.getElementById("sorter-item");
  const feedbackEl = document.getElementById("sorter-feedback");
  const scoreEl = document.getElementById("sorter-score");
  const yesBtn = document.getElementById("sorter-ai");
  const noBtn = document.getElementById("sorter-notai");
  const nextBtn = document.getElementById("sorter-next");

  function showQuestion() {
    itemEl.textContent = items[index].text;
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    yesBtn.disabled = false;
    noBtn.disabled = false;
    nextBtn.hidden = true;                        
    scoreEl.textContent = "Question " + (index + 1) + " of " + items.length;
  }

  function answer(saidAI) {
    const item = items[index];
    if (saidAI === item.isAI) {
      correct = correct + 1;
      feedbackEl.textContent = "Correct! " + item.why;
      feedbackEl.className = "feedback is-good";
    } else {
      feedbackEl.textContent = "Not quite. " + item.why;
      feedbackEl.className = "feedback is-bad";
    }
    yesBtn.disabled = true;                       
    noBtn.disabled = true;
    nextBtn.hidden = false;
    if (index === items.length - 1) {
      nextBtn.textContent = "See my result";
    } else {
      nextBtn.textContent = "Next item";
    }
    nextBtn.focus();                              
  }

  function finish() {
    itemEl.textContent = "You got " + correct + " out of " + items.length + ".";
    feedbackEl.className = "feedback is-good";
    feedbackEl.textContent =
      "The key question: does it learn patterns from data (AI), or just follow fixed rules (not AI)?";
    yesBtn.hidden = true;
    noBtn.hidden = true;
    nextBtn.hidden = true;
    scoreEl.textContent = "Activity complete";
    UI.announce(Progress.complete("activity-1"));   
  }

  yesBtn.addEventListener("click", function () { answer(true); });
  noBtn.addEventListener("click", function () { answer(false); });
  nextBtn.addEventListener("click", function () {
    index = index + 1;
    if (index >= items.length) {
      finish();
    } else {
      showQuestion();
    }
  });

  showQuestion();
}








function setupTrainer() {
  if (document.getElementById("trainer") === null) {
    return;
  }
 

  
  const training = [
    { kg: 3.2, label: "cat" }, { kg: 3.8, label: "cat" }, { kg: 4.1, label: "cat" },
    { kg: 4.5, label: "cat" }, { kg: 5.0, label: "cat" }, { kg: 5.6, label: "cat" },
    { kg: 6.1, label: "cat" },
    { kg: 4.8, label: "dog" }, { kg: 7.5, label: "dog" }, { kg: 9.0, label: "dog" },
    { kg: 11, label: "dog" }, { kg: 13, label: "dog" }, { kg: 16, label: "dog" },
    { kg: 19, label: "dog" }
  ];
  
  const testing = [
    { kg: 3.5, label: "cat" }, { kg: 5.2, label: "cat" }, { kg: 6.4, label: "cat" },
    { kg: 5.9, label: "dog" }, { kg: 10, label: "dog" }, { kg: 18, label: "dog" }
  ];

  const MAX_KG = 20;                              
  const slider = document.getElementById("trainer-slider");
  const lineEl = document.getElementById("trainer-line");
  const trainStat = document.getElementById("trainer-train");
  const testStat = document.getElementById("trainer-test");
  const thresholdText = document.getElementById("trainer-threshold");
  const summaryEl = document.getElementById("trainer-summary");
  const autoBtn = document.getElementById("trainer-auto");
  const testBtn = document.getElementById("trainer-run-test");
  const testResultEl = document.getElementById("trainer-test-result");

  let threshold = Number(slider.value);
  let testedOnce = false;
  
  function predict(kg, t) {
    if (kg > t) {
      return "dog";
    }
    return "cat";
  }

  
  function countRight(animals, t) {
    let right = 0;
    for (const animal of animals) {
      if (predict(animal.kg, t) === animal.label) {
        right = right + 1;
      }
    }
    return right;
  }

  
  function percentAlong(kg) {
    return (kg / MAX_KG) * 100;
  }

  
  
  
  function draw() {
    lineEl.innerHTML = "";                        

    const axis = document.createElement("span");
    axis.className = "axis";
    lineEl.appendChild(axis);

    let catRow = 0;
    let dogRow = 0;
    for (const animal of training) {
      const dot = document.createElement("span");
      dot.style.left = percentAlong(animal.kg) + "%";

      if (animal.label === "dog") {
        dot.className = "dot dot-dog";
        dot.textContent = "D";
        dot.style.bottom = (6.3 + dogRow * 1.7) + "rem";
        dogRow = (dogRow + 1) % 2;                
      } else {
        dot.className = "dot dot-cat";
        dot.textContent = "C";
        dot.style.top = (6.3 + catRow * 1.4) + "rem";
        catRow = (catRow + 1) % 4;                
      }

      
      if (predict(animal.kg, threshold) !== animal.label) {
        dot.classList.add("dot-wrong");
      }
      lineEl.appendChild(dot);
    }

    const line = document.createElement("span");
    line.className = "threshold-line";
    line.style.left = percentAlong(threshold) + "%";
    lineEl.appendChild(line);
  }

  function update() {
    threshold = Number(slider.value);
    const right = countRight(training, threshold);
    thresholdText.textContent = threshold.toFixed(1) + " kg";   
    trainStat.textContent = right + " / " + training.length;
    draw();
    
    
    summaryEl.textContent =
      "Rule: heavier than " + threshold.toFixed(1) + " kg means dog. " +
      "On the training animals it is right " + right + " of " + training.length + " times.";
  }
  
  
  
  function autoTrain() {
    let best = 0;
    let bestRight = -1;
    for (let t = 0; t <= MAX_KG; t = t + 0.1) {
      const right = countRight(training, t);
      if (right > bestRight) {
        bestRight = right;
        best = t;
      }
    }
    slider.value = best.toFixed(1);
    update();
    UI.toast("The computer tried 200 settings and kept the best one.");
  }

  function runTest() {
    const testRight = countRight(testing, threshold);
    const trainRight = countRight(training, threshold);
    testStat.textContent = testRight + " / " + testing.length;
    testResultEl.textContent =
      "On the NEW animals it got " + testRight + " of " + testing.length + " right " +
      "(training: " + trainRight + " of " + training.length + "). " +
      "Real models are always judged on data they have not seen. " +
      "No single rule is perfect here, because some small dogs weigh the same as some cats. " +
      "More clues (ear shape, snout length) would help.";
    if (testedOnce === false) {
      testedOnce = true;
      UI.announce(Progress.complete("activity-2"));
    }
  }

  slider.addEventListener("input", update);       
  autoBtn.addEventListener("click", autoTrain);
  testBtn.addEventListener("click", runTest);
  update();
}

 






  function setupPredictor() {
    if (document.getElementById("predictor") === null) {
      return;
    }

    
    const sampleText = [
      "AI can help students study",
      "AI can help students learn",
      "AI can write a draft",
      "AI can make mistakes",
      "students can use AI to study",
      "students can ask AI to explain ideas",
      "students should check AI answers",
      "students should check every fact",
      "good students should check sources",
      "AI can sound sure and be wrong",
      "AI can sound sure about a wrong fact",
      "a good student should ask questions"
    ];

    
    
    const counts = {};
    for (const sentence of sampleText) {
      const words = sentence.toLowerCase().split(" ");   
      for (let i = 0; i < words.length - 1; i++) {
        const word = words[i];
        const nextWord = words[i + 1];
        if (counts[word] === undefined) {
          counts[word] = {};                       
        }
        if (counts[word][nextWord] === undefined) {
          counts[word][nextWord] = 0;
        }
        counts[word][nextWord] = counts[word][nextWord] + 1;
      }
    }
    const sentenceEl = document.getElementById("predictor-sentence");
    const optionsEl = document.getElementById("predictor-options");
    const restartBtn = document.getElementById("predictor-restart");
    const noteEl = document.getElementById("predictor-note");

    let chosenWords = [];
    let picks = 0;

    
    function topThree(word) {
      
      
      const table = counts[word.toLowerCase()];
      if (table === undefined) {
        return [];                                 
      }

      
      const list = [];
      let total = 0;
      for (const next in table) {                  
        list.push({ word: next, count: table[next] });
        total = total + table[next];
      }

      
      list.sort(function (a, b) { return b.count - a.count; });

      
      const top = [];
      for (let i = 0; i < list.length && i < 3; i++) {
        top.push({ word: list[i].word, percent: Math.round((list[i].count / total) * 100) });
      }
      return top;
    }
    
    function addChoiceButton(label, wordToAdd) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-outline";
      b.textContent = label;
      b.addEventListener("click", function () {
        chosenWords.push(wordToAdd);
        picks = picks + 1;
        if (picks === 4) {                         
          UI.announce(Progress.complete("activity-3"));
        }
        render();
      });
      optionsEl.appendChild(b);
    }

    function render() {
      optionsEl.innerHTML = "";

      
      if (chosenWords.length === 0) {
        sentenceEl.textContent = "Pick a starting word below.";
        noteEl.textContent = "";
        addChoiceButton("AI", "AI");
        addChoiceButton("students", "students");
        addChoiceButton("good", "good");
        return;
      }

      sentenceEl.textContent = chosenWords.join(" ") + " …";
      const lastWord = chosenWords[chosenWords.length - 1];
      const choices = topThree(lastWord);

      if (choices.length === 0) {
        noteEl.textContent = "The model never saw a word after \"" + lastWord +
          "\", so it has no prediction. Real chatbots rarely get stuck because they learned from vastly more text.";
        return;
      }

      noteEl.textContent = "The most likely next words, with how often each one followed \"" +
        lastWord + "\" in the sample text.";
      for (const choice of choices) {
        let word = choice.word;
        if (word === "ai") {
          word = "AI";                             
        }
        addChoiceButton(word + " (" + choice.percent + "%)", word);
      }
    }

    restartBtn.addEventListener("click", function () {
      chosenWords = [];
      render();
    });
    render();
  }

document.addEventListener("DOMContentLoaded", function () {
  setupSorter();
  setupTrainer();

  setupPredictor();

});
