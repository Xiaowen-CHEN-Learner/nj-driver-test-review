/* Topic 9 – Emergencies & crashes (manual chapter 5, pp. 104–111) */
(function (NJ) {
  "use strict";
  var F = NJ.fact, G = NJ.group, U = NJ.u;

  G("skid", { zh: "打滑与驶离路面", en: "Skids and running off the road" });

  F("emg-skid", "emg.skid", 104, 3,
    "车尾打滑时：松开油门，[[朝车尾滑动的方向打方向盘]]，不要踩刹车。",
    "If the rear of the car skids: take your foot off the gas, [[steer in the direction the rear is sliding]], and stay off the brakes.",
    { q: ["车辆后部开始侧滑时，方向盘应该怎么打？", "The rear of your car starts to slide. Which way do you steer?"],
      d: [["朝相反方向猛打方向盘", "turn the wheel hard the opposite way"],
          ["把方向盘握死不动", "hold the wheel rigidly straight"],
          ["松开方向盘", "let go of the wheel"]],
      x: ["眼睛看向你想让车去的方向；车恢复控制后再把车轮回正。", "Look where you want the car to go; straighten the wheels once you regain control."] });

  F("emg-skid-brake", "emg.skid", 104, 2,
    "侧滑过程中应 [[避免踩刹车]]。",
    "During a side skid, [[avoid using the brakes]].",
    { d: [["用力踩住刹车", "brake as hard as you can"], ["拉起手刹", "pull the parking brake"], ["踩油门加速冲出去", "press the gas to power out of it"]] });

  F("emg-offroad", "emg.skid", 105, 2,
    "车轮滑到路肩上时：留在路肩上松油门，等车速降到 [[25 英里/小时]] 或更低，再把方向盘向路面转四分之一圈开回去。",
    "If your wheels drift onto the shoulder: stay there, ease off the gas, and once you have slowed to [[25 mph]] or less, turn the wheel a quarter turn toward the road to get back on.",
    { d: U.mph(10, 40, 50) });

  G("fail", { zh: "车辆故障", en: "Vehicle failures" });

  F("emg-brake", "emg.fail", 107, 3,
    "传统刹车突然失灵时：[[换入低挡，并快速用力地连踩刹车踏板]]；不行再用驻车制动。",
    "If conventional brakes suddenly fail: [[shift to a lower gear and pump the brake pedal fast and hard]]; if that does not work, use the parking brake.",
    { q: ["传统（非 ABS）刹车突然失灵，首先应该怎么做？", "Your conventional (non-ABS) brakes suddenly fail. What should you do first?"],
      d: [["关闭发动机并拔出钥匙", "switch off the engine and pull out the key"],
          ["挂入倒挡", "shift into reverse"],
          ["踩住油门冲向路肩", "hold the gas down and steer for the shoulder"]] });

  F("emg-blowout", "emg.fail", 107, 3,
    "爆胎时：握紧方向盘保持直行，松开油门逐渐减速，[[不要踩刹车]]。",
    "In a blowout: hold the wheel firmly, keep the car going straight, ease off the gas and [[do not use the brakes]].",
    { q: ["行驶中轮胎突然爆裂，应该怎么处理刹车？", "A tire blows out while you are driving. What about the brakes?"],
      d: [["立即猛踩刹车", "brake hard at once"], ["立即拉手刹", "pull the parking brake at once"], ["加速冲过去", "speed up to drive it off"]] });

  F("emg-gas", "emg.fail", 108, 3,
    "油门踏板卡住时：迅速 [[挂入空挡]]，同时注视前方，把车开到安全地带后熄火。",
    "If the gas pedal sticks: quickly [[shift into neutral]], keep your eyes on the road, steer to a safe spot and turn off the engine.",
    { d: [["挂入倒挡", "shift into reverse"], ["挂入低挡", "shift into low gear"], ["拔出钥匙", "pull out the key"]] });

  F("emg-hood", "emg.fail", 108, 2,
    "引擎盖突然掀起时：立即减速，[[从引擎盖下方的缝隙或侧窗]] 观察前方。",
    "If the hood flies up: slow down at once and look ahead [[through the gap under the hood or out the side window]].",
    { d: [["打开车门探出身体", "by leaning out of the open door"], ["通过后视镜", "in the rearview mirror"], ["凭记忆", "from memory"]] });

  F("emg-ignition", "emg.fail", 104, 2,
    "车辆行驶中，绝不能把点火开关转到 [[锁定位置]]：方向盘会锁死。",
    "Never turn the ignition to the [[lock position]] while the car is moving: the steering will lock.",
    { d: [["启动位置", "start position"], ["附件位置", "accessory position"]] });

  F("emg-fire", "emg.fail", 106, 2,
    "汽车起火时：[[立即让所有人下车并求助]]；不要自己灭火。",
    "If the car catches fire: [[get everyone out at once and call for help]]; do not try to put it out yourself.",
    { d: [["先打开引擎盖查看火源", "open the hood to find the fire first"],
          ["把车开到最近的加油站", "drive to the nearest gas station"],
          ["关上车窗留在车内", "close the windows and stay inside"]],
      x: ["多数汽车火灾由电气系统短路引起。", "Most car fires start with a short circuit in the electrical system."] });

  G("stuck", { zh: "路肩停车、落水与铁轨", en: "Shoulder stops, water and railroad tracks" });

  F("emg-stop300", "emg.stuck", 105, 2,
    "在路肩紧急停车后：在车后放一个警示标志，并在至少 [[300 英尺]] 外再放一个。",
    "After an emergency stop on the shoulder, put a flare or warning sign just behind the car and another at least [[300 feet]] back.",
    { d: U.ft(50, 100, "1,000"),
      x: ["300 英尺大约是 120 步。", "300 feet is about 120 paces."] });

  F("emg-help", "emg.stuck", 105, 2,
    "需要求助时：抬起引擎盖，并 [[把白手帕系在天线或左门把手上]]。",
    "To show that you need help, raise the hood and [[tie a white handkerchief to the antenna or left door handle]].",
    { d: [["不停地鸣喇叭", "keep sounding the horn"], ["站到车道上招手", "stand in the road and wave"], ["打开远光灯", "switch on your high beams"]] });

  F("emg-water", "emg.stuck", 106, 2,
    "落水的车辆在门窗关闭时，大约能漂浮 [[3–10 分钟]]。",
    "A car that plunges into water will float for about [[3–10 minutes]] with its windows and doors closed.",
    { d: [["30 秒", "30 seconds"], ["15–30 分钟", "15–30 minutes"], ["1 小时", "an hour"]] });

  F("emg-water-exit", "emg.stuck", 106, 2,
    "车辆落水后最好的逃生方法：趁车还浮着，[[打开车窗逃出]]。",
    "The best escape from a car in water: while it is still afloat, [[open a window and get out]].",
    { d: [["用力推开车门", "force a door open"], ["等车完全沉没", "wait until it has sunk completely"], ["留在车内等待救援", "stay inside and wait for rescue"]],
      x: ["系好安全带能提高入水冲击时的生还机会；出水后跟着气泡的方向游到水面。",
          "A seat belt improves your chance of surviving the impact; once out, follow the air bubbles to the surface."] });

  F("emg-rr-stall", "emg.stuck", 153, 2,
    "车在铁轨上熄火、火车正在驶近时：立即下车，沿与铁轨成 [[45 度角]] 的方向、朝火车驶来的一侧跑开。",
    "If your car stalls on the tracks and a train is coming: get out and run at a [[45-degree angle]] away from the tracks, toward the direction the train is coming from.",
    { d: [["30 度角", "30-degree angle"], ["60 度角", "60-degree angle"], ["90 度角", "90-degree angle"]],
      x: ["朝火车驶来的方向跑，可以避开撞击后飞出的碎片。即使没有火车，也要让所有人下车、远离铁轨，再拨打道口紧急通知牌上的电话或 911。",
          "Running toward the train’s side keeps you clear of flying debris. Even with no train in sight, get everyone out and away, then call the number on the crossing’s Emergency Notification sign or 911."] });

  G("crash", { zh: "碰撞与事故处理", en: "Collisions and what to do after" });

  F("emg-choice", "emg.crash", 109, 2,
    "碰撞无法避免时：宁可撞 [[会让开的东西（如灌木丛）]]，也不要撞坚硬的物体。",
    "If a crash cannot be avoided, choose to hit [[something that will give way (such as brush or shrubs)]] rather than something hard.",
    { d: [["迎面驶来的车辆", "an oncoming vehicle"], ["水泥护栏", "a concrete barrier"], ["路边的树或电线杆", "a roadside tree or pole"]],
      x: ["宁可撞同向移动的，不撞静止的；宁可撞静止的，不撞迎面而来的；尽量擦碰而不是正面相撞。",
          "Hit something moving your way rather than something still, something still rather than something coming at you, and make it a glancing blow rather than head-on."] });

  F("emg-rear", "emg.crash", 109, 2,
    "即将被追尾时：准备踩刹车以免被推向前车，并 [[把后脑勺紧贴头枕]]。",
    "About to be hit from behind: be ready to brake so you are not pushed into the car ahead, and [[press the back of your head against the head rest]].",
    { d: [["身体前倾趴在方向盘上", "lean forward over the steering wheel"], ["解开安全带", "unfasten your seat belt"], ["回头盯着后车", "turn around to watch the car behind"]] });

  F("emg-headon", "emg.crash", 110, 2,
    "即将正面相撞时（系着肩带且有安全气囊）：[[用手臂和双手护住面部]]。",
    "About to be hit head-on (wearing a shoulder belt, with airbags): [[use your arms and hands to protect your face]].",
    { d: [["解开安全带跳车", "unbuckle and jump out"], ["双手撑住仪表板", "brace both hands on the dashboard"], ["闭上眼睛松开方向盘", "close your eyes and let go of the wheel"]] });

  F("emg-parked", "emg.crash", 110, 3,
    "撞到停着的车时，法律要求你 [[通知警方]]，并设法找到车主。",
    "If you hit a parked vehicle, the law requires you to [[notify the police]] and try to find the owner.",
    { q: ["不小心撞到一辆停着的车，车主不在，你必须怎么做？", "You hit a parked car and the owner is not around. What must you do?"],
      d: [["只留一张字条", "leave a note and nothing more"],
          ["只通知自己的保险公司", "tell only your own insurance company"],
          ["没人受伤就直接离开", "drive away if no one is hurt"]] });

  F("emg-crash", "emg.crash", 110, 2,
    "发生或目睹事故时：停车、保持冷静，并 [[通知警方、叫救护车]]。",
    "If you are in a crash or see one: stop, stay calm, and [[notify the police and call an ambulance]].",
    { d: [["尽快离开现场", "leave the scene quickly"], ["先把伤者搬上自己的车", "move the injured into your car first"], ["先拍照发到社交媒体", "post photos online first"]],
      x: ["在现场等候，但尽量不要阻塞交通。", "Wait at the scene, but try not to block traffic."] });

  F("emg-report10", "emg.crash", 111, 3,
    "事故有人受伤或财产损失超过 500 美元、而警方没有出具报告时，必须在 [[10 天]] 内向 MVC 提交书面报告。",
    "After a crash with injury or more than $500 in property damage, if no police report is filed you must send the MVC a written report within [[10 days]].",
    { q: ["事故没有警方报告时，必须在几天内向 MVC 提交书面报告？", "With no police report filed, within how many days must you send the MVC a written crash report?"],
      d: [["24 小时", "24 hours"], ["30 天", "30 days"], ["60 天", "60 days"]] });

  F("emg-report500", "emg.crash", 111, 2,
    "事故的财产损失超过 [[500 美元]] 或有人受伤时，就必须报告（警方未出报告时向 MVC 书面报告）。",
    "A crash must be reported when property damage is more than [[$500]] or someone is hurt (in writing to the MVC if police file no report).",
    { d: U.usd(100, "1,000", "2,500") });
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
