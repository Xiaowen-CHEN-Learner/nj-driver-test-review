/* Topic 3 – Basic maneuvers: signaling, backing, parking, stopping distance (manual chapter 3, pp. 52–59) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("sig", { zh: "打信号", en: "Signaling" });

  F("ctrl-100", "ctrl.sig", 54, 3,
    "转弯前至少 [[100 英尺]] 就要打转向灯。",
    "Signal at least [[100 feet]] before you turn.",
    { q: ["转弯前至少要提前多远打转向灯？", "How far before a turn must you start signaling?"],
      d: U.ft(25, 50, 300) });

  G("hand", {
    zh: "手势信号", en: "Hand signals",
    note: ["向下＝停，向上＝右转，平伸＝左转。", "Down = stop, up = right turn, straight out = left turn."],
    rev: ["哪个手势表示「{v}」？", "Which hand signal means {v}?"],
    extra: [["倒车", "backing up"], ["让后车超车", "go ahead and pass me"]]
  });

  F("ctrl-hs-stop", "ctrl.hand", 54, 3,
    "手势：手和手臂向下、掌心向后，表示 [[停车或减速]]。",
    "Hand signal: hand and arm downward, palm facing back, means [[stopping or slowing down]].",
    { s: ["手臂向下、掌心向后", "arm pointing down, palm facing back"] });

  F("ctrl-hs-right", "ctrl.hand", 54, 3,
    "手势：手和手臂向上，表示 [[右转]]。",
    "Hand signal: hand and arm pointing upward means [[a right turn]].",
    { s: ["手臂向上", "arm pointing up"] });

  F("ctrl-hs-left", "ctrl.hand", 54, 3,
    "手势：手和手臂向外平伸，表示 [[左转]]。",
    "Hand signal: hand and arm straight out means [[a left turn]].",
    { s: ["手臂向外平伸", "arm straight out"] });

  G("back", { zh: "倒车与错过路口", en: "Backing up and missed turns" });

  F("ctrl-back-look", "ctrl.back", 55, 3,
    "直线倒车时，头和身体向右转，[[透过后窗直接向后看]]。",
    "When backing straight, turn your head and body to the right and [[look out through the rear window]].",
    { q: ["直线倒车时，驾驶员应该怎样观察后方？", "How should you watch behind you when backing in a straight line?"],
      d: [["只看车内后视镜", "watch only the inside mirror"],
          ["只看两侧后视镜", "watch only the side mirrors"],
          ["打开车门探身向后看", "open the door and lean out"]],
      x: ["右手搭在副驾驶座椅靠背上，左手握方向盘顶部。", "Right hand on the back of the passenger seat, left hand at the top of the wheel."] });

  F("ctrl-back-speed", "ctrl.back", 55, 2,
    "倒车要慢，通常是步行速度：[[2–4 英里/小时]]。",
    "Back up slowly, at about walking speed: [[2–4 mph]].",
    { d: U.mph("5-10", "10-15", "15-20") });

  F("ctrl-back-100", "ctrl.back", 55, 2,
    "路考要求沿直线缓慢、平稳地倒车约 [[100 英尺]]。",
    "On the road test you must back up slowly and smoothly in a straight line for about [[100 feet]].",
    { d: U.ft(25, 50, 200) });

  F("ctrl-missed", "ctrl.back", 55, 3,
    "错过了转弯路口或高速出口时，正确做法是 [[继续开到下一个路口或出口]]。",
    "If you miss a turn or a highway exit, the right move is to [[go on to the next turn or exit]].",
    { q: ["在高速公路上错过了出口，应该怎么办？", "What should you do if you miss your exit on a highway?"],
      d: [["在原地倒车回去", "back up to it"],
          ["立即掉头", "make an immediate U-turn"],
          ["停在路肩上等待", "stop on the shoulder and wait"]] });

  G("curb", {
    zh: "靠边停车", en: "Parking at the curb",
    note: ["下坡朝路缘，上坡离路缘；都要拉手刹。", "Downhill toward the curb, uphill away from it; set the hand brake either way."]
  });

  F("ctrl-hill-down", "ctrl.curb", 57, 3,
    "在有路缘的街道上面向下坡停车：车轮应 [[转向路缘]]。",
    "Parking facing downhill on a street with a curb: the front wheels should point [[toward the curb]].",
    { d: [["转离路缘", "away from the curb"], ["保持正直", "straight ahead"]] });

  F("ctrl-hill-up", "ctrl.curb", 57, 3,
    "在有路缘的街道上面向上坡停车：车轮应 [[转离路缘]]。",
    "Parking facing uphill on a street with a curb: the front wheels should point [[away from the curb]].",
    { d: [["转向路缘", "toward the curb"], ["保持正直", "straight ahead"]] });

  F("ctrl-curb6", "ctrl.curb", 58, 3,
    "平行停车后，车轮离路缘不得超过 [[6 英寸]]。",
    "When parked parallel, your wheels may be no more than [[6 inches]] from the curb.",
    { q: ["平行停车时，车轮离路缘最远不能超过多少？", "When parallel parked, what is the farthest your wheels may be from the curb?"],
      d: U.inch(12, 18, 24) });

  G("sdist", {
    zh: "反应与停车距离", en: "Reaction and stopping distance",
    note: ["速度翻倍，停车距离远不止翻倍。", "Double the speed and the stopping distance far more than doubles."],
    rev: ["总停车距离约为 {v} 时，车速是多少？", "At what speed is the total stopping distance about {v}?"],
    extra: U.ft(25, 88, 600)
  });

  F("ctrl-stop20", "ctrl.sdist", 53, 1,
    "时速 20 英里时，总停车距离约为 [[53 英尺]]。",
    "At 20 mph the total stopping distance is about [[53 feet]].",
    { s: ["时速 20 英里", "20 mph"] });

  F("ctrl-stop40", "ctrl.sdist", 53, 1,
    "时速 40 英里时，总停车距离约为 [[167 英尺]]。",
    "At 40 mph the total stopping distance is about [[167 feet]].",
    { s: ["时速 40 英里", "40 mph"] });

  F("ctrl-stop60", "ctrl.sdist", 53, 1,
    "时速 60 英里时，总停车距离约为 [[343 英尺]]。",
    "At 60 mph the total stopping distance is about [[343 feet]].",
    { s: ["时速 60 英里", "60 mph"] });

  G("foot", { zh: "反应与踏板", en: "Reaction time and pedals" });

  F("ctrl-react", "ctrl.foot", 53, 2,
    "多数驾驶员在一般交通条件下的反应时间约为 [[3/4 秒]]。",
    "Under most traffic conditions a typical driver’s reaction time is about [[3/4 of a second]].",
    { d: [["1/4 秒", "1/4 of a second"], ["1.5 秒", "1.5 seconds"], ["3 秒", "3 seconds"]],
      x: ["夜间停车距离表按 1.5 秒的反应时间计算。", "The night-time stopping table assumes a reaction time of 1.5 seconds."] });

  F("ctrl-rightfoot", "ctrl.foot", 53, 2,
    "刹车和油门都应始终用 [[右脚]] 控制。",
    "Always work both the brake and the gas pedal with [[your right foot]].",
    { d: [["左脚", "your left foot"], ["双脚各管一个", "both feet, one on each pedal"], ["离得近的那只脚", "whichever foot is closer"]] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
