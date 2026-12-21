/* Topic 13 – Signals, signs & pavement markings (manual chapter 11, pp. 211–222; signals also pp. 74–75) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group;

  G("sigl", {
    zh: "闪灯与箭头", en: "Flashing lights and arrows",
    rev: ["哪种信号表示「{v}」？", "Which signal means: “{v}”?"],
    extra: [["加速通过路口", "speed up to clear the intersection"], ["可以不予理会", "you may ignore it"]]
  });

  F("sg-flash-y", "sign.sigl", 212, 3,
    "闪烁的黄灯：[[减速，小心通过]]。",
    "Flashing yellow light: [[slow down and proceed with care]].",
    { s: ["闪烁的黄灯", "a flashing yellow light"] });

  F("sg-flash-r", "sign.sigl", 212, 3,
    "闪烁的红灯：[[停车，让行，安全时再通过]]。",
    "Flashing red light: [[stop, yield, and go only when it is safe]].",
    { s: ["闪烁的红灯", "a flashing red light"],
      x: ["和停车标志一样处理。", "Treat it like a stop sign."] });

  F("sg-garrow", "sign.sigl", 212, 2,
    "绿色箭头（单独亮起或与红灯同时亮起）：[[只能按箭头所指的方向行驶]]。",
    "Green arrow (alone or with a red light): [[proceed only in the direction of the arrow]].",
    { s: ["绿色箭头", "a green arrow"] });

  F("sg-yarrow", "sign.sigl", 212, 2,
    "黄色箭头：[[信号即将由绿变红，准备安全停车]]。",
    "Yellow arrow: [[the signal is changing from green to red, so prepare to stop safely]].",
    { s: ["黄色箭头", "a yellow arrow"] });

  G("sigo", { zh: "信号灯", en: "Traffic signals" });

  F("sg-yellow", "sign.sigo", 212, 3,
    "黄灯亮起时：应在进入路口前停车，[[除非距离太近、无法安全停住]]。",
    "On a yellow light, stop before entering the intersection [[unless you are too close to stop safely]].",
    { q: ["绿灯之后黄灯亮起，你应该怎么做？", "The light turns from green to yellow. What should you do?"],
      d: [["除非后面没有车", "unless no one is behind you"], ["除非你正在转弯", "unless you are turning"], ["除非你赶时间", "unless you are in a hurry"]] });

  F("sg-order", "sign.sigo", 212, 2,
    "竖直悬挂的信号灯，最上面永远是 [[红灯]]；横向排列时红灯在最左边。",
    "On a vertical traffic signal the light on top is always [[red]]; on a horizontal one red is on the left.",
    { d: [["绿灯", "green"], ["黄灯", "yellow"]] });

  F("sg-police", "sign.sigo", 211, 3,
    "警察在路口指挥交通时，[[警察的指挥优先于交通信号]]。",
    "When a police officer is directing traffic, [[the officer’s directions overrule the traffic signal]].",
    { q: ["信号灯是绿灯，但警察示意你停车，应该听谁的？", "The light is green but a police officer signals you to stop. Which do you obey?"],
      d: [["信号灯优先于警察的指挥", "the traffic signal overrules the officer"],
          ["两者冲突时可以自行选择", "you may choose which to follow"],
          ["只有夜间才需要听警察的", "the officer is obeyed only at night"]] });

  F("sg-stale", "sign.sigo", 74, 2,
    "「陈旧的绿灯」是指 [[已经绿了一段时间、随时可能变黄的灯]]：应减速并准备停车。",
    "A “stale green light” is [[one that has been green for a while and may change at any moment]]: slow down and be ready to stop.",
    { d: [["刚刚变绿的灯", "one that has just turned green"], ["出了故障的灯", "one that is out of order"], ["只管左转的灯", "one that controls left turns only"]] });

  F("sg-ped-hand", "sign.sigo", 213, 2,
    "行人信号：橙色、常亮的举起手掌，表示 [[行人不得离开路缘开始过街]]。",
    "Pedestrian signal: a steady orange raised hand means [[pedestrians must not leave the curb to start crossing]].",
    { d: [["行人可以开始过街", "pedestrians may start crossing"], ["车辆必须掉头", "vehicles must turn around"], ["此处禁止停车", "parking is not allowed here"]] });

  F("sg-ped-walk", "sign.sigo", 213, 2,
    "行人信号亮起白色行人图形时，转弯的驾驶员必须 [[让正在过街的行人先走]]。",
    "When the white walking-person signal is on, turning drivers must [[yield to the pedestrians crossing]].",
    { d: [["鸣喇叭催促行人", "honk to hurry the pedestrians"], ["抢在行人前面转弯", "turn ahead of the pedestrians"], ["停车并熄火", "stop and switch off the engine"]] });

  G("shape", {
    zh: "标志的形状", en: "Sign shapes",
    note: ["形状本身就有含义：即使看不清字，也能认出标志。", "The shape alone carries the meaning, even when you cannot read the words."],
    ask: ["这种形状的标志用于什么？", "What is a sign of this shape used for?"],
    rev: ["「{v}」是什么形状？", "What shape is used for {v}?"],
    revImg: true
  });

  F("shp-oct", "sign.shape", 214, 3, "八角形（8 条边）：只用于 [[停车（STOP）标志]]。",
    "Octagon (8 sides): used only for [[STOP signs]].", { s: ["八角形", "an octagon"], sign: "shape-oct" });
  F("shp-tri", "sign.shape", 214, 3, "倒三角形：[[让行（YIELD）标志]]。",
    "Downward-pointing triangle: [[YIELD signs]].", { s: ["倒三角形", "a downward-pointing triangle"], sign: "shape-tri" });
  F("shp-pennant", "sign.shape", 214, 3, "三角旗形（横放的三角形）：[[禁止超车区警告]]。",
    "Pennant (a triangle on its side): [[no-passing zone warnings]].", { s: ["三角旗形", "a pennant"], sign: "shape-pennant" });
  F("shp-pentagon", "sign.shape", 214, 3, "五角形（5 条边）：[[学校标志]]。",
    "Pentagon (5 sides): [[school signs]].", { s: ["五角形", "a pentagon"], sign: "shape-pentagon" });
  F("shp-round", "sign.shape", 214, 3, "圆形：[[铁路道口预先警告]]。",
    "Round: [[railroad crossing advance warnings]].", { s: ["圆形", "a circle"], sign: "shape-round" });
  F("shp-x", "sign.shape", 214, 2, "X 形交叉牌：[[铁路道口标志]]。",
    "X-shaped crossbuck: [[railroad crossing signs]].", { s: ["X 形", "an X shape"], sign: "shape-x" });
  F("shp-diamond", "sign.shape", 214, 3, "菱形：[[道路危险警告]]。",
    "Diamond: [[road hazard warnings]].", { s: ["菱形", "a diamond"], sign: "shape-diamond" });

  G("color", {
    zh: "标志的颜色", en: "Sign colors",
    ask: ["这种颜色的标志用于什么？", "What is a sign of this color used for?"],
    rev: ["「{v}」用什么颜色？", "What color is used for {v}?"]
  });

  F("col-orange", "sign.color", 214, 3, "橙色：[[施工和养护警告]]。",
    "Orange: [[construction and maintenance warnings]].", { s: ["橙色", "orange"], sign: "sw-orange" });
  F("col-green", "sign.color", 214, 3, "绿色：[[方向指引]]。",
    "Green: [[direction guidance]].", { s: ["绿色", "green"], sign: "sw-green" });
  F("col-blue", "sign.color", 214, 3, "蓝色：[[驾驶员服务和信息]]。",
    "Blue: [[motorist services and information]].", { s: ["蓝色", "blue"], sign: "sw-blue" });
  F("col-brown", "sign.color", 214, 3, "棕色：[[公共娱乐和风景区指引]]。",
    "Brown: [[public recreation and scenic guidance]].", { s: ["棕色", "brown"], sign: "sw-brown" });
  F("col-yellow", "sign.color", 214, 3, "黄色：[[道路危险、学校和铁路道口等警告]]。",
    "Yellow: [[warnings such as road hazards, schools and railroad crossings]].", { s: ["黄色", "yellow"], sign: "sw-yellow" });
  F("col-white", "sign.color", 214, 2, "白色（竖直长方形）：[[管制标志，例如限速]]。",
    "White (vertical rectangle): [[regulatory signs such as speed limits]].", { s: ["白色", "white"], sign: "sw-white" });
  F("col-red", "sign.color", 214, 2, "红色：[[停车（STOP）和让行（YIELD）标志]]。",
    "Red: [[STOP and YIELD signs]].", { s: ["红色", "red"], sign: "sw-red" });

  G("signinfo", { zh: "标志常识", en: "About signs" });

  F("sg-3cat", "sign.signinfo", 213, 2,
    "交通标志分为三大类：警告、指引和 [[管制]]。",
    "Traffic signs fall into three categories: warning, guide and [[regulatory]].",
    { d: [["装饰", "decorative"], ["广告", "advertising"], ["临时", "temporary"]] });

  F("sg-crossbuck", "sign.signinfo", 216, 3,
    "铁路道口的 X 形交叉牌，含义与 [[让行（YIELD）标志]] 相同。",
    "The X-shaped crossbuck at a railroad crossing means the same as [[a YIELD sign]].",
    { d: [["停车（STOP）标志", "a STOP sign"], ["限速标志", "a speed limit sign"], ["禁止驶入标志", "a DO NOT ENTER sign"]],
      x: ["必须给火车让路：火车没办法为了避开你而转向。", "You must yield to trains: a train cannot swerve to avoid you."],
      sign: "shape-x" });

  F("sg-flagger", "sign.signinfo", 215, 2,
    "施工区的旗手（交通疏导员）与 [[法定管制标志]] 具有同等的法律效力。",
    "A flagger in a work zone has the same legal authority as [[a regulatory sign]].",
    { d: [["普通行人", "an ordinary pedestrian"], ["广告牌", "a billboard"], ["建议性的提示牌", "a mere suggestion"]] });

  F("sg-smv", "sign.signinfo", 217, 3,
    "车尾挂着荧光橙色的三角形标牌，表示这是 [[慢速行驶的车辆]]。",
    "A fluorescent orange triangle on the back of a vehicle marks [[a slow-moving vehicle]].",
    { q: ["车尾的荧光橙色三角形标牌表示什么？", "What does a fluorescent orange triangle on the back of a vehicle mean?"],
      d: [["运载危险品的车辆", "a vehicle carrying hazardous materials"], ["应急车辆", "an emergency vehicle"], ["超宽车辆", "an oversize load"]],
      x: ["例如在公路上行驶的农用和施工设备。", "Farm and construction equipment on the public road, for example."],
      sign: "smv" });

  G("mark", { zh: "路面标线", en: "Pavement markings" });

  F("mk-force", "sign.mark", 216, 3,
    "路面标线 [[与标志和信号灯具有同等的法律效力]]。",
    "Pavement markings [[have the same force of law as signs and signals]].",
    { d: [["只是建议，不具法律效力", "are advice only, without force of law"], ["只在白天有效", "apply only in daylight"], ["只约束卡车", "apply only to trucks"]] });

  F("mk-yellow", "sign.mark", 216, 3,
    "黄色中心线：分隔 [[相反方向]] 的车流。",
    "Yellow center lines separate traffic moving in [[opposite directions]].",
    { d: [["相同方向", "the same direction"], ["直行与转弯", "straight and turning lanes"]] });

  F("mk-white", "sign.mark", 216, 3,
    "白色车道线：分隔 [[相同方向]] 的车流，也标示路面边缘。",
    "White lines separate traffic moving in [[the same direction]] and mark the edge of the road.",
    { d: [["相反方向", "opposite directions"], ["公交与货车", "bus and truck lanes"]] });

  F("mk-hov", "sign.mark", 217, 3,
    "路面上的白色菱形标记，表示 [[高载客车辆（HOV）专用车道]]。",
    "A white diamond painted on the pavement marks [[a high-occupancy vehicle (HOV) lane]].",
    { q: ["车道路面上画着白色菱形，表示什么？", "What does a white diamond painted on a traffic lane mean?"],
      d: [["自行车道", "a bicycle lane"], ["公交车站", "a bus stop"], ["施工区", "a work zone"]],
      sign: "hov" });

  F("mk-roundabout", "sign.mark", 218, 2,
    "环形交叉路口（roundabout）是单向行驶的圆形路口，车辆只通过 [[右转]] 进出。",
    "A roundabout is a one-way circular intersection that vehicles enter and leave only by [[right turns]].",
    { d: [["左转", "left turns"], ["掉头", "U-turns"]] });

  /* Sign recognition. The road signs themselves are in English whichever language you take the test in. */
  var ASK = ["这个标志表示什么？", "What does this sign mean?"];

  G("wsigns", {
    zh: "认标志：警告类", en: "Reading signs: warnings",
    ask: ASK, nocloze: true, revImg: true,
    rev: ["下面哪个标志表示「{v}」？", "Which sign means “{v}”?"]
  });

  function S(group, id, w, page, sign, zh, en) {
    F(id, "sign." + group, page, w, "标志含义：[[" + zh + "]]。", "Meaning: [[" + en + "]].", { sign: sign, s: [zh, en] });
  }

  S("wsigns", "ws-merge", 3, 220, "merge", "前方有车辆合流", "traffic merging ahead");
  S("wsigns", "ws-cross", 2, 220, "cross", "前方十字路口", "crossroad ahead");
  S("wsigns", "ws-side", 2, 221, "side", "前方有支路", "side road ahead");
  S("wsigns", "ws-sigahead", 3, 220, "sigahead", "前方有信号灯", "traffic signal ahead");
  S("wsigns", "ws-stopahead", 3, 221, "stopahead", "前方有停车标志", "stop sign ahead");
  S("wsigns", "ws-yieldahead", 3, 220, "yieldahead", "前方有让行标志", "yield sign ahead");
  S("wsigns", "ws-twoway", 2, 220, "twoway", "双向交通", "two-way traffic");
  S("wsigns", "ws-winding", 2, 220, "winding", "连续弯路", "winding road");
  S("wsigns", "ws-laneends", 2, 220, "laneends", "前方车道减少", "lane ends ahead");
  S("wsigns", "ws-narrows", 2, 220, "narrows", "路面变窄", "the road gets narrower");
  S("wsigns", "ws-rradv", 3, 222, "rradv", "前方有铁路道口", "railroad crossing ahead");
  S("wsigns", "ws-nopass", 2, 221, "nopasszone", "禁止超车区", "no-passing zone");
  S("wsigns", "ws-ramp", 2, 221, "ramp45", "匝道建议车速 45 英里/小时", "advisory ramp speed of 45 mph");
  S("wsigns", "ws-detour", 2, 220, "detour", "前方绕行", "detour ahead");

  G("rsigns", {
    zh: "认标志：禁令与指示类", en: "Reading signs: regulations",
    ask: ASK, nocloze: true, revImg: true,
    rev: ["下面哪个标志表示「{v}」？", "Which sign means “{v}”?"]
  });

  S("rsigns", "rs-dne", 3, 221, "dne", "禁止驶入", "do not enter");
  S("rsigns", "rs-wrongway", 3, 222, "wrongway", "你正在逆行", "you are going the wrong way");
  S("rsigns", "rs-oneway", 3, 222, "oneway", "单行道，只能按箭头方向行驶", "one-way street: travel only the way the arrow points");
  S("rsigns", "rs-nouturn", 2, 221, "nouturn", "禁止掉头", "no U-turn");
  S("rsigns", "rs-noright", 2, 222, "noright", "禁止右转", "no right turn");
  S("rsigns", "rs-nopark", 2, 221, "nopark", "禁止停车", "no parking");
  S("rsigns", "rs-dnp", 2, 221, "dnp", "禁止超车", "do not pass");
  S("rsigns", "rs-noturns", 2, 222, "noturns", "禁止转弯", "no turns");
  S("rsigns", "rs-stophere", 2, 221, "stophere", "红灯时在此处停车", "stop here on red");
  S("rsigns", "rs-leftlane", 2, 221, "leftlane", "左车道的车必须左转", "the left lane must turn left");
  S("rsigns", "rs-nostanding", 2, 221, "nostanding", "任何时候都禁止停靠", "no standing at any time");
  S("rsigns", "rs-closed", 2, 222, "roadclosed", "道路关闭", "road closed");
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
