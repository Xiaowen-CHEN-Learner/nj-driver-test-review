/* NJ namespace and the small helpers the data files use. Loaded first.
 *
 * A "fact" is one thing to remember. Its statement carries one [[answer]]
 * (the part that gets blanked out in questions) and any number of
 * {{highlights}} (shown as key values, never blanked).
 * Every question in the app is generated from a fact.
 */
(function (root) {
  "use strict";
  var NJ = (root.NJ = root.NJ || {});

  NJ.topics = [];
  NJ.groups = {};
  NJ.facts = [];
  NJ.byId = {};

  NJ.topic = function (id, zh, en, pages) {
    NJ.topics.push({ id: id, zh: zh, en: en, pages: pages });
  };

  /* def: { zh, en, note:[zh,en], ask:[zh,en], rev:[zh,en], extra:[[zh,en],...],
   *        revImg:true, nocloze:true }
   * note    – a memory aid shown above the group
   * ask     – a question that fits every member (used for picture questions)
   * rev     – template for "which one has this value?" questions; {v} = the value.
   *           A group with rev shares answers: members' answers serve as each
   *           other's wrong choices.
   * extra   – more wrong values to draw on
   * revImg  – in rev questions the choices are the members' sign drawings
   * nocloze – never ask these as fill-in-the-blank */
  NJ.group = function (id, def) {
    def.id = id;
    def.extra = (def.extra || []).map(pair);
    def.note = def.note ? pair(def.note) : null;
    def.rev = def.rev ? pair(def.rev) : null;
    def.ask = def.ask ? pair(def.ask) : null;
    NJ.groups[id] = def;
  };

  function pair(p) {
    return { zh: p[0], en: p[1] };
  }

  var MARK = /\[\[(.+?)\]\]|\{\{(.+?)\}\}/g;

  function parse(str) {
    var parts = [];
    var last = 0;
    var ans = null;
    var m;
    MARK.lastIndex = 0;
    while ((m = MARK.exec(str))) {
      if (m.index > last) parts.push({ k: "t", v: str.slice(last, m.index) });
      if (m[1] != null) {
        parts.push({ k: ans == null ? "b" : "h", v: m[1] });
        if (ans == null) ans = m[1];
      } else {
        parts.push({ k: "h", v: m[2] });
      }
      last = MARK.lastIndex;
    }
    if (last < str.length) parts.push({ k: "t", v: str.slice(last) });
    return { parts: parts, ans: ans };
  }

  /* NJ.fact(id, "topic" or "topic.group", manualPage, weight 1-3, zh, en, opts)
   * opts: q:[zh,en]   a natural-language question for this fact
   *       d:[[zh,en]] wrong answers that fit the blank
   *       s:[zh,en]   short subject label, used by the group's "rev" questions
   *       x:[zh,en]   extra note shown with the explanation
   *       sign:"key"  a sign drawing to show with it
   *       tf:false    never turn this one into a true/false statement */
  NJ.fact = function (id, where, page, w, zh, en, o) {
    o = o || {};
    var dot = where.indexOf(".");
    var pz = parse(zh);
    var pe = parse(en);
    var f = {
      id: id,
      t: dot < 0 ? where : where.slice(0, dot),
      g: dot < 0 ? null : where.slice(dot + 1),
      p: page,
      w: w,
      zh: pz.parts,
      en: pe.parts,
      a: { zh: pz.ans, en: pe.ans },
      q: o.q ? pair(o.q) : null,
      d: (o.d || []).map(pair),
      s: o.s ? pair(o.s) : null,
      x: o.x ? pair(o.x) : null,
      sign: o.sign || null,
      tf: o.tf !== false
    };
    NJ.facts.push(f);
    NJ.byId[id] = f;
  };

  /* Parallel zh/en values with units, so answers and wrong answers always
   * match in format:  U.ft(25, 50) -> [["25 英尺","25 feet"],["50 英尺","50 feet"]]
   * Ranges are written "50-75" and come out with an en dash. */
  function fmt(n) {
    if (typeof n === "number") return n.toLocaleString("en-US");
    return String(n).replace(/-/g, "–");
  }
  function unit(zhUnit, one, many) {
    return function () {
      return Array.prototype.map.call(arguments, function (n) {
        var s = fmt(n);
        return [s + " " + zhUnit, s + " " + (n === 1 ? one : many)];
      });
    };
  }
  NJ.u = {
    ft: unit("英尺", "foot", "feet"),
    inch: unit("英寸", "inch", "inches"),
    mph: unit("英里/小时", "mph", "mph"),
    lb: unit("磅", "pound", "pounds"),
    pt: unit("分", "point", "points"),
    yr: unit("年", "year", "years"),
    mo: unit("个月", "month", "months"),
    wk: unit("周", "week", "weeks"),
    dy: unit("天", "day", "days"),
    hr: unit("小时", "hour", "hours"),
    min: unit("分钟", "minute", "minutes"),
    sec: unit("秒", "second", "seconds"),
    usd: function () {
      return Array.prototype.map.call(arguments, function (n) {
        var s = fmt(n);
        return [s + " 美元", "$" + s.replace("–", "–$")];
      });
    },
    age: function () {
      return Array.prototype.map.call(arguments, function (n) {
        return [n + " 岁", String(n)];
      });
    },
    pct: function () {
      return Array.prototype.map.call(arguments, function (n) {
        return [n + "%", n + "%"];
      });
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
