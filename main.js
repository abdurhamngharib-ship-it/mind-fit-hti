/**
 * MindFit - main.js
 * Page navigation, form handling and toast messages.
 * (Functions are global because the HTML calls them from onclick attributes.)
 */
"use strict";

/** IDs of the <section> elements that act as pages. */
const PAGES = ["home", "signup", "login", "dashboard", "games", "memory-game", "find-different", "color-challenge", "quick-click"];
let toastTimer;

/**
 * Show a short message at the bottom of the screen.
 * @param {string} message
 */
function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.remove("hide");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hide"), 2800);
}

/**
 * Show one page and hide the others.
 * @param {string} id - one of PAGES
 */
function show(id) {
  PAGES.forEach((page) => {
    document.getElementById(page).classList.toggle("hide", page !== id);
  });
  document.body.dataset.page = id;

  document.querySelectorAll("#siteHeader nav a").forEach((link) => {
    link.classList.toggle("on", link.dataset.go === id);
  });
  window.scrollTo(0, 0);
}

/**
 * Handle the sign-up and log-in forms (demo only, no server).
 * @param {SubmitEvent} event
 * @param {"signup"|"login"} type
 */

// We Will Edit Here

async function submitForm(event, type) {
  event.preventDefault();

  const form = event.target;
  let data = {};

  if (type === "signup") {
    const [password, confirm] = form.querySelectorAll(
      'input[type="password"]'
    );

    if (password.value !== confirm.value) {
      toast("كلمتا المرور غير متطابقتين.");
      return;
    }

    const full_name = form.querySelector("#input_name").value.trim();

    if (!full_name) {
      toast("Please enter your name.");
      return;
    }

    data = {
      full_name: full_name,
      email: form.querySelector("#input_email").value.trim(),
      password: password.value
    };

  } else if (type === "login") {
    data = {
      email: form.querySelector("#input_mail").value.trim(),
      password: form.querySelector("#input_log_pwd").value
    };
  }

  try {
    const response = await fetch(
      type === "signup"
        ? "https://mindfitai.pythonanywhere.com/register"
        : "https://mindfitai.pythonanywhere.com/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      toast(result.error || result.message || "حدث خطأ أثناء العملية.");
      return;
    }

    let userName = data.full_name;

    if (type === "login" && result.user) {
      userName = result.user.full_name;
    }

    const firstName = userName.split(" ")[0];

    document.querySelectorAll("[data-name]").forEach((el) => {
      el.textContent = firstName;
    });

    toast(result.message || "تمت العملية بنجاح.");

    form.reset();
    show("dashboard");

  } catch (error) {
    console.error("API Error:", error);
    toast("تعذر الاتصال بالخادم.");
  }
}


/** Toggle password visibility from the eye icon. */
function eye(icon) {
  const input = icon.parentNode.querySelector("input");
  input.type = input.type === "password" ? "text" : "password";
}

/** Placeholder for sections that are not built yet. */
function soon(name) {
  toast(`قسم ${name} قيد التجهيز حالياً.`);
}

/** Log out and go back to the home page. */
function logout() {
  show("home");
  toast("تم تسجيل الخروج بنجاح.");
}
// ===============================
// MindFit AI - Memory Matching Game
// ===============================

let memoryMoves = 0;
let memoryFirstCard = null;
let memoryLocked = false;
let memoryMatched = 0;


  
// ======================================
// MindFit AI - تحدي الذاكرة الاحترافي
// ======================================

let advancedMemoryLevel = 0;
let advancedMemoryScore = 0;
let advancedMemoryMoves = 0;
let advancedMemoryMatched = 0;
let advancedMemoryFirstCard = null;
let advancedMemoryLocked = false;
let advancedMemoryTime = 0;
let advancedMemoryTimer = null;

const advancedMemoryLevels = [
  { pairs: 6, time: 60, name: "المستوى الأول - سهل" },
  { pairs: 8, time: 75, name: "المستوى الثاني - متوسط" },
  { pairs: 10, time: 90, name: "المستوى الثالث - صعب" }
];

const advancedMemorySymbols = [
  "🧠", "🌟", "🍎", "🎯", "🚀",
  "💎", "🌈", "🦋", "⚡", "🎵"
];

function startMemoryGame() {
  clearInterval(advancedMemoryTimer);

  advancedMemoryLevel = 0;
  advancedMemoryScore = 0;

  showAdvancedMemoryLevel();
}

function showAdvancedMemoryLevel() {
  const board = document.getElementById("memory-board");
  if (!board) return;

  clearInterval(advancedMemoryTimer);

  if (advancedMemoryLevel >= advancedMemoryLevels.length) {
    finishAdvancedMemoryGame();
    return;
  }

  const level = advancedMemoryLevels[advancedMemoryLevel];

  advancedMemoryMoves = 0;
  advancedMemoryMatched = 0;
  advancedMemoryFirstCard = null;
  advancedMemoryLocked = false;
  advancedMemoryTime = level.time;

  board.innerHTML = `
    <div class="advanced-memory-status">
      <div>${level.name}</div>
      <div>الوقت المتبقي: <strong id="advanced-memory-time">${advancedMemoryTime}</strong> ثانية</div>
      <div>النقاط: <strong id="advanced-memory-score">${advancedMemoryScore}</strong></div>
    </div>

    <div class="advanced-memory-grid" id="advanced-memory-grid"></div>

    <p class="advanced-memory-feedback" id="advanced-memory-feedback">
      حاولي مطابقة جميع الأزواج بأقل عدد من المحاولات.
    </p>
  `;

  document.getElementById("memory-moves").textContent = advancedMemoryMoves;

  const selectedSymbols = advancedMemorySymbols.slice(0, level.pairs);
  const cards = [...selectedSymbols, ...selectedSymbols]
    .sort(() => Math.random() - 0.5);

  const grid = document.getElementById("advanced-memory-grid");

  cards.forEach((symbol, index) => {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "memory-card advanced-memory-card";
    card.textContent = "?";
    card.dataset.symbol = symbol;
    card.setAttribute("aria-label", `البطاقة ${index + 1}`);

    card.addEventListener("click", () => flipMemoryCard(card));

    grid.appendChild(card);
  });

  advancedMemoryTimer = setInterval(() => {
    advancedMemoryTime--;

    const timer = document.getElementById("advanced-memory-time");
    if (timer) timer.textContent = advancedMemoryTime;

    if (advancedMemoryTime <= 0) {
      clearInterval(advancedMemoryTimer);
      endAdvancedMemoryLevel(false);
    }
  }, 1000);
}

function flipMemoryCard(card) {
  if (
    advancedMemoryLocked ||
    card.classList.contains("matched") ||
    card.classList.contains("flipped")
  ) {
    return;
  }

  card.textContent = card.dataset.symbol;
  card.classList.add("flipped");

  if (!advancedMemoryFirstCard) {
    advancedMemoryFirstCard = card;
    return;
  }

  advancedMemoryMoves++;

  document.getElementById("memory-moves").textContent =
    advancedMemoryMoves;

  const first = advancedMemoryFirstCard;
  advancedMemoryFirstCard = null;

  if (first.dataset.symbol === card.dataset.symbol) {
    first.classList.add("matched");
    card.classList.add("matched");

    advancedMemoryMatched += 2;
    advancedMemoryScore += 10;

    const score = document.getElementById("advanced-memory-score");
    if (score) score.textContent = advancedMemoryScore;

    if (
      advancedMemoryMatched ===
      advancedMemoryLevels[advancedMemoryLevel].pairs * 2
    ) {
      endAdvancedMemoryLevel(true);
    }
  } else {
    advancedMemoryLocked = true;

    setTimeout(() => {
      first.textContent = "?";
      card.textContent = "?";

      first.classList.remove("flipped");
      card.classList.remove("flipped");

      advancedMemoryLocked = false;
    }, 850);
  }
}

function endAdvancedMemoryLevel(won) {
  clearInterval(advancedMemoryTimer);
  advancedMemoryLocked = true;

  const board = document.getElementById("memory-board");

  if (won) {
    advancedMemoryScore += advancedMemoryTime * 2;
  }

  const message = won
    ? "أحسنتِ! أكملتِ المستوى بنجاح."
    : "انتهى الوقت قبل إكمال جميع الأزواج.";

  const nextButton = won && advancedMemoryLevel < 2
    ? `<button class="btn dark sm" onclick="nextAdvancedMemoryLevel()">المستوى التالي</button>`
    : `<button class="btn dark sm" onclick="finishAdvancedMemoryGame()">عرض النتيجة</button>`;

  board.innerHTML = `
    <div class="advanced-memory-result">
      <div style="font-size:55px">${won ? "🏆" : "⏰"}</div>
      <h3>${message}</h3>
      <p>عدد المحاولات: ${advancedMemoryMoves}</p>
      <p>النقاط الحالية: ${advancedMemoryScore}</p>
      ${nextButton}
      <button class="btn dark sm" onclick="startMemoryGame()">إعادة اللعبة</button>
    </div>
  `;
}

function nextAdvancedMemoryLevel() {
  advancedMemoryLevel++;
  showAdvancedMemoryLevel();
}

function finishAdvancedMemoryGame() {
  clearInterval(advancedMemoryTimer);

  const board = document.getElementById("memory-board");
  if (!board) return;

  let evaluation = "يمكنكِ التدريب أكثر لتحسين أدائك.";

  if (advancedMemoryLevel >= 3) {
    evaluation = "ممتاز! أكملتِ جميع مستويات تحدي الذاكرة.";
  }

  board.innerHTML = `
    <div class="advanced-memory-result">
      <div style="font-size:60px">🏆</div>
      <h3>انتهى تحدي الذاكرة!</h3>
      <p>إجمالي النقاط: <strong>${advancedMemoryScore}</strong></p>
      <p>${evaluation}</p>
      <button class="btn dark sm" onclick="startMemoryGame()">إعادة اللعب</button>
    </div>
  `;
}
// ======================================
// MindFit AI - عين المحقق
// ======================================


const detectiveChallenges = [
  // 1 - اختلاف الحجم
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="font-size:${i === 3 ? 27 : 30}px">●</span>`
    ),
    answer: 3
  },

  // 2 - اختلاف زاوية الدوران
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="display:inline-block;transform:rotate(${i === 4 ? 8 : 0}deg)">◆</span>`
    ),
    answer: 4
  },

  // 3 - اختلاف درجة اللون
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="color:${i === 6 ? '#119b7a' : '#10b981'}">●</span>`
    ),
    answer: 6
  },

  // 4 - اختلاف عرض الشكل
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="display:inline-block;transform:scaleX(${i === 1 ? 0.88 : 1})">◆</span>`
    ),
    answer: 1
  },

  // 5 - اختلاف الحجم
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="font-size:${i === 7 ? 32 : 30}px">▲</span>`
    ),
    answer: 7
  },

  // 6 - اختلاف الاتجاه
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="display:inline-block;transform:rotate(${i === 2 ? 4 : 0}deg)">◀</span>`
    ),
    answer: 2
  },

  // 7 - اختلاف درجة اللون
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="color:${i === 5 ? '#0d9488' : '#10b981'}">◆</span>`
    ),
    answer: 5
  },

  // 8 - اختلاف عرض الشكل
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="display:inline-block;transform:scaleX(${i === 0 ? 0.93 : 1})">●</span>`
    ),
    answer: 0
  },

  // 9 - اختلاف زاوية الدوران
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="display:inline-block;transform:rotate(${i === 8 ? 6 : 0}deg)">▲</span>`
    ),
    answer: 8
  },

  // 10 - التحدي النهائي
  {
    items: Array.from({ length: 9 }, (_, i) =>
      `<span style="
        display:inline-block;
        font-size:${i === 4 ? 28 : 30}px;
        color:${i === 4 ? '#119b7a' : '#10b981'};
        transform:rotate(${i === 4 ? 3 : 0}deg)
      ">◆</span>`
    ),
    answer: 4
  }
];


let detectiveRound = 0;
let detectiveScore = 0;
let detectiveTime = 15;
let detectiveTimer = null;
let detectiveAnswered = false;


let detectiveLevel = 1;

const detectiveLevelSettings = [
  { name: "المستوى الأول - سهل", time: 20, end: 3 },
  { name: "المستوى الثاني - متوسط", time: 16, end: 6 },
  { name: "المستوى الثالث - صعب", time: 12, end: 10 }
];

function startDetectiveGame() {
  detectiveRound = 0;
  detectiveScore = 0;
  detectiveLevel = 1;
  showDetectiveChallenge();
}

function showDetectiveChallenge() {
  const board = document.getElementById("different-board");
  if (!board) return;

  if (detectiveRound >= detectiveChallenges.length) {
    finishDetectiveGame();
    return;
  }

  detectiveAnswered = false;

  const settings = detectiveLevelSettings[detectiveLevel - 1];
  detectiveTime = settings.time;

  const challenge = detectiveChallenges[detectiveRound];

  document.getElementById("different-round").textContent =
    detectiveRound + 1;

  document.getElementById("different-score").textContent =
    detectiveScore;

  board.innerHTML = `
    <div class="detective-info">
      <span>🏆 ${settings.name}</span>
      <span>⏱️ الوقت: <b id="detective-time">${detectiveTime}</b> ثانية</span>
      <span>🎯 التحدي ${detectiveRound + 1} من 10</span>
    </div>

    <div class="detective-grid">
      ${challenge.items.map((item, index) => `
        <button class="detective-card"
          type="button"
          onclick="chooseDetectiveAnswer(${index})">
          ${item}
        </button>
      `).join("")}
    </div>

    <p id="detective-feedback">
      ركزي جيدًا واكتشفي الاختلاف!
    </p>
  `;

  clearInterval(detectiveTimer);

  detectiveTimer = setInterval(() => {
    detectiveTime--;

    const timer = document.getElementById("detective-time");
    if (timer) timer.textContent = detectiveTime;

    if (detectiveTime <= 0) {
      clearInterval(detectiveTimer);
      detectiveAnswered = true;

      document.getElementById("detective-feedback").textContent =
        "انتهى الوقت! حاولي في التحدي التالي.";

      setTimeout(nextDetectiveChallenge, 1200);
    }
  }, 1000);
}

function chooseDetectiveAnswer(index) {
  if (detectiveAnswered) return;

  detectiveAnswered = true;
  clearInterval(detectiveTimer);

  const challenge = detectiveChallenges[detectiveRound];
  const cards = document.querySelectorAll(".detective-card");
  const feedback = document.getElementById("detective-feedback");

  cards.forEach(card => card.disabled = true);

  if (index === challenge.answer) {
    detectiveScore += 10;
    cards[index].classList.add("correct");
    feedback.textContent = "إجابة صحيحة! أحسنتِ 🧠✨";
  } else {
    cards[index].classList.add("wrong");
    cards[challenge.answer].classList.add("correct");
    feedback.textContent = "إجابة غير صحيحة! لاحظي الاختلاف.";
  }

  document.getElementById("different-score").textContent =
    detectiveScore;

  setTimeout(nextDetectiveChallenge, 1400);
}

function nextDetectiveChallenge() {
  detectiveRound++;

  const settings = detectiveLevelSettings[detectiveLevel - 1];

  if (detectiveRound >= settings.end) {
    if (detectiveRound >= detectiveChallenges.length) {
      finishDetectiveGame();
    } else {
      showDetectiveLevelComplete();
    }
    return;
  }

  showDetectiveChallenge();
}

function showDetectiveLevelComplete() {
  clearInterval(detectiveTimer);

  const board = document.getElementById("different-board");

  board.innerHTML = `
    <div class="detective-result">
      <div style="font-size:55px">🏆</div>
      <h3>أحسنتِ! أكملتِ ${detectiveLevel === 1 ? "المستوى الأول" : "المستوى الثاني"}</h3>
      <p>نقاطك حتى الآن: <strong>${detectiveScore}</strong></p>
      <p>استعدي للتحدي الأصعب!</p>
      <button class="btn dark sm" onclick="continueDetectiveLevel()">
        الانتقال للمستوى التالي
      </button>
    </div>
  `;
}

function continueDetectiveLevel() {
  detectiveLevel++;
  showDetectiveChallenge();
}

function finishDetectiveGame() {
  clearInterval(detectiveTimer);

  let evaluation;

  if (detectiveScore >= 180) {
    evaluation = "ممتاز! لديكِ قدرة رائعة على ملاحظة التفاصيل.";
  } else if (detectiveScore >= 100) {
    evaluation = "أداء جيد! واصلي التدريب لتحسين سرعة الملاحظة.";
  } else {
    evaluation = "يمكنكِ تحسين أدائك بالممارسة والتركيز أكثر.";
  }

  document.getElementById("different-board").innerHTML = `
    <div class="detective-result">
      <div style="font-size:55px">🏆</div>
      <h3>انتهى تحدي عين المحقق!</h3>
      <p>أكملتِ المستويات الثلاثة.</p>
      <p>نتيجتك النهائية</p>
      <strong>${detectiveScore} نقطة</strong>
      <p>${evaluation}</p>
      <button class="btn dark sm" onclick="startDetectiveGame()">
        إعادة اللعب
      </button>
    </div>
  `;
}

const stroopColors = [
  { name: "أحمر", value: "#ef4444" },
  { name: "أزرق", value: "#3b82f6" },
  { name: "أخضر", value: "#10b981" },
  { name: "برتقالي", value: "#f97316" }
];
let stroopRound = 0;
let stroopScore = 0;
let stroopTime = 12;
let stroopTimer = null;
let stroopAnswered = false;
let stroopCurrentInk = null;
let stroopLevel = 1;
const stroopLevelSettings = [
  { name: "المستوى الأول - سهل", time: 20, end: 3 },
  { name: "المستوى الثاني - متوسط", time: 16, end: 6 },
  { name: "المستوى الثالث - صعب", time: 12, end: 10 }
];
function startColorChallenge() {
  clearInterval(stroopTimer);
  stroopRound = 0;
  stroopScore = 0;
  stroopLevel = 1;
  showColorRound();
}

function showColorRound() {
  const board = document.getElementById("color-board");
  if (!board) return;

  if (stroopRound >= 10) {
    finishColorChallenge();
    return;
  }

  stroopAnswered = false;
  const settings = stroopLevelSettings[stroopLevel - 1];
stroopTime = settings.time;
  const wordIndex = Math.floor(Math.random() * stroopColors.length);
  let inkIndex;

  do {
    inkIndex = Math.floor(Math.random() * stroopColors.length);
  } while (inkIndex === wordIndex);

  const word = stroopColors[wordIndex];
  stroopCurrentInk = stroopColors[inkIndex];

  document.getElementById("color-round").textContent = stroopRound + 1;
  document.getElementById("color-score").textContent = stroopScore;

  board.innerHTML = `
    <div class="stroop-info">
      <span>🏆 ${settings.name}</span>
<span>⏱️ الوقت: <b id="stroop-time">${stroopTime}</b> ثانية</span>
      <span>🎯 اختاري لون الكتابة</span>
    </div>

    <div class="stroop-word" style="color:${stroopCurrentInk.value}">
      ${word.name}
    </div>

    <div class="stroop-choices">
      ${stroopColors.map((color, index) => `
        <button class="stroop-choice"
          type="button"
          onclick="chooseStroopAnswer(${index})">
          ${color.name}
        </button>
      `).join("")}
    </div>

    <p id="stroop-feedback">ركزي في لون الحروف وليس الكلمة!</p>
  `;

  clearInterval(stroopTimer);

  stroopTimer = setInterval(() => {
    stroopTime--;

    const timer = document.getElementById("stroop-time");
    if (timer) timer.textContent = stroopTime;

    if (stroopTime <= 0) {
      clearInterval(stroopTimer);
      stroopAnswered = true;

      document.getElementById("stroop-feedback").textContent =
        "انتهى الوقت! استعدي للجولة التالية.";

      setTimeout(nextStroopRound, 1200);
    }
  }, 1000);
}

function chooseStroopAnswer(index) {
  if (stroopAnswered) return;

  stroopAnswered = true;
  clearInterval(stroopTimer);

  const buttons = document.querySelectorAll(".stroop-choice");
  const feedback = document.getElementById("stroop-feedback");

  buttons.forEach(button => button.disabled = true);

  if (stroopColors[index].name === stroopCurrentInk.name) {
    stroopScore += 10;
    buttons[index].classList.add("stroop-correct");
    feedback.textContent = "إجابة صحيحة! ممتازة 🧠✨";
  } else {
    buttons[index].classList.add("stroop-wrong");
    feedback.textContent =
      `إجابة غير صحيحة! اللون الصحيح هو ${stroopCurrentInk.name}`;
  }

  document.getElementById("color-score").textContent = stroopScore;

  setTimeout(nextStroopRound, 1200);
}

function nextStroopRound() {
  stroopRound++;

  const settings = stroopLevelSettings[stroopLevel - 1];

  if (stroopRound >= settings.end) {
    if (stroopRound >= 10) {
      finishColorChallenge();
    } else {
      showStroopLevelComplete();
    }
    return;
  }

  showColorRound();
}
function showStroopLevelComplete() {
  clearInterval(stroopTimer);

  document.getElementById("color-board").innerHTML = `
    <div class="detective-result">
      <div style="font-size:55px">🏆</div>
      <h3>أحسنتِ! أكملتِ ${stroopLevel === 1 ? "المستوى الأول" : "المستوى الثاني"}</h3>
      <p>نقاطك حتى الآن: <strong>${stroopScore}</strong></p>
      <p>استعدي للمستوى التالي!</p>
      <button class="btn dark sm" onclick="continueStroopLevel()">
        الانتقال للمستوى التالي
      </button>
    </div>
  `;
}

function continueStroopLevel() {
  stroopLevel++;
  showColorRound();
}
function finishColorChallenge() {
    clearInterval(stroopTimer);

  let evaluation;

  if (stroopScore >= 180) {
    evaluation = "ممتاز! لديكِ قدرة رائعة على التركيز والانتباه.";
  } else if (stroopScore >= 100) {
    evaluation = "أداء جيد! واصلي التدريب لتحسين سرعة الاستجابة.";
  } else {
    evaluation = "يمكنكِ تحسين أدائك بالممارسة والتدريب.";
  }

  document.getElementById("color-board").innerHTML = `
    <div class="detective-result">
      <div style="font-size:55px">🏆</div>
      <h3>انتهى تحدي الألوان!</h3>
      <p>أكملتِ المستويات الثلاثة.</p>
      <p>نتيجتك النهائية</p>
      <strong>${stroopScore} نقطة</strong>
      <p>${evaluation}</p>
      <button class="btn dark sm" onclick="startColorChallenge()">
        إعادة اللعب
      </button>
    </div>
  `;
}



let quickRound = 0;
let quickScore = 0;
let quickTimeLeft = 10;
let quickTimer = null;
let quickTargetClicked = false;
let quickLevel = 1;

const quickLevelSettings = [
  { name: "المستوى الأول - سهل", time: 15, end: 3 },
  { name: "المستوى الثاني - متوسط", time: 12, end: 6 },
  { name: "المستوى الثالث - صعب", time: 9, end: 10 }
];
function startQuickClick() {
  clearInterval(quickTimer);
  quickRound = 0;
  quickScore = 0;
  quickLevel = 1;
  showQuickRound();
}

function showQuickRound() {
  const board = document.getElementById("quick-click-board");
  if (!board) return;

  if (quickRound >= 10) {
    finishQuickClick();
    return;
  }

  quickTargetClicked = false;
const settings = quickLevelSettings[quickLevel - 1];
quickTimeLeft = settings.time;

  document.getElementById("quick-round").textContent = quickRound + 1;
  document.getElementById("quick-score").textContent = quickScore;

  board.innerHTML = `
    <div class="quick-info">
      <span>🏆 ${settings.name}</span>
<span>⏱️ الوقت: <b id="quick-time">${quickTimeLeft}</b> ثانية</span>
      <span>🎯 اضغطي على الدائرة المتحركة!</span>
    </div>

    <div class="quick-play-area" id="quick-play-area">
      <button class="quick-target" id="quick-target"
        onclick="hitQuickTarget()">اضغطي!</button>
    </div>

    <p id="quick-feedback">استعدي! الهدف سيتحرك في كل مرة.</p>
  `;

  moveQuickTarget();
  clearInterval(quickTimer);

  quickTimer = setInterval(() => {
    quickTimeLeft--;
    const timer = document.getElementById("quick-time");
    if (timer) timer.textContent = quickTimeLeft;

    if (quickTimeLeft <= 0) {
      clearInterval(quickTimer);
      quickTargetClicked = true;
      document.getElementById("quick-feedback").textContent =
        "انتهى الوقت! استعدي للجولة التالية.";
      setTimeout(nextQuickRound, 1200);
    }
  }, 1000);
}

function moveQuickTarget() {
  const target = document.getElementById("quick-target");
  const area = document.getElementById("quick-play-area");
  if (!target || !area || quickTargetClicked) return;

  const maxX = area.clientWidth - target.offsetWidth;
  const maxY = area.clientHeight - target.offsetHeight;

  target.style.position = "absolute";
  target.style.left = Math.max(0, Math.random() * maxX) + "px";
  target.style.top = Math.max(0, Math.random() * maxY) + "px";
}

function hitQuickTarget() {
  if (quickTargetClicked) return;

quickScore += 10;
  document.getElementById("quick-score").textContent = quickScore;

  const feedback = document.getElementById("quick-feedback");
  feedback.textContent = "ممتاز! الهدف هيتحرك تاني، الحقيه!";

  moveQuickTarget();
}

function nextQuickRound() {
  quickRound++;

  const settings = quickLevelSettings[quickLevel - 1];

  if (quickRound >= settings.end) {
    if (quickRound >= 10) {
      finishQuickClick();
    } else {
      showQuickLevelComplete();
    }
    return;
  }

  showQuickRound();
}
function showQuickLevelComplete() {
  clearInterval(quickTimer);

  document.getElementById("quick-click-board").innerHTML = `
    <div class="detective-result">
      <div style="font-size:55px">🏆</div>
      <h3>أحسنتِ! أكملتِ ${quickLevel === 1 ? "المستوى الأول" : "المستوى الثاني"}</h3>
      <p>نقاطك حتى الآن: <strong>${quickScore}</strong></p>
      <p>استعدي للمستوى التالي!</p>
      <button class="btn dark sm" onclick="continueQuickLevel()">
        الانتقال للمستوى التالي
      </button>
    </div>
  `;
}

function continueQuickLevel() {
  quickLevel++;
  showQuickRound();
}
function finishQuickClick() {
    clearInterval(quickTimer);
  quickTargetClicked = true;

  let evaluation;

  if (quickScore >= 180) {
    evaluation = "ممتاز! سرعة استجابة وتركيز رائعان.";
  } else if (quickScore >= 100) {
    evaluation = "أداء جيد! واصلي التدريب لتحسين سرعتك.";
  } else {
    evaluation = "يمكنكِ تحسين سرعة استجابتك بالممارسة.";
  }

  document.getElementById("quick-click-board").innerHTML = `
    <div class="detective-result">
      <div style="font-size:55px">🏆</div>
      <h3>انتهى تحدي السرعة!</h3>
      <p>أكملتِ المستويات الثلاثة.</p>
      <p>نتيجتك النهائية</p>
      <strong>${quickScore} نقطة</strong>
      <p>${evaluation}</p>
      <button class="btn dark sm" onclick="startQuickClick()">
        إعادة اللعب
      </button>
    </div>
  `;
}
