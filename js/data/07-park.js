/* Topic 7 – Headlights, parking & cell phones (manual chapter 4, pp. 83–87) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("light", { zh: "大灯", en: "Headlights" });

  F("light-sun", "park.light", 83, 3,
    "大灯必须在 [[日落后半小时到日出前半小时]] 之间开启。",
    "Headlights must be on from [[half an hour after sunset to half an hour before sunrise]].",
    { q: ["法律规定哪个时段必须开大灯？", "During which hours does the law require headlights?"],
      d: [["日落到日出", "sunset to sunrise"],
          ["日落前一小时到日出后一小时", "one hour before sunset to one hour after sunrise"],
          ["晚上 8 点到早上 6 点", "8 in the evening to 6 in the morning"]] });

  F("light-500", "park.light", 83, 3,
    "能见度为 [[500 英尺]] 或以下时，必须开大灯。",
    "Headlights are required whenever visibility is [[500 feet]] or less.",
    { d: U.ft(100, 200, "1,000") });

  F("light-wiper", "park.light", 83, 3,
    "只要 [[开着雨刷]]，就必须同时开大灯。",
    "Whenever [[the windshield wipers are in use]], the headlights must be on too.",
    { d: [["车速超过 50 英里/小时", "you are going over 50 mph"], ["在高速公路上行驶", "you are on a highway"], ["车上载有乘客", "you are carrying passengers"]],
      x: ["也就是下雨、下雪、结冰的时候。", "That means in rain, snow and ice."] });

  F("light-low", "park.light", 83, 3,
    "跟在别的车后面，或有车迎面驶来时，应使用 [[近光灯]]。",
    "Use [[low beams]] when you are following another vehicle or when one is coming toward you.",
    { d: [["远光灯", "high beams"], ["停车灯", "parking lights only"], ["双闪灯", "hazard lights"]],
      x: ["远光灯只用于视线内没有其他车辆的开阔乡间道路。", "High beams are for open country driving when no other vehicle is in sight."] });

  F("light-glare", "park.light", 83, 2,
    "被对面的远光灯晃到之后，眼睛需要 [[3–5 秒]] 才能恢复。",
    "After the glare of oncoming high beams, your eyes need [[3–5 seconds]] to recover.",
    { d: [["不到 1 秒", "less than 1 second"], ["10–15 秒", "10–15 seconds"], ["30 秒", "30 seconds"]] });

  F("light-lookright", "park.light", 83, 3,
    "对面的车开着远光灯驶来时，应 [[看向道路右侧边缘]]，直到会车结束。",
    "When a car comes toward you with its high beams on, [[look toward the right side of the road]] until it has passed.",
    { d: [["也打开远光灯回应", "switch on your own high beams"], ["盯着对方的车灯", "look straight at its headlights"], ["闭上一只眼睛", "close one eye"]] });

  G("pdist", {
    zh: "不得停车的距离", en: "No-parking distances",
    note: ["从小到大：10 消防栓 → 20 消防站入口 → 25 路口人行横道 → 50 停车标志和铁路道口 → 75 消防站对面。",
           "Smallest to largest: 10 hydrant → 20 fire station entrance → 25 crosswalk → 50 stop sign and railroad crossing → 75 opposite a fire station."],
    rev: ["下列哪个地点，规定「{v}以内不得停车」？", "Where is parking banned within {v}?"],
    extra: U.ft(5, 15, 100)
  });

  F("pk-hydrant", "park.pdist", 85, 3,
    "距离消防栓 [[10 英尺]] 以内不得停车。",
    "No parking within [[10 feet]] of a fire hydrant.",
    { s: ["消防栓", "a fire hydrant"],
      q: ["停车时，至少要离消防栓多远？", "How far from a fire hydrant must you park?"] });

  F("pk-fire20", "park.pdist", 85, 2,
    "距离消防站的车道入口 [[20 英尺]] 以内不得停车。",
    "No parking within [[20 feet]] of the driveway entrance to a fire station.",
    { s: ["消防站的车道入口", "the driveway entrance to a fire station"] });

  F("pk-crosswalk", "park.pdist", 85, 3,
    "距离路口的人行横道 [[25 英尺]] 以内不得停车。",
    "No parking within [[25 feet]] of a crosswalk at an intersection.",
    { s: ["路口的人行横道", "a crosswalk at an intersection"],
      q: ["停车时，至少要离路口的人行横道多远？", "How far from a crosswalk at an intersection must you park?"] });

  F("pk-stop", "park.pdist", 85, 3,
    "距离停车标志（STOP）[[50 英尺]] 以内不得停车。",
    "No parking within [[50 feet]] of a stop sign.",
    { s: ["停车标志（STOP）", "a stop sign"] });

  F("pk-rr", "park.pdist", 85, 3,
    "距离铁路道口 [[50 英尺]] 以内不得停车。",
    "No parking within [[50 feet]] of a railroad crossing.",
    { s: ["铁路道口", "a railroad crossing"] });

  F("pk-fire75", "park.pdist", 85, 2,
    "消防站入口对面的街道上，[[75 英尺]] 以内不得停车。",
    "On the street opposite a fire station entrance, no parking within [[75 feet]].",
    { s: ["消防站入口对面的街道", "the street opposite a fire station entrance"] });

  G("pwhere", { zh: "不得停车的地点", en: "Where you may not park" });

  F("pk-places", "park.pwhere", 85, 2,
    "不得停车：{{人行横道上}}、{{人行道上}}、{{公交车站区}}、{{路口内}}、{{车道出入口前}}、{{桥梁和隧道内}}，以及 [[州际公路上]]。",
    "No parking {{on a crosswalk}}, {{on a sidewalk}}, {{in a bus stop zone}}, {{within an intersection}}, {{in front of a driveway}}, {{on a bridge or in a tunnel}}, or [[on an interstate highway]].",
    { q: ["下列哪个地方禁止停车？", "Where is parking prohibited?"],
      d: [["自家车道上", "in your own driveway"], ["商场停车场内", "in a shopping-center parking lot"], ["限时停车位内", "in a time-limited parking space"]] });

  F("pk-double", "park.pwhere", 85, 2,
    "[[并排停车（停在已靠边停放的车旁边）]] 是违法的。",
    "[[Double parking (stopping beside a car already parked at the curb)]] is illegal.",
    { q: ["下列哪种停车方式是违法的？", "Which of these ways of parking is illegal?"],
      d: [["在限时车位内按时停车", "Parking in a time-limited space within the limit"],
          ["在自家车道上停车", "Parking in your own driveway"],
          ["平行停车时离路缘 6 英寸以内", "Parallel parking within 6 inches of the curb"]] });

  F("pk-emergency", "park.pwhere", 85, 2,
    "车辆故障等紧急情况必须停车时：[[停在右侧路肩并打开双闪]]。",
    "If a breakdown or other emergency forces you to stop, [[pull onto the right shoulder and turn on your emergency flashers]].",
    { d: [["停在行车道上并打开远光灯", "stop in the travel lane with your high beams on"],
          ["停在最左侧车道", "stop in the far left lane"],
          ["停在出口匝道中间", "stop in the middle of an exit ramp"]] });

  G("phone", { zh: "手机", en: "Cell phones" });

  F("ph-primary", "park.phone", 85, 3,
    "开车时使用手持手机或发短信，属于 [[主要违法行为]]。",
    "Using a hand-held phone or texting while driving is [[a primary offense]].",
    { d: [["次要违法行为", "a secondary offense"],
          ["只有造成事故才算违法", "an offense only if it causes a crash"],
          ["只针对新手的违规", "a violation for new drivers only"]],
      x: ["主要违法＝警察可以只因这一项拦车开罚单。", "Primary offense = police may stop and ticket you for this alone."] });

  F("ph-handsfree", "park.phone", 85, 2,
    "对普通驾照持有人来说，使用免提电话是 [[合法但强烈不建议的]]。",
    "For regular license holders, using a hands-free phone is [[legal but strongly discouraged]].",
    { d: [["完全禁止的", "completely prohibited"], ["受到鼓励的", "encouraged"], ["只在高速公路上合法", "legal only on highways"]],
      x: ["GDL 驾驶员和校车司机连免提也不能用。", "GDL drivers and school bus drivers may not use even hands-free phones."] });

  F("ph-emerg", "park.phone", 86, 2,
    "只有在火灾、车祸、严重道路危险、医疗急救或危险品事故等紧急情况下才可使用手持手机，而且 [[一只手必须留在方向盘上]]。",
    "A hand-held phone may be used only in an emergency (fire, crash, serious road hazard, medical or hazardous-material emergency), and even then [[one hand must stay on the wheel]].",
    { d: [["必须先打开双闪", "the hazard lights must be on first"],
          ["车速必须低于 25 英里/小时", "the speed must be under 25 mph"],
          ["通话不得超过 1 分钟", "the call must last under one minute"]] });

  G("phfine", {
    zh: "手持手机的罚款", en: "Fines for hand-held phone use",
    note: ["每次上一个台阶：200–400 → 400–600 → 600–800。", "Each step up: 200–400 → 400–600 → 600–800."],
    rev: ["手持手机的哪一次违法，罚款是 {v}？", "Which hand-held phone offense carries a fine of {v}?"],
    extra: U.usd("50-100", "100-200", "1,000-2,000")
  });

  F("ph-fine1", "park.phfine", 86, 3,
    "手持手机第一次违法，罚款 [[200–400 美元]]。",
    "First offense for hand-held phone use: a fine of [[$200–$400]].",
    { s: ["第一次违法", "a first offense"] });

  F("ph-fine2", "park.phfine", 86, 2,
    "手持手机第二次违法（10 年内），罚款 [[400–600 美元]]。",
    "Second offense for hand-held phone use (within 10 years): a fine of [[$400–$600]].",
    { s: ["第二次违法", "a second offense"] });

  F("ph-fine3", "park.phfine", 86, 2,
    "手持手机第三次及以后违法，罚款 [[600–800 美元]]，并记 {{3 分}}，还可能吊销驾照 {{90 天}}。",
    "Third and later offenses for hand-held phone use: a fine of [[$600–$800]], plus {{3 points}} and a possible {{90-day}} suspension.",
    { s: ["第三次及以后违法", "a third or later offense"] });

  G("litter", { zh: "乱扔垃圾", en: "Littering" });

  F("pk-litter", "park.litter", 87, 2,
    "从车上向道路抛掷危险物品，最高可罚 [[1,000 美元]]。",
    "Throwing hazardous objects from a vehicle onto the road can bring a fine of up to [[$1,000]].",
    { d: U.usd(100, 250, "5,000"),
      x: ["在行驶中向窗外扔垃圾，还可能被吊销驾照。", "Throwing trash out the window of a moving vehicle can also cost you your license."] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
