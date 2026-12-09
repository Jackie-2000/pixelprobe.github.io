/* PixelProbe project page */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var POOL_COL = { A: "#7BC0CD", B: "#DBCB92", C: "#51999F" };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------------- hero ---------------- */
  var t2 = $("#t2");
  if (t2) {
    var words = t2.textContent.trim().split(/\s+/);
    t2.innerHTML = words.map(function (w, i) {
      return '<span class="w' + (/Pixels/.test(w) ? " px" : "") + '" style="animation-delay:' + (0.55 + i * 0.09).toFixed(2) + 's">' + esc(w) + "</span>";
    }).join(" ");
  }
  var wall = $("#wall");
  if (wall && window.PP_WALL) {
    var imgs = window.PP_WALL.slice();
    for (var i = imgs.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = imgs[i]; imgs[i] = imgs[j]; imgs[j] = t; }
    while (imgs.length < 56) imgs = imgs.concat(imgs);
    wall.innerHTML = imgs.slice(0, 56).map(function (s) { return '<img src="' + s + '" alt="" loading="lazy">'; }).join("");
    var cells = $$("img", wall);
    if (!REDUCED) setInterval(function () {
      var lit = $$("img.lit", wall); lit.forEach(function (e) { e.classList.remove("lit"); });
      for (var k = 0; k < 3; k++) cells[Math.floor(Math.random() * cells.length)].classList.add("lit");
    }, 1600);
    var plane = $("#wallPlane"), hero = $(".hero");
    if (!REDUCED) hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      plane.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5) * -40 + "px");
      plane.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5) * -30 + "px");
    });
  }

  /* ---------------- nav, progress, reveal ---------------- */
  var nav = $("#topnav"), prog = $("#progress");
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle("show", y > window.innerHeight * 0.55);
    prog.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var links = $$(".topnav .links a");
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("section[id]").forEach(function (s) { secObs.observe(s); });

    var rvObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        rvObs.unobserve(e.target);
        if (e.target.classList.contains("stats")) countUp(e.target);
      });
    }, { threshold: 0.12 });
    $$(".rv").forEach(function (el) { rvObs.observe(el); });
  } else {
    $$(".rv").forEach(function (el) { el.classList.add("in"); });
  }

  function countUp(root) {
    $$("[data-count]", root).forEach(function (el) {
      var end = +el.getAttribute("data-count");
      if (REDUCED) return;
      var t0 = performance.now(), dur = 1300;
      (function step(now) {
        var p = Math.min(1, (now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = v.toLocaleString("en-US");
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }

  /* card spotlight */
  document.addEventListener("mousemove", function (e) {
    var c = e.target.closest && e.target.closest(".card");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
  });

  /* lightbox */
  var lb = $("#lightbox");
  document.addEventListener("click", function (e) {
    var z = e.target.closest && e.target.closest(".zoomable");
    if (z) {
      var src = z.getAttribute("data-full") || ($("img", z) && $("img", z).getAttribute("src"));
      if (!src) return;
      $("img", lb).src = src; lb.hidden = false; return;
    }
    if (e.target.closest && e.target.closest("#lightbox")) lb.hidden = true;
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") lb.hidden = true; });

  /* ---------------- pools explorer ---------------- */
  var POOLS = [
    { id: "A", name: "Pool A", sub: "text-native · 600", note: "Text-only math and code, drawn as an image. Three difficulty bins of 200.",
      src: [["GSM8K", 150, "number", "gsm8k"], ["MATH-500", 350, "expression", "math500"], ["CRUXEval-O", 100, "Python literal", "cruxeval"]], read: "answer-box reader" },
    { id: "B", name: "Pool B", sub: "visual math · 600", note: "Math over diagrams and charts. MathVerse contributes each problem in five versions, from text-dominant to vision-only.",
      src: [["MathVerse", "300×5", "number", "mathverse"], ["MathVista", 100, "number", "mathvista"], ["ChartQA", 100, "number", "chartqa"], ["MIRA", 100, "number / label", "mira"]], read: "answer-box reader" },
    { id: "C", name: "Pool C", sub: "visual-native · 600", note: "Puzzles whose answer is spatial, scored from pixels with no model in the loop. Three difficulty bins of 200.",
      src: [["Mazes", 265, "path", "maze"], ["ARC-AGI-1", 185, "grid", "arc"], ["Queens", 150, "placement", "queens"]], read: "pixels" }
  ];
  var wallBySrc = {};
  (window.PP_WALL || []).forEach(function (p) { var s = p.split("/").pop().split("_")[1]; (wallBySrc[s] = wallBySrc[s] || []).push(p); });
  var poolTabs = $("#pools .pool-tabs"), poolBody = $("#pools .pool-body");
  function showPool(pi, si) {
    var P = POOLS[pi];
    $$(".pool-tab", poolTabs).forEach(function (b, k) { b.classList.toggle("on", k === pi); });
    poolBody.style.setProperty("--pc0", POOL_COL[P.id]);
    var max = 350;
    poolBody.innerHTML = '<div class="src-list">' + P.src.map(function (s, k) {
      var n = typeof s[1] === "number" ? s[1] : 300;
      return '<button class="src' + (k === si ? " on" : "") + '" data-k="' + k + '"><span class="s-name">' + s[0] + '</span><span class="s-n">' + s[1] +
        '</span><span class="src-bar"><i style="--w:' + (n / max * 100).toFixed(0) + '%"></i></span><span class="s-meta">answer: ' + s[2] + " · scored by " + P.read + "</span></button>";
    }).join("") + "</div>" +
      '<div class="src-prev"><div class="pv zoomable"><img src="' + ((wallBySrc[P.src[si][3]] || [])[0] || "") + '" alt="' + P.src[si][0] + ' example input"></div><p>' + P.note + "</p></div>";
    $$(".src", poolBody).forEach(function (b) { b.addEventListener("click", function () { showPool(pi, +b.getAttribute("data-k")); }); });
  }
  if (poolTabs) {
    poolTabs.innerHTML = POOLS.map(function (P, k) {
      return '<button class="pool-tab" style="--pc0:' + POOL_COL[P.id] + '" data-k="' + k + '"><b>' + P.name + "</b><small>" + P.sub + "</small></button>";
    }).join("");
    $$(".pool-tab", poolTabs).forEach(function (b) { b.addEventListener("click", function () { showPool(+b.getAttribute("data-k"), 0); }); });
    showPool(0, 0);
  }

  /* ---------------- gallery ---------------- */
  var EX = window.PP_EXAMPLES || [], cur = 0, mode = "direct";
  var PARTIAL = { maze: "path overlap", arc: "cells right", queens: "mark F1" };
  var ANS_HINT = { maze: "moves (U/D/L/R)", arc: "output grid", queens: "queen column per row" };
  function highlight(text, ans) {
    var safe = esc(text);
    if (!ans || ans.length > 30) return safe;
    var a = esc(ans).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp("(^|[^\\w.])(" + a + ")(?![\\w])", "g"), "$1<mark>$2</mark>");
  }
  function renderGallery() {
    var e = EX[cur]; if (!e) return;
    $$(".chip", $("#galChips")).forEach(function (c, k) { c.classList.toggle("on", k === cur); });
    var hasRender = e.outputs.some(function (o) { return o.mode === "render"; });
    var rb = $('#galMode button[data-mode="render"]');
    rb.disabled = !hasRender;
    if (!hasRender && mode === "render") mode = "direct";
    $$("#galMode button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-mode") === mode); });

    $("#gal").style.setProperty("--pc0", POOL_COL[e.pool]);
    $("#giLabel").textContent = e.label;
    $("#giPool").textContent = "Pool " + e.pool;
    $("#giImg").src = e.input;
    $("#giAns").textContent = e.answer.length > 90 ? e.answer.slice(0, 88) + "…" : e.answer;
    $("#giAns").title = ANS_HINT[e.source] || "";
    $("#giPromptLbl").textContent = (mode === "direct" ? "SOLVE" : "DRAW") + " prompt";
    $("#giPrompt").textContent = (e.prompts[mode] || "");

    var outs = e.outputs.filter(function (o) { return o.mode === mode; });
    $("#galGrid").innerHTML = outs.map(function (o, k) {
      var ok = o.correct;
      var verdict = '<span class="verdict ' + (ok ? "ok" : "no") + '">' + (ok ? "✓ " + (mode === "direct" ? "solved" : "drawn") : "✗ " + (mode === "direct" ? "not solved" : "not drawn")) + "</span>";
      var read = "";
      if (e.pool !== "C" && o.transcribed != null) {
        read = '<div class="read">box reads: ' + (o.transcribed === "EMPTY" ? "<i>empty</i>" : "<code>" + esc(o.transcribed.length > 40 ? o.transcribed.slice(0, 38) + "…" : o.transcribed) + "</code>") + "</div>";
      } else if (e.pool === "C" && o.score != null) {
        read = '<div class="read">' + PARTIAL[e.source] + ": <code>" + Math.round(o.score * 100) + "%</code></div>";
      }
      var wrote = o.text ? '<details class="wrote"><summary>What it wrote</summary><pre>' + highlight(o.text, e.answer) + "</pre></details>" : "";
      var media = '<img src="' + o.image + '" alt="' + esc(o.name) + ' output" loading="lazy">' +
        (o.video ? '<video src="' + o.video + '" muted loop playsinline preload="none"></video><span class="vid-tag">▶ hover to play clip</span>' : "");
      return '<article class="card out" style="animation-delay:' + (k * 0.05).toFixed(2) + 's"><div class="out-head"><span class="out-name">' + esc(o.name) +
        '</span><span class="fam-pill ' + o.family + '">' + o.family + '</span></div><div class="out-img zoomable' + (o.video ? " has-video" : "") + '" data-full="' + o.image + '">' + media + "</div>" + verdict + read + wrote + "</article>";
    }).join("") || '<div class="empty-state">No outputs for this view.</div>';

    $$(".out-img.has-video", $("#galGrid")).forEach(function (w) {
      var v = $("video", w);
      w.addEventListener("mouseenter", function () { w.classList.add("playing"); v.play().catch(function () {}); });
      w.addEventListener("mouseleave", function () { w.classList.remove("playing"); v.pause(); });
    });

    var notes = [];
    if (mode === "render") notes.push("DRAW gives the answer in the prompt. BAGEL with thinking on was not run in DRAW; video models run only SOLVE.");
    if (outs.some(function (o) { return o.video; })) notes.push("Video models are scored on their last frame; hover to play the full clip.");
    if (e.pool === "C") notes.push("Pool C is verified from pixels; partial credit is shown for analysis only.");
    notes.push("Real outputs, seed 0. Highlighted text marks the reference answer in the model’s own words.");
    $("#galNote").textContent = notes.join(" ");
  }
  if ($("#galChips")) {
    $("#galChips").innerHTML = EX.map(function (e, k) {
      return '<button class="chip" style="--pc0:' + POOL_COL[e.pool] + '" data-k="' + k + '"><span class="dot"></span>' + esc(e.label) + "</button>";
    }).join("");
    $$(".chip", $("#galChips")).forEach(function (c) { c.addEventListener("click", function () { cur = +c.getAttribute("data-k"); renderGallery(); }); });
    $$("#galMode button").forEach(function (b) { b.addEventListener("click", function () { if (b.disabled) return; mode = b.getAttribute("data-mode"); renderGallery(); }); });
    var start = EX.findIndex(function (e) { return e.id === "B_mathvista_100"; });
    cur = start < 0 ? 0 : start;
    renderGallery();
  }

  /* ---------------- results chart ---------------- */
  // Main table of the paper (SOLVE view). null = not run; "*" = not all items scored.
  var COLS = ["GSM8K", "MATH-500", "CRUXEval", "ChartQA", "MathVista", "MIRA", "MathVerse", "Maze 0–1t", "Maze 2+t", "ARC", "Queens", "Pool A", "Pool B", "Pool C"];
  var SOLVE = [
    ["FLUX.1 Kontext [dev]", "F1", [0, 0, 0, 0, 0, 0, 0, 54.0, 12.9, 0, 0, 0, 0, 11.7]],
    ["Qwen-Image-Edit-2511", "F2", [0, 0, 0, "0.0*", 0, 2.0, "0.0*", 65.5, 8.4, 0, 0, 0, "0.1*", 12.0]],
    ["BAGEL-7B-MoT, think off", "F3", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.5, 0, 0, 0, 0.2]],
    ["BAGEL-7B-MoT, think on", "F3", [0, 0, 0, 0, 0, 0, 0, 1.1, 0, 0.5, 0, 0, 0, 0.3]],
    ["HunyuanImage 3.0, think on", "F3", [20.0, 21.4, 6.0, 16.0, 20.0, 4.0, 13.0, 23.0, 37.1, 0, 0, 18.5, 13.1, 14.3]],
    ["Wan 2.2 I2V-A14B", "F1", [0, 0, 0, 0, 0, 0, 0, 80.0, 0, 0, 0, 0, 0, 8.0], "video"],
    ["VBVR-Wan2.2", "F1", [0, 0, 0, 0, 0, 0, 0, 0, 0, 3.2, 0, 0, 0, 1.0], "video"]
  ];
  // Appendix table: SOLVE vs DRAW on the same items (MathVerse: vision-dominant).
  var DCOLS = ["GSM8K", "MATH-500", "CRUXEval", "ChartQA", "MathVista", "MIRA", "MathVerse VD", "Maze", "ARC", "Queens"];
  var DRAW = [
    ["FLUX.1 Kontext [dev]", "F1", [0, 0, 0, 0, 0, 0, 0, 26.4, 0, 0], [89.3, 75.4, 21.0, 39.0, 61.0, 44.0, 16.3, 2.3, 0, 0]],
    ["Qwen-Image-Edit-2511", "F2", [0, 0, 0, "0.0*", 0, 2.0, 0, 27.2, 0, 0], [100.0, 96.0, 48.0, 99.0, 98.0, 97.0, 90.0, 7.9, 2.7, 0]],
    ["BAGEL-7B-MoT, think off", "F3", [0, 0, 0, 0, 0, 0, 0, 0, 0.5, 0], [92.7, 66.6, 18.0, 90.0, 98.0, 95.0, 74.3, "0.0*", 1.6, null]],
    ["HunyuanImage 3.0, think on", "F3", [20.0, 21.4, 6.0, 16.0, 20.0, 4.0, 15.7, 32.5, 0, 0], [100.0, 98.9, 82.0, 100.0, null, null, "100.0*", null, null, null]]
  ];
  var view = "solve", col = 11;
  function num(v) { return v == null ? null : parseFloat(v); }
  function fmt(v) { return v == null ? "–" : (typeof v === "string" ? v : v.toFixed(1)); }
  function renderChart() {
    var cols = view === "solve" ? COLS : DCOLS;
    if (col >= cols.length) col = 0;
    $("#chartCols").innerHTML = cols.map(function (c, k) { return '<button class="chip' + (k === col ? " on" : "") + '" data-k="' + k + '">' + c + "</button>"; }).join("");
    $$("#chartCols .chip").forEach(function (b) { b.addEventListener("click", function () { col = +b.getAttribute("data-k"); renderChart(); }); });
    var html = "";
    if (view === "solve") {
      SOLVE.forEach(function (r, k) {
        if (r[3] === "video" && SOLVE[k - 1][3] !== "video") html += '<div class="bar-sep">Video · last frame · 300-item subset</div>';
        var v = num(r[2][col]);
        html += '<div class="bar-row"><div class="bar-name">' + r[0] + ' <span class="fam-pill ' + r[1] + '">' + r[1] + '</span></div><div class="bar-track"><div class="bar-fill solve" data-w="' + v + '"></div></div><div class="bar-val">' + fmt(r[2][col]) + "</div></div>";
      });
      $("#chartFoot").textContent = "Accuracy in %, one seed. Pool averages are over items (Pool B counts each MathVerse version). Mazes are split by turns in the solution path: 0–1-turn paths run along the outer corridor. * not all items scored yet.";
    } else {
      html += '<div class="legend" style="margin:0 0 8px 234px"><span><i style="background:#6aa8ff"></i>SOLVE</span><span><i style="background:#b18cff"></i>DRAW (answer given)</span></div>';
      DRAW.forEach(function (r) {
        var s = num(r[2][col]), d = num(r[3][col]);
        html += '<div class="bar-row' + (d == null ? " na" : "") + '"><div class="bar-name">' + r[0] + ' <span class="fam-pill ' + r[1] + '">' + r[1] + '</span></div><div class="bar-track dual"><div class="bar-fill solve" data-w="' + s + '"></div>' +
          (d == null ? "" : '<div class="bar-fill draw" data-w="' + d + '"></div>') + '</div><div class="bar-val">' + fmt(r[2][col]) + "<small>" + fmt(r[3][col]) + "</small></div></div>";
      });
      $("#chartFoot").textContent = "Accuracy in %, same items in both views; MathVerse: vision-dominant version. BAGEL with thinking on was not run in DRAW. The maze DRAW prompt gives the route as letters, which models write into the maze rather than follow, so maze DRAW is not a drawing ceiling. * not all items run or scored; – not run.";
    }
    $("#bars").innerHTML = html;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      $$("#bars .bar-fill").forEach(function (b) { var w = +b.getAttribute("data-w"); b.style.width = (w > 0 ? Math.max(w, 0.6) : 0) + "%"; });
    }); });
  }
  if ($("#bars")) {
    $$("#chartView button").forEach(function (b) { b.addEventListener("click", function () {
      view = b.getAttribute("data-v"); col = view === "solve" ? 11 : 0;
      $$("#chartView button").forEach(function (x) { x.classList.toggle("on", x === b); });
      renderChart();
    }); });
    renderChart();
    // full table
    var best = COLS.map(function (_, c) { return Math.max.apply(null, SOLVE.slice(0, 5).map(function (r) { return num(r[2][c]); })); });
    $("#fullTable").innerHTML = "<thead><tr><th>Model</th><th>Fam.</th>" + COLS.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
      SOLVE.map(function (r, k) {
        var pre = (r[3] === "video" && SOLVE[k - 1][3] !== "video") ? '<tr class="grp"><td colspan="16">Video, last frame</td></tr>' : "";
        return pre + "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td>" + r[2].map(function (v, c) {
          return '<td class="' + (r[3] !== "video" && best[c] > 0 && num(v) === best[c] ? "best" : "") + '">' + fmt(v) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody>";
  }

  /* ---------------- maze turn split ---------------- */
  var TURN = {
    easy: [["FLUX.1 Kontext", "F1", 54.0, "54.0%"], ["Qwen-Image-Edit", "F2", 65.5, "65.5%"], ["BAGEL · think on", "F3", 1.1, "1.1%"], ["HunyuanImage 3.0", "F3", 23.0, "23.0%"], ["Wan 2.2 (video)", "F1", 80.0, "8 of 10"]],
    hard: [["FLUX.1 Kontext", "F1", 12.9, "12.9%"], ["Qwen-Image-Edit", "F2", 8.4, "8.4%"], ["BAGEL · think on", "F3", 0, "0.0%"], ["HunyuanImage 3.0", "F3", 37.1, "37.1%"], ["Wan 2.2 (video)", "F1", 0, "0 of 34"]]
  };
  var FAMC = { F1: "linear-gradient(90deg,#3b82f6,#6aa8ff)", F2: "linear-gradient(90deg,#8b5cf6,#b18cff)", F3: "linear-gradient(90deg,#f97316,#ff9a7a)" };
  var tb = $("#turnBars");
  function renderTurns(k) {
    tb.innerHTML = TURN[k].map(function (r) {
      return '<div class="tb-row"><span>' + r[0] + '</span><div class="tb-track"><div class="tb-fill" data-w="' + r[2] + '" style="background:' + FAMC[r[1]] + '"></div></div><span class="tb-val">' + r[3] + "</span></div>";
    }).join("") + '<p class="tb-note">SOLVE accuracy on mazes, split by turns in the solution path. Wan 2.2 runs on the 300-item subset (10 and 34 mazes).</p>';
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      $$(".tb-fill", tb).forEach(function (b) { b.style.width = Math.max(+b.getAttribute("data-w"), 0) + "%"; });
    }); });
  }
  if (tb) {
    $$("#turnSeg button").forEach(function (b) { b.addEventListener("click", function () {
      $$("#turnSeg button").forEach(function (x) { x.classList.toggle("on", x === b); });
      renderTurns(b.getAttribute("data-t"));
    }); });
    renderTurns("easy");
  }

  /* ---------------- bibtex ---------------- */
  var cb = $("#copyBib");
  if (cb) cb.addEventListener("click", function () {
    var txt = $("#bibText").textContent;
    var done = function () { cb.textContent = "Copied"; cb.classList.add("done"); setTimeout(function () { cb.textContent = "Copy"; cb.classList.remove("done"); }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done();
  });
})();
