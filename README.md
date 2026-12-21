# 新泽西驾照笔试复习 · NJ driver test review

**打开就能用 / Open it here:** https://xiaowen-chen-learner.github.io/nj-driver-test-review/

一个帮你复习新泽西州驾照笔试（小汽车，50 题，答对 40 题及格）的网页应用，内容整理自
2026 年《新泽西州驾驶员手册》中文版。中文和英文可以随时切换。

A small web app for reviewing for the New Jersey driver knowledge test (cars: 50 questions,
40 right to pass), built from the 2026 New Jersey Driver Manual, Chinese edition. Switch between
Chinese and English at any time.

## 两个部分 / Two parts

**必背 / Must know.** 手册里要背的 342 条要点，分 13 章；要背的数字和答案放在黄牌上，最常考的
142 条标有 ★。可以搜索、只看核心或只看答错过的，也可以遮住答案自测。每条都标了手册页码。

342 points from the manual in 13 topics. The value to remember sits on a yellow plate; the 142
most commonly tested are marked ★. Search, filter to core or missed points, or hide the answers
to test yourself. Every point carries its manual page number.

**练习 / Practice.** 每组 10 题，答完立刻看到对错和对应的要点。下一组根据你答错的内容来出题：

Sets of ten questions with the answer and the point behind it shown straight away. Each next set
is built from what you got wrong:

- 答错的知识点下一组一定回来，而且换一种问法（直接提问、填空、判断对错、反向选择），判断题会专门
  用你上次选错的那个值来考你。  
  A missed point returns in the very next set in a different form (direct question, fill-in,
  true/false, pick-the-item); true/false statements reuse the exact wrong value you chose.
- 容易和它弄混的内容（比如各种停车距离）跟着一起出现。  
  Points easily confused with it (all the parking distances, say) come along.
- 答对的隔几组再抽查；错过的要连对三次才算掌握。每组还会留位置给没练过的新内容。  
  Right answers are spaced out and re-checked; a missed point is mastered after three right in a
  row. Every set keeps room for new material.

题目都由要点库生成（342 条要点，约 2,300 种不同的问法），不联网、不调用 AI。进度只保存在你这台
设备的浏览器里。可以「添加到主屏幕」，打开过一次后离线也能用。

Questions are generated from the fact bank (342 points, about 2,300 distinct forms); nothing is
sent anywhere and no AI service is called. Progress stays in your browser on your device. You can
add it to your home screen; after one visit it also works offline.

## 范围 / Scope

涵盖手册第 1–9 章和第 11 章（标志、信号、标线）。没有收录第 10 章（摩托车）和第 12 章
（MVC 办事地点）。这是学习辅助工具，规定以手册原文和新泽西州现行法律为准。

Covers chapters 1–9 and chapter 11 (signs, signals, markings). Chapter 10 (motorcycles) and
chapter 12 (MVC locations) are left out. This is a study aid; the manual itself and current
New Jersey law are the authority.

## 代码 / Code

没有构建步骤，纯 HTML、CSS、JavaScript。No build step: plain HTML, CSS and JavaScript.

| 路径 Path | 内容 What it holds |
| --- | --- |
| `js/data/*.js` | 要点库，每章一个文件 · the fact bank, one file per topic |
| `js/engine.js` | 出题、判分、安排下一组 · builds questions, grades, plans the next set |
| `js/signs.js` | 标志图（SVG）· road-sign drawings |
| `js/app.js`, `js/i18n.js`, `css/app.css` | 界面 · the interface |
| `sw.js`, `manifest.webmanifest` | 离线与主屏幕 · offline use and home-screen install |
| `tests/` | 检查脚本 · checks |

改内容只需要改 `js/data/` 里的文件：每条要点是一句话，`[[…]]` 里是答案，`{{…}}` 是只高亮不考的值。

To change the content, edit the files in `js/data/`: each point is one sentence, with the answer
in `[[…]]` and highlight-only values in `{{…}}`.

```
node tests/validate.mjs     # 要点库结构检查 · structure of the fact bank
node tests/simulate.mjs     # 模拟学习者跑出题引擎 · simulated learners through the engine
```

字体 Overpass 采用 SIL Open Font License（见 `fonts/OFL-Overpass.txt`）。  
The Overpass typeface is under the SIL Open Font License (see `fonts/OFL-Overpass.txt`).
