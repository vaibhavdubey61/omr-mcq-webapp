let config = {};
let userAnswers = [];
let correctAnswers = [];

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("generateSheet").addEventListener("click", handleGenerate);
  document.getElementById("calculateScore").addEventListener("click", handleCalculate);
  document.getElementById("resetAll").addEventListener("click", handleReset);
});

function parseFractionOrDecimal(raw) {
  if (!raw) return 0;
  raw = raw.trim();
  if (raw.includes("/")) {
    const [num, den] = raw.split("/").map(x => parseFloat(x));
    if (!isNaN(num) && !isNaN(den) && den !== 0) return num / den;
    return 0;
  }
  const v = parseFloat(raw);
  return isNaN(v) ? 0 : v;
}

function handleGenerate() {
  const nQ = parseInt(document.getElementById("numQuestions").value, 10);
  const nO = parseInt(document.getElementById("numOptions").value, 10);
  const mpq = parseFloat(document.getElementById("marksPerQuestion").value);
  const negRaw = document.getElementById("negativeValue").value;

  config.numQuestions = Number.isFinite(nQ) && nQ > 0 ? nQ : 10;
  config.numOptions = Number.isFinite(nO) && nO >= 2 ? nO : 4;
  config.marksPerQuestion = Number.isFinite(mpq) ? mpq : 1;
  config.negativeDeduction = parseFractionOrDecimal(negRaw);
  config.negativeLabel = negRaw;

  userAnswers = Array(config.numQuestions).fill(null);
  correctAnswers = Array(config.numQuestions).fill(null);

  renderSheet();
  document.getElementById("sheetSection").classList.remove("hidden");
  document.getElementById("resultsSection").classList.add("hidden");
}

function renderSheet() {
  const container = document.getElementById("sheetContainer");
  container.innerHTML = "";

  for (let q = 0; q < config.numQuestions; q++) {
    const qDiv = document.createElement("div");
    qDiv.className = "question";

    // Label
    const label = document.createElement("div");
    label.className = "q-label";
    label.textContent = `Question ${q + 1}`;
    qDiv.appendChild(label);

    // User answer group
    const userGroup = document.createElement("div");
    const userTitle = document.createElement("div");
    userTitle.className = "group-title";
    userTitle.textContent = "Your answer";
    userGroup.appendChild(userTitle);

    const userOptions = document.createElement("div");
    userOptions.className = "options";

    // Correct answer group
    const correctGroup = document.createElement("div");
    const correctTitle = document.createElement("div");
    correctTitle.className = "group-title";
    correctTitle.textContent = "Correct answer";
    correctGroup.appendChild(correctTitle);

    const correctOptions = document.createElement("div");
    correctOptions.className = "options";

    const ua = userAnswers[q];
    const ca = correctAnswers[q];

    for (let o = 0; o < config.numOptions; o++) {
      // USER radios
      const userOpt = document.createElement("label");
      userOpt.className = "option";
      // Apply user-choice state
      if (ua === o) {
        if (ca === null) {
          userOpt.classList.add("user-choice", "is-blue"); // attempting (blue)
        } else if (ua === ca) {
          userOpt.classList.add("user-choice", "correct"); // green
        } else {
          userOpt.classList.add("user-choice", "wrong");   // red
        }
      }
      // Show grey correct indicator on user group too (for clarity)
      if (ca === o) {
        userOpt.classList.add("correct-choice");
      }

      const userRadio = document.createElement("input");
      userRadio.type = "radio";
      userRadio.name = `user_q_${q}`;
      userRadio.value = o;
      userRadio.checked = ua === o;
      userRadio.addEventListener("change", () => {
        userAnswers[q] = o;
        renderSheet();
      });

      userOpt.appendChild(userRadio);
      userOpt.appendChild(document.createTextNode(optionLabel(o)));
      userOptions.appendChild(userOpt);

      // CORRECT radios
      const corrOpt = document.createElement("label");
      corrOpt.className = "option";
      if (ca === o) corrOpt.classList.add("correct-choice");

      const corrRadio = document.createElement("input");
      corrRadio.type = "radio";
      corrRadio.name = `correct_q_${q}`;
      corrRadio.value = o;
      corrRadio.checked = ca === o;
      corrRadio.addEventListener("change", () => {
        correctAnswers[q] = o;
        renderSheet();
      });

      corrOpt.appendChild(corrRadio);
      corrOpt.appendChild(document.createTextNode(optionLabel(o)));
      correctOptions.appendChild(corrOpt);
    }

    userGroup.appendChild(userOptions);
    correctGroup.appendChild(correctOptions);
    qDiv.appendChild(userGroup);
    qDiv.appendChild(correctGroup);
    container.appendChild(qDiv);
  }
}

function optionLabel(idx) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return letters[idx] || `Option ${idx + 1}`;
}

function handleCalculate() {
  const summary = computeScore();
  const results = document.getElementById("resultsBox");

  results.innerHTML = `
    <h3>Score summary</h3>
    <div class="results-list">
      <div class="row"><div class="label">Total questions</div><div class="value">${config.numQuestions}</div></div>
      <div class="row"><div class="label">Attempted</div><div class="value">${summary.attempted}</div></div>
      <div class="row"><div class="label">Correct</div><div class="value">${summary.correct}</div></div>
      <div class="row"><div class="label">Wrong</div><div class="value">${summary.wrong}</div></div>
      <div class="row"><div class="label">Marks per correct</div><div class="value">${config.marksPerQuestion}</div></div>
      <div class="row"><div class="label">Negative per wrong</div><div class="value">-${config.negativeLabel}</div></div>
    </div>
    <hr />
    <div class="row"><div class="label">Total score</div><div class="value">${summary.total.toFixed(2)}</div></div>
  `;
  document.getElementById("resultsSection").classList.remove("hidden");
}

function computeScore() {
  let correct = 0, wrong = 0, attempted = 0, total = 0;

  for (let q = 0; q < config.numQuestions; q++) {
    const ua = userAnswers[q];
    const ca = correctAnswers[q];
    if (ua === null) continue;            // not attempted
    attempted++;
    if (ca === null) continue;            // correct not set yet
    if (ua === ca) {
      correct++;
      total += config.marksPerQuestion;
    } else {
      wrong++;
      total -= config.negativeDeduction;  // exact value per wrong
    }
  }
  return { correct, wrong, attempted, total };
}

function handleReset() {
  userAnswers = [];
  correctAnswers = [];
  document.getElementById("sheetSection").classList.add("hidden");
  document.getElementById("resultsSection").classList.add("hidden");
}
