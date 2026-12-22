"""A stand-in for what Claude gives a page that runs inside it, for the browser
checks: a private place to keep data for each signed-in person (`db`) and
that person's id (`user`).

The real thing lives in Claude; this copies its outline closely enough to
drive js/sync.js:

  - window.claude.use("db") / use("user") resolve a little later, never at once
  - db.collection(path).onSnapshot(next, error) delivers the collection now
    and again on every change, from any device; a document that did not
    change arrives as the very same frozen object
  - db.collection(path).doc(id).set(body) replaces the whole document; the
    last save wins
  - each person reads and writes only data/users/<their id>/...
  - window.claude.hot lets a page hand a little state over to itself when a
    new version of it is published and the open page reloads

Every "device" is a browser context of its own (its own localStorage), and
all of them share one Store here in Python, which the checks can inspect and
steer: take a device offline, make its saves fail, put a document in by hand.
"""
import json

PAGE_SIDE = r"""
(() => {
  const DEVICE = __DEVICE__;
  const store = (...a) => window.__njStore(DEVICE, ...a);
  const freeze = (o) => {
    if (o && typeof o === "object") {
      Object.values(o).forEach(freeze);
      Object.freeze(o);
    }
    return o;
  };
  const SAFE = /^[A-Za-z0-9_.~:@+-]{1,200}$/;
  const kept = new Map(); // path -> { json, snap }
  function snapOf(path, id, body) {
    const had = kept.get(path + "/" + id);
    if (had && had.json === body) return had.snap;
    const data = freeze(JSON.parse(body));
    const snap = Object.freeze({ id, exists: true, data: () => data, metadata: Object.freeze({ fromCache: false, hasPendingWrites: false }) });
    kept.set(path + "/" + id, { json: body, snap });
    return snap;
  }
  function collection(path) {
    const parts = String(path).split("/");
    if (parts.length % 2 !== 1 || !parts.every((p) => SAFE.test(p))) throw new TypeError("not a collection path: " + path);
    return {
      path,
      doc(id) {
        if (!SAFE.test(id)) throw new TypeError("not a document id: " + id);
        const p = path + "/" + id;
        return {
          id,
          path: p,
          set(data) {
            if (!data || typeof data !== "object" || Array.isArray(data)) return Promise.reject({ code: "invalid_argument", message: "a document is an object" });
            const body = JSON.stringify(data);
            if (new TextEncoder().encode(body).length > 256 * 1024) return Promise.reject({ code: "invalid_argument", message: "a document holds at most 256 KiB" });
            return store("set", p, body).then((r) => {
              if (r && r.error) throw { code: r.error, message: r.error };
            });
          },
        };
      },
      onSnapshot(next, error) {
        let stopped = false;
        let seen = "";
        const tick = () => {
          if (stopped) return;
          store("list", path, seen).then(
            (r) => {
              if (stopped) return;
              if (r && r.error) {
                stopped = true;
                if (error) error({ code: r.error, message: r.error });
                return;
              }
              if (r && r.changed) {
                seen = r.mark;
                const docs = r.docs.map(([id, body]) => snapOf(path, id, body));
                next({ docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: { fromCache: !!r.fromCache, hasPendingWrites: false } });
              }
              setTimeout(tick, 40);
            },
            () => setTimeout(tick, 40)
          );
        };
        setTimeout(tick, 0);
        return () => {
          stopped = true;
        };
      },
    };
  }
  const db = Object.freeze({ collection });
  let who = null;
  const me = () => (who = who || store("whoami"));
  const user = Object.freeze({
    id: () => me().then((w) => w.uid),
    isOwner: () => Promise.resolve(true),
    canEdit: () => Promise.resolve(true),
    can: () => Promise.resolve(null),
  });
  // What a page hands over to itself when a new version reloads it. The check
  // plays "a new version was published" with republish() below.
  const hot = Object.freeze({
    snapshot(fn) {
      window.__njHandOver = fn;
    },
    ready(cb) {
      const d = sessionStorage.getItem("__njHanded");
      sessionStorage.removeItem("__njHanded");
      setTimeout(() => cb(d ? JSON.parse(d) : {}), 25);
    },
  });
  window.claude = Object.freeze({
    hot,
    use(name) {
      return me().then(
        (w) =>
          new Promise((done) => {
            setTimeout(() => done(!w.caps ? null : name === "db" ? db : name === "user" ? user : null), w.slow || 20);
          })
      );
    },
  });
})();
"""


class Store:
    def __init__(self):
        self.docs = {}  # collection path -> {id: body as JSON text}
        self.version = 0
        self.devices = {}
        self.saves = []  # every save that got through: (device, path, body)
        self.attempts = []  # every save that was tried: (device, path)

    # ---- for the checks
    def device(self, name, uid, **options):
        self.devices[name] = {
            "uid": uid,  # None: signed out
            "caps": True,  # False: this visit gets no storage at all
            "online": True,  # False: the store cannot be reached
            "refuse": None,  # an error code every save is refused with
            "fail_next": [],  # error codes for the next saves, one each
            "cached": None,  # {id: body}: a copy kept from an earlier visit, delivered first
            "slow": 20,  # ms before use() answers
            "listen_error": None,  # an error code the listener ends with
        }
        self.devices[name].update(options)
        return self.devices[name]

    def get(self, uid, key):
        body = self.docs.get("data/users/" + uid, {}).get(key)
        return json.loads(body) if body is not None else None

    def put(self, uid, key, doc):
        """Put a document in by hand, as another device (or anything else) might."""
        self.docs.setdefault("data/users/" + uid, {})[key] = json.dumps(doc, ensure_ascii=False)
        self.version += 1

    def saves_by(self, device):
        return [s for s in self.saves if s[0] == device]

    # ---- for the page
    def call(self, source, device, op, *args):
        d = self.devices[device]
        if op == "whoami":
            return {"uid": d["uid"], "caps": d["caps"], "slow": d["slow"]}
        if op == "list":
            path, seen = args
            if d["listen_error"]:
                return {"error": d["listen_error"]}
            mine = path == "data/users/" + str(d["uid"])
            if d["cached"] is not None and seen == "":
                return {"changed": True, "mark": "cache", "docs": sorted(d["cached"].items()), "fromCache": True}
            if not d["online"]:
                return {"changed": False}  # nothing is heard while the store cannot be reached
            mark = "v%d" % self.version
            if seen == mark:
                return {"changed": False}
            docs = sorted(self.docs.get(path, {}).items()) if mine else []
            return {"changed": True, "mark": mark, "docs": docs, "fromCache": False}
        if op == "set":
            path, body = args
            self.attempts.append((device, path))
            if not d["online"]:
                return {"error": "unavailable"}
            if d["fail_next"]:
                return {"error": d["fail_next"].pop(0)}
            if d["refuse"]:
                return {"error": d["refuse"]}
            col, _, doc_id = path.rpartition("/")
            if col != "data/users/" + str(d["uid"]):
                return {"error": "invalid_argument"}  # someone else's place
            self.docs.setdefault(col, {})[doc_id] = body
            self.version += 1
            self.saves.append((device, path, body))
            return {}
        raise ValueError(op)


def republish(page):
    """A new version of the page is published while it is open: it reloads, with what it handed over."""
    page.evaluate("sessionStorage.setItem('__njHanded', JSON.stringify(window.__njHandOver ? window.__njHandOver() : {}))")
    page.reload()


def attach(context, store, device):
    """Make pages in this browser context run 'inside Claude', as this device."""
    context.expose_binding("__njStore", store.call)
    context.add_init_script(PAGE_SIDE.replace("__DEVICE__", json.dumps(device)))
