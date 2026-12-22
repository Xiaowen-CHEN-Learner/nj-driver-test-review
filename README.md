# 新泽西驾照笔试复习 · NJ driver test review

**打开就能用 / Open it here:** https://xiaowen-chen-learner.github.io/nj-driver-test-review/

| | 地址 Address |
| --- | --- |
| 中文 | https://xiaowen-chen-learner.github.io/nj-driver-test-review/CN/ |
| English | https://xiaowen-chen-learner.github.io/nj-driver-test-review/EN/ |

`/CN/` 和 `/EN/` 各固定一种语言，页面上的语言按钮在两者之间切换，并停在你正在看的那一条；练习进度
是共用的。不带语言的地址用你上次选的语言。小写的 `/cn`、`/en` 也会转到这两个地址。

`/CN/` and `/EN/` are each tied to one language. The language button moves between them and keeps
you at the point you were reading; practice progress is shared. The address without a language
opens in the one you used last. Lower-case `/cn` and `/en` are sent on to these two.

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

题目都由要点库生成（342 条要点，约 2,300 种不同的问法），不联网、不调用 AI。进度按名字分开，只
保存在你这台设备的浏览器里。可以「添加到主屏幕」，打开过一次后离线也能用。

Questions are generated from the fact bank (342 points, about 2,300 distinct forms); nothing is
sent anywhere and no AI service is called. Progress is kept per name, in your browser on your device. You can
add it to your home screen; after one visit it also works offline.

## 名字 / Names

打开时先问「谁在复习？」。每个名字各有一份进度，所以几个人共用同一台设备、同一个浏览器时不会
互相覆盖。同一个标签页里刷新不会再问；新开一个标签页或下次再来，会再问一次，点一下自己的名字
就继续。标题牌下面写着现在是谁，旁边的「换人」可以换名字。同一个名字换大小写、多打空格，或者
用全角字母，都算同一个人。

名字不是账号，没有密码。在这个网址（GitHub Pages）上，进度只保存在这台设备的这个浏览器里，不会
同步到别的设备：这是一个纯静态网站，没有可以存放进度的服务器。加入名字之前已有的进度，会归到
输入的第一个名字下。

On opening, the app asks who is studying. Each name has its own progress record, so several
people sharing one device and browser do not overwrite each other. A reload in the same tab does
not ask again; a new tab or a later visit does, and one tap on your name carries on. The plate
under the title sign shows who is studying, with a Switch button beside it. The same name typed
with other capitals, extra spaces or full-width letters is the same person.

A name is not an account and has no password. At this address (GitHub Pages), progress stays
in this browser on this device and is not synced anywhere: this is a purely static site, with no
server to keep progress on. Progress from before names existed goes to the first name entered.

## 同一个名字，每台设备同一份进度 / One name, the same progress on every device

同一套页面如果在 Claude 里打开（作为保存在 Claude 里的页面），Claude 会给每个登录的人一块只有
自己看得到的存储空间。这时每个名字的进度除了留在浏览器里，还会保存到你的 Claude 账号：

- 在另一台设备、另一个浏览器里用 Claude 打开同一个页面，开始页会列出账号里已有的名字；选它
  （或者照样输入它），就是同一份进度，一组做到一半也能接着做。
- 两台设备同时开着时，一边答题，另一边过几秒自动跟上。
- 两台设备各自离线学了一段，再连上时会合并：两边做完的组都保留，每条要点取答得更多的那份
  记录（一样多时取较弱的结果，好让它再考一次）；两边各有一组没做完时，后用的那组继续，另一组
  按「提前结束」记下。答过的题不会丢。
- 「清除进度」和「删除名字」对所有设备生效，确认框里会写明。
- 标题牌下面的名字旁有一行小字，说明这份进度是否已保存到账号。连不上时照常学习，连上后自动
  补存。
- 界面语言、「遮住答案」和上一组的成绩页属于各台设备自己，不同步。

When the same pages are opened inside Claude (as a page saved there), Claude gives each
signed-in person a store that only they can read. Each name's progress is then saved with your
Claude account as well as in the browser:

- Open the page in Claude on another device or browser and the start screen lists the names
  already saved with the account; pick one (or type it as before) and it has the same progress,
  including a set that is half done.
- With two devices open at once, answers given on one show up on the other a few seconds later.
- If two devices were each used without a connection, they are merged when they meet again: the
  finished sets of both are kept, each point takes the record that was answered more often (the
  weaker result if both were answered as often, so that it is asked again), and of two unfinished
  sets the one used last carries on while the other is filed as left early. No answer is lost.
- Clearing progress and deleting a name apply to every device; the confirmation says so.
- A small line under the name on the title plate says whether this progress is saved with the
  account. Without a connection study goes on, and what was done is saved once it is back.
- The interface language, the hide-answers switch and the results page of the last set belong to
  each device and are not synced.

## 在电脑上用 / On a laptop

窗口够宽时，左边会多出一栏：标题牌、两个页面的入口，以及全部 13 章的列表（带每章已掌握的条数），
正在看的那一章用黄底标出；搜索和筛选留在页面顶部。答题时题目和选项在左、讲解在右，不用滚动。
窗口较窄时（比如放在聊天旁边），章节按钮排成一行，两端有箭头可以点。

On a wide window a side column appears: the title sign, the two pages, and a list of all 13
topics with how many points of each are mastered; the topic you are reading is marked in yellow,
and search and filters stay at the top. In a question, the choices are on the left and the
explanation on the right, with no scrolling. In a narrow window (beside a chat, say) the topic
buttons sit in one row with arrows at its ends.

| 键 Key | 作用 What it does |
| --- | --- |
| `/` | 必背页：跳到搜索框 · Must know: go to the search box |
| `1`–`4` 或 or `A`–`D` | 选答案 · pick an answer |
| `Enter` 或 or `→` | 下一题 · next question |
| `Esc` | 先退出这一组，稍后继续 · leave the set for later |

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
| `js/merge.js` | 两份进度怎样合成一份，哪一份更新（不含页面和网络）· how two copies of a record come together and which is newer (no page, no network) |
| `js/sync.js` | 在 Claude 里把进度保存到账号 · saves progress with the account when run inside Claude |
| `js/app.js`, `js/i18n.js`, `css/app.css` | 界面 · the interface |
| `EN/`, `CN/` | 两个固定语言的地址，由 `index.html` 生成 · the two fixed-language addresses, made from `index.html` |
| `404.html` | 把 `/en`、`/cn` 之类的拼法转到上面两个地址 · sends `/en`, `/cn` and the like on to those two |
| `tools/lang-pages.mjs` | 生成 `EN/` 和 `CN/` · makes `EN/` and `CN/` |
| `sw.js`, `manifest.webmanifest` | 离线与主屏幕 · offline use and home-screen install |
| `tests/` | 检查脚本 · checks |

改内容只需要改 `js/data/` 里的文件：每条要点是一句话，`[[…]]` 里是答案，`{{…}}` 是只高亮不考的值。

To change the content, edit the files in `js/data/`: each point is one sentence, with the answer
in `[[…]]` and highlight-only values in `{{…}}`.

```
node tests/validate.mjs     # 要点库结构检查 · structure of the fact bank
node tests/simulate.mjs     # 模拟学习者跑出题引擎 · simulated learners through the engine
node tests/files.mjs        # 页面、离线清单与文件是否一致 · page, offline list and files agree
node tests/merge.mjs        # 多台设备的进度合并与保存规则（约一分半钟）· merging and saving across devices (about 90 s)

python3 tests/pages_server.py 8765 &   # 像 GitHub Pages 那样提供本项目 · serves the project the way GitHub Pages does
URL=http://localhost:8765/nj-driver-test-review/
python3 tests/browser_check.py $URL    # 手机尺寸，触屏 · phone size, touch (needs Playwright + Chrome)
python3 tests/laptop_check.py $URL     # 电脑：鼠标和键盘 · laptop: mouse and keyboard
python3 tests/lang_check.py $URL       # /EN/ 和 /CN/ 两个地址 · the /EN/ and /CN/ addresses
python3 tests/users_check.py $URL      # 名字与各自的进度 · names and their separate progress
python3 tests/sync_check.py $URL       # 多台设备同一份进度，用 tests/claude_stand_in.py 代替 Claude · the same progress on several devices, with tests/claude_stand_in.py standing in for Claude
```

改了 `index.html` 之后运行 `node tools/lang-pages.mjs`，重新生成 `EN/` 和 `CN/` 两个页面。  
After changing `index.html`, run `node tools/lang-pages.mjs` to remake the `EN/` and `CN/` pages.

改了样式或脚本后，把 `index.html` 里的 `?v=` 数字和 `sw.js` 里的 `V` 一起加一，浏览器才会成套
换成新文件。  
After changing the stylesheet or a script, raise the `?v=` number in `index.html` and `V` in
`sw.js` together, so browsers switch to the new files as a set.

字体 Overpass 采用 SIL Open Font License（见 `fonts/OFL-Overpass.txt`）。  
The Overpass typeface is under the SIL Open Font License (see `fonts/OFL-Overpass.txt`).
