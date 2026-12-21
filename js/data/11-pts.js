/* Topic 11 – Points & penalties (manual chapter 7, pp. 122–140) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("sys", { zh: "记分制度", en: "How the point system works" });

  F("pts-priv", "pts.sys", 122, 3,
    "在新泽西，开车被视为一种 [[特权]]，而不是权利。",
    "In NJ, driving is considered a [[privilege]], not a right.",
    { d: [["义务", "duty"], ["公民自由", "civil liberty"], ["合同", "contract"]] });

  F("pts-12", "pts.sys", 133, 3,
    "驾驶记录累计达到 [[12 分]]，就会收到 MVC 的驾照暂扣通知。",
    "Once [[12 points]] build up on your record, the MVC sends you a notice of scheduled suspension.",
    { q: ["驾驶记录累计达到多少分，会收到 MVC 的驾照暂扣通知？", "How many points on your record bring a notice of scheduled suspension from the MVC?"],
      d: U.pt(6, 8, 15),
      x: ["手册原文：在 24 个月或更长时间内累计 12–14 分。收到通知后可以参加驾驶员改进计划、申请听证，或交出驾照。",
          "The manual’s wording: 12 to 14 points accumulated in 24 months or more. You may then take the Driver Improvement Program, ask for a hearing, or surrender the license."] });

  F("pts-6", "pts.sys", 136, 3,
    "三年内累计 [[6 分]] 或以上，就要缴违规附加费。",
    "With [[6 points]] or more within three years you must pay a surcharge.",
    { d: U.pt(3, 4, 12) });

  F("pts-150", "pts.sys", 136, 2,
    "累计 6 分的附加费是 [[150 美元]]，之后每多 1 分加 25 美元。",
    "The surcharge for six points is [[$150]], plus $25 for each additional point.",
    { d: U.usd(50, 100, 250) });

  F("pts-minus3", "pts.sys", 137, 3,
    "连续一年没有违规和暂扣，可从总分中减去最多 [[3 分]]。",
    "For each year with no violations or suspensions, up to [[3 points]] are taken off your total.",
    { q: ["连续一年没有违规和暂扣，最多可以减掉几分？", "How many points come off your record for a year with no violations or suspensions?"],
      d: U.pt(1, 2, 5),
      x: ["总分不会减到零以下。", "The total never goes below zero."] });

  F("pts-dip", "pts.sys", 134, 2,
    "完成「驾驶员改进计划」可以减去 [[3 分]]。",
    "Completing the Driver Improvement Program removes [[3 points]] from your record.",
    { d: U.pt(1, 2, 6) });

  F("pts-ddc", "pts.sys", 135, 3,
    "完成防御性驾驶课程可以减去 [[2 分]]。",
    "Completing a defensive driving course removes [[2 points]] from your record.",
    { d: U.pt(1, 3, 5) });

  F("pts-ddc5", "pts.sys", 135, 2,
    "防御性驾驶课程的减分，MVC 每 [[5 年]] 只认可一次。",
    "The MVC credits a defensive driving course for point reduction only once every [[5 years]].",
    { d: U.yr(1, 2, 3) });

  F("pts-prob", "pts.sys", 134, 2,
    "见习期为 2 年；期间有两次或以上违规、累计 [[4 分]] 或以上，就必须参加见习驾驶员计划。",
    "The probationary period lasts two years; two or more moving violations totaling [[4 points]] or more mean you must take the Probationary Driver Program.",
    { d: U.pt(2, 6, 12) });

  F("pts-habitual", "pts.sys", 122, 2,
    "「惯犯」是指 3 年内驾照被暂扣 [[3 次]] 的驾驶员。",
    "A habitual offender is a driver whose license has been suspended [[three times]] in three years.",
    { d: [["2 次", "twice"], ["5 次", "five times"], ["10 次", "ten times"]] });

  G("points", {
    zh: "各种违规记几分", en: "Points for each violation",
    note: ["大多数违规记 2 分。重点记例外：8 分只有一项，5 分是最危险的几种，3 分是转弯、掉头类。",
           "Most violations carry 2 points. Learn the exceptions: one 8-pointer, the most dangerous few at 5, turning and U-turn offenses at 3."],
    rev: ["下列哪种违规记 {v}？", "Which of these violations carries {v}?"],
    extra: U.pt(1, 6)
  });

  function P(id, w, page, pts, zh, en) {
    var a = U.pt(pts)[0];
    F(id, "pts.points", page, w, zh + "：记 [[" + a[0] + "]]。", en + ": [[" + a[1] + "]].", { s: [zh, en] });
  }

  P("pt-leave-inj", 3, 140, 8, "离开事故现场（有人受伤）", "Leaving the scene of a crash with personal injury");
  P("pt-spd3", 3, 139, 5, "超速 30 英里/小时或以上", "Speeding 30 mph or more over the limit");
  P("pt-tailgate", 3, 139, 5, "尾随（跟车过近）", "Tailgating");
  P("pt-reckless", 3, 139, 5, "鲁莽驾驶", "Reckless driving");
  P("pt-schoolbus", 3, 140, 5, "不当超越校车", "Improper passing of a school bus");
  P("pt-race", 2, 138, 5, "在公路上赛车", "Racing on the highway");
  P("pt-spd2", 3, 139, 4, "超速 15–29 英里/小时", "Speeding 15–29 mph over the limit");
  P("pt-nopass", 2, 139, 4, "在禁止超车区超车", "Improper passing in a no-passing zone");
  P("pt-passright", 2, 138, 4, "不当从右侧或路外超车", "Improper passing on the right or off the roadway");
  P("pt-icecream", 2, 140, 4, "不当超越冷饮车", "Improper passing of a frozen dessert truck");
  P("pt-turn", 2, 139, 3, "不当右转或左转", "Improper right or left turn");
  P("pt-uturn", 2, 139, 3, "不当掉头", "Improper U-turn");
  P("pt-phone", 2, 139, 3, "手持手机第三次及以后违法", "Third or later hand-held phone offense");
  P("pt-spd1", 3, 139, 2, "超速 1–14 英里/小时", "Speeding 1–14 mph over the limit");
  P("pt-careless", 2, 139, 2, "粗心驾驶", "Careless driving");
  P("pt-ped", 3, 138, 2, "未在人行横道为行人停车", "Failure to stop for a pedestrian in a crosswalk");
  P("pt-light", 3, 139, 2, "未在红绿灯前停车（闯红灯）", "Failure to stop for a traffic light");
  P("pt-stopsign", 2, 140, 2, "不遵守停车或让行标志", "Failure to obey a stop or yield sign");
  P("pt-signal", 2, 139, 2, "未打正确的信号", "Failure to give a proper signal");
  P("pt-wrongway", 2, 139, 2, "在单行道上逆行", "Driving the wrong way on a one-way street");
  P("pt-emg", 2, 139, 2, "不给应急车辆让路", "Failure to yield to emergency vehicles");
  P("pt-leave-no", 2, 140, 2, "离开事故现场（无人受伤）", "Leaving the scene of a crash with no personal injury");
  P("pt-out", 2, 140, 2, "在外州的行驶违规", "A moving violation committed in another state");

  G("pen", { zh: "其他处罚", en: "Other penalties" });

  F("pen-reckless", "pts.pen", 129, 2,
    "鲁莽驾驶首次违法：最高监禁 [[60 天]]，或罚款 50–200 美元，或两者并罚。",
    "Reckless driving, first offense: up to [[60 days]] in jail, or a fine of $50–$200, or both.",
    { d: U.dy(10, 30, 180) });

  F("pen-hitrun", "pts.pen", 130, 2,
    "造成人身伤亡的肇事逃逸：罚款 [[2,500–5,000 美元]] 和/或监禁 180 天。",
    "Hit-and-run involving injury or death: a fine of [[$2,500–$5,000]] and/or 180 days in jail.",
    { d: U.usd("100-500", "500-1,000", "10,000-20,000"),
      x: ["初犯吊销驾照 1 年；再犯永久吊销。", "The license is lost for one year on a first offense, permanently on a later one."] });

  F("pen-susp1", "pts.pen", 130, 2,
    "驾照暂扣期间开车，首次违法：罚款 [[500 美元]]，并追加暂扣最长 6 个月。",
    "Driving while suspended, first offense: a [[$500]] fine and up to six more months of suspension.",
    { d: U.usd(100, 250, "2,000"),
      x: ["第二次：750 美元、最多 5 天监禁；第三次：1,000 美元、10 天监禁。", "Second offense: $750 and up to 5 days in jail; third: $1,000 and 10 days in jail."] });

  F("pen-noins", "pts.pen", 126, 2,
    "无保险驾驶（首次违法）：失去驾照 [[1 年]]，罚款 300–1,000 美元，并做社区服务。",
    "Driving without insurance, first offense: loss of license for [[1 year]], a fine of $300–$1,000 and community service.",
    { d: [["30 天", "30 days"], ["3 个月", "3 months"], ["5 年", "5 years"]] });

  F("pen-safepass", "pts.pen", 130, 2,
    "超越行人、骑车人等弱势道路使用者时未尽谨慎义务并造成人身伤害：罚款 [[500 美元]]，记 2 分。",
    "Failing to use due caution when passing a pedestrian, cyclist or other vulnerable road user and causing bodily injury: a [[$500]] fine and 2 points.",
    { d: U.usd(50, 200, "1,000"),
      x: ["没有造成伤害：罚 100 美元，不记分。", "With no injury: $100 and no points."] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
