# Draction-1248.github.io

个人网站，线上地址：https://draction-1248.github.io/

## 当前版本（2026-11-28）

以 Shopify Editions Fall '26 原站存档为基底删改的 Editions 风格单页长滚动站，
**丝线（wire-pulse）动效已可用**。

| 文件 | 说明 |
| --- | --- |
| `index.html` | 成品入口。保留原站原装 CSS / class / DOM / 丝线结构，仅替换可见文案（中文栏目 + TODO 占位） |
| `wires.js` | 补齐存档缺失的丝线几何引擎：算出 143 条占位路径 `M0 0`、同步渐变端点、补 `data-drawn`、生成封面 7 条扇形丝线；光点流动仍用原装 `@keyframes wire-pulse` |
| `shopify-editions-assets/` | 原站配套资源：`asset04.css`（174KB）、`asset07.js`、字体、图片、本地 chunk |
| `打开网页预览.bat` | 本地一键预览（8012 端口） |

`404.html` / `about.html` / `notes.html` / `projects.html` / `assets/` 是上一版多页站的残留，
当前首页不引用它们，保留作旧版存档，可随时删除。

## 本地预览

双击 `打开网页预览.bat`，或在本目录运行：

```
python -m http.server 8012 --bind 127.0.0.1
```

然后访问 http://127.0.0.1:8012/index.html

**必须通过 http:// 访问**：直接双击 HTML（file:// 协议）模块脚本不会运行，封面会白屏。

## 重要说明

- 原站的 71 个运行时模块只留了 `cdn.shopify.com` 的 URL、没存文件，所以存档本身跑不出丝线；`wires.js` 在本地补齐了几何计算。
- `index.html` 里的 `rmx-data` / `graph-modules` JSON 含 1459 个 CDN 模块地址，**不要删除或全局替换 `Shopify`**，否则 `asset07.js` 的 hydration 中断，封面会白屏。
- 原站右侧星图用 WebGPU，普通浏览器不支持，右侧为深色底；扇形丝线层已覆盖该区域。
- 封面是长滚动 runway 设计，需向下滚动较长距离才进入章节页，这是原站行为。
- 文案按「文案由用户提供、不自行补充」的约定保留中文栏目名与 TODO 占位，填真实内容时直接改 `index.html` 中的文本节点即可。
- 上线：`git add -A && git commit -m "..." && git push`；Pages 构建延迟 1–3 分钟，CDN 缓存需 Ctrl+F5。
