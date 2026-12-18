(function () {
  "use strict";

  const CFG = Object.assign(
    { assetBase: "assets/", meanLabel: "Nghĩa", emptyMsg: "" },
    window.QUIZ_CONFIG || {}
  );
  // Chữ trên giao diện; trang khác ngôn ngữ ghi đè qua QUIZ_CONFIG.labels
  const T = Object.assign(
    {
      num: "Câu {i} / {n}",
      skipped: "Đã bỏ qua",
      answer: "Đáp án đúng: ",
      correct: "Chính xác! Đáp án ",
      wrong: "Sai. Bạn chọn {k}.",
      picked: "Bạn chọn: ",
      note: "Ghi chú",
      confirm: "Còn {n} câu chưa làm. Bạn vẫn muốn kết thúc và xem điểm?",
      msg90: "Xuất sắc! Bạn nắm rất vững.",
      msg75: "Tốt! Còn chút ít cần ôn thêm.",
      msg50: "Tạm ổn. Nên luyện thêm vài vòng.",
      msg0: "Ôn lại nhé, bạn sẽ tiến bộ nhanh thôi!",
      ok: "Đúng",
      no: "Sai",
      sk: "Bỏ qua",
      un: "Chưa làm",
      empty: "Không có câu nào thuộc bộ lọc này.",
    },
    CFG.labels || {}
  );
  const LETTERS = ["A", "B", "C", "D", "E", "F"];

  const els = {
    loader: document.getElementById("loader"),
    quiz: document.getElementById("quiz"),
    done: document.getElementById("done"),
    review: document.getElementById("review"),

    statTotal: document.getElementById("statTotal"),
    statDone: document.getElementById("statDone"),
    statRight: document.getElementById("statRight"),
    statWrong: document.getElementById("statWrong"),
    statScore: document.getElementById("statScore"),
    progressBar: document.getElementById("progressBar"),
    progressPct: document.getElementById("progressPct"),
    progressWrap: document.querySelector(".progress"),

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

    mbPrev: document.getElementById("mbPrev"),
    mbSkip: document.getElementById("mbSkip"),
    mbNext: document.getElementById("mbNext"),

    donePct: document.getElementById("donePct"),
    doneMessage: document.getElementById("doneMessage"),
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

    card: document.querySelector("#quiz .card"),
  };

  const state = {
    baseData: [],
    data: [],
    idx: 0,
    answers: [],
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
    const order = [];
    for (let i = 0; i < item.opts.length; i++) order.push(i);
    shuffleInPlace(order);
    item.opts = order.map((i) => item.opts[i]);
    item.a = LETTERS[order.indexOf(item.a.charCodeAt(0) - 65)];
    return item;
  }

  function buildSession() {
    state.baseData = window.QUESTIONS.map((q) => ({
      stt: q.stt,
      topic: q.topic,
      q: q.q,
      opts: q.opts.slice(),
      a: q.a,
      mean: q.mean,
      img: q.img,
      note: q.note,
    }));
    state.data = state.baseData.slice();
    shuffleInPlace(state.data);
    state.data.forEach(shuffleOpts);
    state.idx = 0;
    state.answers = new Array(state.data.length).fill(null);
    state.done = false;
    state.quizActive = true;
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

  // Chữ câu hỏi/đáp án; CFG.ruby bật cú pháp furigana {漢字|かな}
  function fmt(s) {
    const html = escapeHtml(s);
    if (!CFG.ruby) return html;
    return html.replace(
      /\{([^{}|]+)\|([^{}|]+)\}/g,
      "<ruby>$1<rt>$2</rt></ruby>"
    );
  }

  function imgHtml(q) {
    if (!q.img) return "";
    return (
      '<img class="q-img" alt="" loading="lazy" src="' +
      escapeHtml((CFG.imgBase || "") + q.img) +
      '" />'
    );
  }

  function meanHtml(q, label) {
    return (
      (q.mean
        ? '<div class="mean">' + (label || "") + escapeHtml(q.mean) + "</div>"
        : "") +
      (q.note
        ? '<div class="q-note"><strong>' +
          T.note +
          ":</strong> " +
          escapeHtml(q.note) +
          "</div>"
        : "")
    );
  }

  function countStats() {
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
    return { total, answered, correct, wrong, skip };
  }

  function updateStats() {
    const s = countStats();
    els.statTotal.textContent = s.total;
    els.statDone.textContent = s.answered + s.skip;
    els.statRight.textContent = s.correct;
    els.statWrong.textContent = s.wrong;
    const pct = s.total ? Math.round((100 * s.correct) / s.total) : 0;
    els.statScore.textContent = pct + "%";
    const pctDone = s.total
      ? Math.round((100 * (state.idx + 1)) / s.total)
      : 0;
    els.progressBar.style.width = pctDone + "%";
    els.progressPct.textContent = pctDone + "%";
    if (els.progressWrap) {
      els.progressWrap.setAttribute("aria-valuenow", String(pctDone));
    }
  }

  function svgUse(id) {
    return (
      '<svg class="icon" aria-hidden="true"><use href="' +
      CFG.assetBase +
      'icons.svg#' +
      id +
      '"/></svg>'
    );
  }

  function showFeedback(q, ans) {
    const correctOpt = q.opts[q.a.charCodeAt(0) - 65];
    let klass = "";
    let html = "";

    if (ans === "skip") {
      klass = "skip show";
      html =
        '<div class="head">' +
        svgUse("i-warning") +
        T.skipped +
        "</div>" +
        '<div class="ans-text">' +
        T.answer +
        q.a +
        " — " +
        fmt(correctOpt) +
        "</div>" +
        meanHtml(q);
    } else if (ans === q.a) {
      klass = "good show";
      html =
        '<div class="head">' +
        svgUse("i-check") +
        "<span>" +
        T.correct +
        q.a +
        " — " +
        fmt(correctOpt) +
        "</span></div>" +
        meanHtml(q);
    } else {
      klass = "bad show";
      const chosenText = q.opts[ans.charCodeAt(0) - 65] || "(rỗng)";
      html =
        '<div class="head">' +
        svgUse("i-cross") +
        T.wrong.replace("{k}", ans) +
        "</div>" +
        '<div class="ans-text">' +
        T.picked +
        fmt(chosenText) +
        " · " +
        T.answer +
        q.a +
        " — " +
        fmt(correctOpt) +
        "</div>" +
        meanHtml(q);
    }

    els.feedback.className = "feedback " + klass;
    els.feedback.innerHTML = html;
  }

  function numLabel(idx, total) {
    return T.num.replace("{i}", idx + 1).replace("{n}", total);
  }

  function render() {
    const q = state.data[state.idx];
    if (!q) return;
    const total = state.data.length;
    const answered = state.answers[state.idx];

    els.qPill.textContent = numLabel(state.idx, total);
    els.qTopic.textContent = q.topic;
    els.qTopic.title = q.topic;
    els.qText.innerHTML = fmt(q.q) + imgHtml(q);

    const letters = LETTERS.slice(0, q.opts.length);
    const buttons = letters.map(function (letter, k) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt";
      btn.dataset.k = letter;
      btn.setAttribute("aria-keyshortcuts", letter);
      btn.innerHTML =
        '<span class="letter">' +
        letter +
        "</span>" +
        '<span class="text">' +
        fmt(q.opts[k]) +
        "</span>" +
        '<span class="check-mark">' +
        svgUse("i-check") +
        "</span>" +
        '<span class="cross-mark">' +
        svgUse("i-cross") +
        "</span>";
      btn.addEventListener("click", function () {
        pick(letter);
      });
      return btn;
    });

    els.opts.innerHTML = "";
    buttons.forEach(function (b) {
      els.opts.appendChild(b);
    });

    if (answered !== null && answered !== undefined) {
      buttons.forEach(function (b) {
        b.disabled = true;
        if (b.dataset.k === q.a) b.classList.add("correct");
        if (b.dataset.k === answered && answered !== q.a)
          b.classList.add("wrong");
      });
      showFeedback(q, answered);
    } else {
      els.feedback.className = "feedback";
      els.feedback.innerHTML = "";
    }

    els.btnPrev.disabled = state.idx === 0;
    els.btnNext.disabled = state.idx >= total - 1;
    if (els.mbPrev) els.mbPrev.disabled = state.idx === 0;
    if (els.mbNext) els.mbNext.disabled = state.idx >= total - 1;

    const skipBlocked = answered !== null;
    els.btnSkip.disabled = skipBlocked;
    if (els.mbSkip) els.mbSkip.disabled = skipBlocked;

    els.jumpInput.value = state.idx + 1;
    els.jumpInput.max = total;
    updateStats();
  }

  function pick(letter) {
    if (state.answers[state.idx] !== null) return;
    state.answers[state.idx] = letter;
    render();
    focusNextIfPossible();
  }

  function skipQ() {
    if (state.answers[state.idx] !== null) return;
    state.answers[state.idx] = "skip";
    render();
    focusNextIfPossible();
  }

  function reveal() {
    if (state.answers[state.idx] !== null) return;
    state.answers[state.idx] = "skip";
    render();
    focusNextIfPossible();
  }

  function focusNextIfPossible() {
    if (state.idx >= state.data.length - 1) return;
    const target = window.matchMedia("(max-width: 600px)").matches
      ? els.mbNext
      : els.btnNext;
    if (target && !target.disabled) {
      setTimeout(function () {
        try {
          target.focus({ preventScroll: true });
        } catch (e) {
          target.focus();
        }
      }, 60);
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
    const v = parseInt(n, 10);
    if (!Number.isFinite(v)) return;
    const target = Math.max(1, Math.min(total, v));
    state.idx = target - 1;
    render();
    smoothScrollToCard();
  }

  function smoothScrollToCard() {
    if (!els.card) return;
    const reduce =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    els.card.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }

  function finish() {
    const s = countStats();
    const unanswered = s.total - s.answered - s.skip;
    if (unanswered > 0) {
      const ok = window.confirm(T.confirm.replace("{n}", unanswered));
      if (!ok) return;
    }
    state.done = true;
    const pct = s.total ? Math.round((100 * s.correct) / s.total) : 0;
    els.donePct.textContent = pct + "%";
    els.doneMessage.innerHTML = buildMessage(pct);
    els.doneDone.textContent = s.answered + s.skip;
    els.doneRight.textContent = s.correct;
    els.doneWrong.textContent = s.wrong;
    els.doneSkip.textContent = s.skip;
    setMode("done");
  }

  function buildMessage(pct) {
    let text = "";
    let icon = "i-sparkle";
    if (pct >= 90) {
      text = T.msg90;
      icon = "i-check";
    } else if (pct >= 75) {
      text = T.msg75;
      icon = "i-sparkle";
    } else if (pct >= 50) {
      text = T.msg50;
      icon = "i-eye";
    } else {
      text = T.msg0;
      icon = "i-warning";
    }
    return svgUse(icon) + "<span>" + text + "</span>";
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
          const letter = LETTERS[idx];
          let klass = "o";
          if (letter === q.a) klass += " correct";
          if (
            ans &&
            ans !== "skip" &&
            letter === ans &&
            ans !== q.a
          )
            klass += " picked";
          return (
            '<div class="' +
            klass +
            '"><span class="l">' +
            letter +
            '</span><span class="t">' +
            fmt(text) +
            "</span></div>"
          );
        })
        .join("");

      const statusLabel = T[status];
      const statusIcon =
        status === "ok"
          ? "i-check"
          : status === "no"
          ? "i-cross"
          : status === "sk"
          ? "i-warning"
          : "i-eye";
      const statusClass =
        status === "ok"
          ? "ok"
          : status === "no"
          ? "no"
          : status === "sk"
          ? "sk"
          : "un";

      items.push(
        '<article class="review-item">' +
          '<div class="row">' +
          '<span class="q-pill">' +
          numLabel(i, total) +
          "</span>" +
          '<span class="q-topic">' +
          escapeHtml(q.topic) +
          "</span>" +
          '<span class="status ' +
          statusClass +
          '">' +
          svgUse(statusIcon) +
          statusLabel +
          "</span>" +
          "</div>" +
          '<div class="q">' +
          fmt(q.q) +
          imgHtml(q) +
          "</div>" +
          '<div class="opts-list">' +
          optsHtml +
          "</div>" +
          meanHtml(q, CFG.meanLabel + ": ") +
          "</article>"
      );
    }
    els.reviewList.innerHTML =
      items.length === 0
        ? '<div class="empty">' + T.empty + "</div>"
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

    if (els.mbPrev) {
      els.mbPrev.addEventListener("click", function () {
        go(-1);
      });
    }
    if (els.mbNext) {
      els.mbNext.addEventListener("click", function () {
        go(1);
      });
    }
    if (els.mbSkip) {
      els.mbSkip.addEventListener("click", skipQ);
    }

    els.btnRestart.addEventListener("click", restart);
    els.btnReview.addEventListener("click", function () {
      state.reviewFilter = "no";
      Array.from(els.reviewFilter.querySelectorAll("button")).forEach(function (b) {
        b.classList.toggle("active", b.dataset.f === "no");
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
      const k = (e.key || "").toLowerCase();

      const cur = state.data[state.idx];
      const nOpts = cur ? cur.opts.length : 4;
      if (k.length === 1 && k >= "a" && k <= "f") {
        const idx = k.charCodeAt(0) - 97;
        if (idx < nOpts) {
          e.preventDefault();
          pick(LETTERS[idx]);
          return;
        }
      }
      if (k.length === 1 && k >= "1" && k <= "6") {
        const idx = parseInt(k, 10) - 1;
        if (idx < nOpts) {
          e.preventDefault();
          pick(LETTERS[idx]);
          return;
        }
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
        return;
      }
      if (e.key === " " || k === "spacebar") {
        e.preventDefault();
        skipQ();
        return;
      }
      if (k === "r") {
        e.preventDefault();
        reveal();
        return;
      }
      if (e.key === "Enter") {
        const ans = state.answers[state.idx];
        if (ans !== null && state.idx < state.data.length - 1) {
          e.preventDefault();
          go(1);
        }
      }
    });
  }

  function init() {
    if (
      !Array.isArray(window.QUESTIONS) ||
      window.QUESTIONS.length === 0
    ) {
      els.loader.innerHTML =
        '<div class="loader"><div class="empty">' +
        (CFG.emptyMsg ||
          "Chưa có dữ liệu câu hỏi. Hãy chạy <code>python scripts/build_quiz.py</code> rồi tải lại trang.") +
        "</div></div>";
      els.quiz.classList.remove("active");
      els.loader.classList.add("active");
      return;
    }
    els.loader.classList.remove("active");
    buildSession();
    bindEvents();
    setMode("quiz");
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
