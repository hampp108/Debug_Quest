
// WORLD MAP — INTERACTIVE KINGDOM CHALLENGES

const kingdomChallenges = {
  "syntax-forest": {
    name: "Syntax Forest",
    icon: "🌲",
    question: "Which Java statement correctly prints Hello?",
    options: [
      "System.out.println(\"Hello\");",
      "print.out(\"Hello\");",
      "System.print(\"Hello\");"
    ],
    answer: 0,
    explanation: "Java uses System.out.println() to print a line.",
    reward: 50
  },

  "loop-labyrinth": {
    name: "Loop Labyrinth",
    icon: "🔁",
    question: "How many times does this loop execute? for(int i=0; i<4; i++)",
    options: ["3 times", "4 times", "5 times"],
    answer: 1,
    explanation: "The values are 0, 1, 2 and 3. That is four iterations.",
    reward: 60
  },

  "array-arena": {
    name: "Array Arena",
    icon: "⚔️",
    question: "What is the index of the first element in a Java array?",
    options: ["1", "0", "-1"],
    answer: 1,
    explanation: "Array indexing begins at zero.",
    reward: 70
  },

  "logic-dungeon": {
    name: "Logic Dungeon",
    icon: "🧩",
    question: "Which operator checks whether two values are equal in Java?",
    options: ["=", "==", "!="],
    answer: 1,
    explanation: "The == operator compares values for equality.",
    reward: 80
  },

  "recursion-realm": {
    name: "Recursion Realm",
    icon: "🌀",
    question: "What must a recursive function have to avoid infinite recursion?",
    options: [
      "A base case",
      "A second class",
      "A global variable"
    ],
    answer: 0,
    explanation: "A base case stops the recursive calls.",
    reward: 90
  },

  "function-fortress": {
    name: "Function Fortress",
    icon: "🏰",
    question: "What does a return statement do?",
    options: [
      "Repeats a loop",
      "Sends a value back from a function",
      "Deletes a variable"
    ],
    answer: 1,
    explanation: "return sends a result back to the function caller.",
    reward: 100
  }
};

state.completedKingdoms = state.completedKingdoms || [];

const completedKingdoms = new Set(
  state.completedKingdoms
);

$$("[data-kingdom]").forEach(button => {
  const id = button.dataset.kingdom;
  const kingdom = kingdomChallenges[id];

  if (!kingdom) return;

  button.classList.toggle(
    "kingdom-selected",
    state.selectedKingdom === id
  );

  if (completedKingdoms.has(id)) {
    button.classList.add("kingdom-completed");
  }

  button.addEventListener("click", () => {
    state.selectedKingdom = id;
    saveState();

    $$("[data-kingdom]").forEach(item => {
      item.classList.toggle("kingdom-selected", item === button);
    });

    const challenge = kingdomChallenges[id];

    const choices = challenge.options.map((option, index) => `
      <button
        type="button"
        class="secondary-button kingdom-answer"
        data-answer="${index}"
        style="display:block;width:100%;margin:10px 0;text-align:left;"
      >
        ${String.fromCharCode(65 + index)}. ${option}
      </button>
    `).join("");

    openModal(
      `${challenge.icon} ${challenge.name}`,
      `
        <p>THE KINGDOM CHALLENGE</p>
        <h3>${challenge.question}</h3>
        <div class="kingdom-options">${choices}</div>
        <p id="kingdomFeedback">
          Choose your answer to restore this kingdom.
        </p>
        <p><strong>Reward: ${challenge.reward} XP</strong></p>
      `
    );

    const answerButtons = $$("#modalBody .kingdom-answer");

    answerButtons.forEach(answerButton => {
      answerButton.addEventListener("click", () => {
        const selected = Number(answerButton.dataset.answer);
        const feedback = $("#kingdomFeedback");

        if (completedKingdoms.has(id)) {
          if (feedback) {
            feedback.textContent =
              "This kingdom has already been restored!";
          }
          return;
        }

        if (selected === challenge.answer) {
          completedKingdoms.add(id);

          state.completedKingdoms = [...completedKingdoms];

          button.classList.add("kingdom-completed");

          answerButtons.forEach(item => {
            item.disabled = true;
          });

          if (feedback) {
            feedback.textContent =
              "✓ CORRECT! " + challenge.explanation;
          }

          addXP(challenge.reward, `${challenge.name} restored`);

          saveState();
        } else {
          if (feedback) {
            feedback.textContent =
              "✗ Not quite! Try another answer. Hint: " +
              challenge.explanation;
          }
        }
      });
    });
  });
});
