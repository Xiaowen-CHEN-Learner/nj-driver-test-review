/* The thirteen review topics, in manual order.
 * Source: 2026 New Jersey Driver Manual, Chinese edition (page numbers are the
 * printed page numbers of that edition). Chapter 10 (motorcycles) and
 * chapter 12 (MVC locations) are not covered. */
(function (NJ) {
  "use strict";
  var T = NJ.topic;
  T("lic", "驾照与 GDL", "Licenses & GDL", "2–37");
  T("belt", "安全带与车况", "Seat belts & vehicle condition", "40–51");
  T("ctrl", "基本操作", "Basic maneuvers", "52–59");
  T("speed", "车速与超车", "Speed & passing", "62–65");
  T("row", "路权与转弯", "Right-of-way & turns", "65–73");
  T("stop", "必须停车的情况", "When you must stop", "74–82");
  T("park", "灯光、停车与手机", "Lights, parking & phones", "83–87");
  T("def", "防御性驾驶", "Defensive driving", "90–103");
  T("emg", "紧急情况与事故", "Emergencies & crashes", "104–111");
  T("alc", "酒精与药物", "Alcohol & drugs", "114–127");
  T("pts", "记分与处罚", "Points & penalties", "122–140");
  T("share", "共享道路与车辆手续", "Sharing the road & vehicle paperwork", "144–161");
  T("sign", "信号、标志与标线", "Signals, signs & markings", "211–222");
})(typeof window !== "undefined" ? window.NJ : globalThis.NJ);
