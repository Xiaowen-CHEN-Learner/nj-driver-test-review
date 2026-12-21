/* Topic 2 – Seat belts, child seats & vehicle condition (manual chapter 3, pp. 40–51) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("belt", { zh: "安全带", en: "Seat belts" });

  F("belt-all", "belt.belt", 40, 3,
    "新泽西法律规定，乘用车上必须系安全带的是：[[驾驶员和所有乘客]]。",
    "In a passenger vehicle, NJ law requires seat belts for [[the driver and all passengers]].",
    { q: ["按新泽西法律，乘用车上哪些人必须系安全带？", "Under NJ law, who in a passenger vehicle must wear a seat belt?"],
      d: [["只有驾驶员和前排乘客", "only the driver and front-seat passengers"],
          ["只有驾驶员", "the driver only"],
          ["只有驾驶员和未成年乘客", "only the driver and passengers under 18"]] });

  F("belt-resp", "belt.belt", 40, 3,
    "驾驶员要对所有未满 [[18 岁]] 乘客的安全带负责。",
    "The driver is responsible for seat belt use by every passenger under [[18]].",
    { q: ["驾驶员要对多大以下的乘客系安全带负责？", "Up to what age is the driver responsible for a passenger’s seat belt?"],
      d: U.age(8, 16, 21) });

  F("belt-primary", "belt.belt", 40, 2,
    "驾驶员、前排乘客和未满 18 岁的儿童不系安全带，属于 [[主要违法行为]]。",
    "For the driver, front-seat passengers and children under 18, not wearing a seat belt is [[a primary offense]].",
    { d: [["次要违法行为", "a secondary offense"],
          ["只给警告、不算违法", "a matter for a warning only"],
          ["刑事犯罪", "a criminal offense"]],
      x: ["主要违法＝警察可以只因这一项拦车。18 岁及以上的后排乘客属于次要违法：车辆因别的原因被拦下时才开罚单。",
          "Primary offense = police may stop the car for this alone. For rear-seat passengers 18 and over it is secondary: ticketed only when the car is stopped for another reason."] });

  F("belt-surv", "belt.belt", 40, 2,
    "系安全带可以把撞车事故中的生还几率提高 [[60%]]。",
    "Wearing a seat belt improves your chance of surviving a crash by [[60%]].",
    { d: U.pct(20, 40, 90),
      x: ["腰带加肩带一起使用，生还几率提高三到四倍。", "With both lap and shoulder belts the chance of surviving is three to four times better."] });

  G("child", {
    zh: "儿童座椅", en: "Child seats",
    note: ["2 岁 / 30 磅以下后向；4 岁 / 40 磅以下五点式；8 岁 / 57 英寸以下增高座椅；都坐后排。",
           "Under 2 / 30 lb rear-facing; under 4 / 40 lb five-point harness; under 8 / 57 in booster; all in the rear seat."]
  });

  F("child-8", "belt.child", 43, 3,
    "所有未满 [[8 岁]] 的儿童必须坐在后座。",
    "All children under [[8]] must ride in the rear seat.",
    { d: U.age(5, 10, 12),
      x: ["安全建议：12 岁及以下的儿童都应坐后座。车辆没有后座时，8 岁以下儿童可坐前排，但必须使用儿童座椅或增高座椅。",
          "Safety advice: children 12 and under belong in the back. If there is no rear seat, a child under 8 may ride in front, secured in a child restraint or booster."] });

  F("child-57", "belt.child", 42, 3,
    "未满 8 岁且身高不足 [[57 英寸]] 的儿童，必须在后座使用五点式前向儿童座椅或增高座椅。",
    "A child under 8 and shorter than [[57 inches]] must ride in the rear seat in a forward-facing seat with a five-point harness or in a booster seat.",
    { d: U.inch(40, 48, 60) });

  F("child-4", "belt.child", 42, 2,
    "未满 4 岁且体重低于 [[40 磅]] 的儿童，必须在后座使用五点式的后向或前向儿童座椅。",
    "A child under 4 and weighing less than [[40 pounds]] must ride in the rear seat in a rear-facing or forward-facing seat with a five-point harness.",
    { d: U.lb(20, 30, 57) });

  F("child-2", "belt.child", 42, 2,
    "未满 2 岁且体重低于 [[30 磅]] 的儿童，必须使用五点式的后向儿童座椅。",
    "A child under 2 and weighing less than [[30 pounds]] must ride rear-facing in a seat with a five-point harness.",
    { d: U.lb(20, 40, 57) });

  F("child-fine", "belt.child", 43, 2,
    "违反儿童乘客安全法，罚款 [[50–75 美元]]。",
    "Breaking the child passenger safety law brings a fine of [[$50–$75]].",
    { d: U.usd("25-50", "100-200", "250-500") });

  F("child-airbag", "belt.child", 43, 2,
    "后向儿童座椅不能放在前排，除非乘客侧安全气囊 [[已被禁用或关闭]]。",
    "A rear-facing child seat may not go in the front seat unless the passenger-side airbag is [[disabled or turned off]].",
    { d: [["处于启用状态", "switched on"], ["最近检修过", "recently serviced"], ["是侧面气囊", "a side airbag"]] });

  G("cond", { zh: "车况与开车前检查", en: "Vehicle condition" });

  F("cond-9-3", "belt.cond", 51, 3,
    "正常行驶时，双手应握在方向盘的 [[9 点和 3 点]] 位置。",
    "In normal driving, hold the steering wheel at the [[9 and 3 o’clock]] positions.",
    { q: ["正常行驶时，双手应握在方向盘的什么位置？", "Where should your hands be on the steering wheel in normal driving?"],
      d: [["10 点和 2 点", "10 and 2 o’clock"], ["8 点和 4 点", "8 and 4 o’clock"], ["12 点和 6 点", "12 and 6 o’clock"]] });

  F("cond-abs", "belt.cond", 45, 3,
    "有防抱死制动系统（ABS）的车，急刹车的正确方法是 [[持续稳定地踩住踏板]]。",
    "With anti-lock brakes (ABS), the right way to brake hard is [[keeping steady pressure on the pedal]].",
    { q: ["配有 ABS 的车在紧急刹车时，应该怎样踩刹车？", "How should you brake in an emergency in a car with ABS?"],
      d: [["快速反复点踩刹车", "pumping the pedal rapidly"],
          ["先拉手刹再踩刹车", "pulling the parking brake first"],
          ["踩刹车的同时猛打方向盘", "braking while jerking the steering wheel"]],
      x: ["ABS 不要点刹，也不要猛打方向盘。传统刹车抱死时：松开踏板，再用稍小的力重新踩。",
          "Never pump ABS brakes or jerk the wheel. If conventional brakes lock: release the pedal, then press again a little less hard."] });

  F("cond-brake25", "belt.cond", 45, 2,
    "刹车正常的车，以 20 英里/小时行驶时应能在 [[25 英尺]] 内停住。",
    "With good brakes, a car going 20 mph should be able to stop within [[25 feet]].",
    { d: U.ft(10, 50, 100) });

  F("cond-tread", "belt.cond", 46, 2,
    "轮胎的胎面花纹深度小于 [[1/16 英寸]] 就不应再上路。",
    "Do not drive on tires that have less than [[1/16 inch]] of tread.",
    { d: [["1/8 英寸", "1/8 inch"], ["1/4 英寸", "1/4 inch"], ["1/2 英寸", "1/2 inch"]] });

  F("cond-horn", "belt.cond", 54, 2,
    "喇叭声在正常情况下应能在至少 [[200 英尺]] 外听到。",
    "Under normal conditions the horn should be heard from at least [[200 feet]] away.",
    { d: U.ft(50, 100, 500) });

  F("cond-tint", "belt.cond", 47, 2,
    "新泽西法律禁止贴膜着色的车窗是：[[挡风玻璃和前侧窗]]。",
    "NJ law prohibits added tinting on [[the windshield and front side windows]].",
    { d: [["后窗和后侧窗", "the rear window and rear side windows"],
          ["所有车窗", "every window"],
          ["只有天窗", "the sunroof only"]] });

  F("cond-snow", "belt.cond", 47, 2,
    "开车前不清除车上的冰雪，罚款 [[25–75 美元]]，无论冰雪是否掉落。",
    "Not clearing snow and ice off your vehicle before driving brings a fine of [[$25–$75]], whether or not any falls off.",
    { d: U.usd("5-10", "100-200", "250-500"),
      x: ["如果飞落的冰雪造成伤亡或财产损失，私家车驾驶员罚 200–1,000 美元。",
          "If flying snow or ice causes injury, death or property damage, the driver of a private car is fined $200–$1,000."] });

  F("cond-idle", "belt.cond", 50, 2,
    "法律规定，车辆怠速（空转）不得超过 [[3 分钟]]。",
    "By law a vehicle may idle for no more than [[3 minutes]].",
    { d: U.min(1, 5, 10),
      x: ["每次违法罚款 250–1,000 美元。", "Each violation brings a fine of $250–$1,000."] });

  F("cond-co", "belt.cond", 47, 2,
    "汽车尾气中的一氧化碳是一种 [[无色无味的]]气体，可以致命。",
    "Carbon monoxide in car exhaust is a [[colorless, odorless]] gas that can kill.",
    { d: [["有刺鼻气味的", "sharp-smelling"], ["淡蓝色的", "pale blue"], ["只在冬天产生的", "winter-only"]],
      x: ["不要在车库或密闭空间里让车空转，即使车库门开着。", "Never idle a car in a garage or enclosed space, even with the garage door open."] });

  F("cond-backup", "belt.cond", 45, 1,
    "车辆向前行驶时亮着倒车灯是 [[违法的]]。",
    "Driving forward with the back-up lights on is [[against the law]].",
    { d: [["合法的", "legal"], ["只在夜间违法", "illegal only at night"], ["雾天的建议做法", "recommended in fog"]] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
