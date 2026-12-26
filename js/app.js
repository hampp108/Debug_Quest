
// Shared application state and UI helpers.
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const storageKey = 'debugQuestProgressV1';
let state = { xp: 0, completedKingdoms: [], completedMissions: [], lessons: [], bossDefeated: false };
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  if (saved && typeof saved === 'object') state = { ...state, ...saved };
} catch (_) { /* Start a new adventure if stored data is unavailable. */ }
state.xp = Number.isFinite(state.xp) && state.xp >= 0 ? state.xp : 0;
['completedKingdoms', 'completedMissions', 'lessons'].forEach(key => {
  if (!Array.isArray(state[key])) state[key] = [];
});
function saveState() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (_) { /* Storage may be disabled. */ }
}
function openModal(title, content) {
  $('#modalBody').innerHTML = `<h2>${title}</h2>${content}`;
  $('#modal').classList.add('open');
  $('#modal').setAttribute('aria-hidden', 'false');
}
function closeModal() {
  $('#modal').classList.remove('open');
  $('#modal').setAttribute('aria-hidden', 'true');
}
let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}
function addXP(amount) {
  const oldLevel = Math.floor(state.xp / 200) + 1;
  state.xp += amount; saveState(); renderProgress();
  const newLevel = Math.floor(state.xp / 200) + 1;
  showToast(newLevel > oldLevel ? `✦ LEVEL UP! You reached level ${newLevel} · +${amount} XP` : `✦ QUEST COMPLETE · +${amount} XP`);
}
function renderProgress() {
  const level = Math.floor(state.xp / 200) + 1;
  const values = { navLevel: `LVL ${level}`, navXP: `${state.xp} XP`, heroLevel: `Lvl ${level}`, heroXP: `${state.xp} Total XP Earned`, totalXP: `${state.xp} XP`, totalLevel: level, heroQuests: state.completedMissions.length, totalQuests: state.completedMissions.length, missionCount: `${state.completedMissions.length} COMPLETED`, heroBosses: `${state.bossDefeated ? 1 : 0} Slain`, totalBosses: state.bossDefeated ? 1 : 0, heroLessons: state.lessons.length, restoration: `${Math.round(state.completedKingdoms.length / 6 * 100)}%`, xpProgressText: `${state.xp % 200} / 200 XP` };
  Object.entries(values).forEach(([id, value]) => { const el = document.getElementById(id); if (el) el.textContent = value; });
  $('#xpProgress').style.width = `${(state.xp % 200) / 200 * 100}%`;
  $('#hudProgress').style.width = `${(state.xp % 200) / 200 * 100}%`;
  renderSkills(level);
  const achievements = [state.completedMissions.length >= 1, state.completedMissions.length >= 5, state.xp >= 500, level >= 8];
  $('#achievementGrid').innerHTML = DEBUG_QUEST_DATA.achievements.map((a, i) => `<article class="mission-card"><h3>${a.icon} ${a.name}</h3><p>${a.description}</p><small>${achievements[i] ? 'Unlocked' : 'Locked'}</small></article>`).join('');
  $('#journalEntries').textContent = `Kingdoms restored: ${state.completedKingdoms.length} of 6 · Missions completed: ${state.completedMissions.length} of ${DEBUG_QUEST_DATA.missions.length} · Boss: ${state.bossDefeated ? 'defeated' : 'not defeated'} · Lessons studied: ${state.lessons.length}`;
}
$('#enterWorld').addEventListener('click', () => $('#worldIntro').classList.add('hidden'));
$('#replayIntro').addEventListener('click', () => $('#worldIntro').classList.remove('hidden'));
$('#closeModal').addEventListener('click', closeModal);
$('#modal').addEventListener('click', event => { if (event.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
$('#menuToggle').addEventListener('click', () => {
  const open = $('#mainNav').classList.toggle('open');
  $('#menuToggle').setAttribute('aria-expanded', String(open));
});
$$('#mainNav a').forEach(link => link.addEventListener('click', () => { $('#mainNav').classList.remove('open'); $('#menuToggle').setAttribute('aria-expanded', 'false'); }));
$$('[data-scroll]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' })));
$$('.language-card').forEach(card => card.querySelector('button').addEventListener('click', () => {
  $('#codeLanguage').value = card.dataset.language;
  $('#codeLanguage').dispatchEvent(new Event('change'));
  $('#playground-section').scrollIntoView({ behavior: 'smooth' });
}));
const missionQuestions = [
  { question: 'Fix this Java statement: System.out.println("Hello")', choices: ['Add ; at the end', 'Add : at the end', 'Remove the parentheses'], answer: 0, explanation: 'Java statements normally end with a semicolon.' },
  { question: 'Which JavaScript expression checks value and type for equality?', choices: ['a = b', 'a === b', 'a + b'], answer: 1, explanation: 'The === operator compares both value and type.' },
  { question: 'Which Python loop runs exactly three times?', choices: ['while True:', 'for i in range(3):', 'while 1:'], answer: 1, explanation: 'range(3) produces 0, 1 and 2.' },
  { question: 'Complete this HTML: <p>Hello ...', choices: ['</p>', '<p>', '</div>'], answer: 0, explanation: 'The </p> tag closes a paragraph.' },
  { question: 'Which CSS declaration makes text green?', choices: ['color: green;', 'font-size: green;', 'display: green;'], answer: 0, explanation: 'The color property controls text color.' }
];
function askQuestion(title, question, choices, answer, reward, done, onComplete, explanation = '') {
  openModal(title, `<p class="question"></p><div class="choices"></div><p class="feedback" role="status"></p><p>Reward: ${reward} XP</p>`);
  $('#modalBody .question').textContent = question;
  const box = $('#modalBody .choices');
  choices.forEach((choice, index) => {
    const button = document.createElement('button'); button.className = 'secondary-button'; button.textContent = choice;
    button.addEventListener('click', () => {
      if (done()) { $('#modalBody .feedback').textContent = 'Already completed!'; return; }
      if (index !== answer) { $('#modalBody .feedback').textContent = 'Not quite. Try again.'; return; }
      onComplete(); addXP(reward); $('#modalBody .feedback').textContent = 'Correct! ' + explanation + ' You earned ' + reward + ' XP.';
      box.querySelectorAll('button').forEach(item => { item.disabled = true; });
    });
    box.append(button);
  });
}
function renderMissions() {
  const grid = $('#missionGrid'); grid.innerHTML = '';
  DEBUG_QUEST_DATA.missions.forEach((mission, index) => {
    const card = document.createElement('article'); card.className = 'mission-card';
    card.classList.toggle('quest-completed', state.completedMissions.includes(mission.id));
    card.innerHTML = `<span class="quest-badge">${state.completedMissions.includes(mission.id) ? '✓ QUEST COMPLETE' : '◆ AVAILABLE QUEST'}</span><h3>${mission.icon} ${mission.title}</h3><p>${mission.description}</p><small>${mission.language} · ${mission.difficulty} · ✦ ${mission.reward} XP</small><p><button class="secondary-button"></button></p>`;
    const button = card.querySelector('button');
    button.textContent = state.completedMissions.includes(mission.id) ? 'Completed' : 'Start quest';
    button.disabled = state.completedMissions.includes(mission.id);
    button.addEventListener('click', () => { const q = missionQuestions[index]; askQuestion(mission.title, q.question, q.choices, q.answer, mission.reward, () => state.completedMissions.includes(mission.id), () => { state.completedMissions.push(mission.id); renderMissions(); }, q.explanation); });
    grid.append(card);
  });
}
function renderLibrary() {
  const term = $('#lessonSearch').value.trim().toLowerCase();
  const filter = $('#libraryLanguage').value;
  const items = DEBUG_QUEST_LESSONS.filter(item => (filter === 'all' || item.language === filter) && `${item.title} ${item.summary} ${item.explain} ${item.language}`.toLowerCase().includes(term));
  $('#libraryGrid').innerHTML = '';
  if (!items.length) { $('#libraryGrid').textContent = 'No lessons match your search.'; return; }
  items.forEach(item => {
    const card = document.createElement('article'); card.className = 'mission-card';
    card.innerHTML = `<small>${item.language.toUpperCase()} · ${state.lessons.includes(item.id) ? '✓ Studied' : 'Beginner'}</small><h3>${item.title}</h3><p>${item.summary}</p><p><button class="secondary-button">Open lesson</button></p>`;
    card.querySelector('button').addEventListener('click', () => {
      openModal(item.title, '<p class="lesson-explanation"></p><h3>Example</h3><pre class="lesson-code"></pre><h3>Try it</h3><p class="lesson-practice"></p><h3>Check your understanding</h3><p class="lesson-question"></p><div class="lesson-choices"></div><p class="lesson-feedback" role="status"></p>');
      const modal = $('#modalBody');
      modal.querySelector('.lesson-explanation').textContent = item.explain;
      modal.querySelector('.lesson-code').textContent = item.code;
      modal.querySelector('.lesson-practice').textContent = item.practice;
      modal.querySelector('.lesson-question').textContent = item.question;
      const choices = modal.querySelector('.lesson-choices');
      item.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'secondary-button'; button.textContent = option;
        button.addEventListener('click', () => {
          if (index !== item.answer) { modal.querySelector('.lesson-feedback').textContent = 'Not quite. Read the explanation and try again.'; return; }
          if (!state.lessons.includes(item.id)) state.lessons.push(item.id);
          saveState(); renderProgress(); renderLibrary();
          modal.querySelector('.lesson-feedback').textContent = 'Correct! This lesson is marked as studied.';
        });
        choices.append(button);
      });
    });
    $('#libraryGrid').append(card);
  });
}
$('#lessonSearch').addEventListener('input', renderLibrary);
$('#libraryLanguage').addEventListener('change', renderLibrary);
const skillDetails = [
  'Variables store values. Practice declaring variables and printing them in the playground.',
  'Use conditions to choose a path and loops to repeat an action.',
  'Read the error message, locate the line, fix one issue, and test again.',
  'Break large problems into smaller functions and test the edge cases.'
];
function renderSkills(level) {
  const grid = $('#skillGrid');
  grid.innerHTML = '';
  DEBUG_QUEST_DATA.skills.forEach((skill, index) => {
    const unlocked = level >= skill.requiredLevel;
    const card = document.createElement('article');
    card.className = 'mission-card skill-node' + (unlocked ? ' skill-unlocked' : ' skill-locked');
    card.innerHTML = `<h3>${skill.icon} ${skill.name}</h3><p>${skill.description}</p><small>${unlocked ? '✓ Unlocked' : '🔒 Unlocks at level ' + skill.requiredLevel}</small><p><button type="button" class="secondary-button">View skill</button></p>`;
    card.querySelector('button').addEventListener('click', () => {
      openModal(skill.icon + ' ' + skill.name, '<p class="skill-detail"></p>');
      $('#modalBody .skill-detail').textContent = unlocked ? skillDetails[index] : `Reach level ${skill.requiredLevel} by earning XP from missions, kingdoms and the boss to unlock this skill.`;
    });
    grid.append(card);
  });
}
const bossStages = [
  { question: 'What does a syntax error mean?', choices: ['The code breaks the language grammar', 'The computer is switched off', 'Every variable is zero'], answer: 0, explanation: 'Syntax rules describe how code must be written.' },
  { question: 'What is the result of 2 + 3 * 4?', choices: ['20', '14', '24'], answer: 1, explanation: 'Multiplication happens before addition.' },
  { question: 'How can an infinite loop be stopped in code?', choices: ['Add a reachable exit condition', 'Rename the loop', 'Remove all comments'], answer: 0, explanation: 'An exit condition allows the loop to finish.' }
];
$('#bossGrid').innerHTML = `<article class="mission-card"><h3>👾 Syntax Beast</h3><p>Defeat three stages to earn 300 XP. You can retry incorrect answers.</p><p id="bossStatus"></p><button class="secondary-button" id="fightBoss">Challenge boss</button></article>`;
function renderBossStatus() { $('#bossStatus').textContent = state.bossDefeated ? '✓ Defeated — replay for practice' : 'Not defeated yet'; }
function fightBoss() {
  let stage = 0;
  function showStage() {
    const current = bossStages[stage];
    const health = Math.round((bossStages.length - stage) / bossStages.length * 100);
    openModal('👾 Syntax Beast', `<div class="battle-label">⚔ BOSS BATTLE · STAGE ${stage + 1} / ${bossStages.length}</div><div class="boss-health-label"><span>SYNTAX BEAST</span><span>${health}% HP</span></div><div class="boss-health" role="progressbar" aria-label="Boss health" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${health}"><span style="width:${health}%"></span></div><p class="boss-question"></p><div class="choices"></div><p class="feedback" role="status"></p>`);
    $('#modalBody .boss-question').textContent = current.question;
    const box = $('#modalBody .choices');
    current.choices.forEach((choice, index) => {
      const button = document.createElement('button');
      button.className = 'secondary-button'; button.textContent = choice;
      button.addEventListener('click', () => {
        if (index !== current.answer) { $('#modalBody .feedback').textContent = 'That attack missed. Try again!'; return; }
        box.querySelectorAll('button').forEach(item => { item.disabled = true; });
        $('#modalBody .feedback').textContent = 'Hit! ' + current.explanation;
        const next = document.createElement('button'); next.className = 'primary-button';
        next.textContent = stage < bossStages.length - 1 ? 'Next stage' : 'Finish battle';
        next.addEventListener('click', () => {
          stage++;
          if (stage < bossStages.length) { showStage(); return; }
          const firstWin = !state.bossDefeated;
          state.bossDefeated = true;
          if (firstWin) addXP(300); else saveState();
          renderBossStatus();
          openModal('🏆 Syntax Beast defeated', `<p>${firstWin ? 'Victory! You earned 300 XP.' : 'Victory! You already collected the XP reward.'}</p>`);
        });
        box.append(next);
      });
      box.append(button);
    });
  }
  showStage();
}
$('#fightBoss').addEventListener('click', fightBoss);
$('#bossChallenge').addEventListener('click', fightBoss);
window.addEventListener('scroll', () => {
  const height = document.documentElement.scrollHeight - window.innerHeight;
  $('#scrollProgress').style.width = `${height > 0 ? Math.min(100, window.scrollY / height * 100) : 0}%`;
}, { passive: true });
renderMissions(); renderLibrary(); renderBossStatus(); renderProgress();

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
