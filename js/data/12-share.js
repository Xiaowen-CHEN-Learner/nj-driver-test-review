/* Topic 12 – Sharing the road (manual chapter 8, pp. 144–155) and vehicle paperwork (chapter 9, pp. 158–161) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("vru", { zh: "行人与骑车人", en: "Pedestrians and cyclists" });

  F("sh-4ft", "share.vru", 146, 3,
    "《安全超车法》：在单车道道路上超越行人、骑车人等弱势道路使用者时，至少留出 [[4 英尺]] 的横向距离。",
    "Safe Passing Law: on a single-lane road, leave at least [[4 feet]] of space when you pass a pedestrian, cyclist or other vulnerable road user.",
    { q: ["在单车道道路上超越骑自行车的人，至少要留出多大的横向距离？", "On a single-lane road, how much room must you leave when passing a cyclist?"],
      d: U.ft(2, 3, 10),
      x: ["有相邻车道可用时，应先变到相邻车道再超越。", "Where there is another lane to move into, change lanes to pass."] });

  F("sh-25", "share.vru", 146, 3,
    "如果留不出 4 英尺，必须减速到 [[25 英里/小时]] 并随时准备停车，等安全后再超过。",
    "If 4 feet is not possible, slow to [[25 mph]] and be prepared to stop until it is safe to pass.",
    { d: U.mph(5, 15, 35) });

  F("sh-ped-85", "share.vru", 144, 2,
    "车速 20 英里/小时撞上行人，行人死亡率约为 5%；车速 40 英里/小时则高达 [[85%]]。",
    "A pedestrian hit at 20 mph has about a 5% chance of dying; at 40 mph the figure jumps to [[85%]].",
    { d: U.pct(10, 25, 50) });

  F("sh-multilane", "share.vru", 145, 2,
    "在多车道道路上为行人停车时，要 [[停在离人行横道足够远的地方]]，以免挡住相邻车道驾驶员的视线。",
    "When stopping for a pedestrian on a multi-lane road, [[stop well back from the crosswalk]] so drivers in the next lane can still see.",
    { d: [["紧贴人行横道线停车", "stop right at the edge of the crosswalk"],
          ["停到人行横道上", "stop on the crosswalk itself"],
          ["越过人行横道后再停", "stop just past the crosswalk"]] });

  F("sh-facing", "share.vru", 146, 2,
    "在没有人行道的路上，行人应 [[迎着来车方向]] 靠边行走。",
    "Where there is no sidewalk, pedestrians should walk [[facing oncoming traffic]].",
    { d: [["顺着车流方向", "with the flow of traffic"], ["在道路中间", "in the middle of the road"], ["只走道路右侧", "on the right side only"]] });

  F("sh-bike-rights", "share.vru", 150, 3,
    "骑自行车的人、滑板和直排轮滑者，[[与机动车拥有相同的权利和责任]]。",
    "Bicyclists, skateboarders and inline skaters have [[the same rights and responsibilities as motor vehicles]].",
    { d: [["没有使用道路的权利", "no right to use the road"],
          ["只能在人行道上通行", "the right to use sidewalks only"],
          ["拥有比机动车更高的路权", "greater rights than motor vehicles"]] });

  F("sh-moto", "share.vru", 146, 2,
    "与其他车辆相比，摩托车的刹车距离 [[更短]]，所以不要跟得太近。",
    "Compared with other vehicles, a motorcycle’s stopping distance is [[shorter]], so never follow one too closely.",
    { d: [["更长", "longer"], ["完全相同", "exactly the same"]] });

  F("sh-horse", "share.vru", 155, 2,
    "接近或超越骑马的人或马车时，必须把车速降到 [[25 英里/小时]] 或更低。",
    "When approaching or passing a horseback rider or horse-drawn vehicle, slow to [[25 mph]] or less.",
    { d: U.mph(10, 15, 35),
      x: ["对方示意或要求时必须停车，直到马匹安全通过。", "If the rider signals or asks, stop and stay stopped until the horse has passed."] });

  F("sh-moped", "share.vru", 150, 2,
    "轻便摩托车（moped）的车速不得超过 [[25 英里/小时]]。",
    "A moped may not be driven faster than [[25 mph]].",
    { d: U.mph(15, 35, 50) });

  G("truck", { zh: "卡车与大客车", en: "Trucks and buses" });

  F("sh-nozone-rear", "share.truck", 148, 2,
    "卡车后方的盲区（禁区）长达 [[200 英尺]]。",
    "A truck’s rear blind spot (No-Zone) extends up to [[200 feet]] behind it.",
    { d: U.ft(20, 50, 500) });

  F("sh-nozone-front", "share.truck", 148, 2,
    "卡车前方的盲区（禁区）为 [[10–20 英尺]]。",
    "A truck’s front blind spot (No-Zone) covers [[10–20 feet]] ahead of it.",
    { d: U.ft("2-5", "50-100", "200-300") });

  F("sh-truck-25", "share.truck", 147, 2,
    "恶劣天气下，卡车、拖车或大客车停车所需的时间可能延长 [[25%]]。",
    "In bad weather a truck, tractor-trailer or bus can take up to [[25%]] longer to stop.",
    { d: U.pct(5, 10, 75) });

  F("sh-truck-front", "share.truck", 149, 3,
    "超越卡车后，要等到 [[能从后视镜里看到卡车的整个车头]]，才能并回它前面。",
    "After passing a truck, do not pull back in front of it until [[you can see the whole front of the truck in your rearview mirror]].",
    { d: [["领先它一个车身", "you are one car length ahead"],
          ["卡车司机闪灯示意", "the truck driver flashes the lights"],
          ["已打转向灯 3 秒", "you have signaled for three seconds"]] });

  F("sh-truck-wide", "share.truck", 149, 3,
    "卡车右转前，可能会先 [[向左大幅摆动]]，所以绝不要挤到它右侧，也不要从右侧超越卡车。",
    "Before turning right, a truck may first [[swing wide to the left]], so never squeeze in on its right or pass a truck on the right.",
    { d: [["向右紧贴路缘", "hug the right curb"], ["加速", "speed up"], ["倒车", "back up"]] });

  G("train", { zh: "火车", en: "Trains" });

  F("sh-train-row", "share.train", 153, 3,
    "在铁路道口，优先通行权永远属于 [[火车]]。",
    "At a railroad crossing, the right-of-way always belongs to [[the train]].",
    { d: [["先到的一方", "whoever arrives first"], ["机动车", "motor vehicles"], ["右侧来车", "the vehicle on the right"]] });

  F("sh-train-100", "share.train", 153, 2,
    "在铁路道口 [[100 英尺]] 范围内不要超越其他车辆。",
    "Do not pass other vehicles within [[100 feet]] of a railroad crossing.",
    { d: U.ft(15, 25, 50) });

  F("sh-train-gear", "share.train", 153, 2,
    "驾驶手动挡车辆穿越铁轨时，[[不要换挡]]。",
    "In a manual-transmission car, [[do not shift gears]] while crossing railroad tracks.",
    { d: [["挂空挡滑行", "coast in neutral"], ["换到最高挡", "shift up to top gear"], ["在铁轨上停下再起步", "stop on the tracks and start again"]] });

  G("reg", { zh: "登记与车牌", en: "Registration and plates" });

  F("veh-title", "share.reg", 158, 2,
    "新买的车上路前，必须先办好 [[产权、登记和保险]]。",
    "Before a newly bought vehicle is driven on public roads it must be [[titled, registered and insured]].",
    { d: [["清洗和打蜡", "washed and waxed"],
          ["检验和贴膜", "inspected and tinted"],
          ["登记，其余手续可在 60 天内补办", "registered, with the rest due within 60 days"]] });

  F("veh-60", "share.reg", 158, 3,
    "搬到新泽西后，车辆必须在 [[60 天]] 内办理产权和登记（原州登记更早到期的要提前办）。",
    "After moving to NJ, you must title and register your vehicle within [[60 days]] (sooner if the old registration expires first).",
    { d: U.dy(14, 30, 90) });

  F("veh-newreg", "share.reg", 158, 2,
    "全新车辆的首次登记有效期为 [[4 年]]；其他登记通常为 1 年。",
    "The first registration of a brand-new vehicle is good for [[4 years]]; other registrations usually last one year.",
    { d: U.yr(2, 3, 5) });

  F("veh-plates", "share.reg", 159, 2,
    "乘用车的车牌数量：[[2 块]]。",
    "Number of license plates on a passenger vehicle: [[two]].",
    { d: [["1 块", "one"], ["3 块", "three"], ["4 块", "four"]],
      x: ["车头和车尾各一块；拖车、轻便摩托车和摩托车只有 1 块。", "One in front and one in back; trailers, mopeds and motorcycles get one."] });

  F("veh-plate-light", "share.reg", 159, 2,
    "后车牌必须有照明，夜间在 [[50 英尺]] 外能看清。",
    "The rear plate must be lighted so that it can be seen from [[50 feet]] away at night.",
    { d: U.ft(10, 100, 500) });

  F("veh-plate-24h", "share.reg", 159, 2,
    "车牌丢失或损坏，要在 [[24 小时]] 内到 MVC 车辆中心更换。",
    "Replace lost or damaged plates at an MVC Vehicle Center within [[24 hours]].",
    { d: [["1 周", "1 week"], ["10 天", "10 days"], ["30 天", "30 days"]] });

  G("insp", { zh: "检验与保险", en: "Inspection and insurance" });

  F("veh-insp2", "share.insp", 160, 3,
    "车龄超过 5 年的汽油乘用车，必须每 [[2 年]] 检验一次。",
    "Gasoline passenger vehicles more than five model years old must be inspected every [[2 years]].",
    { d: [["6 个月", "6 months"], ["3 年", "3 years"], ["5 年", "5 years"]] });

  F("veh-insp5", "share.insp", 160, 2,
    "新乘用车在最初登记后的 [[5 年]] 内免于检验。",
    "A new passenger vehicle is exempt from inspection for the first [[5 years]] after its initial registration.",
    { d: U.yr(1, 2, 10) });

  F("veh-insp14", "share.insp", 160, 2,
    "从外州迁入、车龄已满 5 年的车辆，必须在登记后 [[14 天]] 内接受检验。",
    "A vehicle five or more model years old brought in from another state must be inspected within [[14 days]] of registration.",
    { d: U.dy(7, 30, 60) });

  F("veh-ins", "share.insp", 161, 3,
    "在新泽西登记的每辆车，都必须购买 [[责任保险]]。",
    "Every vehicle registered in NJ must be covered by [[liability insurance]].",
    { d: [["碰撞险", "collision insurance"], ["全险", "comprehensive insurance"], ["人寿保险", "life insurance"]] });

  F("veh-ins-card", "share.insp", 161, 2,
    "保险身份卡必须 [[随车携带]]。",
    "The insurance ID card must be [[kept in the vehicle]].",
    { d: [["留在家中保管", "kept safely at home"], ["交给 MVC 保管", "left with the MVC"], ["寄回保险公司", "mailed back to the insurer"]],
      x: ["检验前、发生事故时和被警察拦下时都要出示；电子版也可以。", "Show it before inspection, after a crash and when stopped by police; an electronic copy is accepted."] });

  F("veh-ins-plates", "share.insp", 161, 2,
    "车辆终止保险后，必须 [[把车牌交还给 MVC]]。",
    "If you end the insurance on a vehicle, you must [[return its license plates to the MVC]].",
    { d: [["把车牌留在车上", "leave the plates on the car"], ["自行销毁车牌", "destroy the plates yourself"], ["把车牌交给保险公司", "give the plates to the insurer"]] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
