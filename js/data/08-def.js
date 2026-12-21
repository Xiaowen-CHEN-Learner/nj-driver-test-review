/* Topic 8 – Defensive driving (manual chapter 5, pp. 90–103) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("fsec", {
    zh: "跟车间隔（秒）", en: "Following gap in seconds",
    note: ["路越滑，间隔越长：3 秒 → 4 秒 → 6 秒。", "The slipperier the road, the longer the gap: 3 → 4 → 6 seconds."],
    rev: ["哪种路况下，跟车间隔至少应为「{v}」？", "In which conditions should your following gap be {v}?"],
    extra: [["1 秒", "1 second"], ["2 秒", "2 seconds"], ["10 秒", "10 seconds"]]
  });

  F("def-3s", "def.fsec", 95, 3,
    "「三秒以上规则」：理想条件下，与前车至少保持 [[3 秒]] 的间隔。",
    "Three-seconds-plus rule: in ideal conditions stay at least [[3 seconds]] behind the vehicle ahead.",
    { s: ["理想的路况和天气", "ideal road and weather conditions"],
      q: ["在理想条件下，与前车至少应保持几秒的间隔？", "In ideal conditions, how many seconds should you stay behind the vehicle ahead?"] });

  F("def-4s", "def.fsec", 95, 3,
    "恶劣天气或潮湿路面：跟车间隔增加到 [[4 秒或更长]]。",
    "In bad weather or on wet roads, increase the gap to [[4 seconds or more]].",
    { s: ["恶劣天气或潮湿路面", "bad weather or wet roads"] });

  F("def-6s", "def.fsec", 99, 2,
    "积雪路面：保持 [[6 秒或更长]] 的跟车间隔。",
    "On snow-covered roads keep a following gap of [[6 seconds or more]].",
    { s: ["积雪路面", "snow-covered roads"] });

  G("follow", { zh: "跟车距离", en: "Following distance" });

  F("def-carlen", "def.follow", 94, 3,
    "跟车距离的经验法则：车速每 10 英里/小时，保持 [[1 个车长]]。",
    "Rule of thumb for following distance: keep [[one car length]] for every 10 mph of speed.",
    { q: ["按经验法则，车速每 10 英里/小时应与前车保持多远？", "By the rule of thumb, how much space should you keep for every 10 mph of speed?"],
      d: [["半个车长", "half a car length"], ["2 个车长", "two car lengths"], ["3 个车长", "three car lengths"]],
      x: ["一个车长约 20 英尺。高速或恶劣天气时还要加大。", "A car length is about 20 feet. Leave more at high speed or in bad weather."] });

  F("def-wet2x", "def.follow", 96, 1,
    "潮湿路面的最小安全跟车距离，大约是理想路面的 [[2 倍]]。",
    "On wet pavement the minimum safe following distance is about [[twice]] the figure for an ideal road.",
    { d: [["1.5 倍", "one and a half times"], ["3 倍", "three times"], ["6 倍", "six times"]],
      x: ["时速 20 英里时：理想路面 2 个车长，潮湿路面 4 个，积雪路面 6 个，结冰路面 12 个。",
          "At 20 mph: 2 car lengths on an ideal road, 4 on wet pavement, 6 on packed snow, 12 on ice."] });

  F("def-stopeq", "def.follow", 95, 2,
    "停车距离 = 感知距离 + [[反应距离]] + 刹车距离。",
    "Stopping distance = perception distance + [[reaction distance]] + braking distance.",
    { d: [["跟车距离", "following distance"], ["加速距离", "acceleration distance"], ["转弯距离", "turning distance"]] });

  F("def-formula", "def.follow", 90, 2,
    "防撞三原则：保持警惕、做好准备、[[及时行动]]。",
    "The standard crash-prevention formula: be alert, be prepared, [[act in time]].",
    { d: [["保持车速", "keep your speed up"], ["相信其他驾驶员", "trust other drivers"], ["紧跟前车", "follow closely"]] });

  G("wet", { zh: "雨、雪和雾", en: "Rain, snow and fog" });

  F("def-hydro35", "def.wet", 97, 3,
    "潮湿路面上，车速达到约 [[35 英里/小时]] 就可能开始「滑水」。",
    "On a wet road, hydroplaning can begin at about [[35 mph]].",
    { q: ["在潮湿路面上，车速达到大约多少就可能开始滑水？", "At about what speed can hydroplaning begin on a wet road?"],
      d: U.mph(15, 25, 55) });

  F("def-hydro55", "def.wet", 97, 2,
    "车速超过 [[55 英里/小时]] 后，轮胎可能完全离开路面，几乎无法刹车和转向。",
    "Above [[55 mph]] the tires may leave the road surface completely, making braking and steering nearly impossible.",
    { d: U.mph(25, 35, 75) });

  F("def-rain-center", "def.wet", 97, 2,
    "大暴雨时尽量走路面最高处，例如多车道公路的 [[中间车道]]。",
    "In a heavy downpour drive on the highest point of the road, for example the [[center lane]] of a multi-lane highway.",
    { d: [["最右侧车道", "far right lane"], ["路肩", "shoulder"], ["最左侧车道", "far left lane"]] });

  F("def-fog", "def.wet", 99, 3,
    "雾中行车：减速，并把大灯开在 [[近光]]；有雾灯就一起打开。",
    "In fog: slow down and keep your headlights on [[low beam]]; switch on fog lights if you have them.",
    { q: ["在雾中行车应使用哪种灯光？", "Which headlight setting should you use in fog?"],
      d: [["远光", "high beam"], ["闪烁模式", "flashing mode"]] });

  F("def-stud", "def.wet", 99, 2,
    "镶钉雪地轮胎只能在 [[11 月 15 日至 4 月 1 日]] 之间使用。",
    "Studded snow tires may be used only between [[November 15 and April 1]].",
    { d: [["10 月 1 日至 3 月 1 日", "October 1 and March 1"],
          ["12 月 1 日至 3 月 15 日", "December 1 and March 15"],
          ["9 月 15 日至 5 月 1 日", "September 15 and May 1"]] });

  F("def-chains", "def.wet", 99, 2,
    "在冰面和压实或很深的积雪上，牵引力最好的是 [[轮胎防滑链]]。",
    "On ice and in hard-packed or deep snow, the best traction comes from [[tire chains]].",
    { d: [["普通雪地轮胎", "ordinary snow tires"], ["放掉一些气的轮胎", "under-inflated tires"], ["全季轮胎", "all-season tires"]],
      x: ["雪地轮胎在冰面上的牵引力并不好。", "Snow tires do not give good traction on ice."] });

  F("def-visibility", "def.wet", 99, 2,
    "任何情况下能见度严重下降时：[[停到路边或路肩、离开车流，并打开双闪]]。",
    "Whenever visibility drops severely, [[pull off to the side or shoulder, out of traffic, and turn on your emergency flashers]].",
    { d: [["打开远光灯继续行驶", "keep driving with your high beams on"],
          ["紧跟前车的尾灯", "follow the taillights ahead closely"],
          ["在行车道上停下来等", "stop in your lane and wait"]] });

  G("night", { zh: "夜间与城市驾驶", en: "Night and city driving" });

  F("def-night", "def.night", 100, 3,
    "夜间行车要减速，并保证能在 [[大灯照亮的范围内]] 停住。",
    "At night, slow down and be sure you can stop within [[the range of your headlights]].",
    { d: [["两个车长以内", "two car lengths"], ["一个街区以内", "one city block"], ["300 英尺以内", "300 feet"]] });

  F("def-12s", "def.night", 101, 3,
    "在城市中行驶，视线应至少看到前方 [[12 秒]] 的路程。",
    "In city driving, look at least [[12 seconds]] ahead.",
    { q: ["在城市中开车，视线至少应该看到前方多少秒的路程？", "In city driving, how many seconds ahead should you be looking?"],
      d: U.sec(3, 5, 30),
      x: ["以 25 英里/小时在畅通的城市道路上行驶时，大约是前方一个街区。", "At 25 mph on a clear city street that is about one block."] });

  G("mind", { zh: "状态与情绪", en: "Fatigue and aggression" });

  F("def-hypno", "def.mind", 92, 2,
    "为避免「高速公路催眠」：不要盯着同一处超过几秒钟，并且每 [[2 小时]] 休息一次。",
    "To avoid highway hypnosis, do not stare at any one thing for more than a few seconds, and take a rest stop every [[2 hours]].",
    { d: [["30 分钟", "30 minutes"], ["4 小时", "4 hours"], ["6 小时", "6 hours"]] });

  F("def-maggie", "def.mind", 92, 2,
    "《麦琪法》（Maggie’s Law）针对的是 [[疲劳驾驶]]：明知睡眠不足仍然开车是违法的。",
    "Maggie’s Law is aimed at [[drowsy driving]]: knowingly driving while sleep-deprived is against the law.",
    { d: [["使用免提电话", "hands-free phone use"], ["慢速行驶", "slow driving"], ["夜间驾驶", "night driving"]],
      x: ["疲劳驾驶在车辆致死罪中被视为鲁莽行为。", "Drowsy driving counts as recklessness under the vehicular homicide statute."] });

  F("def-aggr", "def.mind", 90, 2,
    "攻击性驾驶包括：突然改变车速、不当或不稳定地变道、无视交通控制设备、不让行，以及 [[跟车过近]]。",
    "Aggressive driving includes sudden speed changes, improper or erratic lane changes, ignoring traffic controls, failing to yield, and [[following too closely]].",
    { d: [["按限速行驶", "driving at the speed limit"], ["提前打转向灯", "signaling early"], ["靠右行驶", "keeping to the right"]] });

  F("def-77", "def.mind", 91, 2,
    "举报攻击性驾驶（路怒）：用手机拨打 [[#77]]。",
    "To report an aggressive driver, dial [[#77]] on a cell phone.",
    { d: [["#55", "#55"], ["#33", "#33"], ["*911", "*911"]] });

  G("work", { zh: "施工区", en: "Work zones" });

  F("def-work-lights", "def.work", 103, 2,
    "通过施工区：保持警惕、不尾随、不超速，并 [[打开大灯]] 让工人看到你。",
    "In a work zone: stay alert, do not tailgate, do not speed, and [[turn on your headlights]] so workers can see you.",
    { d: [["不停地鸣喇叭", "keep sounding your horn"], ["关闭所有车灯", "switch off all your lights"], ["打开双闪并加速", "turn on your flashers and speed up"]] });

  F("def-work-double", "def.work", 103, 3,
    "在道路施工区内发生行驶违章，[[罚款加倍]]。",
    "For moving violations in a road work zone, [[fines are doubled]].",
    { d: [["只给警告", "only a warning is given"], ["记分减半", "points are halved"], ["不记分", "no points are assessed"]] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
