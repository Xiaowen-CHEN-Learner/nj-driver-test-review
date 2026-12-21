/* Topic 6 – When you must stop: railroad crossings, school buses, emergency vehicles, police (manual chapter 4, pp. 74–82) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("sdistance", {
    zh: "要记的距离", en: "Distances to remember",
    note: ["15 铁路道口 → 25 校车 → 200 消防车 → 300 应急车辆后方。",
           "15 railroad crossing → 25 school bus → 200 fire vehicle → 300 behind an emergency vehicle."],
    rev: ["下列哪一项的规定距离是 {v}？", "Which of these involves a distance of {v}?"],
    extra: U.ft(10, 50, 100, 500)
  });

  F("stop-rr15", "stop.sdistance", 76, 3,
    "铁路道口的红灯闪烁、铃响或栏杆放下时，必须在距道口至少 [[15 英尺]] 处停车。",
    "When lights flash, bells ring or gates come down at a railroad crossing, stop at least [[15 feet]] from the crossing.",
    { s: ["在有火车信号的铁路道口前停车", "stopping at an active railroad crossing"],
      q: ["铁路道口的红灯在闪，你至少要停在离道口多远的地方？", "Red lights are flashing at a railroad crossing. How far from the crossing must you stop?"] });

  F("stop-bus25", "stop.sdistance", 77, 3,
    "校车闪着红灯停下时，必须在距校车至少 [[25 英尺]] 处停车。",
    "When a school bus has stopped with its red lights flashing, stop at least [[25 feet]] away from it.",
    { s: ["为闪红灯的校车停车", "stopping for a school bus with flashing red lights"],
      q: ["校车闪着红灯停下，你至少要停在离它多远的地方？", "A school bus has stopped with red lights flashing. How far away must you stop?"] });

  F("stop-fire200", "stop.sdistance", 78, 2,
    "不得把车停在正在作业的消防车 [[200 英尺]] 以内，也不得压过消防水带。",
    "Do not park within [[200 feet]] of a fire department vehicle in service, and do not drive over a fire hose.",
    { s: ["在作业中的消防车附近停车", "parking near a fire department vehicle in service"] });

  F("stop-emg300", "stop.sdistance", 78, 3,
    "应急车辆通过后，要与它保持至少 [[300 英尺]] 的距离。",
    "After an emergency vehicle has passed, stay at least [[300 feet]] behind it.",
    { s: ["跟在鸣笛的应急车辆后面", "following an emergency vehicle that is signaling"] });

  G("sspeed", {
    zh: "可以慢速通过的情况", en: "When you may pass slowly",
    rev: ["下列哪种情况的车速上限是 {v}？", "Which situation has a limit of {v}?"],
    extra: U.mph(5, 20, 25)
  });

  F("stop-bus-median", "stop.sspeed", 77, 3,
    "校车在安全岛或凸起的中央隔离带另一侧时，不必停车，但要减速到 [[10 英里/小时]]。",
    "If a school bus is on the other side of a safety island or raised median, you need not stop, but slow down to [[10 mph]].",
    { s: ["校车在中央隔离带的另一侧", "a school bus across a raised median"] });

  F("stop-bus-school", "stop.sspeed", 77, 2,
    "校车停在学校正前方上下学生时，可从任一方向以不超过 [[10 英里/小时]] 的速度通过。",
    "When a school bus is stopped directly in front of a school to pick up or let off children, you may pass in either direction at no more than [[10 mph]].",
    { s: ["校车停在学校正前方", "a school bus stopped right in front of a school"] });

  F("stop-ice15", "stop.sspeed", 78, 3,
    "冷饮车（冰淇淋车）闪红灯并伸出停车臂时：先停车，再以不超过 [[15 英里/小时]] 的速度驶过。",
    "For a frozen dessert (ice cream) truck showing flashing red lights and a stop arm: stop, then drive past at no more than [[15 mph]].",
    { s: ["驶过闪红灯的冷饮车", "driving past an ice cream truck with flashing red lights"] });

  G("bus", { zh: "校车", en: "School buses" });

  F("stop-bus-lights", "stop.bus", 77, 2,
    "校车在停车前先亮 [[黄色（琥珀色）]] 灯，停稳后亮红灯。",
    "A school bus shows [[yellow (amber)]] lights before it stops and red lights once it has stopped.",
    { d: [["绿色", "green"], ["蓝色", "blue"], ["白色", "white"]] });

  F("stop-bus-go", "stop.bus", 77, 2,
    "为校车停车后，要等到 [[校车的信号灯熄灭]] 才能继续行驶，并仍须留意过马路的儿童。",
    "After stopping for a school bus, go on only when [[the bus’s signal lights are turned off]], and still watch for children crossing.",
    { d: [["后面的车鸣喇叭", "the car behind you honks"], ["停满 3 秒", "you have waited three seconds"], ["对向车辆开始行驶", "oncoming cars start moving"]] });

  G("rr", { zh: "铁路道口", en: "Railroad crossings" });

  F("stop-rr-mile", "stop.rr", 76, 2,
    "以 60 英里/小时或更高速度行驶的火车，大多需要 [[超过 1 英里]] 才能停下。",
    "Most trains traveling 60 mph or faster need [[more than a mile]] to stop.",
    { d: [["大约 300 英尺", "about 300 feet"], ["大约 500 英尺", "about 500 feet"], ["大约四分之一英里", "about a quarter of a mile"]] });

  F("stop-rr-veh", "stop.rr", 76, 2,
    "[[校车、公共汽车和运载危险品的车辆]] 在铁路道口必须停车，跟在它们后面要随时准备停车。",
    "[[School buses, other buses and vehicles carrying hazardous materials]] must stop at railroad crossings, so be ready to stop behind them.",
    { q: ["哪些车辆即使没有火车信号，也必须在铁路道口停车？", "Which vehicles must stop at railroad crossings even when no train is signaled?"],
      d: [["摩托车和轻便摩托车", "Motorcycles and mopeds"],
          ["所有皮卡和 SUV", "All pickup trucks and SUVs"],
          ["出租车和网约车", "Taxis and ride-share cars"]] });

  F("stop-rr-tracks", "stop.rr", 76, 2,
    "正在穿越铁轨时警告装置启动了，应 [[立即继续开到铁轨另一侧]]。",
    "If the warning devices come on while you are crossing the tracks, [[keep going to the other side at once]].",
    { d: [["原地停车等待", "stop where you are and wait"], ["倒车退回去", "back up off the tracks"], ["下车查看情况", "get out and look around"]] });

  G("emv", { zh: "应急车辆与避让法", en: "Emergency vehicles and the Move Over Law" });

  F("stop-emg-right", "stop.emv", 78, 3,
    "应急车辆鸣笛或闪着红、蓝灯驶来时：[[驶向道路最右侧并停车]]，等它通过。",
    "When an emergency vehicle approaches with its siren or flashing red or blue lights, [[steer to the extreme right of the road and stop]] until it has passed.",
    { q: ["救护车鸣笛从后方驶来，你应该怎么做？", "An ambulance with its siren on is coming up behind you. What should you do?"],
      d: [["在原车道立即刹停", "stop at once in your lane"],
          ["加速给它让出空间", "speed up to clear the way"],
          ["驶向最左侧并减速", "move to the far left and slow down"]] });

  F("stop-blue", "stop.emv", 78, 2,
    "志愿消防员或救援队员开私家车出勤时，使用 [[蓝色]] 警灯。",
    "Volunteer fire and rescue squad members responding in private vehicles use [[blue]] lights.",
    { d: [["绿色", "green"], ["黄色", "yellow"], ["白色", "white"]] });

  F("stop-moveover", "stop.emv", 78, 3,
    "「避让法」：驶近停在路边、闪着灯的应急车、拖车、养护车，或开着双闪的故障车时，首先应 [[变到不相邻的车道]]。",
    "Move Over Law: approaching a stopped emergency vehicle, tow truck or maintenance vehicle with flashing lights, or a disabled vehicle with its hazard lights on, your first duty is to [[change into a lane not next to it]].",
    { q: ["前方路肩上停着一辆闪灯的拖车，按「避让法」你首先应该怎么做？",
          "A tow truck with flashing lights is stopped on the shoulder ahead. Under the Move Over Law, what is your first duty?"],
      d: [["在它后面停车等待", "stop behind it and wait"],
          ["鸣喇叭后照常通过", "sound your horn and pass as usual"],
          ["打开远光灯提醒对方", "switch on your high beams as a warning"]],
      x: ["无法安全变道时：把车速降到限速以下，并随时准备停车。", "If you cannot change lanes safely, slow down below the posted limit and be ready to stop."] });

  F("stop-moveover-fine", "stop.emv", 78, 2,
    "违反「避让法」罚款 [[100–500 美元]]。",
    "Breaking the Move Over Law brings a fine of [[$100–$500]].",
    { d: U.usd("25-75", "50-200", "500-1,000") });

  G("other", { zh: "其他必须停车的情况", en: "Other times you must stop" });

  F("stop-blind", "stop.other", 75, 2,
    "对使用白色或金属手杖、或带着导盲犬的视障行人，驾驶员必须 [[停车]]。",
    "For a blind pedestrian using a white or metallic cane or a guide dog, a driver must [[stop]].",
    { d: [["鸣喇叭提醒", "sound the horn"], ["减速绕行", "slow down and go around"], ["闪大灯示意", "flash the headlights"]] });

  F("stop-alley", "stop.other", 75, 2,
    "从小巷、私人车道或建筑物驶出时，[[必须先停车]]。",
    "Coming out of an alley, private driveway or building, you [[must stop first]].",
    { d: [["只需鸣喇叭", "need only sound the horn"],
          ["有路权，不必停车", "have the right-of-way and need not stop"],
          ["只在夜间需要停车", "must stop only at night"]] });

  G("police", { zh: "被警察拦停", en: "Being pulled over" });

  F("stop-police", "stop.police", 81, 3,
    "被警察拦停并靠右停好车后：[[留在车内，双手放在看得见的地方]]。",
    "Once you have pulled over for the police: [[stay in the car with your hands in view]].",
    { q: ["被警察拦停并靠边停好车后，你应该怎么做？", "You have been pulled over and have stopped on the right. What should you do next?"],
      d: [["立即下车走向警车", "get out and walk to the police car"],
          ["马上翻找手套箱里的证件", "start searching the glove box for your papers"],
          ["关紧车窗、锁上车门", "close the windows and lock the doors"]],
      x: ["夜间打开车内灯，调低音乐，摇下车窗；伸手拿证件前先告诉警官。",
          "At night switch on the interior light, turn the music down, roll down the window; tell the officer before you reach for anything."] });

  F("stop-police-argue", "stop.police", 82, 2,
    "对罚单有异议时：[[不要当场争辩，之后向法院申诉]]。",
    "If you disagree with a ticket, [[do not argue at the scene; contest it later in court]].",
    { d: [["当场拒收并驾车离开", "refuse it and drive away"],
          ["要求换一名警官处理", "demand a different officer"],
          ["当场付现金了结", "pay cash on the spot to settle it"]] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
