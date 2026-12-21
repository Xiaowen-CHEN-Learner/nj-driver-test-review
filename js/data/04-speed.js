/* Topic 4 – Speed & passing (manual chapter 4, pp. 62–65; chapter 5, pp. 96–97) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("limit", {
    zh: "法定限速（没有另行标示时）", en: "Speed limits (unless otherwise posted)",
    note: ["25 学校和住宅区 → 35 郊区 → 50 乡间 → 55 州级公路 → 65 州际公路。",
           "25 school and residential → 35 suburban → 50 rural → 55 state highways → 65 interstates."],
    rev: ["下列哪类道路的法定限速是 {v}？", "Where is the speed limit {v}?"],
    extra: U.mph(15, 45, 70)
  });

  F("spd-25", "speed.limit", 62, 3,
    "学校区、商业区或住宅区的限速是 [[25 英里/小时]]。",
    "The speed limit in school zones and in business or residential districts is [[25 mph]].",
    { s: ["学校区、商业区或住宅区", "school zones, business or residential districts"],
      q: ["学校区、商业区或住宅区的法定限速是多少？", "What is the speed limit in a school zone, business district or residential district?"] });

  F("spd-35", "speed.limit", 62, 3,
    "郊区的商业和住宅区限速 [[35 英里/小时]]。",
    "The speed limit in suburban business and residential districts is [[35 mph]].",
    { s: ["郊区的商业和住宅区", "suburban business and residential districts"] });

  F("spd-50", "speed.limit", 62, 3,
    "没有限速标志的乡间道路限速 [[50 英里/小时]]。",
    "The speed limit on non-posted rural roadways is [[50 mph]].",
    { s: ["没有限速标志的乡间道路", "non-posted rural roadways"] });

  F("spd-55", "speed.limit", 62, 2,
    "部分州级公路（按标示）和州际公路限速 [[55 英里/小时]]。",
    "The speed limit on certain state highways (as posted) and interstates is [[55 mph]].",
    { s: ["部分州级公路（按标示）和州际公路", "certain state highways (as posted) and interstates"] });

  F("spd-65", "speed.limit", 62, 3,
    "新泽西的最高限速在部分州际公路上（按标示），为 [[65 英里/小时]]。",
    "The highest limit in NJ, on certain interstate highways (as posted), is [[65 mph]].",
    { s: ["部分州际公路（按标示，全州最高）", "certain interstate highways (as posted) – the state maximum"] });

  G("fines", { zh: "罚款加倍与车速控制", en: "Doubled fines and speed control" });

  F("spd-double", "speed.fines", 62, 3,
    "违章罚款会加倍的区域是：[[施工区、安全走廊和 65 英里限速区]]。",
    "Fines are doubled for violations in [[work zones, Safe Corridors and 65 mph zones]].",
    { q: ["在哪些区域违章，罚款会加倍？", "In which areas are traffic fines doubled?"],
      d: [["学校区、医院区和住宅区", "school zones, hospital zones and residential districts"],
          ["所有州际公路", "all interstate highways"],
          ["夜间的任何道路", "any road at night"]] });

  F("spd-65x10", "speed.fines", 62, 2,
    "在限速 65 英里/小时的路段，超速 [[10 英里/小时]] 或以上，罚款加倍。",
    "In a 65 mph zone, speeding by [[10 mph]] or more doubles the fine.",
    { d: U.mph(5, 15, 20) });

  F("spd-corridor", "speed.fines", 64, 2,
    "「安全走廊」是碰撞率比全州水平高出 50% 的公路路段；在那里违章会 [[罚款加倍]]。",
    "A Safe Corridor is a highway stretch with a crash rate 50% above the state rate; violations there bring [[doubled fines]].",
    { d: [["记分加倍", "doubled points"], ["立即吊销驾照", "an immediate license suspension"], ["强制上驾驶课", "a mandatory driving class"]] });

  F("spd-safe", "speed.fines", 63, 3,
    "限速只是上限：遇到雨雪、弯道、路口或行人时，必须 [[减速到安全的速度]]。",
    "The posted limit is a maximum: in rain or snow, on curves, at intersections or near pedestrians you must [[slow down to a safe speed]].",
    { q: ["路面湿滑而限速是 50 英里/小时，你应该怎么开？", "The road is slippery and the posted limit is 50 mph. How should you drive?"],
      d: [["保持按限速行驶", "keep driving at the limit"],
          ["加速尽快通过", "speed up to get through quickly"],
          ["打开双闪照常行驶", "turn on your flashers and carry on as usual"]] });

  F("spd-slow", "speed.fines", 63, 2,
    "路况和交通都正常时，开得太慢以致阻碍交通是 [[违法的]]。",
    "When road and traffic conditions are normal, driving so slowly that you block traffic is [[against the law]].",
    { d: [["合法的", "legal"], ["只在高速公路上违法", "illegal only on highways"], ["值得鼓励的安全做法", "an encouraged safety practice"]] });

  G("cline", {
    zh: "中线与超车", en: "Center lines and passing",
    rev: ["下列哪种中线表示「{v}」？", "Which center-line pattern means that {v}?"]
  });

  F("pass-solid2", "speed.cline", 64, 3,
    "两条中线都是实线：[[不允许超车]]。",
    "Both center lines solid: [[no passing is allowed]].",
    { s: ["两条都是实线", "both lines solid"] });

  F("pass-mixed", "speed.cline", 64, 3,
    "一条中线是虚线：[[只有虚线一侧可以超车]]。",
    "One center line broken: [[passing is allowed only on the side with the broken line]].",
    { s: ["一条实线、一条虚线", "one solid line and one broken line"] });

  F("pass-broken2", "speed.cline", 64, 3,
    "两条中线都是虚线：[[两侧都可以超车]]。",
    "Both center lines broken: [[passing is allowed on both sides]].",
    { s: ["两条都是虚线", "both lines broken"] });

  G("pass", { zh: "超车规则", en: "Passing rules" });

  F("pass-finish", "speed.pass", 64, 2,
    "超车必须在中线 [[再次变为实线之前]] 完成。",
    "A pass must be completed [[before the center line becomes solid again]].",
    { d: [["到下一个路口之前", "before the next intersection"],
          ["在 10 秒之内", "within 10 seconds"],
          ["在下一个限速标志之前", "before the next speed limit sign"]] });

  F("pass-left", "speed.pass", 65, 3,
    "超车一般应从 [[左侧]] 进行。",
    "Most passing should be done on the [[left]].",
    { d: [["右侧", "right"], ["路肩", "shoulder"]] });

  F("pass-shoulder", "speed.pass", 65, 3,
    "从右侧路肩超车是 [[违法的]]。",
    "Passing on the right shoulder is [[against the law]].",
    { d: [["前车左转时合法", "legal when the car ahead is turning left"],
          ["车速低于 25 英里/小时时合法", "legal below 25 mph"],
          ["交通拥堵时合法", "legal in heavy traffic"]] });

  F("pass-right-ok", "speed.pass", 65, 2,
    "允许从右侧超车的情况只有：[[同向有多条车道，或前车正在左转且有足够空间]]。",
    "Passing on the right is allowed only [[on roads with more than one lane going your way, or when the driver ahead is turning left and there is room]].",
    { d: [["前车开得太慢时", "when the car ahead is going too slowly"],
          ["路肩足够宽时", "when the shoulder is wide enough"],
          ["夜间车辆稀少时", "at night in light traffic"]] });

  F("pass-never", "speed.pass", 65, 2,
    "不应超车的地点包括：[[山坡和弯道、路口、铁路道口、窄桥、地下通道和隧道]]。",
    "Places where you should not pass include [[hills and curves, intersections, railroad crossings, narrow bridges, underpasses and tunnels]].",
    { q: ["下列哪一项列出的都是不应该超车的地点？", "Which of these lists places where you should not pass?"],
      d: [["中线是虚线的笔直路段", "straight stretches with a broken center line"],
          ["同向有多条车道的公路", "roads with several lanes going your way"],
          ["视野开阔的单行道", "one-way streets with a clear view ahead"]],
      tf: false });

  F("pass-ped", "speed.pass", 65, 3,
    "前车停下来让行人过马路时，你 [[不得超越该车]]。",
    "When a vehicle ahead has stopped to let a pedestrian cross, you [[must not pass it]].",
    { d: [["可以从左侧小心超过", "may pass carefully on the left"],
          ["可以鸣喇叭后超过", "may pass after sounding the horn"],
          ["可以从右侧超过", "may pass on the right"]] });

  F("pass-keepright", "speed.pass", 65, 3,
    "新泽西法律要求驾驶员 [[靠右行驶]]，超车时除外。",
    "NJ law requires drivers to [[keep to the right]] except when passing.",
    { d: [["在最左侧车道行驶", "drive in the far left lane"],
          ["在中间车道行驶", "drive in the center lane"],
          ["在任意车道匀速行驶", "hold a steady speed in any lane"]] });

  F("pass-bepassed", "speed.pass", 97, 2,
    "被别的车超车时，应 [[留在自己的车道并减速]]。",
    "When another vehicle is passing you, [[stay in your lane and slow down]].",
    { d: [["加速", "speed up"], ["向路肩变道", "move onto the shoulder"], ["闪远光灯", "flash your high beams"]] });

  F("pass-return", "speed.pass", 96, 2,
    "超车后，当 [[能从后视镜里看到被超的车]] 时，就可以回到右侧车道。",
    "After passing, it is safe to return to the right lane when [[you can see the passed vehicle in your rearview mirror]].",
    { d: [["领先对方一个车身", "you are one car length ahead"],
          ["对方闪灯示意", "the other driver flashes the headlights"],
          ["已打转向灯 3 秒", "you have signaled for three seconds"]] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
