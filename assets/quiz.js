(function () {
  "use strict";

  const QUESTIONS = window.QUESTIONS || [];

  const els = {
    modeBar: document.querySelector(".mode-bar"),
    quiz: document.getElementById("quiz"),
    done: document.getElementById("done"),
    review: document.getElementById("review"),

    statTotal: document.getElementById("statTotal"),
    statDone: document.getElementById("statDone"),
    statRight: document.getElementById("statRight"),
    statWrong: document.getElementById("statWrong"),
    statScore: document.getElementById("statScore"),
    progressBar: document.getElementById("progressBar"),

    qPill: document.getElementById("qPill"),
    qTopic: document.getElementById("qTopic"),
    qText: document.getElementById("qText"),
    opts: document.getElementById("opts"),
    feedback: document.getElementById("feedback"),

    btnPrev: document.getElementById("btnPrev"),
    btnReveal: document.getElementById("btnReveal"),
    btnSkip: document.getElementById("btnSkip"),
    btnNext: document.getElementById("btnNext"),
    jumpInput: document.getElementById("jumpInput"),
    btnJump: document.getElementById("btnJump"),
    btnFinish: document.getElementById("btnFinish"),

    donePct: document.getElementById("donePct"),
    doneDone: document.getElementById("doneDone"),
    doneRight: document.getElementById("doneRight"),
    doneWrong: document.getElementById("doneWrong"),
    doneSkip: document.getElementById("doneSkip"),
    btnRestart: document.getElementById("btnRestart"),
    btnReview: document.getElementById("btnReview"),

    reviewList: document.getElementById("reviewList"),
    reviewFilter: document.getElementById("reviewFilter"),

    modeQuizBtn: document.getElementById("modeQuizBtn"),
    modeReviewBtn: document.getElementById("modeReviewBtn"),
    modeRestartBtn: document.getElementById("modeRestartBtn"),
  };

  const state = {
    baseData: [],
    data: [],
    idx: 0,
    answers: [],
    choice: [],
    done: false,
    quizActive: true,
    reviewFilter: "all",
  };

  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function shuffleOpts(item) {
    const order = [0, 1, 2, 3];
    shuffleInPlace(order);
    const newOpts = order.map((i) => item.opts[i]);
    const newA = ["A", "B", "C", "D"][order.indexOf(item.a.charCodeAt(0) - 65)];
    item.opts = newOpts;
    item.a = newA;
    return item;
  }

  function buildSession() {
    state.baseData = QUESTIONS.map((q) => ({
      stt: q.stt,
      topic: q.topic,
      q: q.q,
      opts: q.opts.slice(),
      a: q.a,
      mean: q.mean,
    }));
    state.data = state.baseData.slice();
    shuffleInPlace(state.data);
    state.data.forEach(shuffleOpts);
    state.idx = 0;
    state.answers = new Array(state.data.length).fill(null);
    state.choice = new Array(state.data.length).fill(null);
    state.done = false;
    state.quizActive = true;
  }

  function updateStats() {
    const total = state.data.length;
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    let skip = 0;
    for (let i = 0; i < total; i++) {
      const a = state.answers[i];
      if (a === null) continue;
      if (a === "skip") {
        skip += 1;
        continue;
      }
      answered += 1;
      if (a === state.data[i].a) correct += 1;
      else wrong += 1;
    }
    els.statTotal.textContent = total;
    els.statDone.textContent = answered + skip;
    els.statRight.textContent = correct;
    els.statWrong.textContent = wrong;
    const pct = total ? Math.round((100 * correct) / total) : 0;
    els.statScore.textContent = pct + "%";
    const pctDone = total ? Math.round((100 * (state.idx + 1)) / total) : 0;
    els.progressBar.style.width = pctDone + "%";
  }

  function showFeedback(q, ans) {
    const correctOpt = q.opts[q.a.charCodeAt(0) - 65];
    let label = "";
    let klass = "";
    let html = "";
    if (ans === null) {
      return;
    }
    if (ans === "skip") {
      klass = "skip show";
      label = "Đã bỏ qua";
      html =
        '<div class="label">' +
        label +
        "</div>" +
        '<div class="ans-text">Đáp án đúng: ' +
        q.a +
        " — " +
        escapeHtml(correctOpt) +
        "</div>" +
        '<div class="mean">Nghĩa: ' +
        escapeHtml(q.mean) +
        "</div>";
    } else if (ans === q.a) {
      klass = "good show";
      label = "Chính xác!";
      html =
        '<div class="label">' +
        label +
        " Đáp án " +
        q.a +
        " — " +
        escapeHtml(correctOpt) +
        "</div>" +
        '<div class="mean">Nghĩa: ' +
        escapeHtml(q.mean) +
        "</div>";
    } else {
      klass = "bad show";
      const chosenText = q.opts[ans.charCodeAt(0) - 65] || "(rỗng)";
      label = "Sai. Bạn chọn " + ans + ".";
      html =
        '<div class="label">' +
        label +
        " Đáp án đúng: " +
        q.a +
        " — " +
        escapeHtml(correctOpt) +
        "</div>" +
        '<div class="ans-text">Bạn chọn: ' +
        escapeHtml(chosenText) +
        "</div>" +
        '<div class="mean">Nghĩa: ' +
        escapeHtml(q.mean) +
        "</div>";
    }
    els.feedback.className = "feedback " + klass;
    els.feedback.innerHTML = html;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      switch (c) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        case "'":
          return "&#39;";
      }
      return c;
    });
  }

  function render() {
    const q = state.data[state.idx];
    if (!q) return;
    const total = state.data.length;
    els.qPill.textContent = "Câu " + (state.idx + 1) + " / " + total;
    els.qTopic.textContent = "Chủ đề: " + q.topic;
    els.qTopic.title = q.topic;
    els.qText.textContent = q.q;

    const answered = state.answers[state.idx];
    const buttons = [];
    for (let k = 0; k < 4; k++) {
      const letter = ["A", "B", "C", "D"][k];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt";
      btn.dataset.k = letter;
      btn.innerHTML =
        '<span class="letter">' +
        letter +
        "</span><span class=\"text\">" +
        escapeHtml(q.opts[k]) +
        "</span>";
      btn.addEventListener("click", function () {
        pick(letter);
      });
      buttons.push(btn);
    }
    els.opts.innerHTML = "";
    buttons.forEach(function (b) {
      els.opts.appendChild(b);
    });

    if (answered !== null && answered !== undefined) {
      buttons.forEach(function (b) {
        b.disabled = true;
        if (b.dataset.k === q.a) b.classList.add("correct");
        if (b.dataset.k === answered && answered !== q.a) b.classList.add("wrong");
      });
      showFeedback(q, answered);
    } else {
      els.feedback.className = "feedback";
      els.feedback.innerHTML = "";
    }

    els.btnPrev.disabled = state.idx === 0;
    els.btnNext.disabled = state.idx >= total - 1;
    els.jumpInput.value = state.idx + 1;
    els.jumpInput.max = total;
    updateStats();
  }

  function pick(letter) {
    if (state.answers[state.idx] !== null) return;
    state.answers[state.idx] = letter;
    state.choice[state.idx] = letter;
    render();
  }

  function skipQ() {
    if (state.answers[state.idx] === null) {
      state.answers[state.idx] = "skip";
      render();
    }
  }

  function reveal() {
    if (state.answers[state.idx] === null) {
      state.answers[state.idx] = "skip";
      render();
    }
  }

  function go(delta) {
    const next = state.idx + delta;
    if (next < 0 || next >= state.data.length) return;
    state.idx = next;
    render();
  }

  function jumpTo(n) {
    const total = state.data.length;
    const target = Math.max(1, Math.min(total, parseInt(n, 10) || 1));
    state.idx = target - 1;
    render();
  }

  function finish() {
    state.done = true;
    const total = state.data.length;
    let correct = 0;
    let wrong = 0;
    let skip = 0;
    let answered = 0;
    for (let i = 0; i < total; i++) {
      const a = state.answers[i];
      if (a === null) continue;
      if (a === "skip") {
        skip += 1;
        continue;
      }
      answered += 1;
      if (a === state.data[i].a) correct += 1;
      else wrong += 1;
    }
    const pct = total ? Math.round((100 * correct) / total) : 0;
    els.donePct.textContent = pct + "%";
    els.doneDone.textContent = answered + skip;
    els.doneRight.textContent = correct;
    els.doneWrong.textContent = wrong;
    els.doneSkip.textContent = skip;

    setMode("done");
  }

  function restart() {
    buildSession();
    setMode("quiz");
    render();
  }

  function setMode(mode) {
    state.quizActive = mode === "quiz";
    els.modeQuizBtn.classList.toggle("active", mode === "quiz");
    els.modeReviewBtn.classList.toggle("active", mode === "review");
    els.modeRestartBtn.classList.toggle("active", false);

    els.quiz.classList.toggle("active", mode === "quiz");
    els.done.classList.toggle("active", mode === "done");
    els.review.classList.toggle("active", mode === "review");

    if (mode === "review") renderReview();
    if (mode === "quiz") render();
    if (mode === "done") updateStats();
  }

  function renderReview() {
    const total = state.data.length;
    const filter = state.reviewFilter;
    const items = [];
    for (let i = 0; i < total; i++) {
      const q = state.data[i];
      const ans = state.answers[i];
      let status;
      if (ans === null) status = "un";
      else if (ans === "skip") status = ans === q.a ? "ok" : "sk";
      else status = ans === q.a ? "ok" : "no";

      if (filter !== "all" && filter !== status) continue;

      const optsHtml = q.opts
        .map(function (text, idx) {
          const letter = ["A", "B", "C", "D"][idx];
          let klass = "o";
          if (letter === q.a) klass += " correct";
          if (ans && ans !== "skip" && letter === ans && ans !== q.a) klass += " picked";
          return (
            '<div class="' +
            klass +
            '"><span class="l">' +
            letter +
            '</span><span class="t">' +
            escapeHtml(text) +
            "</span></div>"
          );
        })
        .join("");

      const statusLabel =
        status === "ok"
          ? "Đúng"
          : status === "no"
          ? "Sai"
          : status === "sk"
          ? "Bỏ qua"
          : "Chưa làm";
      const statusClass = status === "ok" ? "ok" : status === "no" ? "no" : status === "sk" ? "sk" : "un";

      items.push(
        '<div class="review-item">' +
          '<div class="row"><div class="q-pill">Câu ' +
          (i + 1) +
          " / " +
          total +
          "</div>" +
          '<div class="q-topic">' +
          escapeHtml(q.topic) +
          "</div>" +
          '<div class="status ' +
          statusClass +
          '">' +
          statusLabel +
          "</div></div>" +
          '<div class="q">' +
          escapeHtml(q.q) +
          "</div>" +
          '<div class="opts-list">' +
          optsHtml +
          "</div>" +
          '<div class="mean">Nghĩa: ' +
          escapeHtml(q.mean) +
          "</div>" +
          "</div>"
      );
    }
    els.reviewList.innerHTML =
      items.length === 0
        ? '<div class="empty">Không có câu nào thuộc bộ lọc này.</div>'
        : items.join("");
  }

  function bindEvents() {
    els.btnPrev.addEventListener("click", function () {
      go(-1);
    });
    els.btnNext.addEventListener("click", function () {
      go(1);
    });
    els.btnSkip.addEventListener("click", skipQ);
    els.btnReveal.addEventListener("click", reveal);
    els.btnFinish.addEventListener("click", finish);
    els.btnJump.addEventListener("click", function () {
      jumpTo(els.jumpInput.value);
    });
    els.jumpInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        jumpTo(els.jumpInput.value);
      }
    });
    els.btnRestart.addEventListener("click", restart);
    els.btnReview.addEventListener("click", function () {
      state.reviewFilter = "all";
      Array.from(els.reviewFilter.querySelectorAll("button")).forEach(function (b) {
        b.classList.toggle("active", b.dataset.f === "all");
      });
      setMode("review");
    });
    els.modeQuizBtn.addEventListener("click", function () {
      setMode("quiz");
    });
    els.modeReviewBtn.addEventListener("click", function () {
      state.reviewFilter = "all";
      Array.from(els.reviewFilter.querySelectorAll("button")).forEach(function (b) {
        b.classList.toggle("active", b.dataset.f === "all");
      });
      setMode("review");
    });
    els.modeRestartBtn.addEventListener("click", restart);

    els.reviewFilter.addEventListener("click", function (e) {
      const t = e.target.closest("button[data-f]");
      if (!t) return;
      state.reviewFilter = t.dataset.f;
      Array.from(els.reviewFilter.querySelectorAll("button")).forEach(function (b) {
        b.classList.toggle("active", b === t);
      });
      renderReview();
    });

    document.addEventListener("keydown", function (e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (!state.quizActive) return;
      const k = e.key.toLowerCase();
      if (k === "a" || k === "b" || k === "c" || k === "d") {
        pick(k.toUpperCase());
      } else if (e.key === "ArrowLeft") {
        go(-1);
      } else if (e.key === "ArrowRight") {
        go(1);
      } else if (e.key === " " || k === "spacebar") {
        e.preventDefault();
        skipQ();
      } else if (k === "r") {
        reveal();
      }
    });
  }

  function init() {
    if (!QUESTIONS.length) {
      els.quiz.innerHTML =
        '<div class="empty">Chưa có dữ liệu câu hỏi. Hãy chạy <code>python scripts/build_quiz.py</code>.</div>';
      return;
    }
    buildSession();
    bindEvents();
    setMode("quiz");
    render();
  }

  init();
})();
