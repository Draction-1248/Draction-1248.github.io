/* ============================================================================
 * wires.js — 补齐原站存档里缺失的「丝线几何引擎」
 * ----------------------------------------------------------------------------
 * 背景：爬取的 shopify-editions-fall2026.html 把 840 条 wire-pulse 的 DOM
 * 和全部 CSS 动画都存下来了，但每条曲线的 d 是 "M0 0" 占位 —— 真正算路径
 * 的 46 个运行时模块只留了 cdn.shopify.com 的 URL，没存文件。
 *
 * 本脚本不重写任何样式：只做原站运行时做的那一件事 ——
 *   1. 按真实像素几何算出每条 tether / rail 曲线，写回所有 path 的 d；
 *   2. 同步更新 userSpaceOnUse 渐变的 x1/y1/x2/y2；
 *   3. 给 content-rail-wire 补 data-drawn（原站 CSS 靠它控制显隐）；
 *   4. 在封面目录右侧生成原站同款扇形丝线层（复用原装 wire-pulse class
 *      与原装 @keyframes 动画，不新增任何 CSS 规则）。
 * 光点的流动、淡入淡出、错相位全部由 asset04.css 原装 CSS 驱动。
 * ==========================================================================*/
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function px(n) { return Math.round(n * 100) / 100; }

  /* 一条从 (0,0) 到 (x,y) 的原站风格 S 形贝塞尔 */
  function curve(x, y, bend) {
    var b = bend == null ? 0.42 : bend;
    return "M0 0 C" + px(x * b) + " 0, " + px(x * (1 - b)) + " " + px(y) + ", " + px(x) + " " + px(y);
  }

  /* 把同一条 d 写进一个容器内的所有 path（tether + 12 条光点共用路径） */
  function applyD(scope, d, gradient) {
    var paths = scope.querySelectorAll("path");
    for (var i = 0; i < paths.length; i++) paths[i].setAttribute("d", d);
    if (gradient) {
      gradient.setAttribute("x1", "0");
      gradient.setAttribute("y1", "0");
      gradient.setAttribute("x2", px(gradient.__tx || 0));
      gradient.setAttribute("y2", px(gradient.__ty || 0));
    }
    if (scope.hasAttribute && scope.hasAttribute("data-rail-wire")) scope.setAttribute("data-drawn", "");
  }

  /* ---------- 1. 移动端导航 branch：扇形展开 ---------- */
  function buildBranches() {
    var branches = document.querySelectorAll("g[data-mobile-navigation-branch]");
    var n = branches.length;
    if (!n) return;
    var W = 420, spread = 78;
    for (var i = 0; i < n; i++) {
      var g = branches[i];
      var svg = g.ownerSVGElement || (g.parentNode && g.parentNode.ownerSVGElement);
      var rect = svg ? svg.getBoundingClientRect() : null;
      if (rect && rect.width > 8) W = rect.width;
      var t = n > 1 ? i / (n - 1) : 0.5;
      var y = (t - 0.5) * 2 * spread;          /* -spread .. +spread */
      var x = W * 0.92;
      var d = curve(x, y, 0.45);
      var grad = g.querySelector("linearGradient");
      if (grad) { grad.__tx = x; grad.__ty = y; }
      applyD(g, d, grad);
    }
  }

  /* ---------- 2. 章节 rail 丝线（卡片侧栏连线） ---------- */
  function buildRails() {
    var svgs = document.querySelectorAll("svg.content-rail-wire, svg[data-rail-wire]");
    for (var i = 0; i < svgs.length; i++) {
      var svg = svgs[i];
      var host = svg.parentNode;
      var r = (host && host.getBoundingClientRect()) || svg.getBoundingClientRect();
      var w = (r.width || 180), h = (r.height || 120);
      var x = Math.max(24, w * 0.92), y = Math.max(24, h * 0.72);
      var d = curve(x, y, 0.38);
      var grad = svg.querySelector("linearGradient");
      if (grad) { grad.__tx = x; grad.__ty = y; }
      applyD(svg, d, grad);
      /* 原站两个端点圆点 */
      var origin = svg.querySelector("[data-rail-wire-origin]");
      var dot = svg.querySelector("[data-rail-wire-dot]");
      if (origin) { origin.setAttribute("cx", "0"); origin.setAttribute("cy", "0"); }
      if (dot) { dot.setAttribute("cx", px(x)); dot.setAttribute("cy", px(y)); }
    }
  }

  /* ---------- 3. 封面扇形丝线层（原站 hero 视觉的核心） ---------- */
  function buildCoverWires() {
    /* 页面里有多个 nav[aria-label="Sections"]（顶部导航 / 移动菜单 / 全站侧栏 /
       封面目录）。必须精确定位 hero 内部那个，否则丝线会被画进 topnav。 */
    var hero = document.querySelector("header#hero, .hero");
    if (!hero) return;
    var heroNav = hero.querySelector('nav[aria-label="Sections"]');
    if (!heroNav) return;
    var r = hero.getBoundingClientRect();
    if (!r.width) return;
    var navR = heroNav.getBoundingClientRect();

    var layer = document.createElement("div");
    layer.className = "cover-wires-layer";
    layer.setAttribute("aria-hidden", "true");
    /* z-index 高于 .hero-graph-layer(z-2)，让丝线盖过右侧未渲染的 WebGPU 黑块 */
    layer.style.cssText = "position:absolute;left:" + px(navR.left - r.left) + "px;" +
      "top:0;width:" + px(r.width - (navR.left - r.left)) + "px;height:100%;" +
      "pointer-events:none;z-index:5;overflow:visible;color:rgba(255,255,255,.9);" +
      "filter:drop-shadow(0 0 4px rgba(255,255,255,.55));";

    var W = Math.max(260, layer.getBoundingClientRect().width || r.width * 0.72);
    var H = Math.max(160, r.height || 560);
    var count = 7;
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.setAttribute("viewBox", "0 0 " + px(W) + " " + px(H));
    svg.setAttribute("preserveAspectRatio", "none");
    svg.style.cssText = "position:absolute;inset:0;overflow:visible;";

    for (var i = 0; i < count; i++) {
      var t = count > 1 ? i / (count - 1) : 0.5;
      /* 起点：左侧目录行（按行高分布）；终点：右侧星图方向，扇形发散 */
      var sy = H * (0.08 + t * 0.84);
      var ex = W * (0.55 + 0.42 * t);
      var ey = H * (0.10 + 0.80 * t * t);
      var d = "M0 " + px(sy) + " C" + px(W * 0.30) + " " + px(sy) + ", " +
              px(W * 0.62) + " " + px(ey) + ", " + px(ex) + " " + px(ey);

      /* 底层静态曲线（原装 tether 语义） */
      var base = document.createElementNS(SVG_NS, "path");
      base.setAttribute("d", d);
      base.setAttribute("fill", "none");
      base.setAttribute("stroke", "currentColor");
      base.setAttribute("stroke-opacity", "0.28");
      base.setAttribute("stroke-width", "1");
      base.setAttribute("vector-effect", "non-scaling-stroke");
      svg.appendChild(base);

      /* 两组 × 6 段流动光点：完全复用原站 DOM 结构与 class */
      for (var gIdx = 0; gIdx < 2; gIdx++) {
        var grp = document.createElementNS(SVG_NS, "g");
        grp.setAttribute("class", "wire-pulse-group");
        grp.setAttribute("style", "--wire-pulse-index: " + gIdx + ";");
        for (var seg = 0; seg < 6; seg++) {
          var p = document.createElementNS(SVG_NS, "path");
          p.setAttribute("class", "wire-pulse");
          p.setAttribute("d", d);
          p.setAttribute("pathLength", "100");
          p.setAttribute("fill", "none");
          p.setAttribute("stroke", "currentColor");
          /* 原站存档的光点透明度 0.16→0.027 依赖 WebGPU 星图底噪才可见；
             这里独立成站，提到 0.95→0.40 让流动光点清晰可辨。 */
          p.setAttribute("stroke-opacity", (0.95 - seg * 0.11).toFixed(3));
          p.setAttribute("stroke-width", "2.2");
          p.setAttribute("stroke-linecap", "round");
          p.setAttribute("vector-effect", "non-scaling-stroke");
          p.setAttribute("style", "--wire-pulse-segment: " + seg + ";");
          grp.appendChild(p);
        }
        svg.appendChild(grp);
      }
    }
    layer.appendChild(svg);

    /* 放在 hero 里；原站 .hero 已是 relative/grid，无需改动其 position */
    var cs = getComputedStyle(hero);
    if (cs.position === "static") hero.style.position = "relative";
    hero.appendChild(layer);
    if (reduced) layer.style.opacity = "0.55";
  }

  /* ---------- 4. 清掉存档残留的品牌可见文本 ----------
     只遍历文本节点，天然不触碰任何属性、script 内容或 rmx-data 里的
     cdn.shopify.com URL，因此不会破坏 asset07.js 的 hydration。 */
  var BRAND = [
    [/Shopify Editions/g, "DRACTION Portfolio"],
    [/Fall [’']26/g, "Portfolio 2026"],
    [/Shopify\.com/g, "GitHub"],
    [/Start for free/g, "TODO 联系我"],
    [/150\+ products in our catalog[^\n]*/g, "TODO 封面数据卡说明文字"],
    [/Shopify Payments[^\n]*/g, "TODO 项目说明"],
    [/Shop Pay accounts/g, "TODO 项目"]
  ];
  function cleanBrand() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var n, nodes = [];
    while ((n = w.nextNode())) {
      if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
      nodes.push(n);
    }
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].nodeValue;
      if (!v || v.indexOf("Shopify") < 0 && v.indexOf("Fall ") < 0 &&
          v.indexOf("150+") < 0 && v.indexOf("Start for free") < 0) continue;
      for (var j = 0; j < BRAND.length; j++) v = v.replace(BRAND[j][0], BRAND[j][1]);
      nodes[i].nodeValue = v;
    }
  }

  function buildAll() {
    buildBranches();
    buildRails();
    buildCoverWires();
    cleanBrand();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildAll);
  } else {
    buildAll();
  }
  /* 布局变化后重算（原站同样靠 ResizeObserver / rAF 重算） */
  var t;
  window.addEventListener("resize", function () {
    clearTimeout(t);
    t = setTimeout(function () {
      var old = document.querySelector(".cover-wires-layer");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      buildRails();
      buildCoverWires();
    }, 180);
  });
})();
