/* Topic 1 – Licenses & GDL (manual chapters 1–2) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("test", { zh: "笔试与视力", en: "The knowledge test" });

  F("lic-test-n", "lic.test", 30, 3,
    "笔试共 [[50 题]]，另加 1 道器官捐献调查题。",
    "The knowledge test has [[50 questions]], plus one survey question about organ donation.",
    { q: ["新泽西驾照笔试一共有多少道题？", "How many questions are on the NJ knowledge test?"],
      d: [["25 题", "25 questions"], ["40 题", "40 questions"], ["100 题", "100 questions"]] });

  F("lic-test-pass", "lic.test", 31, 3,
    "及格线是 80%：50 题中至少答对 [[40 题]]。",
    "The passing mark is 80%: at least [[40]] of the 50 questions answered correctly.",
    { q: ["笔试 50 题中至少要答对多少题才及格？", "How many of the 50 questions must you answer correctly to pass?"],
      d: [["30 题", "30"], ["35 题", "35"], ["45 题", "45"]] });

  F("lic-vision", "lic.test", 31, 2,
    "申请基本驾照的视力要求：戴或不戴矫正镜片达到 [[20/50]]。",
    "Vision needed for a basic license: [[20/50]], with or without corrective lenses.",
    { d: [["20/20", "20/20"], ["20/40", "20/40"], ["20/70", "20/70"]],
      x: ["商业驾照（CDL）的要求更高：双眼 20/40。", "A commercial license (CDL) needs more: 20/40 in both eyes."] });

  G("ages", {
    zh: "最低年龄", en: "Minimum ages",
    note: ["16 岁学车，17 岁见习，18 岁基本驾照；陪练的人要满 21 岁。",
           "Learn at 16, probationary at 17, basic license at 18; the supervising driver must be 21."],
    rev: ["下列哪一项的最低年龄是 {v}？", "Which of these has a minimum age of {v}?"],
    extra: U.age(15, 19)
  });

  F("lic-age-slp", "lic.ages", 15, 3,
    "申请特殊学习者许可证（早鸟之路）最低 [[16 岁]]。",
    "The minimum age for a special learner’s permit (the Early Bird Road) is [[16]].",
    { s: ["特殊学习者许可证", "a special learner’s permit"],
      q: ["最早几岁可以申请特殊学习者许可证？", "What is the minimum age for a special learner’s permit?"] });

  F("lic-age-exam", "lic.ages", 16, 2,
    "申请考试许可证最低 [[17 岁]]。",
    "The minimum age for an examination permit is [[17]].",
    { s: ["考试许可证", "an examination permit"] });

  F("lic-age-prob", "lic.ages", 15, 3,
    "取得见习驾照最低 [[17 岁]]。",
    "The minimum age for a probationary license is [[17]].",
    { s: ["见习驾照", "a probationary license"] });

  F("lic-age-basic", "lic.ages", 14, 3,
    "取得不受限制的基本驾照最低 [[18 岁]]。",
    "The minimum age for an unrestricted basic license is [[18]].",
    { s: ["不受限制的基本驾照", "an unrestricted basic license"],
      q: ["最早几岁可以拿到不受限制的基本驾照？", "What is the minimum age for an unrestricted basic license?"] });

  F("lic-age-sup", "lic.ages", 18, 3,
    "陪同练车的监督驾驶员必须年满 [[21 岁]]，持有效新泽西驾照，并有至少 {{3 年}}驾龄。",
    "The supervising driver must be at least [[21]], hold a valid NJ license and have at least {{3 years}} of driving experience.",
    { s: ["陪同练车的监督驾驶员", "the supervising driver of a permit holder"] });

  F("lic-age-id", "lic.ages", 22, 1,
    "非驾驶员身份证：年满 [[14 岁]] 可以申请。",
    "A non-driver ID can be issued from age [[14]].",
    { s: ["非驾驶员身份证", "a non-driver ID"] });

  G("gdl", { zh: "GDL 练车要求", en: "GDL practice requirements" });

  F("lic-gdl-6mo", "lic.gdl", 34, 3,
    "未满 21 岁的许可证持有人，必须在监督下练车至少 [[6 个月]] 才能路考。",
    "Permit holders under 21 must practice with supervision for at least [[6 months]] before the road test.",
    { q: ["未满 21 岁的许可证持有人，路考前至少要在监督下练车多久？",
          "How long must a permit holder under 21 practice with supervision before the road test?"],
      d: U.mo(1, 3, 12) });

  F("lic-gdl-3mo", "lic.gdl", 17, 3,
    "年满 21 岁的许可证持有人，监督练车期至少 [[3 个月]]。",
    "Permit holders 21 or older need at least [[3 months]] of supervised practice.",
    { d: U.mo(1, 6, 12) });

  F("lic-gdl-50h", "lic.gdl", 34, 3,
    "未满 21 岁须完成至少 [[50 小时]] 的练车，其中 {{10 小时}}在夜间。",
    "Drivers under 21 must log at least [[50 hours]] of practice driving, {{10 hours}} of them at night.",
    { q: ["未满 21 岁的 GDL 学员至少要完成多少小时的练车？",
          "How many hours of practice driving must a GDL driver under 21 complete?"],
      d: U.hr(20, 30, 100) });

  F("lic-gdl-10h", "lic.gdl", 15, 2,
    "50 小时的练车中，至少 [[10 小时]] 必须在夜间进行。",
    "Of the 50 practice hours, at least [[10 hours]] must be driven at night.",
    { d: U.hr(5, 15, 20) });

  F("lic-gdl-1yr", "lic.gdl", 15, 3,
    "拿到见习驾照后，须无人监督驾驶至少 [[1 年]]，才能换基本驾照。",
    "With a probationary license you must drive unsupervised for at least [[1 year]] before getting a basic license.",
    { d: [["3 个月", "3 months"], ["6 个月", "6 months"], ["2 年", "2 years"]] });

  F("lic-sup-years", "lic.gdl", 18, 2,
    "监督驾驶员必须有至少 [[3 年]] 驾龄，并坐在前排座位上。",
    "The supervising driver needs at least [[3 years]] of driving experience and must ride in the front seat.",
    { d: U.yr(1, 2, 5) });

  F("lic-slp-6h", "lic.gdl", 19, 2,
    "特殊学习者许可证要求在双控车上完成 [[6 小时]] 的实车培训。",
    "A special learner’s permit requires [[6 hours]] of behind-the-wheel training in a dual-controlled vehicle.",
    { d: U.hr(2, 10, 50) });

  G("gdlr", {
    zh: "GDL 限制", en: "GDL restrictions",
    note: ["适用于特殊学习者许可证、考试许可证和见习驾照。",
           "These apply to the special learner’s permit, the examination permit and the probationary license."]
  });

  F("lic-curfew", "lic.gdlr", 18, 3,
    "GDL 驾驶员在 [[晚上 11:01 到早上 5:00]] 之间不得开车。",
    "GDL drivers may not drive between [[11:01 p.m. and 5:00 a.m.]]",
    { q: ["未满 21 岁的许可证或见习驾照持有人，哪个时段禁止开车？",
          "During which hours may permit and probationary drivers under 21 not drive?"],
      d: [["晚上 9:01 到早上 5:00", "9:01 p.m. and 5:00 a.m."],
          ["晚上 10:01 到早上 6:00", "10:01 p.m. and 6:00 a.m."],
          ["午夜 12:01 到早上 5:00", "12:01 a.m. and 5:00 a.m."]] });

  F("lic-gdl-phone", "lic.gdlr", 18, 3,
    "GDL 驾驶员开车时，[[手持和免提设备都不能用]]。",
    "While driving, a GDL driver may use [[neither hand-held nor hands-free devices]].",
    { q: ["GDL 驾驶员开车时可以用手机吗？", "May a GDL driver use a cell phone while driving?"],
      d: [["只能用免提设备", "only hands-free devices"],
          ["只能在等红灯时用手持手机", "a hand-held phone only at red lights"],
          ["有成年人同车时什么设备都能用", "any device when an adult is in the car"]] });

  F("lic-gdl-pass", "lic.gdlr", 18, 3,
    "见习驾照：除非有父母或监护人同车，乘客只能是 [[家属加 1 名额外乘客]]。",
    "Probationary license: unless a parent or guardian is in the car, passengers are limited to [[dependents plus one additional passenger]].",
    { q: ["见习驾照持有人在没有父母或监护人同车时，可以载哪些乘客？",
          "Without a parent or guardian in the car, whom may a probationary driver carry?"],
      d: [["家属加 2 名额外乘客", "dependents plus two additional passengers"],
          ["最多 3 名任意乘客", "any three passengers"],
          ["只能是家属", "dependents only"]] });

  F("lic-decal", "lic.gdlr", 19, 2,
    "未满 21 岁的许可证和见习驾照持有人，必须在前后车牌的 [[左上角]] 各贴一张红色反光 GDL 贴花。",
    "Permit and probationary drivers under 21 must put a red reflective GDL decal on the [[top left corner]] of both the front and rear license plates.",
    { q: ["红色 GDL 贴花应贴在车牌的哪个位置？", "Where on the license plate does the red GDL decal go?"],
      d: [["右上角", "top right corner"], ["左下角", "bottom left corner"], ["正中央", "center"]] });

  F("lic-decal-n", "lic.gdlr", 19, 2,
    "GDL 贴花要贴的数量：[[2 张]]（每对 {{4 美元}}）。",
    "Number of GDL decals to display: [[two]] ({{$4}} a pair).",
    { d: [["1 张", "one"], ["3 张", "three"], ["4 张", "four"]],
      x: ["前、后车牌各贴一张。", "One on the front plate and one on the rear plate."] });

  F("lic-gdl-fine", "lic.gdlr", 14, 2,
    "违反 GDL 限制，可被罚款 [[100 美元]] 或暂扣驾驶资格。",
    "Breaking a GDL restriction can bring a [[$100]] fine or a suspension of driving privileges.",
    { d: U.usd(50, 250, 500) });

  F("lic-gdl-21", "lic.gdlr", 18, 2,
    "年满 21 岁的考试许可证或见习驾照持有人，可以免除的限制是：[[时段、乘客和贴花]]。",
    "Permit and probationary drivers who are 21 or older are exempt from these restrictions: [[hours, passengers and decals]].",
    { d: [["安全带和手机", "seat belts and cell phones"],
          ["只有时段", "hours only"],
          ["全部 GDL 限制", "every GDL restriction"]] });

  G("due", {
    zh: "期限", en: "Deadlines",
    rev: ["下列哪一项的期限是「{v}」？", "Which of these has a time limit of {v}?"],
    extra: [["10 天", "10 days"], ["30 天", "30 days"], ["6 个月", "6 months"]]
  });

  F("lic-addr", "lic.due", 4, 3,
    "搬家后必须在 [[1 周]] 内向 MVC 报告地址变更。",
    "Report a change of address to the MVC within [[1 week]] of moving.",
    { s: ["报告地址变更", "reporting a change of address"],
      q: ["搬家后，必须在多长时间内向 MVC 报告新地址？", "After you move, how soon must you report your new address to the MVC?"] });

  F("lic-name", "lic.due", 4, 3,
    "合法改名后必须在 [[2 周]] 内向 MVC 报告。",
    "Report a legal name change to the MVC within [[2 weeks]].",
    { s: ["报告合法改名", "reporting a legal name change"] });

  F("lic-60d", "lic.due", 4, 3,
    "持外州驾照搬到新泽西：必须在 [[60 天]] 内（或原驾照到期前，以较早者为准）申请新泽西驾照。",
    "New residents with an out-of-state license must apply for an NJ license within [[60 days]], or before the old license expires, whichever comes first.",
    { s: ["新居民换领新泽西驾照", "a new resident applying for an NJ license"] });

  F("lic-foreign", "lic.due", 4, 2,
    "持其他国家的有效驾照，最多可在新泽西驾驶 [[1 年]]。",
    "With a valid license from another country you may drive in NJ for up to [[1 year]].",
    { s: ["持外国驾照在新泽西驾驶", "driving in NJ on a foreign license"] });

  G("papers", { zh: "证件", en: "Documents" });

  F("lic-carry", "lic.papers", 4, 3,
    "开车时必须随身携带有效驾照，以及 [[保险卡和车辆登记卡]]。",
    "When driving you must carry a valid license plus [[your insurance and registration cards]].",
    { q: ["开车时除了驾照，还必须携带什么？", "Besides your license, what must you carry when you drive?"],
      d: [["护照和社保卡", "your passport and Social Security card"],
          ["车辆产权证和检验报告", "the vehicle title and inspection report"],
          ["出生证明和保险卡", "your birth certificate and insurance card"]] });

  F("lic-valid4", "lic.papers", 6, 2,
    "驾驶执照的有效期为 [[4 年]]。",
    "A driver license is valid for [[4 years]].",
    { d: U.yr(2, 5, 10) });

  F("lic-consent", "lic.papers", 5, 2,
    "未满 [[18 岁]] 的申请人，必须有父母或监护人签署的同意书。",
    "Applicants under [[18]] need a consent form signed by a parent or guardian.",
    { d: U.age(16, 17, 21) });

  F("lic-6pt", "lic.papers", 9, 2,
    "申请标准驾照要通过 [[6 分]] 身份验证，并提供 1 份新泽西住址证明。",
    "A standard license requires [[6 points]] of ID plus one proof of NJ address.",
    { d: U.pt(4, 8, 10),
      x: ["真实身份（REAL ID）版是「2+1+6」：2 份住址证明、1 份社保号证明、6 分身份证明。",
          "REAL ID is “2+1+6”: two proofs of address, one proof of Social Security number, six points of ID."] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
