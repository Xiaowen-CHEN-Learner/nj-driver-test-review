/* Topic 5 – Right-of-way, intersections & turns (manual chapter 4, pp. 65–73) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("ped", { zh: "行人", en: "Pedestrians" });

  F("row-ped-stop", "row.ped", 66, 3,
    "行人在有标线的人行横道内时，驾驶员必须 [[停车并保持停车，直到行人通过]]。",
    "When a pedestrian is in a marked crosswalk, the driver must [[stop and stay stopped until the pedestrian has passed]].",
    { q: ["行人正走在有标线的人行横道内，驾驶员必须怎么做？", "A pedestrian is in a marked crosswalk. What must the driver do?"],
      d: [["减速并绕过行人", "slow down and steer around the pedestrian"],
          ["鸣喇叭示意后通过", "sound the horn and proceed"],
          ["只在行人位于本车道时减速", "slow down only if the pedestrian is in the same lane"]],
      x: ["要停到行人安全通过你的车道和同向相邻车道为止。", "Stay stopped until the pedestrian is safely past your lane and the next lane going your way."] });

  F("row-ped-pen", "row.ped", 66, 2,
    "不为人行横道内的行人停车：最高罚款 [[500 美元]]，另可处最长 25 天监禁、吊销驾照最长 6 个月，并记 {{2 分}}。",
    "Not stopping for a pedestrian in a crosswalk: a fine of up to [[$500]], plus up to 25 days in jail, a suspension of up to 6 months and {{2 points}}.",
    { d: U.usd(100, 250, "1,000") });

  F("row-unmarked", "row.ped", 66, 2,
    "每个路口的拐角都有人行横道，[[即使地面没有画线]]。",
    "There is a crosswalk at every corner of an intersection, [[even where no lines are painted]].",
    { d: [["但只有画了线的才算", "but only where lines are painted"],
          ["但只在有信号灯的路口", "but only at intersections with signals"],
          ["但只在学校附近", "but only near schools"]],
      x: ["例外：有标志明确禁止行人通行的地方。", "The exception is where a sign prohibits pedestrians from crossing."] });

  G("yield", { zh: "谁先走", en: "Who goes first" });

  F("row-4way", "row.yield", 67, 3,
    "多向停车路口，两辆车同时到达时：[[让右侧的车先走]]。",
    "At a multi-way stop, when two vehicles arrive at the same time, [[yield to the vehicle on your right]].",
    { q: ["在四向停车路口，你和另一辆车同时到达，谁先走？", "You and another car reach a four-way stop at the same moment. Who goes first?"],
      d: [["让左侧的车先走", "yield to the vehicle on your left"],
          ["较大的车先走", "let the larger vehicle go first"],
          ["先鸣喇叭的车先走", "let whoever honks first go"]] });

  F("row-uncontrolled", "row.yield", 68, 3,
    "没有信号灯和标志的路口（不受控路口）：通常 [[左侧的车让右侧的车]]。",
    "At an uncontrolled intersection (no signals or signs), as a rule [[the vehicle on the left yields to the vehicle on the right]].",
    { d: [["右侧的车让左侧的车", "the vehicle on the right yields to the vehicle on the left"],
          ["直行的车让转弯的车", "vehicles going straight yield to turning vehicles"],
          ["先鸣喇叭的车先走", "the first driver to honk goes first"]] });

  F("row-driveway", "row.yield", 68, 3,
    "从私人道路或车道驶出的车辆，必须让行的对象是 [[主路上的所有车辆]]。",
    "A driver coming out of a private road or driveway must yield to [[all traffic on the main road]].",
    { d: [["只有左侧来车", "traffic from the left only"], ["只有大型车辆", "large vehicles only"], ["只有右侧来车", "traffic from the right only"]] });

  F("row-inint", "row.yield", 66, 2,
    "对于 [[已经在路口内]] 的车辆，你必须让行。",
    "You must yield to other vehicles that are [[already in the intersection]].",
    { d: [["从你左侧驶来", "approaching from your left"], ["比你的车大", "larger than your car"], ["车速比你快", "moving faster than you"]] });

  F("row-bus", "row.yield", 65, 2,
    "公交车和邮政车辆 [[重新汇入车流]] 时，其他车辆要让行。",
    "Yield to buses and postal vehicles when they are [[re-entering the flow of traffic]].",
    { d: [["停靠上下客", "stopped to load passengers"], ["在公交专用道上行驶", "traveling in a bus lane"], ["鸣喇叭", "sounding the horn"]] });

  F("row-dark", "row.yield", 68, 3,
    "交通信号灯因停电等故障不亮时，该路口按 [[四向停车路口]] 处理。",
    "When a traffic signal is out (in a power failure, for example), treat the intersection as [[a four-way stop]].",
    { q: ["路口的信号灯因停电全部熄灭，应该怎样通过？", "The traffic signal at an intersection is dark after a power failure. How do you treat it?"],
      d: [["让行标志路口", "a yield sign"], ["绿灯路口", "a green light"], ["闪黄灯路口", "a flashing yellow light"]] });

  F("row-circle", "row.yield", 68, 2,
    "新泽西对交通环路没有固定的通行规则；拿不准时：[[左侧的车让右侧来车]]。",
    "NJ has no set rules for traffic circles; when in doubt, [[the vehicle on the left yields to the vehicle coming from the right]].",
    { d: [["右侧的车让左侧来车", "the vehicle on the right yields to the vehicle coming from the left"],
          ["先进入环路的车必须停下", "the first vehicle into the circle must stop"],
          ["较大的车先走", "the larger vehicle goes first"]] });

  G("stopline", { zh: "停车标志与停止线", en: "Stop signs and stop lines" });

  F("row-stop5", "row.stopline", 67, 2,
    "遇到停车标志，必须在距最近的人行横道或停止线 [[5 英尺]] 以内完全停稳。",
    "At a stop sign, come to a full stop within [[5 feet]] of the nearest crosswalk or stop line.",
    { d: U.ft(10, 15, 25) });

  F("row-stopline", "row.stopline", 67, 2,
    "路口地面上横贯车道的单条白色实线是 [[停止线]]：要停在线后。",
    "A single solid white line across the road at an intersection is [[a stop line]]: stop behind it.",
    { d: [["车道分界线", "a lane divider"], ["禁止超车线", "a no-passing line"], ["路肩边缘线", "a shoulder edge line"]] });

  F("row-private", "row.stopline", 67, 2,
    "为了躲避信号灯或交通标志而穿行私人场地，属于 [[交通违法行为]]。",
    "Cutting across private property to avoid a traffic signal or sign is [[a motor vehicle violation]].",
    { d: [["合法的捷径", "a legal shortcut"], ["只在营业时间违法", "illegal only during business hours"], ["业主同意就合法", "legal if the owner agrees"]],
      x: ["记 2 分。", "It carries 2 points."] });

  G("turn", { zh: "转弯", en: "Turns" });

  F("row-ror", "row.turn", 72, 3,
    "除非有「红灯禁止转弯」标志，红灯时可以右转，但必须先 [[完全停车，并让行人和来车先走]]。",
    "Unless a No Turn on Red sign is posted, you may turn right on red, but only after you [[come to a full stop and yield to traffic and pedestrians]].",
    { q: ["红灯时右转之前，必须先做什么？", "What must you do before turning right on a red light?"],
      d: [["减速到 5 英里/小时", "slow to 5 mph"], ["鸣喇叭示意", "sound your horn"], ["打开双闪", "turn on your hazard lights"]] });

  F("row-left", "row.turn", 67, 3,
    "左转时，必须先让行的是 [[对面驶来的车辆]]，并为人行横道内的行人停车。",
    "When turning left, you must first yield to [[oncoming traffic]], and stop for pedestrians in the crosswalk.",
    { d: [["后方的车辆", "traffic behind you"], ["同方向行驶的车辆", "traffic going your way"], ["路边停着的车辆", "parked vehicles"]] });

  F("row-right-turn", "row.turn", 72, 2,
    "右转时，车辆的位置应 [[尽量靠右、贴近路缘]]。",
    "For a right turn, position the car [[as far right as possible, close to the curb]].",
    { d: [["靠近道路中心线", "next to the center line"],
          ["先向左甩开再转", "out to the left before swinging right"],
          ["在道路正中间", "in the exact middle of the road"]] });

  F("row-left-4lane", "row.turn", 73, 2,
    "从双向道路左转进入四车道公路：应转入 [[最靠近中心线的车道]]，之后再视情况向右变道。",
    "Turning left from a two-way road onto a four-lane highway: turn into [[the lane nearest the center line]], then move right when traffic allows.",
    { d: [["最右侧的车道", "the far right lane"], ["任意一条空车道", "any open lane"], ["路肩", "the shoulder"]] });

  F("row-left-1way", "row.turn", 73, 2,
    "从单行道左转进入另一条单行道：[[从左侧车道转入左侧车道]]。",
    "Turning left from a one-way street onto another one-way street: go [[from the left lane into the left lane]].",
    { d: [["从右侧车道转入左侧车道", "from the right lane into the left lane"],
          ["从左侧车道转入右侧车道", "from the left lane into the right lane"],
          ["从任意车道转入任意车道", "from any lane into any lane"]] });

  G("hwy", { zh: "进出高速公路", en: "Entering and leaving highways" });

  F("row-accel", "row.hwy", 68, 2,
    "进入高速公路时，应在 [[加速车道]] 上提速并让主路车辆先行，避免在这条车道上完全停住。",
    "When entering a highway, use the [[acceleration lane]] to get up to speed, yield to traffic on the main road, and avoid stopping in that lane.",
    { d: [["减速车道", "deceleration lane"], ["路肩", "shoulder"], ["最左侧车道", "far left lane"]] });

  F("row-weave", "row.hwy", 70, 2,
    "在既是入口又是出口的「编织车道」：[[从入口进入的车要让驶离高速的车]]。",
    "In a weave lane (both an entrance and an exit), [[the driver entering must yield to the driver leaving the highway]].",
    { d: [["驶离高速的车要让进入的车", "the driver leaving must yield to the driver entering"],
          ["车速快的一方先走", "the faster vehicle goes first"],
          ["双方都必须停车", "both drivers must stop"]] });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
