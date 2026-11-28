/**
 * 站点通用逻辑 — "Editions" 版
 * 主题切换、导航/页脚、封面渲染、canvas 星图、各章节与子页渲染。
 * 依赖：content.js 先于本文件加载。零依赖、无网络请求，file:// 可运行。
 */
(function () {
  "use strict";

  var D = window.SITE_DATA || {};
  var S = D.site || {};

  /* ---------- helpers ---------- */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function isTodo(v) { return typeof v === "string" && /^TODO/.test(v); }
  function t(v, block) {
    if (v == null || v === "") return "";
    var s = String(v);
    if (isTodo(s)) {
      var label = s.replace(/^TODO\s*/, "") || "待填写";
      return '<span class="is-todo' + (block ? " is-block" : "") +
             '" title="待填写：' + esc(s) + '">' + esc(label) + "</span>";
    }
    return esc(s);
  }
  function safeUrl(u) {
    if (typeof u !== "string") return null;
    var s = u.trim();
    if (!s || isTodo(s)) return null;
    if (/^(https?:\/\/|mailto:)/i.test(s)) return esc(s);
    if (/^[\w./-]+\.(html?|pdf|png|jpe?g|svg|webp)$/i.test(s)) return esc(s);
    return null;
  }
  function anchor(href, label, cls) {
    var url = safeUrl(href);
    if (!url) return '<span class="' + (cls || "") + '">' + t(label) + "</span>";
    var ext = /^https?:\/\//i.test(url);
    return '<a class="' + (cls || "") + '" href="' + url + '"' +
           (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + t(label) + "</a>";
  }
  function tagsHtml(list, lime) {
    if (!Array.isArray(list) || !list.length) return "";
    return list.map(function (x) {
      return '<span class="tag' + (lime ? " tag--lime" : "") + '">' + t(x) + "</span>";
    }).join("");
  }
  function el(id) { return document.getElementById(id); }
  function set(id, html) { var n = el(id); if (n) n.innerHTML = html; }
  function list(a) { return Array.isArray(a) ? a : []; }
  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- theme ---------- */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function initTheme() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-theme-toggle]");
      if (!btn) return;
      var next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("site-theme", next); } catch (err) {}
    });
  }

  var THEME_BTN =
    '<button class="theme-toggle" type="button" data-theme-toggle aria-label="切换深浅主题" title="切换深浅主题">' +
      '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
      '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
    "</button>";

  /* ---------- chapter registry ---------- */
  var CHAPTERS = [
    { key: "projects", n: "01", en: "PROJECTS", zh: "做过的事",   c: "pink",   href: "projects.html", hash: "#projects" },
    { key: "notes",    n: "02", en: "NOTES",    zh: "写下来的",   c: "green",  href: "notes.html",    hash: "#notes" },
    { key: "stack",    n: "03", en: "STACK",    zh: "技术栈",     c: "orange", href: "about.html#stack", hash: "#stack" },
    { key: "roadmap",  n: "04", en: "ROADMAP",  zh: "学习路线",   c: "purple", href: "about.html#roadmap", hash: "#roadmap" },
    { key: "about",    n: "05", en: "ABOUT",    zh: "关于我",     c: "slate",  href: "about.html",    hash: "#about" }
  ];

  /* ---------- nav & footer ---------- */
  function renderNav(page) {
    var onHome = page === "home";
    var links = onHome
      ? CHAPTERS.map(function (c) {
          return '<a class="topnav__link" href="' + c.hash + '">' + c.en + "</a>";
        }).join("")
      : '<a class="topnav__link" href="index.html">INDEX</a>' +
        CHAPTERS.map(function (c) {
          var cur = (c.key === "stack" || c.key === "roadmap") ? "about"
                  : (c.key === page ? page : null);
          var act = cur === page ? ' aria-current="page"' : "";
          return '<a class="topnav__link" href="' + c.href + '"' + act + ">" + c.en + "</a>";
        }).join("");
    var name = (S.name && !isTodo(S.name)) ? S.name : "PERSONAL SITE";
    var issue = "FALL '26";
    set("nav",
      '<header class="topnav"><div class="topnav__inner">' +
        '<a class="topnav__brand" href="index.html">' +
          '<span class="wordmark">' + t(name) + "</span><b>|</b><span>" + issue + "</span>" +
        "</a>" +
        '<div class="topnav__links">' + links + THEME_BTN + "</div>" +
      "</div></header>");
  }

  function renderFooter() {
    var links = list(D.links).map(function (l) { return anchor(l.url, l.label, ""); })
      .filter(Boolean).join("");
    var year = new Date().getFullYear();
    var since = S.since && !isTodo(String(S.since)) ? S.since : year;
    set("footer",
      '<footer class="footer"><div class="container footer__inner">' +
        "<div>" +
          '<div class="footer__note">' + t((D.footer || {}).note) + "</div>" +
          '<div class="footer__links">' + links + "</div>" +
        "</div>" +
        '<div class="footer__meta">' +
          esc((S.name && !isTodo(S.name)) ? S.name : "Personal Site") + " &copy; " + esc(since) + (year !== since ? "-" + year : "") +
          "<br>STATIC / NO BUILD / NO DEPENDENCIES" +
        "</div>" +
      "</div></footer>");
  }

  /* ---------- fragments ---------- */
  function projectCard(p, compact) {
    var links = list(p.links).map(function (l) {
      return anchor(l.url, (t(l.label) || "LINK") + " ↗", "text-link");
    }).join("");
    var cover = safeUrl(p.cover)
      ? '<img class="cover-img" src="' + safeUrl(p.cover) + '" alt="' + t(p.name) + '">' : "";
    return '<article class="ecard' + (links ? " ecard--link" : "") + '">' +
      cover +
      '<div class="ecard__top"><h3 class="ecard__title">' + t(p.name) + "</h3>" +
        '<span class="ecard__meta">' + t(p.period) + "</span></div>" +
      '<p class="ecard__summary">' + t(p.summary) + "</p>" +
      (compact ? "" : '<p class="ecard__detail">' + t(p.detail) + "</p>") +
      (compact ? "" :
        "<dl>" +
          '<div class="ecard__row"><dt>ROLE</dt><dd>' + t(p.role) + "</dd></div>" +
          '<div class="ecard__row"><dt>OUT</dt><dd>' + t(p.highlight) + "</dd></div>" +
        "</dl>") +
      '<div class="ecard__bottom">' + tagsHtml(p.tags) + links + "</div>" +
    "</article>";
  }

  function noteRow(n) {
    var url = safeUrl(n.url);
    var title = url
      ? '<a class="note__title" href="' + url + '"' + (/^https?:/.test(url) ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + t(n.title) + "</a>"
      : '<h3 class="note__title">' + t(n.title) + "</h3>";
    return '<article class="note">' +
      '<div class="note__date">' + t(n.date) + "</div>" +
      "<div>" + title +
        '<p class="note__summary">' + t(n.summary) + "</p>" +
        '<div class="ecard__bottom">' + tagsHtml(n.tags) + "</div>" +
      "</div>" +
      '<div class="note__side"><span class="tag tag--lime">' + t(n.category) + "</span></div>" +
    "</article>";
  }

  function skillsHtml() {
    var groups = list(D.skills);
    if (!groups.length) return '<div class="empty">暂无技能数据</div>';
    return groups.map(function (g) {
      return '<div class="skill-group">' +
        '<div class="skill-group__name">' + t(g.group) + "</div>" +
        '<div class="skill-group__items">' + tagsHtml(g.items) + "</div>" +
      "</div>";
    }).join("");
  }

  function timelineHtml() {
    var items = list(D.roadmap);
    if (!items.length) return '<div class="empty">暂无路线数据</div>';
    var labels = { done: "DONE", now: "NOW", next: "NEXT" };
    return '<div class="timeline">' + items.map(function (i) {
      var state = labels[i.state] ? i.state : "next";
      return '<div class="tl-item" data-state="' + state + '">' +
        '<div class="tl-item__time">' + t(i.time) + "</div>" +
        '<h3 class="tl-item__title">' + t(i.title) + '<span class="tl-state">' + labels[state] + "</span></h3>" +
        '<p class="tl-item__detail">' + t(i.detail) + "</p>" +
      "</div>";
    }).join("") + "</div>";
  }

  function factsHtml() {
    return list((D.about || {}).facts).map(function (f) {
      return '<div class="fact"><dt>' + t(f.key) + "</dt><dd>" + t(f.value) + "</dd></div>";
    }).join("");
  }
  function proseHtml() {
    return list((D.about || {}).paragraphs)
      .map(function (p) { return "<p>" + t(p) + "</p>"; }).join("");
  }

  /* ---------- section sidebar (Editions .desktop-navigation) ----------
     源码实证：--nav-row-start 错峰 + --hero-menu(0→1, scroll-driven) 经
     smoothstep 逐行淡入；hover / aria-current=location 触发下划线与
     圆点空心→实心；弧网流动光点由 wire-pulse 提供。 */
  var SECTION_COLORS = {
    pink: "#ff7ab8", green: "#7ce0a8", orange: "#ff9a63",
    purple: "#c58bff", slate: "#d8d8d8"
  };

  /* ---------- 丝线（原站 wire-pulse / tether 结构，逐字复刻） ----------
     fall2026.html @32136 (mobile-navigation) 与 @133619 (content-rail-wire)：
     每条曲线一个 <g> = linearGradient + tether path + 2 组 wire-pulse-group，
     每组 6 段，stroke-opacity .16 → .0266；全部 path 的 d 初始为 "M0 0"，
     真实坐标由 initCoverWires() 用 getBoundingClientRect() 运行时写入。
     旧实现把弧线 d 写死在字符串里、只有 3 条 pulse，属于「壳子」。 */
  var PULSE_OPACITY = [
    0.16, 0.13333333333333336, 0.1066666666666667,
    0.08000000000000002, 0.05333333333333335, 0.026666666666666665
  ];

  function wirePulseGroup(index) {
    var seg = "";
    for (var s = 0; s < 6; s++) {
      seg += '<path class="wire-pulse" d="M0 0" pathLength="100" fill="none"' +
             ' vector-effect="non-scaling-stroke" stroke="currentColor"' +
             ' stroke-opacity="' + PULSE_OPACITY[s] + '"' +
             ' style="--wire-pulse-segment:' + s + '"></path>';
    }
    return '<g class="wire-pulse-group" style="--wire-pulse-index:' + index + '">' +
           seg + "</g>";
  }

  function wireUnitHtml(kind, idx) {
    var body = "";
    if (kind === "branch") {
      var gid = "wire-grad-" + idx;
      body = '<defs><linearGradient gradientUnits="userSpaceOnUse" id="' + gid +
             '" x1="0" y1="0" x2="0" y2="0">' +
               '<stop offset="0" stop-color="currentColor" stop-opacity="0.2"/>' +
               '<stop offset="0.5" stop-color="currentColor" stop-opacity="0.04"/>' +
               '<stop offset="1" stop-color="currentColor" stop-opacity="0.17"/>' +
             "</linearGradient></defs>" +
             '<path class="wire-tether" d="M0 0" pathLength="1" fill="none"' +
             ' stroke="url(#' + gid + ')" stroke-width="0.75"' +
             ' vector-effect="non-scaling-stroke"/>';
    } else if (kind === "arc") {
      body = '<path class="wire-arc" d="M0 0" fill="none" vector-effect="non-scaling-stroke"/>';
    } else {
      body = '<path class="wire-guide" d="M0 0" fill="none" vector-effect="non-scaling-stroke"/>';
    }
    var flows = '<g class="wire-flows mobile-navigation-pulses">' +
                  wirePulseGroup(0) + wirePulseGroup(0.618) +
                "</g>";
    return '<g class="wire-unit wire-unit--' + kind + '" data-kind="' + kind +
           '" data-idx="' + idx + '">' + body + flows + "</g>";
  }

  function coverWiresHtml() {
    var n = CHAPTERS.length, i, out = "";
    for (i = 0; i < 8; i++) out += wireUnitHtml("arc", i);      /* 同心弧网格 */
    for (i = 0; i < n; i++) out += wireUnitHtml("branch", i);   /* 扇形发散分支 */
    for (i = 0; i < n; i++) out += wireUnitHtml("guide", i);    /* 每行水平引导线 */
    return '<svg preserveAspectRatio="none" aria-hidden="true">' + out + "</svg>";
  }

  function gsnWiresHtml() {
    var n = CHAPTERS.length, out = "";
    for (var i = 0; i < n; i++) out += wireUnitHtml("guide", i);
    return '<div class="gsn__wires" aria-hidden="true">' +
             '<svg preserveAspectRatio="none">' + out + "</svg></div>";
  }

  function sidenavHtml() {
    var n = CHAPTERS.length;
    var items = CHAPTERS.map(function (c, i) {
      var k = Math.sqrt(1 - Math.pow(i / (n - 1), 2));
      var guide = (420 - 80 * i) + "%";
      var start = (0.11 * i).toFixed(2);
      return '<li class="sidenav__item" style="--nav-row-start:' + start +
             ';--k:' + k.toFixed(4) + ';--guide:' + guide + '">' +
        '<a class="sidenav__link" data-idx="' + i + '" data-c="' + c.c +
        '" href="' + c.hash + '">' +
          '<span class="sidenav__label">' + c.zh + "</span>" +
          '<span class="sidenav__dot" aria-hidden="true"></span>' +
        "</a></li>";
    }).join("");
    return '<ol class="sidenav__list">' + items + "</ol>";
  }

  /* 当前章节色同步给两套丝线层 */
  function syncWireAccent(idx, color) {
    var hosts = [el("cover-wires"), el("global-sidenav")], h, i;
    for (i = 0; i < hosts.length; i++) {
      h = hosts[i];
      if (!h) continue;
      if (h.style && h.style.setProperty) h.style.setProperty("--wire-accent", color);
      if (!h.querySelectorAll) continue;
      h.querySelectorAll(".wire-unit.is-active").forEach(function (u) {
        if (u.classList) u.classList.remove("is-active");
      });
      var kind = h.id === "global-sidenav" ? "guide" : "branch";
      var u = h.querySelector('.wire-unit--' + kind + '[data-idx="' + idx + '"]');
      if (u && u.classList) u.classList.add("is-active");
    }
  }

  /* 按真实像素计算每条 path 的 d（原站 d="M0 0" 只是占位） */
  function initCoverWires() {
    var host = el("cover-wires");
    if (!host) return;
    host.innerHTML = coverWiresHtml();
    var svg = host.querySelector("svg");
    if (!svg || !svg.querySelectorAll) return;
    var units = svg.querySelectorAll(".wire-unit");
    var cover = el("top");
    var n = CHAPTERS.length;

    function layout() {
      if (!cover || !cover.getBoundingClientRect) return;
      var cr = cover.getBoundingClientRect();
      var W = cr.width, H = cr.height;
      if (!W || !H) return;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      var dotEls = document.querySelectorAll(".sidenav__dot");
      var pts = [];
      for (var i = 0; i < dotEls.length; i++) {
        if (!dotEls[i].getBoundingClientRect) continue;
        var r = dotEls[i].getBoundingClientRect();
        pts.push({ x: r.left + r.width / 2 - cr.left,
                   y: r.top + r.height / 2 - cr.top });
      }
      if (!pts.length) return;
      var x0 = pts[0].x, y0 = pts[0].y;
      var reach = Math.max(140, W - x0 - 28);
      var rowStep = Math.max(30, (H - y0 - 40) / n);

      for (var u = 0; u < units.length; u++) {
        var unit = units[u];
        var kind = unit.getAttribute("data-kind");
        var idx = parseInt(unit.getAttribute("data-idx"), 10) || 0;
        var d = "", gx = x0 + reach, gy = y0;
        if (kind === "arc") {
          var R = reach * (0.28 + 0.095 * idx);
          d = "M" + (x0 + R).toFixed(1) + " " + y0.toFixed(1) +
              " A" + R.toFixed(1) + " " + R.toFixed(1) + " 0 0 1 " +
              x0.toFixed(1) + " " + (y0 + R).toFixed(1);
          gx = x0 + R; gy = y0 + R * 0.6;
        } else if (kind === "branch") {
          var tx = x0 + reach * (0.42 + 0.13 * idx);
          var ty = y0 + 24 + idx * rowStep;
          d = "M" + x0.toFixed(1) + " " + y0.toFixed(1) +
              " C" + (x0 + (tx - x0) * 0.58).toFixed(1) + " " + y0.toFixed(1) +
              " " + (tx - (tx - x0) * 0.3).toFixed(1) + " " + ty.toFixed(1) +
              " " + tx.toFixed(1) + " " + ty.toFixed(1);
          gx = tx; gy = ty;
        } else {
          var p = pts[idx] || pts[0];
          var len = reach * (0.28 + 0.095 * idx);
          d = "M" + p.x.toFixed(1) + " " + p.y.toFixed(1) +
              " L" + (p.x + len).toFixed(1) + " " + p.y.toFixed(1);
        }
        var paths = unit.querySelectorAll("path");
        for (var q = 0; q < paths.length; q++) paths[q].setAttribute("d", d);
        var grad = unit.querySelector("linearGradient");
        if (grad) {
          grad.setAttribute("x1", x0.toFixed(1)); grad.setAttribute("y1", y0.toFixed(1));
          grad.setAttribute("x2", gx.toFixed(1)); grad.setAttribute("y2", gy.toFixed(1));
        }
      }
    }

    layout();
    var timer = null;
    function relayout() { clearTimeout(timer); timer = setTimeout(layout, 120); }
    if (window.addEventListener) window.addEventListener("resize", relayout, { passive: true });
    if ("ResizeObserver" in window) {
      try { new ResizeObserver(layout).observe(host); } catch (e) {}
    }
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      try { document.fonts.ready.then(layout); } catch (e) {}
    }
    if (window.requestAnimationFrame) window.requestAnimationFrame(layout);
  }

  function initSidenav() {
    var nav = el("cover-toc");
    if (!nav) return;
    var currentIdx = null;

    function setVar(k, v) {
      if (nav.style && nav.style.setProperty) nav.style.setProperty(k, v);
      else if (nav.style) nav.style[k] = v;
    }
    function setActive(idx, on) {
      if (idx == null) return;
      var w = el("cover-wires");
      if (!w || !w.querySelector) return;
      var u = w.querySelector('.wire-unit--branch[data-idx="' + idx + '"]');
      if (u && u.classList) u.classList.toggle("is-active", on);
    }
    function clearArcs() {
      var w = el("cover-wires");
      if (!w || !w.querySelectorAll) return;
      w.querySelectorAll(".wire-unit.is-active").forEach(function (u) {
        if (u.classList) u.classList.remove("is-active");
      });
    }
    function onEnter(e) {
      var a = e.target.closest && e.target.closest(".sidenav__link");
      if (a) setActive(a.getAttribute("data-idx"), true);
    }
    function onLeave(e) {
      var a = e.target.closest && e.target.closest(".sidenav__link");
      if (a) {
        var i = a.getAttribute("data-idx");
        setActive(i, i === currentIdx);
      }
    }
    if (nav.addEventListener) {
      nav.addEventListener("mouseover", onEnter);
      nav.addEventListener("mouseout", onLeave);
      nav.addEventListener("focusin", onEnter);
      nav.addEventListener("focusout", onLeave);
    }

    var btn = el("arc-toggle");
    if (btn && btn.addEventListener) {
      btn.addEventListener("click", function () {
        var hidden = nav.classList.toggle("is-hidden");
        var w = el("cover-wires");
        if (w && w.classList) w.classList.toggle("is-hidden", hidden);
        btn.setAttribute("aria-pressed", hidden ? "false" : "true");
      });
    }

    /* 逐行淡入由 CSS @keyframes nav-intro 动画 @property --nav-progress 驱动，
       机制同源原站 hero-menu，不依赖 rAF 帧循环；章节色与当前项由下方 IO 联动。 */

    /* 当前章节高亮 + 章节强调色联动 */
    if ("IntersectionObserver" in window && nav.querySelectorAll) {
      var links = nav.querySelectorAll(".sidenav__link");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var a = nav.querySelector('.sidenav__link[href="#' + en.target.id + '"]');
          if (!a) return;
          links.forEach(function (l) { l.removeAttribute("aria-current"); });
          a.setAttribute("aria-current", "location");
          currentIdx = a.getAttribute("data-idx");
          var color = SECTION_COLORS[a.getAttribute("data-c")] || "#ffffff";
          setVar("--sidenav-accent", color);
          syncWireAccent(currentIdx, color);

          /* 同一章节侦测结果同步给全站固定侧栏 */
          var g = el("global-sidenav");
          if (g && g.querySelectorAll) {
            g.querySelectorAll(".gsn__link").forEach(function (l) {
              l.removeAttribute("aria-current");
            });
            var ga = g.querySelector('.gsn__link[href="#' + en.target.id + '"]');
            if (ga) ga.setAttribute("aria-current", "location");
            if (g.style && g.style.setProperty) g.style.setProperty("--gsn-accent", color);
          }
        });
      }, { rootMargin: "-35% 0px -55% 0px" });
      document.querySelectorAll(".ed-section").forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- global fixed section sidebar (Editions .desktop-navigation) ----------
     与封面 .sidenav 并存、各司其职：封面内那套对应 hero-nav（弧线目录），
     这一套对应 desktop-navigation（position:fixed，滚过 hero 后全站常驻）。
     原站首屏隐藏、由 --hero-menu scroll timeline 逐行淡入；此处以滚动
     位移驱动显隐，语义一致且不依赖 CSS scroll-timeline 兼容性。 */
  function globalSidenavHtml() {
    var items = CHAPTERS.map(function (c, i) {
      return '<li class="gsn__item">' +
        '<a class="gsn__link" data-idx="' + i + '" data-c="' + c.c +
        '" href="' + c.hash + '">' +
          '<span class="gsn__label">' + c.zh + "</span>" +
          '<span class="gsn__dot" aria-hidden="true"></span>' +
        "</a></li>";
    }).join("");
    return gsnWiresHtml() +
           '<nav aria-label="Sections">' +
             '<div class="gsn__cap">SECTIONS / ' +
               String(CHAPTERS.length).padStart(2, "0") + "</div>" +
             '<ol class="gsn__list">' + items + "</ol>" +
           "</nav>";
  }

  function renderGlobalSidenav() {
    /* 容器只存在于 index.html；子页缺元素时 set() 安全 no-op */
    set("global-sidenav", globalSidenavHtml());
  }

  function initGlobalSidenav() {
    var g = el("global-sidenav");
    if (!g || !g.classList) return;
    var cover = el("top");
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var h = (cover && cover.getBoundingClientRect)
        ? cover.getBoundingClientRect().height
        : (window.innerHeight || 800);
      /* 滚过封面约 45% 开始淡入，之后全站常驻 */
      g.classList.toggle("is-visible", y > h * 0.45);
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      if (window.requestAnimationFrame) window.requestAnimationFrame(update);
      else update();
    }
    if (window.addEventListener) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }
    update();
  }

  /* 全站侧栏丝线同样按真实像素计算 d（与封面共用 wire-pulse 结构） */
  function initGlobalWires() {
    var g = el("global-sidenav");
    if (!g || !g.querySelector) return;
    var wrap = g.querySelector(".gsn__wires");
    if (!wrap) return;
    var svg = wrap.querySelector("svg");
    if (!svg || !svg.querySelectorAll) return;
    var units = wrap.querySelectorAll(".wire-unit");

    function layout() {
      if (!g.getBoundingClientRect) return;
      var gr = g.getBoundingClientRect();
      /* 窄屏时 .global-sidenav 被 display:none，rect 为 0；用兜底尺寸仍把 d 算好，
         避免窗口放大后丝线停在占位 "M0 0" */
      var W = (gr.width || 180) + 240, H = gr.height || 260;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      var dots = g.querySelectorAll(".gsn__dot");
      for (var i = 0; i < units.length; i++) {
        var u = units[i];
        var idx = parseInt(u.getAttribute("data-idx"), 10) || 0;
        var p = { x: gr.width - 20, y: 60 + idx * 38 };
        if (dots[idx] && dots[idx].getBoundingClientRect) {
          var r = dots[idx].getBoundingClientRect();
          p = { x: r.left + r.width / 2 - gr.left,
                y: r.top + r.height / 2 - gr.top };
        }
        var tx = W - 24, ty = p.y + 18 + idx * 12;
        var d = "M" + p.x.toFixed(1) + " " + p.y.toFixed(1) +
                " C" + (p.x + (tx - p.x) * 0.5).toFixed(1) + " " + p.y.toFixed(1) +
                " " + (tx - (tx - p.x) * 0.35).toFixed(1) + " " + ty.toFixed(1) +
                " " + tx.toFixed(1) + " " + ty.toFixed(1);
        var paths = u.querySelectorAll("path");
        for (var q = 0; q < paths.length; q++) paths[q].setAttribute("d", d);
      }
    }

    layout();
    if (window.addEventListener) {
      window.addEventListener("resize", function () { layout(); }, { passive: true });
    }
    if (window.requestAnimationFrame) window.requestAnimationFrame(layout);
  }

  /* ---------- cover ---------- */
  function renderCover() {
    var h = D.hero || {};
    set("cover-name", t(S.name || "PERSONAL SITE"));
    set("cover-eyebrow", t(h.eyebrow));
    set("cover-headline", t(h.headline));
    set("cover-sub", t(h.subline));
    set("cover-actions",
      anchor((h.primary || {}).href, (h.primary || {}).label, "btn btn--solid") +
      anchor((h.secondary || {}).href, (h.secondary || {}).label, "btn"));

    set("cover-toc", sidenavHtml());
    initSidenav();
    initCoverWires();

    /* 数据卡：可用状态 + 事实前两条，无编造，全部来自 content.js */
    var cards = [];
    if (S.availability) {
      cards.push('<div class="factcard"><p class="factcard__text">' + t(S.availability) + "</p>" +
        '<div class="factcard__meta"><dt>STATUS</dt><dd>' + esc(S.initials || "--") + "</dd></div></div>");
    }
    list((D.about || {}).facts).slice(0, 2).forEach(function (f) {
      cards.push('<div class="factcard"><p class="factcard__text">' + t(f.value) + "</p>" +
        '<div class="factcard__meta"><dt>' + t(f.key) + "</dt><dd>NOW</dd></div></div>");
    });
    set("cover-cards", cards.join(""));

    initStarfield();
  }

  /* ---------- starfield canvas ---------- */
  function initStarfield() {
    var canvas = el("cover-canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var nodes = [];
    var dots = [];

    var labels = CHAPTERS.map(function (c, i) {
      var n = { projects: list(D.projects).length, notes: list(D.notes).length,
                stack: list(D.skills).length, roadmap: list(D.roadmap).length,
                about: list(D.links).length }[c.key] || 0;
      return { t: c.en, n: n, hub: i < 3 };
    }).concat(list(D.links).slice(0, 3).map(function (l) {
      return { t: l.label, n: null };
    }));

    function build() {
      var r = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, r.width * dpr);
      canvas.height = Math.max(1, r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var W = r.width, H = r.height;
      nodes = labels.slice(0, 12).map(function (l, i) {
        var ang = (i / Math.max(1, labels.length)) * Math.PI * 2 + 0.6;
        var rad = Math.min(W, H) * (0.18 + 0.24 * ((i * 7919) % 100) / 100);
        return {
          x: W * 0.5 + Math.cos(ang) * rad,
          y: H * 0.5 + Math.sin(ang) * rad * 0.82,
          label: l.t, count: l.n, hub: l.hub,
          phase: (i * 1.7) % (Math.PI * 2),
          amp: 6 + ((i * 37) % 9)
        };
      });
      dots = [];
      for (var i = 0; i < 46; i++) {
        dots.push({
          x: Math.random() * W, y: Math.random() * H,
          r: Math.random() * 1.6 + 0.6,
          phase: Math.random() * Math.PI * 2, amp: 3 + Math.random() * 6
        });
      }
    }

    function draw(time) {
      var r = canvas.getBoundingClientRect();
      var W = r.width, H = r.height;
      var ts = time / 1000 || 0;
      ctx.clearRect(0, 0, W, H);
      var j, p;
      function pos(n) {
        return { x: n.x + Math.sin(ts * 0.5 + n.phase) * n.amp,
                 y: n.y + Math.cos(ts * 0.42 + n.phase) * n.amp };
      }
      /* links from center */
      var cx = W * 0.5, cy = H * 0.5;
      ctx.lineWidth = 1;
      for (j = 0; j < nodes.length; j++) {
        p = pos(nodes[j]);
        ctx.strokeStyle = "rgba(115,155,255," + (0.16 + 0.1 * Math.sin(ts + j)) + ")";
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      /* neighbour links */
      for (j = 0; j < nodes.length; j++) {
        for (var k = j + 1; k < nodes.length; k++) {
          var a = pos(nodes[j]), b = pos(nodes[k]);
          var d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < Math.min(W, H) * 0.24) {
            ctx.strokeStyle = "rgba(73,241,144," + (0.10 * (1 - d / (Math.min(W, H) * 0.24))).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      /* dots */
      ctx.fillStyle = "rgba(244,244,244,0.5)";
      for (j = 0; j < dots.length; j++) {
        var dpos = { x: dots[j].x + Math.sin(ts * 0.6 + dots[j].phase) * dots[j].amp,
                     y: dots[j].y + Math.cos(ts * 0.5 + dots[j].phase) * dots[j].amp };
        ctx.beginPath(); ctx.arc(dpos.x, dpos.y, dots[j].r, 0, Math.PI * 2); ctx.fill();
      }
      /* center */
      ctx.fillStyle = "#49f190";
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      /* labeled nodes */
      ctx.font = "500 11px ui-monospace, Consolas, monospace";
      for (j = 0; j < nodes.length; j++) {
        p = pos(nodes[j]);
        ctx.fillStyle = nodes[j].hub ? "#49f190" : "#739bff";
        var s = nodes[j].hub ? 6 : 4;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
        ctx.fillStyle = "rgba(244,244,244,0.92)";
        ctx.fillText(nodes[j].label, p.x + 9, p.y + 3);
        if (nodes[j].count != null) {
          ctx.fillStyle = "rgba(244,244,244,0.5)";
          ctx.fillText(String(nodes[j].count), p.x + 9 + ctx.measureText(nodes[j].label).width + 5, p.y + 3);
        }
      }
    }

    function loop(time) { draw(time); requestAnimationFrame(loop); }

    build();
    if (reducedMotion()) {
      draw(0);
    } else {
      requestAnimationFrame(loop);
      var rt = null;
      window.addEventListener("resize", function () {
        clearTimeout(rt);
        rt = setTimeout(function () { build(); if (reducedMotion()) draw(0); }, 180);
      });
    }
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    if (!("IntersectionObserver" in window) || reducedMotion()) {
      document.querySelectorAll(".reveal").forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (n) { io.observe(n); });
  }

  /* ---------- page renderers ---------- */
  var R = {};

  R.home = function () {
    renderCover();
    var sec = {};
    CHAPTERS.forEach(function (c) { sec[c.key] = c; });

    function head(key, extra) {
      var c = sec[key];
      var count = "";
      if (key === "projects") count = list(D.projects).length;
      if (key === "notes") count = list(D.notes).length;
      return '<span class="ed-index">' + c.n + " / " + c.en + "</span>" +
        '<h2 class="ed-title">' + c.zh + "</h2>" +
        (extra || "") +
        (count ? '<p class="ed-sub"><span class="ed-count">' + String(count).padStart(2, "0") + " ITEMS</span></p>" : "");
    }

    set("head-projects", head("projects"));
    set("head-notes", head("notes"));
    set("head-stack", head("stack"));
    set("head-roadmap", head("roadmap"));
    set("head-about", head("about"));

    var featured = list(D.projects).filter(function (p) { return p.featured; });
    if (!featured.length) featured = list(D.projects).slice(0, 2);
    set("home-projects", featured.slice(0, 2).map(function (p) { return projectCard(p, true); }).join("")
      || '<div class="empty">暂无项目数据</div>');

    set("home-notes", list(D.notes).slice(0, 3).map(noteRow).join("")
      || '<div class="empty">暂无笔记数据</div>');
    set("home-skills", skillsHtml());
    set("home-roadmap", timelineHtml());
    set("home-about", proseHtml());
    set("home-facts", factsHtml());

    set("link-projects", anchor(sec.projects.href, "全部项目 →", "btn"));
    set("link-notes", anchor(sec.notes.href, "全部笔记 →", "btn"));
    set("link-about", anchor(sec.about.href, "了解更多 →", "btn btn--solid"));

    var chips = list(D.links).map(function (l) {
      return anchor(l.url, l.label, "chip-link");
    }).join("");
    var email = (S.email && !isTodo(S.email) && /^[^@\s]+@[^@\s]+$/.test(S.email))
      ? '<a class="chip-link" href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>"
      : "";
    set("home-links", chips + email);
  };

  R.projects = function () {
    var all = list(D.projects);
    set("page-count", String(all.length).padStart(2, "0"));
    set("project-grid", all.map(function (p) { return projectCard(p, false); }).join("")
      || '<div class="empty">暂无项目数据</div>');

    var tagSet = [];
    all.forEach(function (p) {
      list(p.tags).forEach(function (x) {
        if (!isTodo(x) && tagSet.indexOf(x) === -1) tagSet.push(x);
      });
    });
    set("project-filters", ['<button class="filter is-active" type="button" data-filter="*">全部</button>']
      .concat(tagSet.map(function (x) {
        return '<button class="filter" type="button" data-filter="' + esc(x) + '">' + esc(x) + "</button>";
      })).join(""));

    var wrap = el("project-grid");
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-filter]");
      if (!btn || !wrap) return;
      var f = btn.getAttribute("data-filter");
      document.querySelectorAll("[data-filter]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      Array.prototype.forEach.call(wrap.children, function (card, i) {
        var tags = list(all[i] && all[i].tags);
        card.style.display = (f === "*" || tags.indexOf(f) !== -1) ? "" : "none";
      });
    });
  };

  R.notes = function () {
    var all = list(D.notes);
    set("page-count", String(all.length).padStart(2, "0"));
    set("note-list", all.map(noteRow).join("") || '<div class="empty">暂无笔记数据</div>');
  };

  R.about = function () {
    set("about-prose", proseHtml());
    set("about-facts", factsHtml());
    set("about-skills", skillsHtml());
    set("about-roadmap", timelineHtml());
    var chips = list(D.links).map(function (l) {
      return anchor(l.url, l.label, "chip-link");
    }).join("");
    set("about-links", chips);
    set("about-email", (S.email && !isTodo(S.email) && /^[^@\s]+@[^@\s]+$/.test(S.email))
      ? '<a class="text-link" href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>"
      : t(S.email));
  };

  /* ---------- boot ---------- */
  window.addEventListener("DOMContentLoaded", function () {
    var page = document.body.getAttribute("data-page") || "home";
    renderNav(page);
    renderFooter();
    initTheme();
    renderGlobalSidenav();
    if (typeof R[page] === "function") R[page]();
    initGlobalSidenav();
    initGlobalWires();
    initReveal();
  });
})();
