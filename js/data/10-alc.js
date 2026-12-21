/* Topic 10 – Alcohol & drugs (manual chapter 6, pp. 114–118; chapter 7, pp. 122–129) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("bac", {
    zh: "血液酒精浓度（BAC）", en: "Blood alcohol concentration (BAC)",
    note: ["0.01% 未满 21 岁 → 0.05% 联锁装置 → 0.08% 成年人酒驾。", "0.01% under 21 → 0.05% interlock → 0.08% adult DUI."],
    rev: ["下列哪一项对应的 BAC 是 {v}？", "Which of these goes with a BAC of {v}?"],
    extra: U.pct("0.02", "0.10", "0.15")
  });

  F("alc-08", "alc.bac", 115, 3,
    "年满 21 岁的驾驶员：BAC 达到 [[0.08%]] 或更高即属酒驾（DUI）。",
    "For drivers 21 and over, driving with a BAC of [[0.08%]] or higher is DUI.",
    { s: ["成年驾驶员的酒驾标准", "the DUI limit for drivers 21 and over"],
      q: ["年满 21 岁的驾驶员，BAC 达到多少就算酒驾？", "For a driver aged 21 or over, at what BAC is it DUI?"] });

  F("alc-01", "alc.bac", 115, 3,
    "未满 21 岁的驾驶员：BAC 达到 [[0.01%]] 或更高就违法。",
    "For drivers under 21, driving with a BAC of [[0.01%]] or higher is illegal.",
    { s: ["未满 21 岁驾驶员的违法标准", "the limit for drivers under 21"],
      q: ["未满 21 岁的驾驶员，BAC 达到多少就违法？", "For a driver under 21, what BAC makes driving illegal?"] });

  F("alc-05", "alc.bac", 127, 2,
    "点火联锁装置：驾驶员的 BAC 超过 [[0.05%]] 时，车辆无法启动。",
    "An ignition interlock device keeps the car from starting when the driver’s BAC is above [[0.05%]].",
    { s: ["点火联锁装置阻止启动的标准", "the level at which an ignition interlock blocks the engine"] });

  G("risk", {
    zh: "酒后车祸风险", en: "Crash risk after drinking",
    rev: ["BAC 达到多少时，车祸风险「{v}」？", "At which BAC is the crash risk {v}?"],
    extra: [["是原来的 10 倍", "ten times as great"], ["减半", "cut in half"]]
  });

  F("alc-risk05", "alc.risk", 115, 2,
    "BAC 略高于 0.05% 时，发生车祸的风险 [[增加一倍]]。",
    "At a BAC slightly above 0.05%, the risk of causing a crash is [[doubled]].",
    { s: ["略高于 0.05%", "slightly above 0.05%"] });

  F("alc-risk10", "alc.risk", 115, 2,
    "BAC 为 0.10% 时，发生车祸的风险 [[是原来的 6 倍]]。",
    "At a BAC of 0.10%, the risk of causing a crash is [[six times as great]].",
    { s: ["0.10%", "0.10%"] });

  F("alc-risk15", "alc.risk", 115, 2,
    "BAC 为 0.15% 时，发生车祸的风险 [[是原来的 25 倍]]。",
    "At a BAC of 0.15%, the risk of causing a crash is [[25 times as great]].",
    { s: ["0.15%", "0.15%"] });

  G("drink", { zh: "酒精常识", en: "Alcohol facts" });

  F("alc-time", "alc.drink", 114, 3,
    "唯一能让人醒酒的是 [[时间]]。",
    "The only thing that sobers a person up is [[time]].",
    { q: ["什么能让喝了酒的人清醒过来？", "What sobers up a person who has been drinking?"],
      d: [["黑咖啡", "black coffee"], ["冷水澡", "a cold shower"], ["吃东西", "food"]] });

  F("alc-drink", "alc.drink", 114, 3,
    "1.5 盎司烈酒、[[12 盎司啤酒]]、5 盎司葡萄酒的酒精含量相同（各约 1/2 盎司）。",
    "1.5 ounces of liquor, [[12 ounces of beer]] and 5 ounces of wine all contain the same amount of alcohol (about 1/2 ounce each).",
    { q: ["多少啤酒的酒精含量相当于 1.5 盎司烈酒或 5 盎司葡萄酒？", "How much beer has the same alcohol as 1.5 ounces of liquor or 5 ounces of wine?"],
      d: [["6 盎司啤酒", "6 ounces of beer"], ["8 盎司啤酒", "8 ounces of beer"], ["24 盎司啤酒", "24 ounces of beer"]] });

  F("alc-what", "alc.drink", 114, 2,
    "重要的不是喝什么酒，而是 [[喝了多少]]。",
    "What matters is not what kind of drink you have but [[how much you drink]].",
    { d: [["酒的颜色", "the color of the drink"], ["酒的价格", "the price of the drink"], ["在哪里喝", "where you drink it"]] });

  F("alc-factors", "alc.drink", 115, 2,
    "BAC 由四个因素决定：饮酒量、体重、喝酒的速度和 [[吃了多少食物]]。",
    "BAC depends on four factors: how much you drink, body weight, how fast you drink and [[the food you have eaten]].",
    { d: [["年龄", "your age"], ["身高", "your height"], ["酒的种类", "the type of drink"]],
      x: ["边喝边吃只能减慢酒精吸收，不能防止 BAC 升高，也不能让人清醒。", "Eating only slows absorption; it does not prevent a high BAC or sober you up."] });

  F("alc-2nd", "alc.drink", 117, 2,
    "在撞车事故的驾驶员体内，除酒精外最常检出的毒品是 [[大麻]]。",
    "After alcohol, the drug found most often in drivers involved in crashes is [[marijuana]].",
    { d: [["可卡因", "cocaine"], ["海洛因", "heroin"], ["感冒药", "cold medicine"]] });

  F("alc-drug", "alc.drink", 117, 2,
    "标签上写着「可能导致困倦或头晕」的药物，[[开车前不应服用]]。",
    "A medicine labeled “may cause drowsiness or dizziness” [[should not be taken before driving]].",
    { d: [["只要有处方就可以照常开车", "is fine for driving with a prescription"],
          ["配咖啡服用就没问题", "is fine if taken with coffee"],
          ["只在夜间才有影响", "matters only at night"]],
      x: ["在任何药物影响下驾驶都违法；酒精绝不能与任何药物混用。", "Driving under the influence of any drug is illegal; never mix alcohol with any medicine."] });

  F("alc-21", "alc.drink", 122, 2,
    "在新泽西，购买、持有或饮用酒精必须年满 [[21 岁]]。",
    "In NJ you must be [[21]] to buy, possess or drink alcohol.",
    { d: U.age(18, 19, 20) });

  G("breath", { zh: "呼吸测试", en: "Breath tests" });

  F("alc-implied", "alc.breath", 127, 3,
    "「默示同意法」：只要在新泽西的公路上开车，就视为已同意在因酒驾被捕后接受 [[呼吸测试]]。",
    "Implied consent law: by driving on NJ roads you have agreed to take [[a breath test]] if arrested for drunk driving.",
    { d: [["视力测试", "a vision test"], ["笔试", "a written test"], ["路考", "a road test"]] });

  F("alc-refuse", "alc.breath", 127, 2,
    "拒绝呼吸测试的后果：[[连续 3 年每年缴 1,000 美元附加费]]，并失去驾驶资格。",
    "Refusing a breath test means [[a $1,000-a-year surcharge for three years]] and loss of driving privileges.",
    { d: [["一次性罚款 100 美元", "a one-time $100 fine"], ["只是口头警告", "only a verbal warning"], ["没有任何处罚", "no penalty at all"]] });

  G("dui", { zh: "酒驾处罚", en: "DUI penalties" });

  F("dui-1-fine", "alc.dui", 123, 2,
    "首次酒驾（BAC 0.08% 至不满 0.10%）：罚款 [[250–400 美元]]。",
    "First DUI (BAC 0.08% to under 0.10%): a fine of [[$250–$400]].",
    { d: U.usd("50-100", "100-200", "1,000-2,000"),
      x: ["BAC 达到 0.10% 或更高的首次酒驾：罚款 300–500 美元。", "A first DUI at a BAC of 0.10% or more: a fine of $300–$500."] });

  F("dui-1-jail", "alc.dui", 123, 2,
    "首次酒驾最高可判 [[30 天]] 监禁。",
    "A first DUI can bring up to [[30 days]] in jail.",
    { d: U.dy(10, 90, 180) });

  F("dui-idrc", "alc.dui", 123, 2,
    "首次酒驾须在醉酒驾驶员资源中心（IDRC）参加 [[12–48 小时]] 的课程。",
    "A first DUI requires [[12–48 hours]] at an Intoxicated Driver Resource Center (IDRC).",
    { d: U.hr("2-6", "6-12", "100-200") });

  F("dui-surcharge", "alc.dui", 123, 2,
    "酒驾定罪后的附加费是 [[每年 1,000 美元，连缴 3 年]]。",
    "The surcharge after a DUI conviction is [[$1,000 a year for three years]].",
    { d: [["一次性 100 美元", "a single $100 payment"],
          ["每年 250 美元，连缴 3 年", "$250 a year for three years"],
          ["每年 500 美元，连缴 2 年", "$500 a year for two years"]] });

  F("dui-u21", "alc.dui", 124, 2,
    "未成年人首次违法（BAC 0.01% 至不满 0.08%）：暂扣驾驶资格 [[30–90 天]]，并做 15–30 天社区服务。",
    "Underage first offense (BAC 0.01% to under 0.08%): loss of driving privileges for [[30–90 days]] and 15–30 days of community service.",
    { d: [["7–14 天", "7–14 days"], ["6–12 个月", "6–12 months"], ["2 年", "2 years"]] });

  F("dui-3", "alc.dui", 126, 1,
    "10 年内第三次酒驾（2019 年 12 月 1 日及以后的违法）：失去驾照 [[8 年]]，罚款 1,000 美元，监禁 180 天。",
    "Third DUI within 10 years (offenses on or after Dec. 1, 2019): loss of license for [[8 years]], a $1,000 fine and 180 days in jail.",
    { d: U.yr(2, 5, 20) });

  F("dui-open", "alc.dui", 129, 2,
    "在车内乘客区携带已开封的酒：首次违法罚款 [[200 美元]]；再犯罚 250 美元或做 10 天社区服务。",
    "An open container of alcohol in the passenger area: [[$200]] for a first offense; $250 or 10 days of community service after that.",
    { d: U.usd(25, 50, "1,000") });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
