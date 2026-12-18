// Dùng chung cho nhan-van-vi/quiz.html và nhan-van-ja/quiz.html. Nạp SAU file dữ liệu, TRƯỚC quiz.js.
// Lọc theo link: ?bo=2 (chủ đề/bộ) · &tu=1&den=20 (khoảng câu) · ?so=50 (ngẫu nhiên) · ?ghi-chu=1
(function () {
  "use strict";
  var p = new URLSearchParams(location.search);
  var ja = document.documentElement.lang === "ja";
  var all = window.QUESTIONS || [];
  var list = all;
  var parts = [];

  var set = (window.QUIZ_SETS || []).find(function (s) {
    return String(s.id) === p.get("bo");
  });
  if (set) {
    list = list.filter(function (q) { return q.set === set.id; });
    parts.push(set.name);
  }
  var from = parseInt(p.get("tu"), 10);
  var to = parseInt(p.get("den"), 10);
  if (from > 0 && to >= from) {
    list = list.filter(function (q) { return q.n >= from && q.n <= to; });
    parts.push((ja ? "問" : "Câu ") + from + "–" + to);
  }
  if (p.get("ghi-chu")) {
    list = list.filter(function (q) { return q.note; });
    parts.push(ja ? "注意が必要な問題" : "Câu có ghi chú");
  }
  var count = parseInt(p.get("so"), 10);
  if (count > 0 && count < list.length) {
    list = list.slice();
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = list[i];
      list[i] = list[j];
      list[j] = t;
    }
    list = list.slice(0, count);
    parts.push(ja ? "ランダム" + count + "問" : count + " câu ngẫu nhiên");
  }
  // Link sai thì quay về toàn bộ câu hỏi
  if (list.length) {
    window.QUESTIONS = list;
    var title = document.getElementById("quizTitle");
    if (title && parts.length) title.textContent = parts.join(" · ");
  }

  var btn = document.getElementById("rubyToggle");
  if (btn) {
    var KEY = "nv-furigana";
    var apply = function (on) {
      document.documentElement.classList.toggle("no-ruby", !on);
      btn.setAttribute("aria-pressed", String(on));
    };
    var on = true;
    try { on = localStorage.getItem(KEY) !== "0"; } catch (e) {}
    apply(on);
    btn.addEventListener("click", function () {
      on = !on;
      apply(on);
      try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
    });
  }
})();
