



const QUESTIONS = [
    {
        q: "Which best describes how most modern AI works?",
        options: ["It follows a long list of rules a programmer wrote",
            "It learns patterns from large amounts of example data",
            "It looks up every answer in an encyclopedia",
            "It thinks and feels like a person"],
        answer: 1,
        why: "Machine learning finds patterns in examples. It does not think or feel."
    },

    {
        q: "Which of these is NOT AI?",
        options: ["A spam filter that learns from your clicks",
            "A face-grouping photo app",
            "A calculator adding two numbers",
            "A song recommendation feature"],
        answer: 2,
        why: "A calculator follows fixed rules and learns nothing."
    },

    {
        q: "In machine learning, what is \"training data\"?",
        options: ["The examples a model learns from",
            "A teacher's answer key",
            "The final answer the model gives",
            "The computer's power cable"],
        answer: 0,
        why: "Training data is the set of examples the model learns patterns from."
    },

    {
        q: "Why do we test a model on data it has NOT seen before?",
        options: ["To make training faster",
            "To check it learned a real pattern, not just memorized examples",
            "Because test data is always easier",
            "To use up extra storage"],
        answer: 1,
        why: "New data shows whether the model works in the real world."
    },

    {
        q: "At its core, what does a chatbot like the one in Lesson 3 do?",
        options: ["Searches the web for one correct answer",
            "Predicts likely next words, one piece at a time",
            "Reads your mind",
            "Copies a stored answer exactly"],
        answer: 1,
        why: "Language models predict likely next words (tokens) based on patterns in their training text."
    },

    {
        q: "A chatbot gives a confident answer with a made-up fact. What should you do?",
        options: ["Trust it because it sounds sure",
            "Check the fact in a reliable source before using it",
            "Delete the chatbot",
            "Add it to your essay and cite the chatbot as the original source"],
        answer: 1,
        why: "AI can sound confident and still be wrong. Always verify important facts."
    }
];


function setupQuiz() {
    const form = document.getElementById("quiz-form");
    if (form === null) {
        return;                                       
    }
    const actions = document.getElementById("quiz-actions");

    
    for (let q = 0; q < QUESTIONS.length; q++) {
        const item = QUESTIONS[q];

        const fieldset = document.createElement("fieldset");
        const legend = document.createElement("legend");
        legend.textContent = (q + 1) + ". " + item.q;
        fieldset.appendChild(legend);

        for (let o = 0; o < item.options.length; o++) {
            const label = document.createElement("label");
            label.className = "option";
            const input = document.createElement("input");
            input.type = "radio";
            input.name = "q" + q;                       
            input.value = String(o);                    
            label.appendChild(input);
            label.appendChild(document.createTextNode(item.options[o]));
            fieldset.appendChild(label);
        }

        const explain = document.createElement("div");   
        explain.id = "explain-" + q;
        explain.setAttribute("aria-live", "polite");
        fieldset.appendChild(explain);

        const wrap = document.createElement("div");
        wrap.className = "question";
        wrap.appendChild(fieldset);
        form.insertBefore(wrap, actions);             
    }
    const resultEl = document.getElementById("quiz-result");

    form.addEventListener("submit", function (event) {
        event.preventDefault();                       

        
        let missing = 0;
        for (let q = 0; q < QUESTIONS.length; q++) {
            if (form.elements["q" + q].value === "") {
                missing = missing + 1;
            }
        }
        if (missing > 0) {
            resultEl.className = "feedback is-bad";
            resultEl.textContent = "Please answer all " + QUESTIONS.length + " questions. You have " + missing + " left.";
            return;
        }

        
        let correct = 0;
        for (let q = 0; q < QUESTIONS.length; q++) {
            const item = QUESTIONS[q];
            const chosen = Number(form.elements["q" + q].value);
            const box = document.getElementById("explain-" + q);
            if (chosen === item.answer) {
                correct = correct + 1;
                box.className = "explain is-good";
                box.textContent = "Correct. " + item.why;
            } else {
                box.className = "explain is-bad";
                box.textContent = "Not quite. The answer is: " + item.options[item.answer] + ". " + item.why;
            }
        }

        
        const percent = Math.round((correct / QUESTIONS.length) * 100);
        UI.announce(Progress.recordQuiz(percent));

        
        let message = "You scored " + correct + " out of " + QUESTIONS.length + " (" + percent + "%). ";
        if (percent >= Progress.PASS_PERCENT) {
            resultEl.className = "feedback is-good";
            message = message + "You passed!";
        } else {
            resultEl.className = "feedback is-bad";
            message = message + "You need " + Progress.PASS_PERCENT + "% to pass. Read the explanations and try again.";
        }
        resultEl.textContent = message;
        resultEl.focus();                             
    });
    
    
}




function setupDashboard() {
    if (document.getElementById("dashboard") === null) {
        return;                                       
    }

    function render() {
        const s = Progress.stats();

        document.getElementById("dash-xp").textContent = s.xp + " XP";
        document.getElementById("dash-level").textContent = s.level.name;

        
        const next = document.getElementById("dash-next");
        if (s.nextLevel !== null) {
            next.textContent = (s.nextLevel.minXp - s.xp) + " XP to reach " + s.nextLevel.name + ".";
        } else {
            next.textContent = "You reached the top level!";
        }

        
        document.getElementById("dash-fill").style.width = s.percent + "%";
        document.getElementById("dash-bar").setAttribute("aria-valuenow", String(s.percent));
        document.getElementById("dash-percent").textContent =
            s.doneCount + " of " + s.totalItems + " steps complete (" + s.percent + "%)";
        
        const list = document.getElementById("dash-steps");
        list.innerHTML = "";                          
        for (const item of s.items) {
            const li = document.createElement("li");
            const link = document.createElement("a");
            link.href = item.url;
            link.textContent = item.title;
            const status = document.createElement("span");
            if (item.done) {
                status.className = "chip chip-done";
                status.textContent = "✓ Done";
            } else {
                status.className = "chip chip-xp";
                status.textContent = "+" + item.xp + " XP";
            }
            li.appendChild(link);
            li.appendChild(status);
            list.appendChild(li);
        }
        
        const shelf = document.getElementById("dash-badges");
        shelf.innerHTML = "";
        for (const b of s.badges) {
            const card = document.createElement("div");
            const icon = document.createElement("span");
            const name = document.createElement("strong");
            const how = document.createElement("p");
            const state = document.createElement("span");

            icon.className = "badge-icon";
            icon.setAttribute("aria-hidden", "true");   
            icon.textContent = b.icon;
            name.textContent = b.name;
            how.textContent = b.how;
            state.className = "chip";
            if (b.earned) {
                card.className = "badge is-earned";
                state.textContent = "Earned";
            } else {
                card.className = "badge is-locked";
                state.textContent = "Locked";
            }
            card.appendChild(icon);
            card.appendChild(name);
            card.appendChild(how);
            card.appendChild(state);
            shelf.appendChild(card);
        }
        const quizText = document.getElementById("dash-quiz");
        if (s.quizBest > 0) {
            quizText.textContent = "Best quiz score: " + s.quizBest + "%";
        } else {
            quizText.textContent = "Quiz not taken yet.";
        }
        UI.refreshHeader();
    }

    document.getElementById("reset-btn").addEventListener("click", function () {
        
        if (window.confirm("Reset all your progress? This cannot be undone.")) {
            Progress.reset();
            render();
            UI.toast("Progress reset.");
        }
    });

    render();
}

document.addEventListener("DOMContentLoaded", function () {
  setupQuiz();
  setupDashboard();
});

