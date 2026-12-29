(() => {
  // ../src/core/characters.js
  var supports = [
    {
      key: "fire",
      actor: "feini",
      owner: "菲妮",
      row: 0,
      x: 32,
      color: "#ffba8a",
      name: "风邮双投",
      type: "伤害",
      info: "羽信攻击；三消穿透前方三敌",
      data: [36, 90, 180],
      basic: 0.27
    },
    {
      key: "shield",
      actor: "jiatong",
      owner: "嘉潼",
      row: 1,
      x: 68,
      color: "#9cdaee",
      name: "晶幕回廊",
      type: "护盾",
      info: "攻击敌人，给最前排的队友加盾",
      data: [25, 64, 124],
      basic: 0.27
    },
    {
      key: "leaf",
      actor: "xina",
      owner: "希娜",
      row: 3,
      x: 14,
      color: "#b1e4b9",
      name: "绣球抱抱",
      type: "回复",
      info: "攻击并治疗血量比例最低的伙伴，溢出转为护盾",
      data: [27, 72, 145],
      basic: 0.18
    },
    {
      key: "gem",
      actor: "miya",
      owner: "米娅",
      row: 2,
      x: 50,
      color: "#d2b5ff",
      name: "借走一秒",
      type: "延时",
      info: "猫爪连击；三消推迟敌人攻击",
      data: [32, 84, 165],
      basic: 0.28
    }
  ];

  // ../src/core/profile.js
  var rateOf = (l) => Math.max(0.5, 0.92 - 0.045 * l);
  var coolOf = (l) => Math.max(6, 13 - 0.6 * l);
  var autoOf = (l) => Math.max(0.6, 2.4 - 0.18 * l);
  var UPS = [
    {
      id: "atk",
      name: "破晓",
      icon: "gem",
      tip: "自动攻击",
      base: 8,
      growth: 1.28,
      max: 999,
      now: (l) => "攻击 " + Math.round((15 + 3 * l) * mightMul()),
      next: () => "攻击 +3"
    },
    {
      id: "hp",
      name: "晨露",
      icon: "flask",
      tip: "每人生命上限",
      base: 8,
      growth: 1.28,
      max: 999,
      now: (l) => "每人 " + Math.round((420 + 36 * l) * mightMul()),
      next: () => "每人上限 +36"
    },
    {
      id: "pow",
      name: "共鸣",
      icon: "fire",
      tip: "方块威力",
      base: 14,
      growth: 1.38,
      max: 999,
      now: (l) => "威力 ×" + ((1 + 0.12 * l) * mightMul()).toFixed(2),
      next: () => "威力 +12%"
    },
    {
      id: "rate",
      name: "时砂",
      icon: "leaf",
      tip: "方块补充",
      base: 15,
      growth: 1.42,
      max: 9,
      now: (l) => "间隔 " + rateOf(l).toFixed(2) + " 秒",
      next: () => "间隔 −0.045 秒"
    },
    {
      id: "cool",
      name: "鹿铃",
      icon: "deer",
      tip: "鹿灵冷却",
      base: 18,
      growth: 1.5,
      max: 11,
      now: (l) => "冷却 " + coolOf(l).toFixed(1) + " 秒",
      next: () => "冷却 −0.6 秒"
    },
    {
      id: "auto",
      name: "鹿影",
      icon: "deer",
      tip: "自动消除",
      base: 45,
      growth: 1.62,
      max: 10,
      now: (l) => l ? "间隔 " + autoOf(l).toFixed(2) + " 秒" : "未解锁",
      next: (l) => l ? "间隔 −0.18 秒" : "解锁自动消除"
    },
    {
      id: "income",
      name: "回响",
      icon: "shield",
      tip: "分钟收益",
      base: 25,
      growth: 1.42,
      max: 50,
      now: (l) => "+" + 15 * l + "%",
      next: () => "收益 +15%"
    }
  ];
  var GENS = [
    {
      id: "bell",
      name: "道口的铃声",
      icon: "deer",
      tip: "海风道口",
      cost: 15,
      growth: 1.15,
      out: 0.2,
      need: 0
    },
    {
      id: "shell",
      name: "退潮的贝壳",
      icon: "leaf",
      tip: "落潮海湾",
      cost: 120,
      growth: 1.15,
      out: 1.5,
      need: 1
    },
    {
      id: "light",
      name: "灯塔的光",
      icon: "shield",
      tip: "灯塔前站",
      cost: 1100,
      growth: 1.16,
      out: 12,
      need: 2
    },
    {
      id: "ticket",
      name: "回程车票",
      icon: "gem",
      tip: "最后一班车",
      cost: 13e3,
      growth: 1.17,
      out: 90,
      need: 3
    },
    {
      id: "dawn",
      name: "日出的约定",
      icon: "fire",
      tip: "土曜日",
      cost: 16e4,
      growth: 1.18,
      out: 700,
      need: 4
    }
  ];
  var PERKS = [
    { id: "gain", name: "回响之光", icon: "shield", tip: "全局分钟收益", info: "+4% / 级", max: 999 },
    { id: "might", name: "尘之剑", icon: "fire", tip: "攻击、生命与方块威力", info: "+5% / 级", max: 999 },
    { id: "seed", name: "星尘种子", icon: "flask", tip: "转生后开局分钟", info: "+200 / 级", max: 50 },
    { id: "offline", name: "灯塔守望", icon: "leaf", tip: "离线收益效率", info: "+10% / 级", max: 5 },
    {
      id: "autobuy",
      name: "自动补货",
      icon: "gem",
      tip: "每秒自动购买最便宜的生产器",
      info: "一次性解锁",
      max: 1
    }
  ];
  var SKEY = "save-saturday-idle-v2";
  var fresh = () => ({
    gold: 0,
    earned: 0,
    loop: 0,
    wins: 0,
    runs: 0,
    far: 0,
    dust: 0,
    t: 0,
    level: 0,
    team: [1, 0, 2],
    leader: 1,
    materials: 0,
    canLoop: false,
    skills: [0, 0, 0, 0],
    up: { atk: 0, hp: 0, pow: 0, rate: 0, cool: 0, auto: 0, income: 0 },
    gen: { bell: 0, shell: 0, light: 0, ticket: 0, dawn: 0 },
    pk: { gain: 0, might: 0, seed: 0, offline: 0, autobuy: 0 }
  });
  var P = fresh();
  try {
    const raw = localStorage.getItem(SKEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.gen)
        P = Object.assign(fresh(), d, {
          up: Object.assign(fresh().up, d.up),
          gen: Object.assign(fresh().gen, d.gen),
          pk: Object.assign(fresh().pk, d.pk)
        });
    } else {
      const o = JSON.parse(localStorage.getItem("save-saturday-idle-v1"));
      if (o && o.up)
        P = Object.assign(fresh(), {
          gold: o.gold || 0,
          earned: o.gold || 0,
          loop: o.loop || 0,
          wins: o.wins || 0,
          runs: o.runs || 0,
          up: Object.assign(fresh().up, o.up)
        });
    }
  } catch {
  }
  normalizeTeam();
  P.skills = supports.map(
    (_, k) => Math.max(0, Math.min(5, Number.isInteger(P.skills?.[k]) ? P.skills[k] : 0))
  );
  P.far = Math.min(10, Math.max(0, Number.isInteger(P.far) ? P.far : 0));
  P.level = Math.min(9, P.far, Math.max(0, Number.isInteger(P.level) ? P.level : 0));
  if (!Number.isSafeInteger(P.materials) || P.materials < 0) P.materials = 0;
  function save() {
    P.t = Date.now();
    try {
      localStorage.setItem(SKEY, JSON.stringify(P));
    } catch {
    }
  }
  function gain(n) {
    P.gold += n;
    P.earned += n;
  }
  var up = (id) => P.up[id] || 0;
  var upk = (id) => P.pk[id] || 0;
  var mightMul = () => 1 + 0.05 * upk("might");
  function incomeOf() {
    const m = (1 + 0.15 * up("income")) * (1 + 0.3 * Math.min(P.far, 4)) * (1 + 0.04 * upk("gain"));
    return (2 + GENS.reduce((a, g) => a + (P.gen[g.id] || 0) * g.out, 0)) * m;
  }
  function offlineGain() {
    const dt = (Date.now() - (P.t || Date.now())) / 1e3;
    if (dt < 90 || P.earned <= 0) return 0;
    const amount = Math.min(dt, 8 * 3600) * incomeOf() * (0.5 + 0.1 * upk("offline"));
    gain(amount);
    return amount;
  }
  var trim = (v) => "" + Math.round(v * 10) / 10;
  function fmt(n) {
    n = Math.floor(n);
    if (n >= 1e20) return trim(n / 1e20) + "垓";
    if (n >= 1e16) return trim(n / 1e16) + "京";
    if (n >= 1e12) return trim(n / 1e12) + "兆";
    if (n >= 1e8) return trim(n / 1e8) + "亿";
    if (n >= 1e4) return trim(n / 1e4) + "万";
    return "" + n;
  }
  var fmtF = (v) => v < 10 ? trim(v) : fmt(v);
  var genCost = (g) => Math.ceil(g.cost * Math.pow(g.growth, P.gen[g.id] || 0));
  var perkCost = (p) => p.id === "autobuy" ? 8 : upk(p.id) + 1;
  var dustGain = () => Math.floor(2 * Math.pow(P.earned / 500, 0.55)) + 2;
  function formation() {
    const pool2 = Array.isArray(P.team) ? P.team : [1, 0, 2];
    const team = [...new Set(pool2.filter((k) => Number.isInteger(k) && k >= 0 && k < 4))].slice(0, 3);
    return team.length ? team : [1];
  }
  function normalizeTeam() {
    P.team = formation();
    if (!P.team.includes(P.leader)) P.leader = P.team[0];
  }
  function toggleMember(k) {
    normalizeTeam();
    if (P.team.includes(k)) {
      if (P.team.length === 1) return "至少保留一位伙伴";
      P.team = P.team.filter((i) => i !== k);
    } else {
      if (P.team.length === 3) return "小队已满，请先让一位伙伴休息";
      if (!Number.isInteger(k) || k < 0 || k >= 4) return "伙伴不存在";
      P.team.push(k);
    }
    normalizeTeam();
    save();
  }
  function upgradeCost(u) {
    return Math.round(u.base * Math.pow(u.growth, up(u.id)));
  }
  function buySand() {
    if (P.gold < 12) return false;
    P.gold -= 12;
    P.materials++;
    save();
    return true;
  }
  function trainingCost(k) {
    const rank = P.skills[k];
    return { minutes: Math.round(24 * Math.pow(2.3, rank)), sand: 1 + Math.floor(rank / 2) };
  }
  function trainSkill(k) {
    if (!Number.isInteger(k) || !supports[k] || P.skills[k] >= 5) return false;
    const { minutes, sand } = trainingCost(k);
    if (P.gold < minutes || P.materials < sand) return false;
    P.gold -= minutes;
    P.materials -= sand;
    P.skills[k]++;
    save();
    return true;
  }
  function buyUp(id) {
    const u = UPS.find((x) => x.id === id);
    if (!u) return false;
    const l = up(id);
    if (l >= u.max) return false;
    const cost = upgradeCost(u);
    if (P.gold < cost || id === "pow" && P.materials < 1) return false;
    if (id === "pow") P.materials--;
    P.gold -= cost;
    P.up[id] = l + 1;
    save();
    return true;
  }
  function buyGen(id) {
    const g = GENS.find((x) => x.id === id);
    if (!g) return false;
    if (P.far < g.need) return false;
    const c = genCost(g);
    if (P.gold < c) return false;
    P.gold -= c;
    P.gen[g.id] = (P.gen[g.id] || 0) + 1;
    save();
    return true;
  }
  function buyPerk(id) {
    const p = PERKS.find((x) => x.id === id);
    if (!p) return false;
    const l = upk(id);
    if (l >= p.max) return false;
    const c = perkCost(p);
    if (P.dust < c) return false;
    P.dust -= c;
    P.pk[id] = l + 1;
    save();
    return true;
  }
  function nextLoop() {
    if (!P.canLoop) return false;
    P.dust += dustGain();
    P.loop++;
    P.wins++;
    P.far = 0;
    P.level = 0;
    P.canLoop = false;
    const seed = 200 * upk("seed");
    P.gold = seed;
    P.earned = seed;
    P.gen = fresh().gen;
    P.up = fresh().up;
    P.materials = 0;
    P.skills = fresh().skills;
    save();
    return true;
  }
  var offlineGained = offlineGain();
  if (offlineGained) save();

  // ../src/app/state.js
  var runtime = {
    view: "home",
    clock: 0,
    paused: false,
    battle: null,
    selectedLevel: P.level,
    sound: false,
    audio: null
  };
  var town = {
    camera: 150,
    goal: innerWidth < 660 ? 112.5 : 150,
    people: [],
    last: 0,
    shopType: "",
    rally: null
  };
  var gallery = { onlyScenery: false, stageIndex: 0, artAction: 0, previewStarted: 0 };
  var dialogue = { chatUntil: 0, expression: "smile", auto: false, page: 0, talking: 0, nextLine: 0 };
  var routes = {};

  // ../src/render/pixel.js
  var clip = (n, a, b) => Math.max(a, Math.min(b, n));
  var pal = {
    x: "#262739",
    X: "#171e2c",
    z: "#414155",
    k: "#333340",
    v: "#5a556d",
    V: "#81788b",
    y: "#b5aec1",
    h: "#dcdbe3",
    w: "#fffdf2",
    p: "#ffd9bc",
    s: "#e29b84",
    r: "#fc946b",
    a: "#f1b856",
    l: "#ffeba3",
    e: "#339170",
    E: "#155547",
    g: "#8ae4aa",
    G: "#caffb6",
    t: "#557a68",
    b: "#6bc5d7",
    B: "#4382b2",
    q: "#795b98",
    Q: "#ae8bc1",
    f: "#e4b9d6",
    o: "#c45259",
    O: "#fc7061",
    H: "#ffedd5"
  };
  function tile(c, arr, x = 0, y = 0, colors2 = pal) {
    for (let j = 0; j < arr.length; j++)
      for (let i = 0; i < arr[j].length; i++) {
        let code = arr[j][i];
        if (colors2[code]) {
          c.fillStyle = colors2[code];
          c.fillRect(x + i, y + j, 1, 1);
        }
      }
  }
  var round = Math.round;
  var PI = Math.PI;
  function pix(c, color, x, y, w = 1, h = 1) {
    c.fillStyle = pal[color] || color;
    c.fillRect(round(x), round(y), round(w), round(h));
  }
  function mark(c, x, y, col = "l", size = 2) {
    pix(c, col, x - size, y, 1 + 2 * size, 1);
    pix(c, col, x, y - size, 1, 1 + 2 * size);
    pix(c, "w", x, y);
  }
  function pixelCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  var hair = [
    ".......xxxxx",
    "......xwwwhhx",
    ".....xwwwyhwhx",
    ".....xwhhhhhyx",
    "....xxxxyyyxxxx",
    "...xwwwwwwwwwhhxx..t..e",
    "..xwwwwwwhwwwwwhhx.te.e",
    ".xwwwwwhwwwwhwwwyyx.et",
    ".xwwhwwwwhwwwwwwhhexgex",
    "xwhwwwWhwwhwwwhhhxgwEwx",
    "xwwwhwwwwwyhwwwhxhyhwwxx",
    "xhwwwwhwwwhhwwhhxywwwxwwx",
    "xwwwhwhhwhyyhwhyxxhwwwxxx",
    "xwhhwyhyhypsyhysppxyxx",
    "xhhhyhppssppsyppppxhyx",
    "xyhhhyppxxxppppxxpxhyx",
    "xhhyhyppxweppppwEpxyxx",
    "xyhyyhppxgeppppggpxyx",
    ".xyyyypssEEppppEEsxx",
    ".xVyyhyppppppppppx",
    "..xxxxxhyppppppxx",
    "....xxyyxxxxxxx"
  ].map((l) => l.replaceAll("W", "w"));
  var deerArt = [
    "..t....t.....t....t",
    "..tt..t.......t..tt",
    ".t.t..t.......t..t.t",
    ".t..tt.........tt..t",
    "..tt.t.........t.tt",
    "....t.t..xxx..t.t",
    "xxxxxxtxxwwwxxtxxxxx",
    "xwwwyyhwwwwwwhyywwwx",
    ".xhyshwwwyywwwhsyhx",
    "..xxxxwhwlAwhwhxxx",
    "....xhwwwaawwwhx",
    "....xhEewwwweEhx",
    "....xhxgwwwwgxhx",
    ".....xhwppppwhx",
    "......xxhxxhxx",
    "........xxxx",
    ".......xeagex",
    "......xtegettx",
    "......xxxtxxxx"
  ].map((l) => l.replaceAll("A", "l"));
  var icons = {
    fire: [
      ".........l",
      "........lw",
      ".......lww",
      "......lwwl..l",
      ".....llwwa..ll",
      "..l..lwwar.lal",
      "..llllwaaraaal",
      "..lwaaaaarrawl",
      "..laaarlalrawl",
      "..laarlwlarrwl",
      "..larrlwwlrral",
      "...larlwwlraa",
      "...llalwwlal",
      ".....llwll",
      ".......l"
    ],
    leaf: [
      "..........wwww",
      ".......wwwgggw",
      ".....wwggggggw",
      "....wggggggggw",
      "...wggggggweew",
      "..wggggggwgeew",
      "..wgggggwgeew",
      "..wggggwgegew",
      "..wgggwggeew",
      "..wggwggeew",
      "..wgwwgeew",
      "...wwwwww",
      "..ww",
      "..w",
      ".w"
    ],
    shield: [
      ".......ww",
      ".....wwllww",
      "..wwwllllllwww",
      "..wlwbbbbbbw lw",
      "..wlbbbw wbbb lw",
      "..wlbbbwwbbblw",
      "..wlbbwwwwbblw",
      "..wlbwwwwwwblw",
      "..wlbbwwwwbblw",
      "..wlBBBwwBBBlw",
      "...wlBBwwBBlw",
      "...wwlBBBB lww",
      "....wwllllww",
      "......wllw",
      ".......ww"
    ].map((l) => l.replaceAll(" ", "")),
    gem: [
      ".......ww",
      "......wlww",
      ".....wglggw",
      "....wgwlwggw",
      "...wgwwlwgggw",
      "..wggggllggggw",
      "..wwwwwllwwwww",
      "...wggeEegggw",
      "....wgeEeggw",
      ".....weEegw",
      "......wEew",
      ".......ww"
    ],
    flask: [
      ".....xxxxxx",
      ".....xalla x",
      ".....xwwwwx",
      "......xhhx",
      "......xwhx",
      ".....xwhhhx",
      "....xwhhyyyx",
      "...xwwhOOOoyx",
      "...xwOOOOOoyx",
      "...xwOOwwOoyx",
      "...xhOwwwwoyx",
      "...xhOOwwOoyx",
      "...xyOOoooyyx",
      "....xyyyyyyx",
      ".....xxxxxx"
    ].map((v) => v.replace(" ", "")),
    deer: deerArt
  };
  function spr(name) {
    let c = pixelCanvas(name === "deer" ? 20 : 16, name === "deer" ? 20 : 16);
    tile(c.getContext("2d"), icons[name], 0, name === "deer" ? 0 : 1);
    return c.toDataURL();
  }
  var battleAtlas = {};
  for (const name of [
    "skills",
    "stroll",
    "creatures",
    "landscapes",
    "street",
    "jiatong",
    "feini",
    "xina",
    "miya",
    "jiatongWalk",
    "feiniWalk",
    "xinaWalk",
    "miyaWalk"
  ]) {
    battleAtlas[name] = new Image();
  }
  function drawBattleFrame(context, image, frame2, x, y, size) {
    if (!image.complete || !image.naturalWidth) return;
    context.save();
    context.imageSmoothingEnabled = false;
    context.drawImage(
      image,
      frame2 % 4 * 96,
      Math.floor(frame2 / 4) * 96,
      96,
      96,
      Math.round(x - size / 2),
      Math.round(y - size * 92 / 96),
      size,
      size
    );
    context.restore();
  }

  // ../src/ui/dom.js
  var $ = (s) => document.querySelector(s);
  var $$ = (s) => document.querySelectorAll(s);
  var illustration = $("#imgHero");
  var coast = $("#imgMap");
  var portrait = $("#portrait");
  var face = portrait.getContext("2d");
  var glyph = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + k + '"/></svg>';
  var small = (key) => '<img alt="" data-spr="' + key + '" src="' + sprites[key] + '">';
  var sprites = Object.fromEntries(Object.keys(icons).map((k) => [k, spr(k)]));
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motifs = {
    crown: '<path d="M3 7l5 4 4-7 4 7 5-4-2 11H5zM6 21h12"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2M12 1v2"/>',
    crystal: '<path d="M7 4h10l5 6-10 11L2 10zM3 10h18M12 21 8 10l4-6 4 6-4 11"/>',
    moon: '<path d="M20 15A9 9 0 0 1 9 3a9.25 9.25 0 1 0 11 12ZM17 2v7M13.5 5.5h7"/>',
    stall: '<path d="M3 11v10h18V11M4 3h16l2 6a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0zM7 9l1-6m4 6V3m5 6-1-6M8 21v-6h5v6"/>',
    forge: '<path d="m3 17 10-10 4 4L7 21H3zM10 4l2-2 9 9-2 2-3-3m-6-6-5 2L3 4l5-2zM19 17v5m-2.5-2.5h5"/>',
    left: '<path d="m15 4-8 8 8 8"/>',
    right: '<path d="m9 4 8 8-8 8"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>'
  };
  function icon(id) {
    return motifs[id] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${motifs[id]}</svg>` : glyph(id);
  }
  var closeBtn = (id, label, key = "exit") => `<button class="orb" id="${id}" aria-label="${label}" title="${label}">${icon(key)}</button>`;
  function section(id) {
    const el = document.createElement("section");
    el.id = id;
    el.className = "world-panel";
    document.body.appendChild(el);
    return el;
  }
  var noticeTimer;
  function message(text) {
    clearTimeout(noticeTimer);
    $("#notice").textContent = text;
    $("#notice").className = "show";
    noticeTimer = setTimeout(() => $("#notice").className = "", 2e3);
  }
  function overlay(html, full = false) {
    $(".overlay-inner").classList.toggle("artfull", full);
    $("#content").innerHTML = html;
    $("#overlay").hidden = false;
    $("#content").scrollTop = 0;
  }

  // ../src/app/navigation.js
  function showView(next) {
    runtime.view = next;
    document.body.dataset.view = next;
    $("#overlay").hidden = true;
    $("#aside").hidden = true;
    dialogue.chatUntil = 0;
    dialogue.expression = "smile";
    runtime.paused = false;
    $("#notice").className = "";
    if (next !== "town") document.querySelector("#townPanel")?.remove();
    if (next !== "formation") document.querySelector("#formationPanel")?.remove();
    if (next !== "story") {
      dialogue.talking = 0;
      dialogue.auto = false;
    }
    if (next !== "game") runtime.battle = null;
  }

  // ../src/core/levels.js
  var wavePlans = [
    [2, 2, 3, 3, 4],
    [2, 3, 3, 4, 3, 5],
    [2, 3, 4, 3, 4, 4, 5],
    [3, 3, 4, 3, 4, 5, 4, 5],
    [3, 4, 3, 4, 5, 4, 5, 4, 6],
    [3, 4, 4, 5, 3, 4, 5, 4, 5, 6],
    [3, 4, 5, 4, 4, 5, 4, 5, 5, 6],
    [4, 3, 5, 4, 5, 5, 4, 6, 5, 6],
    [4, 5, 4, 5, 5, 4, 5, 6, 5, 6],
    [4, 5, 5, 4, 6, 5, 5, 6, 6, 6]
  ];
  var chapters = wavePlans.map((waves, i) => {
    const title = String(i + 1).padStart(2, "0");
    return {
      title,
      place: "关卡 " + title,
      waves,
      count: waves.length,
      hp: 42 + 12 * i,
      attack: 6 + 2 * i,
      pace: 2.85 - i * 0.075
    };
  });
  var FIELD_WIDTH = 280;
  var HERO_SIZE = 35;
  var ENEMY_SIZE = HERO_SIZE * 1.2;
  var FRONT_X = 100;
  var ENGAGE_X = FRONT_X + 47;
  var MOVE_SPEED = 86;
  var FOE_SPEED = 38;
  var GROUND_Y = 102;
  var HERO_GAP = 39;
  var FOE_GAP = 46;
  var allyX = (slot, front = FRONT_X) => front - HERO_GAP * slot;
  var packOffset = (slot) => slot * FOE_GAP;
  var entryX = (slot) => FIELD_WIDTH + ENEMY_SIZE / 2 + 2 + packOffset(slot);
  function waveFrame(count) {
    const right = ENGAGE_X - FRONT_X + packOffset(count - 1) + ENEMY_SIZE / 2 + 5;
    const span = Math.max(FIELD_WIDTH, 140 + right);
    return { front: span - right, span };
  }
  function approachFrame(start, goal, progress) {
    const p = Math.min(1, Math.max(0, progress));
    const follow = start.front > goal.front;
    const t = follow ? Math.min(1, p / 0.8) : p;
    const ease = t * t * (3 - 2 * t);
    const run = follow ? (p - ease) * contactTravel : 0;
    return {
      front: start.front + (goal.front - start.front) * ease + run,
      span: start.span + (goal.span - start.span) * ease
    };
  }
  var cameraLeft = (s) => s.distance + FRONT_X - s.front;
  var approachSpeed = MOVE_SPEED + FOE_SPEED;
  var contactTravel = (entryX(0) - ENGAGE_X) * MOVE_SPEED / approachSpeed;
  var enemyRoles = [
    { role: "前锋", hp: 1, atk: 1, pace: 1, range: ENGAGE_X + 17, info: "近身攻击" },
    { role: "守卫", hp: 1.65, atk: 0.8, pace: 1.2, range: ENGAGE_X + 17, info: "重甲耐打" },
    {
      role: "法师",
      hp: 0.8,
      atk: 1.24,
      pace: 0.88,
      range: ENGAGE_X + packOffset(3) + 10,
      info: "瞄准后排，18% 伤害穿盾"
    }
  ];
  var species = [
    ["苔团", ["芽芽团", "橡果卫士", "薄荷术士"], 1, 1, 1, "喜欢躲在长椅底下，装成刚刚发芽的青苔。"],
    ["纸翼", ["信封燕", "邮戳骑士", "折纸信使"], 0.9, 1, 0.84, "飞得很快。拆开它送来的信，里面只有风。"],
    ["壳蟹", ["珊瑚钳", "金壳大将", "潮汐巫蟹"], 1.18, 0.98, 1.08, "涨潮就扛着壳往岸上跑，退潮也不肯回家。"],
    ["铃菇", ["圆伞菇", "铃铛菇卫", "孢子女巫"], 0.96, 1.12, 1, "伞盖上的斑点越多，敲起铃来就越响。"],
    ["石偶", ["苔石仔", "岩壁守卫", "青岩术士"], 1.32, 1, 1.22, "总趁大家不留神，悄悄挪动路边的石头。"],
    [
      "灯灵",
      ["烛火团", "提灯守夜人", "焰芯法师"],
      0.9,
      1.16,
      0.95,
      "每盏灯里跳动的火苗，都是一颗急性子的心。"
    ],
    ["刺球", ["鼓鼓鲀", "金棘鱼卫", "泡沫占卜师"], 1.08, 1, 0.89, "为了吓退对手拼命鼓气，结果飘上了天。"],
    ["花妖", ["桃花芽", "花园卫兵", "花粉术士"], 1, 1.1, 0.95, "只要附近有人唱歌，花瓣就会悄悄转向那边。"],
    ["齿轮", ["发条仔", "黄铜城垒", "分针工匠"], 1.2, 1.1, 1.05, "钟楼丢失的那一分钟，卡在它的齿缝里。"],
    [
      "云鲸",
      ["棉花鲸", "云海重卫", "星雨领航员"],
      1.18,
      1.14,
      0.95,
      "在云层里守着最后一班车，等一张通往明天的票。"
    ]
  ];
  var ENEMIES = species.flatMap(
    ([family, names, hp, atk, pace, note], i) => enemyRoles.map((r, j) => ({
      id: i * 3 + j,
      name: names[j],
      family,
      role: j,
      kind: r.role,
      note,
      info: r.info,
      range: r.range,
      hp: hp * r.hp,
      atk: atk * r.atk,
      pace: pace * r.pace
    }))
  );

  // ../src/core/battle.js
  var BLOCK_LIMIT = 8;
  var CAST_DURATION = 0.72;
  var CAST_HIT = 0.34;
  var BASIC_DURATION = 0.28;
  var BASIC_HIT = 0.14;
  var SKILL_QUEUE_LIMIT = 3;
  function blockInterval(s, k) {
    return s.rate * 4 / (k === s.leader ? 1.4 : 0.7);
  }
  function openingHand(team, k) {
    const [a, b = a, c = b] = [k, ...team.filter((id) => id !== k)];
    return [a, a, b, b, c, c, a, a];
  }
  function group(q, i) {
    if (!Number.isInteger(i) || i < 0 || i >= q.length) return null;
    const k = q[i];
    let a = i, b = i;
    while (a > 0 && q[a - 1] === k) a--;
    while (b + 1 < q.length && q[b + 1] === k) b++;
    return { k, start: Math.max(a, Math.min(i - 1, b - 2)), n: Math.min(3, b - a + 1) };
  }
  function newRun(index = P.level) {
    normalizeTeam();
    const team = formation();
    P.runs++;
    save();
    const hp = Math.round((420 + 36 * up("hp")) * mightMul()), power = (1 + 0.12 * up("pow")) * mightMul();
    const s = {
      mode: "play",
      age: 0,
      atk: Math.round((15 + 3 * up("atk")) * mightMul()),
      rate: rateOf(up("rate")),
      fill: 0,
      power: supports.map((_, k) => power * (1 + 0.08 * P.skills[k])),
      cool: coolOf(up("cool")),
      cd: 0,
      potions: 2,
      index,
      startingEarned: P.earned,
      wave: 0,
      kills: 0,
      used: 0,
      triple: 0,
      team,
      leader: P.leader,
      queue: openingHand(team, P.leader),
      blockIds: [1, 2, 3, 4, 5, 6, 7, 8],
      blockSerial: 8,
      events: [],
      travel: 0,
      autot: 0,
      buyt: 0,
      distance: 0,
      front: FRONT_X,
      span: FIELD_WIDTH,
      moving: false,
      foes: [],
      foeSerial: 0,
      spawned: 0,
      chapterKills: 0,
      clearTime: 0,
      autoEnabled: false,
      blockEvent: 0,
      lastBlock: null,
      party: supports.map((_, k) => ({
        k,
        blockClock: 0,
        active: team.includes(k),
        max: hp,
        hp: team.includes(k) ? hp : 0,
        shield: 0,
        x: allyX(team.indexOf(k)),
        foot: GROUND_Y,
        kind: "idle",
        at: 0,
        duration: 0,
        nextBasic: 0.2 + k * 0.19,
        commands: [],
        command: null,
        hit: false,
        hurt: 0
      }))
    };
    spawn(s);
    return s;
  }
  function living(s) {
    return s.foes.filter((e) => e.hp > 0);
  }
  function targetOf(s) {
    return living(s)[0] || null;
  }
  function inRange(s) {
    const e = targetOf(s);
    return !!e && e.x - s.distance <= ENGAGE_X + 1e-6;
  }
  function enemyInRange(s, e) {
    return e.hp > 0 && e.x - s.distance <= ENEMIES[e.type].range && e.x - cameraLeft(s) <= s.span - ENEMY_SIZE / 2;
  }
  function syncTarget(s) {
    const e = targetOf(s);
    s.foe = e ? e.hp : 0;
    s.foeMax = e ? e.max : 0;
    s.nextEnemy = e ? e.next : 99;
    s.walk = s.moving ? 1 : 0;
    s.knockout = 0;
  }
  function spawn(s) {
    const m = chapters[s.index], foeMul = Math.pow(1.65, P.loop);
    const count = m.waves[s.spawned];
    if (!count || living(s).length) return;
    s.moving = true;
    s.wave = s.spawned;
    const extra = Math.max(0, cameraLeft(s) + s.span - s.distance - FIELD_WIDTH);
    s.approach = {
      start: { front: s.front, span: s.span },
      goal: waveFrame(count),
      from: s.distance,
      travel: contactTravel + extra * MOVE_SPEED / approachSpeed
    };
    for (let j = 0; j < count; j++) {
      const type = s.index * 3 + (j + s.spawned) % 3, design = ENEMIES[type];
      const max = Math.round(m.hp * design.hp * foeMul * (1 + 0.025 * s.spawned));
      s.foes.push({
        id: ++s.foeSerial,
        type,
        hp: max,
        max,
        x: s.distance + extra + entryX(j),
        foot: GROUND_Y,
        pack: s.spawned,
        slot: j,
        attack: Math.round(m.attack * design.atk * Math.pow(1.35, P.loop)),
        pace: m.pace * design.pace,
        next: 1.25 + j * 0.35,
        flash: 0,
        attackAnim: 0,
        deadAt: null
      });
    }
    s.spawned++;
    syncTarget(s);
  }
  function advanceLine(s, dt) {
    const foes = living(s), target = foes[0];
    if (!target) {
      s.moving = false;
      return;
    }
    s.wave = target.pack;
    const gap = Math.max(0, target.x - s.distance - ENGAGE_X);
    const step = Math.min(dt, gap / approachSpeed) * MOVE_SPEED;
    if (step > 0) {
      s.distance += step;
      s.travel += step / MOVE_SPEED;
      const a = s.approach, travel = s.distance - a.from;
      const frame2 = approachFrame(a.start, a.goal, travel / a.travel);
      const pursuit = Math.max(0, travel - a.travel);
      s.span = Math.max(FIELD_WIDTH, frame2.span - 0.3 * pursuit);
      s.front = frame2.front + pursuit;
      standing(s).forEach((a2, j) => {
        a2.x = allyX(j, s.front);
      });
    }
    foes.forEach((e, j) => {
      const stop = s.distance + ENGAGE_X + packOffset(j);
      if (e.x > stop) e.x = Math.max(stop, e.x - FOE_SPEED * dt);
    });
    s.moving = !inRange(s);
  }
  function value(s, k, n) {
    return Math.round(supports[k].data[n - 1] * s.power[k]);
  }
  function standing(s) {
    return s.team.map((k) => s.party[k]).filter((a) => a.active);
  }
  function rankX(s, a) {
    if (!a.trailing) return a.x;
    const t = Math.min(1, (s.age - a.reformAt) / 0.26);
    return a.x - a.trailing * (1 - t * t * (3 - 2 * t));
  }
  function wounded(s) {
    return standing(s).reduce((pick, a) => !pick || a.hp * pick.max < pick.hp * a.max ? a : pick, null);
  }
  function victim(s, e) {
    const rank = standing(s);
    return ENEMIES[e.type].role === 2 ? rank.at(-1) : rank[0];
  }
  function aid(s, a, num, kind, n = 1) {
    if (!a?.active) return 0;
    const key = kind === "guard" ? "shield" : "hp", limit = key === "shield" ? 220 : a.max;
    const amt = Math.min(num, limit - a[key]);
    a[key] += amt;
    if (amt > 0) s.events.push({ kind, amt, at: s.age, k: a.k, n });
    return amt;
  }
  function allyHit(s, e) {
    const a = victim(s, e);
    if (!a) return;
    const pierce = ENEMIES[e.type].role === 2 ? Math.floor(e.attack * 0.18) : 0;
    const absorbed = Math.min(a.shield, e.attack - pierce);
    const amt = Math.min(a.hp, e.attack - absorbed);
    a.shield -= absorbed;
    a.hp -= amt;
    a.hurt = 0.22;
    s.events.push({ kind: "enemy", amt, at: s.age, k: a.k, x: e.x, ko: a.hp === 0, atX: rankX(s, a) });
    if (a.hp > 0) return;
    a.active = false;
    a.kind = "down";
    a.shield = 0;
    a.commands.length = 0;
    a.command = null;
    a.blockClock = 0;
    for (let j = s.queue.length - 1; j >= 0; j--)
      if (s.queue[j] === a.k) {
        s.queue.splice(j, 1);
        s.blockIds.splice(j, 1);
      }
    const rank = standing(s);
    if (!rank.length) {
      s.mode = "lose";
      save();
      return;
    }
    if (!s.party[s.leader].active) s.leader = rank[0].k;
    for (const [j, b] of rank.entries()) {
      const next = allyX(j, s.front);
      if (next === b.x) continue;
      b.trailing = next - rankX(s, b);
      b.reformAt = s.age;
      b.x = next;
    }
  }
  function hurtEnemy(s, amt, kind, k = 0, foe = targetOf(s), n = 1) {
    if (!foe || foe.hp <= 0) return 0;
    const dmg = Math.min(Math.max(0, Math.round(amt)), foe.hp);
    foe.hp -= dmg;
    foe.flash = 0.18;
    s.events.push({ kind, amt: dmg, at: s.age, k, n, x: foe.x, targetId: foe.id });
    if (foe.hp === 0) {
      foe.deadAt = s.age;
      s.kills++;
      s.chapterKills++;
      gain(foe.max / 7 + 2 * s.index + P.loop * 2);
    }
    syncTarget(s);
    return dmg;
  }
  function playable(s) {
    return !!s && s.mode === "play";
  }
  function pendingSkills(a) {
    return a.commands.length + (a.kind === "cast" && !a.hit ? 1 : 0);
  }
  function useBlock(s, i) {
    if (!playable(s)) return;
    const pair = group(s.queue, i);
    if (!pair) return;
    const { k, start, n } = pair;
    const actor = s.party[k];
    if (!actor?.active || pendingSkills(actor) >= SKILL_QUEUE_LIMIT) return;
    const ids = s.blockIds.splice(start, n);
    s.queue.splice(start, n);
    s.used += n;
    gain(n);
    if (n === 3) s.triple++;
    const command = { k, n, amount: value(s, k, n) };
    actor.commands.push(command);
    s.lastBlock = { k, n, ids, start, at: s.age, serial: ++s.blockEvent };
    return { k, n, actual: command.amount, queued: true };
  }
  function autoPlay(s) {
    if (!playable(s)) return;
    const weak = wounded(s), want = weak.hp < weak.max * 0.55 ? 2 : standing(s)[0].shield < 30 ? 1 : 0;
    let best = null;
    for (let i = 0; i < s.queue.length; i++) {
      const g = group(s.queue, i);
      if (!g || pendingSkills(s.party[g.k]) >= SKILL_QUEUE_LIMIT) continue;
      const score = g.n * 2 + (g.k === want ? 2 : 0);
      if (!best || score > best.score) best = { g, score };
    }
    if (best) useBlock(s, best.g.start);
  }
  function useItem(s, type) {
    if (!playable(s)) return;
    if (type === "deer" && s.cd <= 0) {
      const hit = 128 + Math.round(s.atk * 1.5);
      if (!inRange(s)) return;
      hurtEnemy(s, hit, "deer", 1);
      s.cd = s.cool;
      return "鹿灵降临　伤害 " + hit;
    }
    const weak = wounded(s);
    if (type === "flask" && s.potions > 0 && weak && weak.hp < weak.max) {
      const amount = aid(s, weak, 150 + Math.round(weak.max * 0.08), "heal");
      s.potions--;
      return supports[weak.k].owner + "　生命 +" + amount;
    }
  }
  function startAction(s, a, kind, command = null) {
    a.kind = kind;
    a.at = s.age;
    a.duration = kind === "cast" ? CAST_DURATION : BASIC_DURATION;
    a.command = command;
    a.hit = false;
  }
  function resolveSkill(s, a) {
    const { k, n, amount } = a.command;
    const targets = living(s).filter((e) => e.x - s.distance <= ENGAGE_X + packOffset(2) + 1e-6).slice(0, n === 3 ? 3 : 1);
    const primary = targets[0];
    let actual = 0;
    if (k === 0 || k === 3) {
      targets.forEach((e, j) => {
        actual += hurtEnemy(s, amount * (j ? 0.55 : 1), supports[k].key, k, e, n);
      });
      if (k === 3 && n === 3)
        targets.forEach((e) => {
          if (e.hp > 0) e.next += ENEMIES[e.type].role === 1 ? 0.5 : 1;
        });
    } else {
      hurtEnemy(s, amount * 0.55, supports[k].key, k, primary, n);
      if (k === 1) actual = aid(s, standing(s)[0], amount, "guard", n);
      else {
        const weak = wounded(s);
        actual = aid(s, weak, amount, "heal", n);
        aid(s, weak, amount - actual, "guard", n);
      }
    }
    s.events.push({ kind: "skill", amt: actual, at: s.age, k, n, x: primary.x });
  }
  function tickParty(s, dt) {
    for (const a of s.party) {
      if (!a.active) continue;
      a.hurt = Math.max(0, a.hurt - dt);
      a.nextBasic = Math.max(0, a.nextBasic - dt);
      if (a.kind === "cast" || a.kind === "basic") {
        const elapsed = s.age - a.at, hitAt = a.kind === "cast" ? CAST_HIT : BASIC_HIT;
        if (!a.hit && elapsed >= hitAt) {
          if (inRange(s)) {
            if (a.kind === "cast") resolveSkill(s, a);
            else hurtEnemy(s, Math.max(1, s.atk * supports[a.k].basic), "basic", a.k);
          } else if (a.command) {
            a.commands.unshift(a.command);
          }
          a.hit = true;
        }
        if (elapsed < a.duration) continue;
        a.kind = "idle";
        a.command = null;
      }
      if (!inRange(s)) continue;
      if (a.commands.length) startAction(s, a, "cast", a.commands.shift());
      else if (a.nextBasic <= 0) {
        startAction(s, a, "basic");
        a.nextBasic = 1.08;
      }
    }
  }
  function tick(s, dt) {
    if (s.mode !== "play" || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, 0.1);
    s.age += dt;
    gain(dt * incomeOf());
    s.events = s.events.filter((e) => s.age - e.at < 0.86);
    s.cd = Math.max(0, s.cd - dt);
    if (up("auto") && s.autoEnabled) {
      s.autot += dt;
      if (s.autot >= autoOf(up("auto"))) {
        s.autot = 0;
        autoPlay(s);
      }
    }
    s.buyt += dt;
    if (upk("autobuy") && s.buyt >= 1) {
      s.buyt = 0;
      let pick = null;
      for (const g of GENS) {
        if (P.far < g.need) continue;
        const c = genCost(g);
        if (P.gold >= c && (!pick || c < pick.c)) pick = { g, c };
      }
      if (pick) {
        P.gold -= pick.c;
        P.gen[pick.g.id]++;
      }
    }
    const ready = [];
    const members = standing(s);
    for (const a of members) {
      const k = a.k, interval = blockInterval(s, k);
      a.blockClock += dt;
      if (a.blockClock + 1e-9 >= interval) ready.push({ k, a, interval });
    }
    ready.sort((a, b) => b.a.blockClock - b.interval - (a.a.blockClock - a.interval));
    for (const { a, k, interval } of ready) {
      if (s.queue.length === BLOCK_LIMIT) {
        a.blockClock = Math.min(interval + 0.5, a.blockClock);
        continue;
      }
      a.blockClock = Math.max(0, Math.min(dt, a.blockClock - interval));
      s.queue.push(k);
      s.blockIds.push(++s.blockSerial);
    }
    s.fill = Math.max(...members.map((a) => a.blockClock / blockInterval(s, a.k))) * s.rate;
    const m = chapters[s.index];
    s.foes = s.foes.filter((e) => e.hp > 0 || s.age - e.deadAt < 0.6);
    if (living(s).length === 0 && s.spawned < m.count) spawn(s);
    advanceLine(s, dt);
    tickParty(s, dt);
    for (const e of s.foes) {
      e.flash = Math.max(0, e.flash - dt);
      e.attackAnim = Math.max(0, e.attackAnim - dt);
      if (!enemyInRange(s, e)) continue;
      e.next -= dt;
      if (e.next > 0) continue;
      e.next = e.pace;
      e.attackAnim = 0.24;
      allyHit(s, e);
      if (!playable(s)) break;
    }
    syncTarget(s);
    if (!targetOf(s) && s.spawned === m.count && s.mode === "play") {
      s.clearTime += dt;
      s.moving = false;
      if (s.clearTime >= 0.65) {
        settleStage(s);
      }
    } else s.clearTime = 0;
  }
  function followingStage(s) {
    return s.mode === "reward" ? Math.min(chapters.length - 1, s.index + 1) : s.index;
  }
  function settleStage(s) {
    if (!playable(s)) return;
    const won = s.index === chapters.length - 1;
    P.far = Math.max(P.far, s.index + 1);
    P.level = Math.min(s.index + 1, chapters.length - 1);
    s.mode = won ? "win" : "reward";
    if (won) P.canLoop = true;
    save();
  }

  // ../src/render/scene.js
  var fieldColors = [
    "#232d3a",
    "#34444f",
    "#455960",
    "#587273",
    "#748883",
    "#96a18d",
    "#b5b992",
    "#e2d4a5",
    "#d7aa68",
    "#9e6b55",
    "#ba6255",
    "#f29872",
    "#eee5c9",
    "#fff3d6",
    "#f4e5d9",
    "#dbd4ce",
    "#c7c5cd",
    "#b7bdc9",
    "#a5bacb",
    "#97aebd",
    "#73959f",
    "#63808d",
    "#617083",
    "#555b6f",
    "#414454",
    "#afa69f",
    "#837475",
    "#90b2c4",
    "#a1bfd1",
    "#b1c7d6",
    "#d3c4b9",
    "#749fae",
    "#87b0ba",
    "#99bcc1",
    "#b3c9c7",
    "#887f92",
    "#878aab",
    "#b3abc4",
    "#d9c0cc",
    "#e4d3c1"
  ];
  var RGB = (hex) => hex.match(/[0-9a-f]{2}/gi).map((a) => parseInt(a, 16));
  var mix = (a, b, f) => a + (b - a) * f;
  var colors = fieldColors.map(RGB);
  function grade(r, g, b, y, n) {
    let l = r * 0.28 + g * 0.54 + b * 0.18;
    if (n === 0) return [r, g, b];
    if (n === 1) {
      let glow = Math.max(0, 1 - Math.abs(y - 0.49) * 2.3);
      return [r * 0.84 + l * 0.22 + glow * 26, g * 0.71 + l * 0.19 + glow * 9, b * 0.54 + l * 0.16 + 31];
    }
    let night = n === 3;
    let f = Math.max(0, 1 - Math.abs(y - 0.52) * 1.85);
    return night ? [r * 0.21 + 5 + f * 9, g * 0.28 + 8 + f * 12, b * 0.38 + 22 + f * 14] : [r * 0.37 + 10 + f * 49, g * 0.36 + 15 + f * 13, b * 0.4 + 42 + f * 5];
  }
  function sceneBase(w, h) {
    const base = pixelCanvas(w, h), ctx = base.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(coast, 0, 0, w, h);
    let bits = ctx.getImageData(0, 0, w, h), d = bits.data;
    for (let i = 0; i < d.length; i += 4) {
      let a = d[i], b = d[i + 1], c = d[i + 2], best = Infinity, index = 0;
      let l = 0.27 * a + 0.56 * b + 0.17 * c;
      a = mix(a, l, 0.19);
      b = mix(b, l, 0.15);
      c = mix(c, l, 0.19);
      colors.forEach(([r, g, k], n) => {
        let distance = (r - a) ** 2 + 1.15 * (g - b) ** 2 + (k - c) ** 2;
        if (distance < best) {
          best = distance;
          index = n;
        }
      });
      let color = colors[index];
      d[i] = color[0];
      d[i + 1] = color[1];
      d[i + 2] = color[2];
    }
    ctx.putImageData(bits, 0, 0);
    return base;
  }
  var wideBase;
  function landscape() {
    wideBase = sceneBase(352, 198);
    for (let i = 0; i < 3; i++) createPanorama(i);
  }
  function glints(c, t, n, w, h) {
    let unit = w / 160;
    for (let i = 0; i < 19; i++) {
      let tick2 = (t * 0.6 + i * 0.433) % 1;
      if (tick2 > 0.5) continue;
      let x = round((74 + i * 53 % 61 + tick2 * 4) * unit), y = round((0.566 + i * 17 % 14 / 100) * h);
      if (x < 0.62 * w && y < 0.623 * h) continue;
      pix(c, n >= 2 ? "#9795bd" : n === 1 ? "#ffe3b1" : "#fff5d8", x, y, (tick2 < 0.28 ? 2 : 1) * unit);
      if (i % 3 === 1 && tick2 > 0.26 && tick2 < 0.4) mark(c, x, y, n >= 2 ? "#b1b1c9" : "w", 1);
    }
    const light = t % 1.6 < 0.8 ? 0.039 : 0.113;
    pix(c, n >= 2 ? "#ff9a61" : "#ee8661", light * w, 0.467 * h, 2 * unit, 2 * unit);
    if (n >= 2) pix(c, "l", 0.565 * w, 0.55 * h);
    else
      for (let i = 0; i < 3; i++) {
        let u = (t * 4.5 + i * 9) % (w + 90) - 40, v = (0.22 + i * 0.028) * h + Math.sin(i + t * 0.6) * 2;
        if (i === 2) v -= 10;
        let sign = Math.sin(t * 3 + i * 2) > 0.23 ? 1 : -1;
        const col = n === 1 ? "#72575e" : "#4e626e";
        pix(c, col, u, v);
        pix(c, col, u - 2, v + sign, 2);
        pix(c, col, u + 1, v + sign, 2);
      }
  }
  function drawMenu(t) {
    const c = $("#sky").getContext("2d");
    c.drawImage(wideBase, 0, 0);
    glints(c, t, 0, 352, 198);
    if (!reduced) train(c, t);
  }
  function drifting(t) {
    const cv = $("#wind"), c = cv.getContext("2d");
    c.clearRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < 31; i++) {
      let x = cv.width + 7 - (t * (6 + i % 8) + i * 117) % (cv.width + 14), y = 5 + (t * (2 + i % 3) + 43 * i) % cv.height + Math.sin(t * 1.7 + i) * 4;
      c.globalAlpha = 0.45 + 0.35 * Math.sin(t + i * 4);
      if (i % 4 === 1) {
        pix(c, "#f3e6b4", x, y, 2, 1);
        pix(c, "#fdf2c2", x + 1, y - 1);
      } else if (i % 5 === 2) {
        pix(c, "#899e70", x, y, 2, 1);
        pix(c, "#5f846e", x - 1, y + Math.sign(Math.sin(i + t * 2)));
      } else if (i % 3 === 1) mark(c, round(x), round(y), "#ffe7af", 1);
      else pix(c, "w", x, y);
    }
    c.globalAlpha = 1;
  }
  function railcar(c, x, y) {
    c.save();
    c.translate(round(x), y);
    const box = (col, a, b, w, h) => pix(c, col, a, b, w, h);
    const dark = "#394654", sea = "#506e69", light = "#95afa0", cream = "#e6d9b6", sky = "#a3b6b8", rim = "#6c7a7e";
    for (let n = 0; n < 2; n++) {
      c.save();
      c.translate(115 * n, 0);
      box(dark, 0, 32, 115, 3);
      box(dark, 8, 33, 15, 5);
      box(dark, 90, 33, 15, 5);
      box(rim, 28, 34, 36, 3);
      box(rim, 5, 1, 102, 3);
      box(sky, 6, 1, 100, 1);
      for (let z of [16, 69]) {
        box(rim, z, -2, 26, 3);
        box("#c4c4b7", z, -2, 26, 1);
      }
      box(dark, 0, 5, 112, 27);
      box(dark, 2, 3, 108, 30);
      box(cream, 1, 6, 110, 24);
      box(cream, 3, 4, 106, 3);
      box(sea, 1, 22, 110, 9);
      box(light, 1, 23, 110, 1);
      for (let z of [5, 42, 79]) {
        box(rim, z, 7, 13, 23);
        box(cream, z + 1, 8, 11, 14);
        box(sea, z + 1, 22, 11, 8);
        box(dark, z + 2, 9, 9, 10);
        box(sky, z + 3, 10, 7, 7);
        box(rim, z + 6, 8, 1, 22);
        for (let dz of [15, 25]) {
          box(dark, z + dz, 9, 9, 10);
          box("#82969b", z + dz + 1, 11, 7, 7);
          box("#a3bcc5", z + dz + 1, 11, 6, 3);
          box("#d1d0bc", z + dz + 1, 11, 2, 1);
          box("#637a85", z + dz + 4, 16, 4, 2);
        }
      }
      box("#f9d597", 1, 23, 3, 2);
      box("#b97562", 108, 23, 3, 2);
      for (let i = 0; i < 7; i++) {
        box(dark, 44 + i * 2, -3 - i, 2, 1);
        box(dark, 56 - i * 2, -10 - i, 2, 1);
      }
      box(dark, 38, -17, 14, 1);
      c.restore();
    }
    c.restore();
  }
  function train(c, t) {
    let phase = t % 26;
    if (phase < 7 || phase > 15) return;
    railcar(c, 354 - (phase - 7) * 75, 125);
    c.drawImage(wideBase, 22, 96, 8, 67, 22, 96, 8, 67);
    c.drawImage(wideBase, 28, 129, 21, 35, 28, 129, 21, 35);
    c.drawImage(wideBase, 317, 80, 5, 83, 317, 80, 5, 83);
  }
  var panoramas = [];
  var terrainByStage = [1, 1, 1, 0, 0, 0, 1, 0, 2, 2];
  var stone = [
    ["#bdcbbd", "#e3e4d2", "#d5d8c8", "#c2ccbe", "#98aba5", "#8a9e9a"],
    ["#b7c9cb", "#ede6d4", "#dfd9c9", "#d1ccbf", "#a3b2b2", "#91a3a7"],
    ["#c2c4d9", "#e8e4ee", "#dad9e9", "#c6c9df", "#a3a8c5", "#8f98b4"]
  ];
  function createPanorama(row) {
    const cv = pixelCanvas(400, 200), c = cv.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.drawImage(battleAtlas.landscapes, 0, row * 512 + 2, 1024, 508, 0, 0, 400, 200);
    panoramas[row] = cv;
  }
  function underpass(h) {
    return Math.max(0, round((h - 162) * 0.3));
  }
  function seaSurface(c, y0, y1, t, dist, region) {
    const height = y1 - y0;
    if (height < 7 || region === 2) return;
    const lake = region === 0;
    const shade = c.createLinearGradient(0, y0, 0, y1);
    shade.addColorStop(0, lake ? "#52968d00" : "#4e97ab00");
    shade.addColorStop(1, lake ? "#3e8b8587" : "#4085ab87");
    c.fillStyle = shade;
    c.fillRect(0, y0, 280, height);
    for (let j = 0; j < Math.min(145, round(height * 1.8)); j++) {
      const depth = j * 37 % 149 / 149, x = (j * 29.46 + 285 - dist * 0.014 + Math.sin(t * 0.62 + j) * 2) % 285;
      const y = y0 + depth * height, col = j % 2 ? "#effefd66" : "#468daa33";
      pix(c, col, x, y, 2 + j % 7 * depth, 1);
      if (Math.sin(t * 2 + j * 7) > 0.62 && Math.abs(x - 81) < 16 + depth * 37)
        pix(c, "#fffdebc9", x + 2, y, 3, 1);
    }
    if (!lake && height > 56) {
      const x = round(199 - (t * 1.24 + dist * 0.034) % 250), y = round(y0 + height * 0.24 + Math.sin(t));
      pix(c, "#6d8894", x - 8, y, 17, 2);
      pix(c, "#698493", x - 6, y + 2, 12, 1);
      pix(c, "#759299", x, y - 19, 1, 19);
      for (let i = 0; i < 16; i++) {
        const w = 1 + (i * 0.4 | 0);
        pix(c, "#fef2d9", x - w, y - 17 + i, w, 1);
        if (i > 5) pix(c, "#e6eee9", x + 1, y - 17 + i, w - 1, 1);
      }
      pix(c, "#fff8e4", x - 10, y + 3, 22, 1);
      pix(c, "#e7eee7a1", x - 2, y + 5, 7, 1);
    }
  }
  function bridgeFoot(c, h, y, road, dist, t, region) {
    if (y >= h) return;
    const night = region === 2, outline = night ? "#637393" : "#557985", rim = night ? "#b7b2d6" : "#c1c2ad";
    const g = c.createLinearGradient(0, y, 0, h);
    g.addColorStop(0, night ? "#6868a1" : "#5d9daa");
    g.addColorStop(1, night ? "#303556" : "#235469");
    c.fillStyle = g;
    c.fillRect(0, y, 280, h - y);
    for (let i = 0; i < 60; i++) {
      const x = (i * 37.1 + 630 - dist * 0.13 + Math.cos(t * 0.8 + i) * 2) % 307 - 13;
      pix(c, "#c5ffff44", x, y + 3 + i * 0.37 % 1 * (h - y), 3 + i % 13, 1);
    }
    for (let j = -1; j < 4; j++) {
      const x = round(j * 112 - dist % 112);
      pix(c, outline, x - 12, y, 24, h - y);
      for (let i = 0; i < 44; i++) {
        const offset = round(46 - Math.sqrt(44 ** 2 - (44 - i) ** 2));
        for (const side of [x + 12 + i, x + 99 - i]) {
          pix(c, outline, side, y, 1, offset + 13);
          pix(c, road[5], side, y, 1, offset + 7);
          pix(c, rim, side, y, 1, offset + 4);
          pix(c, road[4], side, y, 1, offset + 2);
        }
      }
      for (let v = 0; v < h - y; v += 9) {
        pix(c, road[5], x - 11, y + v, 19, 8);
        pix(c, road[4], x - 11, y + v, 3, 8);
        pix(c, "#2e415a5e", x + 4, y + v, 4, 8);
      }
      pix(c, outline, x - 14, y + 37, 28, 5);
      pix(c, rim, x - 14, y + 37, 28, 2);
      for (let i = 0; i < 9; i++) {
        const ox = x - 18 + i * 5, v = 10 + round(17 * (1 + Math.sin(i * 9 + j * 3 + Math.floor(dist / 112) * 3)) * 0.5);
        for (let n = 0; n < v; n += 3) {
          const xx = ox + round(Math.sin(n * 0.72 + t * 1.5 + i) * (1 + n * 0.067));
          pix(c, night ? "#414a75" : "#365965", xx - 2, y + n, 5, 5);
          pix(c, night ? "#69669c" : "#538278", xx - 1, y + n, 4, 3);
          if ((n + i) % 3 === 2) pix(c, night ? "#9993c9" : "#96b782", xx - 2, y + n, 3, 2);
          if ((n + i) % 13 === 1) pix(c, night ? "#eaa6d7" : "#ffde99", xx - 1, y + n + 1, 2, 2);
        }
      }
    }
    const dim = c.createLinearGradient(0, y, 0, h);
    dim.addColorStop(0, "#112e4022");
    dim.addColorStop(1, "#0c263b87");
    c.fillStyle = dim;
    c.fillRect(0, y, 280, h - y);
  }
  function drawField(c, h, stage, t, dist, deck = underpass(h)) {
    const region = terrainByStage[stage], bgHeight = h - 30 - deck;
    const sky = panoramas[region], road = stone[region];
    const srcH = Math.min(200, round(400 * bgHeight / 280)), srcW = Math.min(400, round(280 * srcH / bgHeight));
    const focus = [0.8, stage % 2 ? 0.72 : 0.26, 0.26][region];
    const shift = clip(
      400 * focus - srcW / 2 + (400 - srcW) * 0.24 * Math.sin(dist / 470 + stage),
      0,
      400 - srcW
    );
    const sy = round((200 - srcH) * 0.54);
    c.drawImage(sky, round(shift), sy, srcW, srcH, 0, 0, 280, bgHeight);
    if (reduced) t = 0;
    const horizon = round((134 - sy) * bgHeight / srcH);
    seaSurface(c, horizon, bgHeight, t, dist, region);
    if (!reduced) {
      if (region === 2) {
        for (let i = 0; i < 4; i++) {
          const k = (t * 0.52 + i * 0.31) % 1;
          if (k < 0.28) mark(c, 45 + 55 * i, 8 + (i * 19 + 3) % Math.max(8, bgHeight - 55), "#fff6e3", 1);
        }
      } else
        for (let j = 0; j < 2; j++) {
          const x = round((t * 4.5 + 86 + j * 9) % 294) - 6, y2 = round(bgHeight * 0.21 + j * 3 + Math.sin(t + j));
          const flap = Math.sin(t * 4 + j) > 0.1 ? 1 : -1;
          pix(c, "#7b939e", x, y2);
          pix(c, "#7b939e", x - 2, y2 + flap, 2);
          pix(c, "#7b939e", x + 1, y2 + flap, 2);
        }
    }
    const y = bgHeight;
    pix(c, road[0], 0, y, 280, 2);
    pix(c, road[1], 0, y + 2, 280, 3);
    pix(c, road[2], 0, y + 5, 280, 12);
    pix(c, road[3], 0, y + 17, 280, 1);
    pix(c, road[1], 0, y + 18, 280, 2);
    pix(c, road[4], 0, y + 20, 280, 10);
    pix(c, road[5], 0, y + 20, 280, 1);
    pix(c, road[5], 0, y + 29, 280, 1);
    for (let j = -1; j < 8; j++) {
      const x = round(j * 42 - dist % 42);
      pix(c, road[5], x, y + 21, 1, 8);
      pix(c, road[3], x + 6, y + 15, 11, 1);
      pix(c, road[2], x + 26, y + 18, 1, 2);
    }
    bridgeFoot(c, h, y + 30, road, dist, t, region);
  }

  // ../src/render/effects.js
  function shadows(c, x, y, w) {
    pix(c, "#1e253952", x - w, y - 1, w * 2, 2);
    pix(c, "#1e253963", x - w + 3, y, w * 2 - 6, 1);
  }
  function bolt(c, x1, y1, x2, y2, amt, kind) {
    let clr = kind === "fire" ? "r" : kind === "enemy" ? "Q" : kind === "deer" ? "l" : "g";
    for (let i = 5; i >= 0; i--) {
      let p = amt - 0.033 * i;
      if (p < 0 || p > 1) continue;
      let x = mix(x1, x2, p), y = mix(y1, y2, p) - Math.sin(p * PI) * 5;
      pix(c, clr, x, y - 1, 2, 2);
      if (i === 0) mark(c, round(x), round(y), clr, kind === "auto" ? 2 : 3);
    }
  }

  // ../src/battle/spells.js
  var castTracks = [
    {
      pose: [20, 21, 21, 14, 22, 22, 23, 14, 22, 23, 3, 0],
      dx: [0, -2, -4, -2, 3, 5, 0, 1, 5, 2, 0, 0],
      up: [0, 0, 0, 2, 6, 7, 4, 2, 3, 1, 0, 0]
    },
    {
      pose: [0, 2, 2, 21, 12, 22, 22, 22, 23, 23, 2, 0],
      dx: [0, 0, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0],
      up: [0, 0, 1, 3, 6, 8, 8, 7, 6, 4, 1, 0]
    },
    {
      pose: [0, 21, 21, 8, 12, 12, 9, 12, 8, 9, 8, 0],
      dx: [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0],
      up: [0, 0, 0, 1, 10, 16, 17, 13, 5, 0, 0, 0]
    },
    {
      pose: [14, 32, 32, 29, 33, 34, 22, 23, 34, 30, 14, 0],
      dx: [0, -2, -4, -4, 1, 6, 5, 1, 4, 1, 0, 0],
      up: [0, 0, 0, 2, 8, 8, 4, 2, 2, 0, 0, 0]
    }
  ];
  var CAST_CELS = 12;
  var CAST_CELL = 128;
  var CAST_FOOT = 112;
  var castCache = /* @__PURE__ */ new Map();
  function stampLine(c, x, y, u, v, col, width = 2) {
    const count = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))));
    for (let n = 0; n <= count; n++) pix(c, col, mix(x, u, n / count), mix(y, v, n / count), width, width);
  }
  function castBody(c, k, f, backup, dx = 0) {
    const track = castTracks[k], pose = track.pose[f], actor = supports[k].actor;
    const source = backup || battleAtlas[actor + (pose >= 24 ? "Walk" : "")];
    drawBattleFrame(c, source, backup ? pose : pose % 24, 64 + track.dx[f] + dx, CAST_FOOT - track.up[f], 96);
  }
  function mailCast(c, f) {
    for (let i = 0; i < 2; i++) {
      const t = (f - i * 2 - 1) / 5;
      if (t < 0 || t >= 1) continue;
      const px = (p) => 12 + 105 * Math.sin(p * 1.27), py = (p) => 95 - i * 9 - 61 * p * p * p;
      for (let j = 12; j >= 0; j--) {
        const p = t - j * 0.022;
        if (p < 0) continue;
        const x2 = px(p), y2 = py(p);
        pix(c, "#de624a", x2, y2 + 2, 5, 3);
        pix(c, "#ffb447", x2, y2 - 1, 5, 4);
        if (j < 10) pix(c, "#fff4bf", x2, y2 - 2, 5, 3);
        if (j % 6 === 3) pix(c, "#fff3a5", x2 - 2, y2 + 7, 3, 2);
      }
      const x = px(t), y = py(t);
      pix(c, "#883d37", x - 9, y - 6, 19, 13);
      pix(c, "#ffdd87", x - 8, y - 5, 17, 11);
      pix(c, "#fff7d7", x - 7, y - 5, 15, 8);
      for (const d of [-1, 1]) stampLine(c, x, y, x + d * 7, y - 5, "#ea8743");
      pix(c, "#e45343", x - 1, y - 1, 4, 4);
      mark(c, x + 8, y - 6, "#fff3a1", 3);
    }
  }
  function crystalCast(c, f, front) {
    const a = Math.sin(PI * f / 11);
    if (a < 0.05) return;
    if (!front) {
      for (let i = -2; i <= 2; i++) {
        const x = 64 + i * 22, y = 107 - (104 - Math.abs(i) * 12) * a;
        c.fillStyle = "#6fdcf054";
        c.beginPath();
        c.moveTo(x - 10, 107);
        c.lineTo(x - 10, y + 13);
        c.lineTo(x, y);
        c.lineTo(x + 10, y + 13);
        c.lineTo(x + 10, 107);
        c.fill();
        for (const d of [-1, 1]) {
          stampLine(c, x, y, x + 10 * d, y + 13, "#e0fff9");
          pix(c, d === 1 ? "#67ede6" : "#c0fafa", x + d * 10, y + 13, 2, Math.max(0, 94 - y));
        }
      }
      return;
    }
    for (let i = 0; i < 3; i++) {
      const x = [19, 105, 115][i], y = 104 - a * [38, 52, 25][i], h = round(a * (i === 1 ? 18 : 12));
      for (let v = -h; v <= h; v++) {
        const half = round((h - Math.abs(v)) * 0.55);
        pix(c, "#196472", x - half - 2, y + v, half * 2 + 5);
        pix(c, v > 0 ? "#229a90" : "#53e6c8", x - half, y + v, half * 2 + 1);
        pix(c, v > 0 ? "#a1ffe6" : "#f3fff0", x, y + v, half + 1);
      }
      mark(c, x + 2, y - h, "#fff8b1", 4);
    }
    for (let j = 0; j < 16; j++) {
      const t = j * PI / 16;
      pix(c, "#adfff3", 64 + Math.cos(t) * 52, 105 + Math.sin(t) * 8, 5, 2);
    }
  }
  function flowerCast(c, f) {
    const t = f / 11;
    if (f === 0 || f === 11) return;
    const bloom = Math.sin(t * PI);
    for (let i = 0; i < 7; i++) {
      const q = i * 2.399 + t * 3.4, x = 64 + Math.cos(q) * (45 + bloom * 8), y = 98 + Math.sin(q) * 15 - t * (53 + i % 3 * 16);
      if (x > 34 && x < 96 && y < 76) continue;
      const r = bloom * (i % 2 ? 3 : 5);
      pix(c, "#328969", x - 6, y + 4, 8, 4);
      pix(c, "#aaf0a0", x - 8, y + 3, 6, 3);
      for (let j = 0; j < 5; j++) {
        const u = q + j * 2 * PI / 5, xx = x + Math.cos(u) * r, yy = y + Math.sin(u) * r;
        pix(c, i % 2 ? "#8b72b8" : "#d77593", xx - r * 0.5, yy - r * 0.5 + 2, r + 2, r + 2);
        pix(c, i % 2 ? "#e6d6ff" : "#ffcbd8", xx - r * 0.5, yy - r * 0.5, r + 2, r + 2);
      }
      pix(c, "#fffbb5", x - 1, y - 1, 4, 4);
    }
    for (let j = 0; j < 3; j++) {
      const x = [29, 102, 65][j] + Math.sin(t * 7 + j) * 4, y = 109 - (t + j * 0.28) % 1 * (j === 2 ? 25 : 49);
      pix(c, "#5cd998", x - 5, y - 1, 12, 5);
      pix(c, "#5cd998", x - 1, y - 5, 5, 12);
      pix(c, "#faffd2", x - 4, y, 10, 3);
      pix(c, "#faffd2", x, y - 4, 3, 10);
    }
  }
  function timeCast(c, f, front) {
    if (f < 1 || f > 10) return;
    if (!front) {
      const r = 38 + 13 * Math.sin(f * PI / 11);
      for (let i = 0; i < 60; i++) {
        const a = i * PI / 30;
        const x = 64 + Math.sin(a) * r, y = 59 - Math.cos(a) * r;
        if (i % 5 === 0) stampLine(c, x, y, x - 6 * Math.sin(a), y + 6 * Math.cos(a), "#ffde95", 3);
        else pix(c, "#cab2ff", x, y, 3, 3);
      }
      stampLine(c, 64, 59, 64 + Math.cos(f) * r, 59 - Math.sin(f) * r, "#fff2b5", 2);
      if (f >= 4 && f <= 8) {
        c.save();
        c.globalAlpha = 0.32;
        castBody(c, 3, f - 1, null, -11);
        c.restore();
      }
    } else if (f >= 4 && f <= 9) {
      const p = (f - 4) / 5;
      for (let j = 0; j < 3; j++) {
        const end = Math.min(1, p * 2.7 + 0.25 - j * 0.13), start = Math.max(0, p * 2.2 - 1.25);
        for (let n = start; n < end; n += 0.018) {
          const x = 98 + j * 9 + 10 * Math.sin(n * PI) - 26 * n, y = 32 + j * 4 + 67 * n;
          pix(c, "#7047a0", x - 2, y, 8, 3);
          pix(c, "#d4a4ff", x - 1, y, 6, 3);
          if (n > 0.08 && n < 0.95) pix(c, "#fff9f1", x, y, 3, 2);
        }
        mark(c, 98 + j * 9 + 10 * Math.sin(end * PI) - 26 * end, 32 + j * 4 + 67 * end, "#ffdda1", 4);
      }
    }
  }
  function castCell(k, f, backup = null) {
    const key = (backup ? "old" : "new") + ":" + k + ":" + f;
    if (castCache.has(key)) return castCache.get(key);
    const cv = pixelCanvas(CAST_CELL, CAST_CELL), c = cv.getContext("2d");
    c.imageSmoothingEnabled = false;
    if (k === 1) crystalCast(c, f, false);
    if (k === 3) timeCast(c, f, false);
    castBody(c, k, f, backup);
    if (k === 0) mailCast(c, f);
    if (k === 1) crystalCast(c, f, true);
    if (k === 2) flowerCast(c, f);
    if (k === 3) timeCast(c, f, true);
    castCache.set(key, cv);
    return cv;
  }
  function paintCast(c, k, x, y, size, phase, backup = null) {
    const f = clip(Math.floor(phase * CAST_CELS), 0, CAST_CELS - 1), scale = size / 96;
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(
      castCell(k, f, backup),
      round(x - 64 * scale),
      round(y - CAST_FOOT * scale),
      round(CAST_CELL * scale),
      round(CAST_CELL * scale)
    );
    c.restore();
  }

  // ../src/render/actors.js
  function hero(c, x, y, time, action = "idle", phase = 0, k = 1, size = HERO_SIZE) {
    const id = supports[k].actor;
    let image = battleAtlas[id];
    let frame2 = time % 3.75 > 3.61 ? 1 : 0;
    if (action === "run") {
      image = battleAtlas[id + "Walk"];
      frame2 = 4 + Math.floor(time * 13) % 4;
    } else if (action === "cast") {
      return paintCast(c, k, x, y, size, phase);
    } else if (action === "basic") {
      frame2 = 0;
      x += Math.sin(phase * Math.PI) * 3;
    } else if (action === "hurt") {
      image = battleAtlas[id + "Walk"];
      frame2 = 12;
    }
    drawBattleFrame(c, image, frame2, x, y, size);
  }
  function enemy(c, id, x, y, time, action = "idle", size = ENEMY_SIZE) {
    const family = Math.floor(id / 3), role = id % 3;
    const air = [1, 5, 6, 9].includes(family);
    const phase = (time * 4.6 + id) * 0.75, hover = air ? Math.max(0, Math.sin(phase) * 1.5) : 0;
    const stride = action === "rush" ? Math.abs(Math.sin(phase * 2.4)) * (air ? 1 : 2) : 0;
    const side = action === "attack" ? -3 : action === "charge" ? 1 : 0;
    const lift = action === "attack" ? 3 : action === "charge" ? -1 : stride;
    c.imageSmoothingEnabled = false;
    c.drawImage(
      battleAtlas.creatures,
      96 * role,
      96 * family,
      96,
      96,
      round(x + side - size / 2),
      round(y - size * 92 / 96 - hover - lift),
      size,
      size
    );
  }

  // ../src/battle/actors.js
  function skillSprite(c, k, frame2, x, y, size = 28) {
    if (k === 1) {
      const radius = 4 + frame2 * 2;
      for (let j = 0; j < 6; j++) {
        const angle = j * PI / 3 + frame2 * 0.43, xx = x + radius * Math.cos(angle), yy = y + radius * Math.sin(angle);
        for (let v = -3; v <= 3; v++) {
          const half = Math.floor((3 - Math.abs(v)) * 0.72);
          pix(c, "#2f967e", xx - half, yy + v, half * 2 + 1);
          pix(c, "#91ffd6", xx, yy + v, half + 1);
        }
        mark(c, xx, yy - 1, "#fff3b0", 1);
      }
      return;
    }
    const image = battleAtlas.skills;
    if (!image.complete || !image.naturalWidth) return;
    const row = supports[k].row;
    c.drawImage(image, frame2 * 96, row * 96, 96, 96, round(x - size / 2), round(y - size / 2), size, size);
  }
  function castFlight(c, k, x, tx, p, n) {
    const back = tx - x > 65;
    const lift = back ? 30 + Math.min(16, (tx - x - 65) * 0.28) : 7;
    const size = back ? 13 + 2 * n : 15 + 3 * n;
    const px = mix(x + 14, tx, p), py = 82 - Math.sin(p * PI) * lift;
    skillSprite(c, k, 1, px, py, size);
  }
  function frameActors(c, h, span, deck = underpass(h)) {
    const zoom = FIELD_WIDTH / span;
    c.save();
    c.translate(0, h - deck - 120 + GROUND_Y * (1 - zoom));
    c.scale(zoom, zoom);
    return zoom;
  }
  function drawActors(c, stageHeight, deck = underpass(stageHeight)) {
    const zoom = frameActors(c, stageHeight, runtime.battle.span, deck);
    const t = runtime.battle.age, left = cameraLeft(runtime.battle);
    const group2 = living(runtime.battle).filter((e) => e.x - left <= runtime.battle.span + ENEMY_SIZE / 2);
    const units = standing(runtime.battle);
    const memberX = (a) => reduced ? a.x : rankX(runtime.battle, a);
    for (const a of units) shadows(c, memberX(a), a.foot, 10);
    for (const e of group2) shadows(c, e.x - left, e.foot, 12);
    if (!reduced)
      for (const e of runtime.battle.foes) {
        if (e.hp > 0 || t - e.deadAt >= 0.33) continue;
        const u = (t - e.deadAt) / 0.33;
        c.save();
        c.globalAlpha = 1 - u;
        for (let j = 0; j < 5; j++) {
          const x = e.x - left + (j - 2) * (3 + 5 * u), y = GROUND_Y - 9 - j % 2 * 8 - u * (j % 2 ? 27 : 19);
          mark(c, x, y, j % 2 ? "#fff7dd" : "#ffcd80", 1);
        }
        c.restore();
      }
    for (const [j, e] of group2.entries()) {
      const x = round(e.x - left), rushing = e.x - runtime.battle.distance > ENGAGE_X + packOffset(j) + 1;
      const charging = e.next < 0.48 && enemyInRange(runtime.battle, e);
      c.save();
      if (e.flash > 0.09) c.globalAlpha = 0.55;
      enemy(
        c,
        e.type,
        x + (e.flash > 0 ? 1 : 0),
        e.foot,
        t + e.slot * 0.17,
        e.flash > 0 ? "hurt" : e.attackAnim > 0 ? "attack" : charging ? "charge" : rushing ? "rush" : "idle"
      );
      c.restore();
      if (rushing && !reduced && ![1, 5, 6, 9].includes(Math.floor(e.type / 3)) && (t + e.slot * 0.09) % 0.28 < 0.09) {
        pix(c, "#d5cbb8", x + 12, e.foot - 1, 3, 1);
      }
    }
    for (const e of group2) {
      const x = round(e.x - left), width = 19, y = GROUND_Y - 49;
      const charging = e.next < 0.48 && enemyInRange(runtime.battle, e);
      pix(c, "#292339", x - width / 2, y, width, 3);
      pix(
        c,
        charging ? "#ffe280" : "#ff9588",
        x - width / 2 + 1,
        y + 1,
        Math.max(1, (width - 2) * e.hp / e.max),
        1
      );
      if (charging) {
        const mage = ENEMIES[e.type].role === 2;
        pix(c, "#463550", x - 2, y - 8, 4, 7);
        pix(c, "l", x - 1, y - 7, 2, 3);
        pix(c, "l", x - 1, y - 3, 2, 1);
        const aim = victim(runtime.battle, e);
        if (!aim) continue;
        if (mage) bolt(c, x - 8, e.foot - 15, memberX(aim), 88, 1 - e.next / 0.48, "enemy");
        else if (e.next < 0.23) bolt(c, x - 7, e.foot - 14, memberX(aim) + 6, 89, 1 - e.next / 0.23, "fire");
      }
    }
    const target = targetOf(runtime.battle), tx = target ? target.x - left : runtime.battle.front + ENGAGE_X - FRONT_X;
    for (const a of units) {
      const d = supports[a.k], x = memberX(a), y = a.foot;
      const active2 = a.kind === "cast" || a.kind === "basic", phase = active2 ? Math.min(1, (t - a.at) / a.duration) : 0;
      const action = a.kind === "cast" ? "cast" : (runtime.battle.moving || x < a.x) && (!active2 || a.hit) ? "run" : active2 ? a.kind : a.hurt > 0 ? "hurt" : "idle";
      hero(c, x - (a.hurt > 0 ? 1 : 0), y, t + a.k * 0.16, action, phase, a.k, HERO_SIZE);
      pix(c, "#162a38cc", x - 8, y + 2, 16, 2);
      pix(c, d.color, x - 7, y + 2, 14, 1);
      if (a.shield > 0) {
        for (let i = 0; i < 18; i++) {
          const ang = i * PI / 9;
          pix(c, "#a4e5f0", x + 17 * Math.cos(ang), y - 16 + 19 * Math.sin(ang), 1, 2);
        }
      }
      if (a.k === runtime.battle.leader && action !== "cast") {
        const y2 = a.foot - HERO_SIZE - 5 + round(Math.sin(t * 3));
        for (const off of [-3, 0, 3]) pix(c, "#ffe079", x + off, y2, 1, 3);
        pix(c, "#ffe079", x - 3, y2 + 2, 7, 2);
        pix(c, "#614c3e", x - 3, y2 + 4, 7, 1);
      }
      if (a.kind === "basic" && phase < 0.55) {
        const p = Math.min(1, phase / 0.5), px = mix(x + 7, tx, p);
        pix(c, d.color, px, 85, 3, 1);
        pix(c, "w", px + 2, 85);
      }
      if (a.kind === "cast" && t - a.at >= 0.18 && t - a.at < CAST_HIT) {
        const p = Math.max(0, (t - a.at - 0.18) / (CAST_HIT - 0.18));
        castFlight(c, a.k, x, tx, p, a.command.n);
      }
      if (runtime.battle.moving && t % 0.3 < 0.1) pix(c, "#c3b79c", x - 8, y - 1, 2, 1);
    }
    let floats = "";
    for (const [i, ev] of runtime.battle.events.entries()) {
      const u = t - ev.at, k = ev.k ?? 1, d = supports[k];
      const friendly = ["guard", "heal", "enemy"].includes(ev.kind);
      const x = ev.ko ? ev.atX : friendly ? memberX(runtime.battle.party[k]) : ev.x - left;
      if (ev.ko && !reduced && u < 0.38) {
        c.save();
        c.globalAlpha = 1 - u / 0.38;
        for (let j = -2; j <= 2; j++) mark(c, x + j * (2 + u * 9), 90 - 29 * u - Math.abs(j) * 4, d.color, 1);
        c.restore();
      }
      const lane = ev.kind === "basic" ? runtime.battle.team.indexOf(k) : i % 3;
      if (ev.kind === "skill") {
        if (u < 0.42) skillSprite(c, k, u < 0.23 ? 2 : 3, x, 82, 28 + 7 * ev.n);
        continue;
      }
      if (ev.kind === "deer" && u < 0.4) {
        tile(c, deerArt, runtime.battle.front - 24, 45);
        pix(c, "l", x - 1, 60, 2, 35);
      }
      if (u < 0.16) {
        if (ev.kind === "basic") {
          pix(c, "w", x - 2, 81, 5, 1);
          pix(c, "l", x, 79, 1, 5);
        } else if (friendly) mark(c, x, 78, d.color, 2);
      }
      const color = ev.kind === "enemy" ? "#ff9c93" : friendly ? "#b9ffd1" : ev.kind === "basic" ? "#fff7d5" : d.color;
      const number = ev.kind === "enemy" ? ev.amt ? "−" + ev.amt : "格挡" : friendly ? (ev.kind === "guard" ? "盾+" : "+") + ev.amt : ev.amt;
      const labelX = clip((x + (lane - 1) * 7) * 100 / runtime.battle.span, 5, 95);
      const labelY = stageHeight - deck - 120 + GROUND_Y - (60 + lane % 2 * 7) * zoom - u * 14;
      floats += '<b class="' + (ev.kind === "basic" ? "basic-number" : "") + '" style="left:' + labelX + "%;top:" + Math.max(9, labelY) * 100 / stageHeight + "%;color:" + color + ";opacity:" + Math.min(1, (0.86 - u) * 4) + '">' + number + "</b>";
    }
    c.restore();
    $("#floaters").innerHTML = floats;
  }
  function drawStagePreview(c) {
    const rush = gallery.artAction === 5, phase = reduced ? 3 : (runtime.clock - gallery.previewStarted) % 4.3;
    const stage = chapters[gallery.stageIndex], amount = rush ? stage.waves.at(-1) : 3;
    const runTime = contactTravel / MOVE_SPEED, elapsed = rush ? Math.min(phase, runTime) : runTime;
    const frame2 = approachFrame({ front: FRONT_X, span: FIELD_WIDTH }, waveFrame(amount), elapsed / runTime);
    const left = FRONT_X + elapsed * MOVE_SPEED - frame2.front;
    drawField(
      c,
      140,
      gallery.stageIndex,
      runtime.clock,
      rush ? left : gallery.artAction === 1 ? runtime.clock * MOVE_SPEED : 0
    );
    if (gallery.onlyScenery) return;
    frameActors(c, 140, frame2.span);
    const members = formation();
    const running = rush && phase < runTime;
    const action = rush ? running ? "run" : "idle" : ["idle", "run", "cast", "hurt"][gallery.artAction];
    const first = entryX(0) - FOE_SPEED * elapsed - left;
    for (const [i, k] of members.entries()) {
      const x = allyX(i, frame2.front);
      shadows(c, x, GROUND_Y, 10);
      hero(
        c,
        x,
        GROUND_Y,
        runtime.clock + k * 0.16,
        action,
        runtime.clock % CAST_DURATION / CAST_DURATION,
        k
      );
      if (gallery.artAction === 2 && runtime.clock % CAST_DURATION >= 0.18 && runtime.clock % CAST_DURATION < CAST_HIT)
        castFlight(c, k, x, first, (runtime.clock % CAST_DURATION - 0.18) / (CAST_HIT - 0.18), 2);
    }
    for (let j = 0; j < amount; j++) {
      const x = first + packOffset(j), type = gallery.stageIndex * 3 + ((rush ? stage.count - 1 : 0) + j) % 3;
      shadows(c, x, GROUND_Y, 12);
      enemy(c, type, x, GROUND_Y, runtime.clock + j * 0.17, running ? "rush" : "idle");
    }
    c.restore();
  }

  // ../src/app/audio.js
  var melody = 0;
  var beat = 0;
  function voice(freq, duration = 0.12, vol = 0.035, delay = 0, type = "sine") {
    if (!runtime.sound || !runtime.audio) return;
    let t = runtime.audio.currentTime + delay, osc = runtime.audio.createOscillator(), gain2 = runtime.audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain2.gain.setValueAtTime(0, t);
    gain2.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain2.gain.exponentialRampToValueAtTime(1e-4, t + duration);
    osc.connect(gain2);
    gain2.connect(runtime.audio.destination);
    osc.start(t);
    osc.stop(t + duration + 0.025);
  }
  function chime(notes) {
    notes.forEach((a, i) => voice(a, 0.45, 0.05, i * 0.085));
  }
  function music() {
    if (!runtime.sound || document.hidden || runtime.paused) return;
    if (runtime.clock >= melody) {
      const notes = [
        62,
        69,
        73,
        76,
        78,
        76,
        73,
        null,
        59,
        66,
        69,
        73,
        74,
        null,
        76,
        73,
        55,
        62,
        66,
        69,
        71,
        69,
        66,
        null,
        57,
        64,
        69,
        71,
        73,
        null,
        69,
        null
      ];
      const n = notes[beat % notes.length], tone = (key) => 440 * 2 ** ((key - 69) / 12);
      if (n) voice(tone(n), 1.25, 0.022);
      if (beat % 4 === 0) voice(tone(notes[Math.floor(beat % 32 / 8) * 8] - 12), 2.1, 0.026, 0, "triangle");
      beat++;
      melody = runtime.clock + (runtime.view === "game" ? 0.273 : 0.365);
    }
  }

  // ../src/battle/hud.js
  var lastQueue = "";
  var lastStep = "";
  var fxUntil = 0;
  var lastBlockEvent = 0;
  var hoverBlock = null;
  var entry = (key, v) => {
    let el = $(key);
    if (el.textContent !== String(v)) el.textContent = v;
  };
  function actorIcon(ctx, actor, size) {
    const bounds = size === 96 ? [9, 0, 78, 78] : [12, 1, 72, 72];
    ctx.save();
    ctx.drawImage(battleAtlas[actor], ...bounds, 0, 0, size, size);
    ctx.restore();
  }
  function resetBoard() {
    for (const el of $$("#board > [inert]")) el.inert = false;
    $("#layer").replaceChildren();
    lastQueue = "";
    lastStep = "";
    fxUntil = 0;
    lastBlockEvent = 0;
    hoverBlock = null;
    $("#slots").innerHTML = "";
    $("#party").innerHTML = runtime.battle.team.slice().reverse().map((k) => {
      const d = supports[k];
      return '<div data-actor="' + k + '" class="member ' + d.key + '"><div class="face"><canvas width="96" height="96" class="pixels"></canvas><i>' + icon("crown") + '</i></div><div class="vitals"><div class="unit-state"><b>' + d.owner + '</b><span></span></div><div class="life"><i></i></div><div class="unit-numbers"><strong></strong><em></em></div></div></div>';
    }).join("");
    for (const card of $$("#party [data-actor]"))
      actorIcon(card.querySelector("canvas").getContext("2d"), supports[+card.dataset.actor].actor, 96);
    drawBoard();
  }
  function drawParty() {
    for (const card of $$("#party [data-actor]")) {
      const a = runtime.battle.party[+card.dataset.actor], lead = a.active && a.k === runtime.battle.leader, ko = !a.active;
      const status = ko ? "倒下" : a.kind === "cast" ? "施法" : a.hurt ? "受击" : a.kind === "basic" ? "普攻" : runtime.battle.moving ? "前进" : "待机";
      const key = [lead, a.hp, a.shield, status, a.commands.length].join(":");
      if (key === card.dataset.key) continue;
      card.dataset.key = key;
      card.classList.toggle("captain", lead);
      card.classList.toggle("down", ko);
      card.classList.toggle("danger", !ko && a.hp <= a.max * 0.3);
      card.classList.toggle("casting", a.kind === "cast");
      card.querySelector(".life i").style.width = 100 * a.hp / a.max + "%";
      card.querySelector("strong").textContent = fmt(a.hp) + " / " + fmt(a.max);
      card.querySelector("em").textContent = a.shield ? "盾" + fmt(a.shield) : "";
      card.querySelector("span").textContent = status + (a.commands.length ? "·" + a.commands.length : "");
      card.setAttribute(
        "aria-label",
        (lead ? "队长" : "") + supports[a.k].owner + "，" + status + "，生命" + a.hp + " / " + a.max + "，护盾" + a.shield
      );
    }
  }
  function pop(str) {
    entry("#fxtext", str);
    fxUntil = runtime.battle.age + 1.1;
  }
  function drawQueue() {
    const slots = $("#slots"), q = runtime.battle.blockIds.join(",") + ":" + runtime.battle.queue.join(",");
    if (lastQueue !== q) {
      lastQueue = q;
      const old = new Map(
        [...slots.querySelectorAll("[data-block]")].map((el) => [
          +el.dataset.block,
          { el, rect: el.getBoundingClientRect() }
        ])
      );
      slots.querySelectorAll(".slotempty").forEach((el) => el.remove());
      for (const [id, { el }] of old) {
        if (runtime.battle.blockIds.includes(id)) continue;
        if (!reduced) {
          const ghost = el.cloneNode(true), r = el.getBoundingClientRect(), parent = slots.getBoundingClientRect();
          ghost.querySelector("canvas").getContext("2d").drawImage(el.querySelector("canvas"), 0, 0);
          ghost.removeAttribute("data-block");
          ghost.removeAttribute("data-slot");
          ghost.removeAttribute("aria-label");
          ghost.setAttribute("aria-hidden", "true");
          ghost.tabIndex = -1;
          ghost.classList.add("block-ghost");
          Object.assign(ghost.style, {
            left: r.left - parent.left + "px",
            top: r.top - parent.top + "px",
            width: r.width + "px",
            height: r.height + "px"
          });
          slots.appendChild(ghost);
          ghost.animate(
            [
              { transform: "scale(1)", opacity: 1 },
              { transform: "translateY(-18px) scale(.55)", opacity: 0 }
            ],
            { duration: 180 }
          ).finished.then(() => ghost.remove()).catch(() => ghost.remove());
        }
        el.remove();
      }
      for (let i = 0; i < runtime.battle.queue.length; i++) {
        const k = runtime.battle.queue[i], id = runtime.battle.blockIds[i], d = supports[k], previous = old.get(id);
        const el = previous ? previous.el : document.createElement("button");
        el.type = "button";
        el.dataset.block = id;
        el.dataset.slot = i;
        if (!previous) {
          const cv = pixelCanvas(72, 72);
          cv.className = "block-portrait";
          actorIcon(cv.getContext("2d"), d.actor, 72);
          el.appendChild(cv);
        }
        slots.appendChild(el);
      }
      for (let i = runtime.battle.queue.length; i < BLOCK_LIMIT; i++) {
        const el = document.createElement("span");
        el.className = "slotempty";
        el.setAttribute("aria-hidden", "true");
        slots.appendChild(el);
      }
      if (!reduced)
        for (const el of slots.querySelectorAll("[data-block]")) {
          const prev = old.get(+el.dataset.block);
          el.getAnimations().forEach((a) => a.cancel());
          const r = el.getBoundingClientRect();
          if (prev && Math.abs(prev.rect.left - r.left) > 1)
            el.animate(
              [
                { transform: "translateX(" + (prev.rect.left - r.left) + "px)" },
                { transform: "translateX(0)" }
              ],
              { duration: 160, easing: "ease-out" }
            );
          else if (!prev)
            el.animate(
              [
                { transform: "translateX(10px) scale(.85)", opacity: 0 },
                { transform: "none", opacity: 1 }
              ],
              { duration: 170 }
            );
        }
    }
    const hovered = hoverBlock == null ? null : group(runtime.battle.queue, runtime.battle.blockIds.indexOf(hoverBlock));
    for (const el of slots.querySelectorAll("[data-block]")) {
      const i = +el.dataset.slot, k = runtime.battle.queue[i], d = supports[k], g = group(runtime.battle.queue, i);
      const blocked = pendingSkills(runtime.battle.party[k]) >= SKILL_QUEUE_LIMIT;
      el.className = "block " + d.key + (g.n === 3 ? " triple-ready" : "") + (i > 0 && runtime.battle.queue[i - 1] === k ? " linked" : "");
      el.classList.toggle("selected-chain", !!hovered && i >= hovered.start && i < hovered.start + hovered.n);
      el.disabled = !playable(runtime.battle) || runtime.paused || blocked;
      el.setAttribute(
        "aria-label",
        i + 1 + "号 " + d.owner + " " + g.n + "消 " + d.name + (blocked ? "，技能队列已满" : "")
      );
      el.title = d.owner + " · " + d.name;
    }
    if (runtime.battle.lastBlock && runtime.battle.lastBlock.serial !== lastBlockEvent) {
      lastBlockEvent = runtime.battle.lastBlock.serial;
      const { k, n } = runtime.battle.lastBlock, d = supports[k];
      pop(d.owner + " · " + d.name);
    }
    $("#fill").style.width = (runtime.battle.queue.length === BLOCK_LIMIT ? 100 : Math.min(1, runtime.battle.fill / runtime.battle.rate) * 100) + "%";
    drawParty();
  }
  function drawBoard() {
    const cv = $("#battle"), c = cv.getContext("2d");
    const h = clip(round(280 * cv.clientHeight / Math.max(1, cv.clientWidth)), 78, 760);
    if (cv.height !== h * 3) cv.height = h * 3;
    c.setTransform(3, 0, 0, 3, 0, 0);
    c.imageSmoothingEnabled = false;
    const field = cv.getBoundingClientRect();
    const deck = Math.max(
      underpass(h),
      Math.ceil(
        (field.bottom - $(".support").getBoundingClientRect().top) * h / Math.max(1, cv.clientHeight)
      )
    );
    const header = $(".battle-head").getBoundingClientRect().bottom - field.top + "px";
    if (cv.parentElement.style.getPropertyValue("--hud-height") !== header)
      cv.parentElement.style.setProperty("--hud-height", header);
    drawField(c, h, runtime.battle.index, runtime.battle.age, cameraLeft(runtime.battle), deck);
    drawActors(c, h, deck);
    const step = runtime.battle.index + "-" + runtime.battle.wave, m = chapters[runtime.battle.index];
    if (lastStep !== step) {
      lastStep = step;
      entry("#clock", "关卡 " + m.title);
      entry("#wave", "第 " + (runtime.battle.wave + 1) + " / " + m.count + " 波");
      $("#waveBeads").innerHTML = m.waves.map(
        (_, i) => '<i class="' + (i < runtime.battle.wave ? "done" : runtime.battle.wave === i ? "ongoing" : "") + '"></i>'
      ).join("");
      pop("第 " + (runtime.battle.wave + 1) + " 波");
    }
    entry("#gold", fmt(P.gold) + " 分钟");
    if (runtime.battle.age > fxUntil) entry("#fxtext", "");
    const foe = targetOf(runtime.battle);
    entry(
      "#enemyinfo",
      foe ? foe.x - cameraLeft(runtime.battle) > runtime.battle.span ? "敌群接近 · " + living(runtime.battle).length + " 只" : ENEMIES[foe.type].name + " " + fmt(foe.hp) + "/" + fmt(foe.max) + " · 余" + living(runtime.battle).length : "道路已清空"
    );
    drawQueue();
  }
  function playSlot(i) {
    if (runtime.paused || !runtime.battle || runtime.view !== "game") return;
    const p = useBlock(runtime.battle, i);
    if (!p) return;
    const note = [440, 587, 659, 740][p.k];
    chime([note, note * 1.25, note * 1.5].slice(0, p.n));
    drawBoard();
  }
  function connectSlots() {
    $("#slots").onclick = (e) => {
      const target = e.target.closest("[data-block]");
      if (target) playSlot(runtime.battle.blockIds.indexOf(+target.dataset.block));
    };
    $("#slots").onpointerover = $("#slots").onfocusin = (e) => {
      const target = e.target.closest("[data-block]");
      hoverBlock = target ? +target.dataset.block : null;
    };
    $("#slots").onpointerleave = $("#slots").onfocusout = () => {
      hoverBlock = null;
    };
  }

  // ../src/town/resources.js
  function resources() {
    return `<div class="purse"><span title="分钟">${icon("coin")}<b data-money></b></span><span title="共鸣晶砂">${icon("crystal")}<b data-sand></b></span><span title="星尘">${icon("flower")}<b>${P.dust}</b></span></div>`;
  }
  function updatePurse() {
    for (const item of $$("[data-money]")) {
      const gold = fmt(P.gold);
      if (item.textContent !== gold) item.textContent = gold;
    }
    for (const item of $$("[data-sand]")) item.textContent = P.materials;
    for (const item of $$("[data-cost]"))
      item.disabled = P.gold < +item.dataset.cost || P.materials < Number(item.dataset.needsSand || 0);
  }

  // ../src/town/lighting.js
  var TOWN_RES = 6;
  function townNoise(seed) {
    let state = seed;
    return () => (state = state * 16807 % 2147483647) / 2147483647;
  }
  function pool(c, x, y, rx, ry, ink, strength, slant = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(slant);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, ink);
    g.addColorStop(0.48, ink + "9c");
    g.addColorStop(1, ink + "00");
    c.globalAlpha *= strength;
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function harborPaving(c, rng) {
    c.save();
    const t = TOWN_RES;
    c.scale(1 / t, 1 / t);
    const courses = [503, 514, 527, 542, 560, 580, 603], w = 300 * t;
    const swatches = ["#eadac1", "#deceb9", "#e9d8bf", "#e1cdb4", "#efddc1", "#d8cab8", "#e6d7c2", "#ead6bd"];
    pix(c, "#a59285", 0, 503, w, 99);
    for (let j = 0; j < courses.length - 1; j++) {
      let x = -round((j % 2 ? 0.47 : 0.13) * (32 + j * 5));
      while (x < w) {
        const width = round((29 + j * 5) * (0.72 + 0.62 * rng())), lift = rng() < 0.16 ? 2 : 0;
        const top = courses[j] - lift, bottom = courses[j + 1] - 1 - round(rng() * 1.6) - lift;
        const depth = 1 + round(rng() * 1.5) + lift, chip = 1 + round(2 * rng());
        const tint = swatches[Math.floor(rng() * swatches.length)];
        pix(c, "#5e485052", x + 2, bottom + 1, width, depth + 1);
        pix(c, "#aa8e7e", x + 1, bottom - 1, width - 1, depth + 1);
        pix(c, "#c6ab93", x + 2, bottom, width - chip - 2, depth - 1);
        pix(c, tint, x + chip, top, width - 2 * chip, bottom - top);
        pix(c, tint, x + 1, top + 1, width - 2, bottom - top - 2);
        pix(c, "#fff4d9", x + chip, top, width - chip * 2, 1);
        pix(c, "#fff5d9aa", x + 1, top + 1, 1, bottom - top - 3);
        pix(c, "#a9887680", x + width - 2, top + 2, 1, bottom - top - 3);
        pix(c, "#ffebcc8c", x + 2, bottom - 1, round(width * (0.25 + 0.65 * rng())), 1);
        for (let m = 0; m < 4; m++) {
          const u = round(x + 3 + rng() * (width - 10)), v = round(top + 2 + rng() * (bottom - top - 5));
          pix(c, m % 2 ? "#ffefcd77" : "#af918337", u, v, 1 + round(4 * rng()), rng() > 0.84 ? 2 : 1);
        }
        if (rng() < 0.13) {
          const u = x + round(width * 0.64);
          for (let i = 0; i < 4; i++) pix(c, "#9373628a", u + Math.floor(i / 2), top + i, 1, 1);
          pix(c, "#fff2d5", u + 2, top + 3, 2, 1);
        }
        x += width;
      }
    }
    c.restore();
    const ao = c.createLinearGradient(0, 83.4, 0, 88.8);
    ao.addColorStop(0, "#312d47a6");
    ao.addColorStop(0.22, "#54486054");
    ao.addColorStop(1, "#66546800");
    c.fillStyle = ao;
    c.fillRect(0, 83.4, 300, 5.4);
  }
  function bakeStreet() {
    const cv = pixelCanvas(300 * TOWN_RES, 100 * TOWN_RES), c = cv.getContext("2d"), rng = townNoise(6238);
    c.scale(TOWN_RES, TOWN_RES);
    c.imageSmoothingEnabled = false;
    c.drawImage(battleAtlas.street, 0, 0, 300, 100);
    harborPaving(c, rng);
    const shadow = "#312d50";
    for (const [x, y, w] of [
      [40, 49, 27],
      [112, 60, 32],
      [187, 65, 24],
      [265, 51, 25],
      [31, 68, 13]
    ]) {
      pool(c, x + 0.7, y, w, 3.9, shadow, 0.24);
      pool(c, x + 2, y + 2, w * 0.92, 6.2, shadow, 0.13);
    }
    for (const [x, width] of [
      [38, 27],
      [112, 31],
      [188, 24],
      [264, 26]
    ]) {
      pool(c, x + 4, 84, width + 5, 3.8, shadow, 0.33);
      pool(c, x, 83.3, width, 1.05, shadow, 0.58);
      pool(c, x + width - 0.4, 74, 2.6, 11, shadow, 0.21);
    }
    for (const x of [12, 66, 81, 145, 162, 213, 236, 291]) {
      pool(c, x, 83.4, 4.8, 1.35, shadow, 0.64);
      pool(c, x + 2.6, 84.6, 6.2, 1.26, shadow, 0.32, 0.24);
      pool(c, x + 0.75, 79.6, 3.4, 1, shadow, 0.5);
    }
    for (const x of [48, 112, 187, 264]) {
      pool(c, x, 82.7, x === 187 ? 18 : 8, 1.4, shadow, 0.35);
      pool(c, x, 82.7, x === 187 ? 18 : 7, 3.5, shadow, 0.23);
    }
    for (const [x, w, d] of [
      [14, 50, 4.2],
      [82, 59, 4.7],
      [165, 46, 3.6],
      [239, 50, 5.6]
    ]) {
      c.fillStyle = "#3d49732c";
      c.beginPath();
      c.moveTo(x, 83.7);
      c.lineTo(x + w, 83.7);
      c.lineTo(x + w + 7, 83.7 + d);
      c.lineTo(x + 7, 83.7 + d);
      c.fill();
    }
    for (const x of [0, 300]) {
      pool(c, x, 74, 42, 60, shadow, 0.16);
      for (let i = 0; i < 36; i++)
        pool(
          c,
          x + (x ? 1 : -1) * (-rng() * 26),
          82 + rng() * 22,
          4 + rng() * 9,
          1 + rng() * 3,
          shadow,
          0.14,
          0.25
        );
    }
    for (const x of [9, 14, 68, 79, 147, 159, 211, 215, 234, 294]) {
      pool(c, x, 84.3, 2.5, 0.42, shadow, 0.5);
      for (let i = 0; i < 8; i++) {
        const u = x + rng() * 3 - 1.5, v = 83.9 + rng() * 0.34, h = 0.5 + rng() * 1.2;
        c.fillStyle = "#587360";
        c.fillRect(u, v - h, 0.33, h);
        c.fillStyle = i % 3 ? "#97ab62" : "#b7c779";
        c.fillRect(u - (i % 2 ? 0.25 : -0.15), v - h - 0.15, 0.44, 0.54);
        if (i % 4 === 1) {
          c.fillStyle = "#bf8051";
          c.fillRect(u - 0.1, v - h - 0.41, 0.68, 0.54);
          c.fillStyle = "#ffedb1";
          c.fillRect(u - 0.17, v - h - 0.61, 0.58, 0.5);
        }
      }
    }
    for (let j = 0; j < 36; j++) {
      const x = rng() * 300, y = j % 3 === 0 ? 98 + rng() * 2 : 84 + rng() * 3;
      c.fillStyle = "#67483961";
      c.fillRect(x - 0.1, y + 0.28, 0.92, 0.22);
      c.fillStyle = j % 2 ? "#afa04d" : "#adb26c";
      c.fillRect(x, y, 0.61, 0.33);
      c.fillRect(x + 0.42, y - 0.18, 0.51, 0.28);
      c.fillStyle = "#ffed9c";
      c.fillRect(x + 0.44, y - 0.16, 0.26, 0.2);
    }
    const haze = c.createLinearGradient(0, 0, 0, 100);
    haze.addColorStop(0, "#fff1b915");
    haze.addColorStop(0.36, "#fff0d310");
    haze.addColorStop(0.8, "#43517e18");
    haze.addColorStop(1, "#687d990a");
    c.fillStyle = haze;
    c.fillRect(0, 0, 300, 100);
    return cv;
  }
  var lightPaths = [
    [-26, 14, 0.18],
    [4, 7, 0.21],
    [25, 15, 0.27],
    [48, 4, 0.22],
    [61, 8, 0.14],
    [80, 15, 0.25],
    [97, 4, 0.18],
    [116, 11, 0.23],
    [137, 5, 0.15],
    [156, 14, 0.26],
    [188, 9, 0.19],
    [207, 4, 0.22],
    [223, 16, 0.25],
    [250, 7, 0.17],
    [269, 9, 0.18]
  ];
  var rayTexture;
  function shaftTexture() {
    const cv = pixelCanvas(160, 300), c = cv.getContext("2d");
    for (let y = 0; y < 300; y++) {
      const t = y / 300, width = 80 * (0.32 + 0.68 * t);
      const g = c.createLinearGradient(80 - width, 0, 80 + width, 0);
      for (const [stop, col] of [
        [0, "00"],
        [0.15, "3a"],
        [0.25, "55"],
        [0.31, "f1"],
        [0.43, "d6"],
        [0.52, "7b"],
        [0.6, "b9"],
        [0.68, "83"],
        [1, "00"]
      ])
        g.addColorStop(stop, "#ffe3a2" + col);
      c.globalAlpha = Math.min(0.44 + t, 1, 10 * (1 - t));
      c.fillStyle = g;
      c.fillRect(0, y, 160, 1);
    }
    return cv;
  }
  function sunRays(c, t, left, w) {
    if (!rayTexture) rayTexture = shaftTexture();
    c.save();
    c.globalCompositeOperation = "screen";
    for (const [i, [origin, r, intensity]] of lightPaths.entries()) {
      if (origin > left + w + 13 || origin + 69 < left) continue;
      const x = origin + 1.4 * Math.sin(t * 0.29 + i * 31), a = intensity * (0.9 + 0.1 * Math.sin(0.64 * t + i));
      c.save();
      c.translate(x, 0);
      c.transform(1, 0, 0.455, 1, 0, 0);
      c.globalAlpha = a * 1.24;
      c.imageSmoothingEnabled = true;
      c.drawImage(rayTexture, -r, 0, r * 2, 100);
      c.fillStyle = "#fff4c4";
      c.globalAlpha = a * 0.34;
      c.fillRect(-r * 0.42, 0, Math.max(0.38, r * 0.045), 97);
      c.restore();
      c.globalAlpha = 1;
      pool(c, x + 40, 91, r * 1.44, 4, "#ffdb91", a * 0.92, 0.05);
      for (let j = 0; j < 8; j++) {
        const f = (t * (0.033 + j * 2e-3) + i * 0.127 + j * 0.592) % 1, y = 94 - f * 61;
        const u = x + y * 0.455 + Math.sin(i * 7 + j * 9 + t * 0.61) * r * 0.59, v = j % 3 === 0 ? 0.43 : 0.26;
        c.globalAlpha = Math.sin(PI * f) * (0.52 + 0.36 * Math.cos(2.5 * t + i + j * 31));
        c.fillStyle = "#fff7cb";
        c.fillRect(u, y, v, v);
        if (j === 3 && c.globalAlpha > 0.72) {
          c.fillRect(u - 0.55, y + 0.07, 1.5, 0.22);
          c.fillRect(u + 0.07, y - 0.55, 0.22, 1.5);
        }
      }
    }
    c.restore();
    const flame = 0.78 + 0.1 * Math.sin(t * 7) + 0.09 * Math.sin(12.3 * t);
    pool(c, 111.7, 71.5, 8.4, 6.7, "#ffad3d", flame * 0.44);
    pool(c, 111.7, 71.8, 3.9, 2, "#ffdf7e", flame * 0.79);
    pool(c, 112.3, 83.8, 10.8, 2, "#ffa45e", flame * 0.26);
    c.save();
    for (let j = 0; j < 9; j++) {
      const p = (t * 0.54 + j * 0.377) % 1;
      c.globalAlpha = Math.sin(p * PI) * 0.74;
      c.fillStyle = j % 2 ? "#ffb940" : "#fff399";
      c.fillRect(110.8 + Math.cos(j * 12 + t * 2) * 1.5 + p * 1.6, 71.8 - p * 10, 0.26, 0.43);
    }
    c.restore();
  }
  function movingShade(c, t, left, w) {
    for (let i = 0; i < 72; i++) {
      const x = i * 37.74 % 300 + 1.15 * Math.sin(i + t * 0.87);
      if (x < left - 8 || x > left + w + 8) continue;
      const y = 88 + 13 * i % 15 + 0.51 * Math.cos(i * 1.3 + t * 0.78);
      pool(c, x, y, 3 + i % 6, 0.7 + i % 3 * 0.47, "#35456c", 0.16, 0.18);
      pool(c, x + 1.8, y - 1.6, 2.1, 0.64, "#42597b", 0.14, -0.24);
    }
  }
  function townBlur(cv, left, ratio, dt) {
    const previous = cv.lastStreet;
    cv.lastStreet = { left, ratio };
    if (reduced || !dt || !previous || previous.ratio !== ratio) return 0;
    const speed = (left - previous.left) / dt;
    const distance = speed * ratio / 95;
    return Math.abs(distance) < 0.82 ? 0 : clip(distance, -14, 14);
  }
  function exposeTown(c, src, blur, w, h) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    const steps = Math.min(7, Math.max(3, Math.ceil(Math.abs(blur) / 2)));
    let total = 0;
    for (let j = steps - 1; j >= 0; j--) {
      const weight = steps - j + 1;
      total += weight;
      c.globalAlpha = weight / total;
      c.drawImage(src, 16 - round(j * blur / (steps - 1)), 0, w, h, 0, 0, w, h);
    }
    c.globalAlpha = 1;
  }

  // ../src/town/residents.js
  var moods = [[0], [8, 9, 10, 11, 9, 8], [2, 3, 15, 15, 3, 0], [4, 5, 6, 5, 4, 0], [13, 14, 15, 15, 1, 3]];
  function react(p, index) {
    p.mood = index;
    p.start = runtime.clock;
    p.until = runtime.clock + 2.05;
  }
  function measureTown(cv) {
    const scale = Math.max(cv.clientHeight / 100, cv.clientWidth / 236);
    return { scale, w: cv.clientWidth / scale, h: cv.clientHeight / scale };
  }
  var strollRow = [0, 1, 3, 2];
  var residentSize = (w) => Math.min(26.5, Math.max(20.5, w * 0.33));
  var homeX = (x) => clip(x, 10, 290);
  function arriveInTown(team, center, width, existing) {
    const same = existing.length === team.length && team.every((k, i) => k === existing[i].k);
    const residents = new Map((same ? existing : []).map((p) => [p.k, p]));
    return team.map((k, i) => {
      const resident = residents.get(k);
      if (resident) return resident;
      const x = homeX(center + ((team.length - 1) / 2 - i) * Math.min(33, width * 0.3));
      const dir = i === 0 ? -1 : 1;
      return {
        k,
        x,
        home: x,
        to: homeX(x + dir * (3 + i)),
        dir,
        until: runtime.clock + 1.1 + i * 1.8,
        mood: 0,
        step: i * 1.7,
        cycle: i,
        wait: runtime.clock + 0.15 * i,
        moving: false,
        pose: null,
        lift: 0,
        reached: false
      };
    });
  }
  function wander(p, dt, now, still) {
    p.moving = false;
    if (p.mood && now >= p.until) {
      p.mood = 0;
      p.until = now + 5 + Math.random() * 5;
      p.wait = now + 0.55;
    }
    if (still || p.mood) return;
    if (now >= p.until) {
      react(p, 1 + p.cycle++ % 4);
      return;
    }
    if (now < p.wait) return;
    const distance = p.to - p.x;
    if (Math.abs(distance) < 0.045) {
      p.wait = now + 0.6 + Math.random() * 2.4;
      const towardHome = Math.abs(p.x - p.home) > 16 || Math.random() < 0.25;
      const destination = towardHome ? p.home + Math.random() * 10 - 5 : p.x + (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 13);
      p.to = homeX(destination);
      return;
    }
    p.dir = Math.sign(distance);
    const clearance = Math.min(20.5, p.personalSpace ?? 17.5);
    const room = town.people.reduce((free, o) => {
      const ahead = p.dir * (o.x - p.x);
      return o === p || ahead <= 0 ? free : Math.min(free, Math.max(0, ahead - clearance));
    }, Infinity);
    if (room < 0.04) {
      p.to = homeX(p.x - p.dir * 5);
      p.wait = now + 0.46;
      return;
    }
    const stride = Math.min(room, Math.abs(distance), dt * (3.3 + p.k * 0.38));
    p.x += p.dir * stride;
    p.step += stride * 0.93;
    p.moving = stride > 0;
  }
  function gatherParty() {
    if (town.rally || runtime.view !== "town" || town.shopType) return;
    const { w } = measureTown($("#townCanvas"));
    const center = clip(town.people.reduce((sum, p) => sum + p.x, 0) / town.people.length, w / 2, 300 - w / 2);
    const gap = Math.min(22, w * 0.276);
    const shifts = town.people.map((_, i) => ((town.people.length - 1) / 2 - i) * gap);
    town.rally = {
      time: runtime.clock,
      center,
      celebrated: false,
      seconds: reduced ? 0.48 : 1.95,
      path: town.people.map((p, i) => ({
        start: p.x,
        dest: homeX(center + shifts[i]),
        delay: 0.18 + 0.085 * i
      }))
    };
    town.goal = center;
    const mainPanel = $("#townMain");
    mainPanel.classList.add("assembling");
    for (const el of mainPanel.querySelectorAll(".townHead,#street,.dockServices")) el.inert = true;
    $("#townHint").classList.remove("faded");
    $("#townHint").textContent = "小队集结";
    $("#townDepart").textContent = "跳过动画";
    $("#townDepart").focus({ preventScroll: true });
    for (const p of town.people) {
      p.mood = 0;
      p.moving = false;
      p.lift = 0;
      p.reached = false;
    }
    chime([523, 659]);
  }
  function finishRally() {
    if (!town.rally) return;
    for (const [i, p] of town.people.entries()) {
      p.x = p.home = town.rally.path[i].dest;
      p.pose = null;
      p.lift = 0;
      p.reached = false;
      p.wait = runtime.clock + 0.55 + 0.37 * i;
      p.until = runtime.clock + 1.3 + 1.45 * i;
      p.to = homeX(p.x + (i === 1 ? -1 : 1) * (4 + 3 * i));
    }
    town.goal = town.camera = town.rally.center;
    town.rally = null;
    routes.startGame();
  }
  function advanceRally() {
    const elapsed = runtime.clock - town.rally.time;
    if (elapsed >= town.rally.seconds) {
      finishRally();
      return;
    }
    if (!town.rally.celebrated && (elapsed > 1.52 || reduced)) {
      town.rally.celebrated = true;
      $("#townHint").textContent = "全员到齐　✦　" + town.people.length + " / " + town.people.length;
      chime([659, 784, 988]);
    }
    for (const [i, p] of town.people.entries()) {
      const { start, dest, delay } = town.rally.path[i];
      const t = reduced ? 1 : clip((elapsed - delay) / 0.87, 0, 1);
      const amount = t * t * (3 - 2 * t);
      p.x = mix(start, dest, amount);
      p.dir = t === 1 ? 1 : dest < start ? -1 : 1;
      p.moving = t > 0 && t < 1 && Math.abs(dest - start) > 0.5;
      p.step = elapsed * 12 + i;
      p.reached = t === 1;
      if (!p.reached) {
        p.pose = p.moving ? null : 2;
        continue;
      }
      const land = reduced ? 1 : clip((elapsed - delay - 0.87) / 0.32, 0, 1);
      p.lift = reduced ? 0 : Math.sin(land * PI) * (p.k === P.leader ? 4 : 2.8);
      p.pose = land < 0.28 ? 14 : land < 0.83 ? 12 : p.k === P.leader ? 15 : 9;
    }
  }
  var shadowFrames = /* @__PURE__ */ new WeakMap();
  function contactShadow(c, atlas, frame2, p, y, size, jump) {
    if (!shadowFrames.has(atlas)) shadowFrames.set(atlas, []);
    const frames = shadowFrames.get(atlas);
    if (!frames[frame2]) {
      const cv = pixelCanvas(96, 96), ctx = cv.getContext("2d");
      ctx.drawImage(atlas, frame2 % 4 * 96, Math.floor(frame2 / 4) * 96, 96, 96, 0, 0, 96, 96);
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = "#352d4e";
      ctx.fillRect(0, 0, 96, 96);
      frames[frame2] = cv;
    }
    const lift = clip(1 - jump * 0.125, 0.5, 1);
    c.save();
    c.translate(p.x, y);
    c.transform(p.dir * 0.87, 0, -0.46, -0.155, 0, 0);
    c.globalAlpha = 0.21 * lift;
    c.drawImage(frames[frame2], -size / 2, -size * 0.96 - jump, size, size);
    c.restore();
    pool(c, p.x + 1, y + 0.27, size * 0.42, 1.57, "#352447", 0.37 * lift);
    pool(c, p.x, y, size * 0.23, 0.65, "#241d34", 0.74 * lift);
  }
  function drawResidents(c, w, t, dt) {
    const size = residentSize(w);
    const order = town.people.map((p, i) => ({ p, i, y: town.rally ? p.k === P.leader ? 95 : 92.6 : 92.3 + i % 3 * 1.43 })).sort((a, b) => a.y - b.y);
    for (const { p, y } of order) {
      if (!town.rally) {
        p.personalSpace = size * 0.84;
        wander(p, dt, runtime.clock, reduced);
      }
      p.shutter = reduced || !dt || p.lastX == null ? 0 : clip((p.x - p.lastX) / dt / 86, -1.45, 1.45);
      p.lastX = p.x;
      if (town.rally) {
        c.strokeStyle = p.reached ? "#fff1ae" : "#fff9dcab";
        c.lineWidth = 0.42;
        c.beginPath();
        c.ellipse(p.x, y, size * 0.35, 1.4, 0, 0, PI * 2);
        c.stroke();
      }
    }
    for (const { p, y } of order) {
      const type = supports[p.k].actor, seq = moods[p.mood], step = p.mood ? clip((runtime.clock - p.start) / 2.05, 0, 1) : 0;
      const walking = p.moving && !p.mood, strolling = walking && !town.rally;
      const frame2 = p.pose ?? (p.mood ? seq[Math.min(seq.length - 1, Math.floor(step * seq.length))] : walking ? (strolling ? strollRow[p.k] * 4 : 4) + Math.floor(p.step) % 4 : !reduced && (t + p.k) % 4.1 > 3.95 ? 1 : 0);
      const jump = p.lift + (p.mood === 2 && !reduced ? Math.max(0, Math.sin(step * PI * 2)) * 2 : 0);
      const atlas = strolling ? battleAtlas.stroll : battleAtlas[type + (walking ? "Walk" : "")];
      contactShadow(c, atlas, frame2, p, y, size, jump);
      c.save();
      c.translate(p.x, y);
      c.scale(p.dir, 1);
      if (Math.abs(p.shutter) > 0.19) {
        for (const j of [3, 2, 1]) {
          c.globalAlpha = 0.08 + (3 - j) * 0.075;
          c.drawImage(
            atlas,
            frame2 % 4 * 96,
            Math.floor(frame2 / 4) * 96,
            96,
            96,
            -size / 2 - j * p.shutter * p.dir / 3,
            -size * 0.96 - jump,
            size,
            size
          );
        }
        c.globalAlpha = 0.85;
      }
      c.drawImage(
        atlas,
        frame2 % 4 * 96,
        Math.floor(frame2 / 4) * 96,
        96,
        96,
        -size / 2,
        -size * 0.96 - jump,
        size,
        size
      );
      c.restore();
      if (p.mood) {
        c.save();
        c.translate(p.x + 4, y - size - 3.5 + 0.38 * Math.sin(t * 4));
        c.fillStyle = "#fff9e4";
        c.strokeStyle = "#514257";
        c.lineWidth = 0.34;
        c.beginPath();
        c.roundRect(-4, -3.7, 8, 7.2, 2);
        c.fill();
        c.stroke();
        c.fillStyle = ["", "#528a91", "#da6a60", "#d5823f", "#608da9"][p.mood];
        c.font = "bold 5px sans-serif";
        c.textAlign = "center";
        c.fillText(["", "♪", "♥", "!", "✦"][p.mood], 0, 1.65);
        c.restore();
      }
      if (!town.rally) continue;
      if (p.moving && !reduced) {
        c.fillStyle = "#fff4c9";
        for (let j = 0; j < 3; j++) c.fillRect(p.x - p.dir * (6 + j * 1.7), y - 0.6 - j * 0.38, 0.85, 0.54);
      }
      if (!p.reached) continue;
      c.save();
      c.translate(p.x, y - size - jump - 2.5);
      if (p.k === P.leader) {
        c.fillStyle = "#7a512c";
        c.fillRect(-2.5, 0.3, 5, 1.2);
        c.fillStyle = "#ffdd6c";
        c.fillRect(-2.5, -0.5, 5, 1.35);
        for (const x of [-2.5, -0.5, 1.5]) c.fillRect(x, x === -0.5 ? -2.6 : -1.8, 1, 2);
      } else {
        c.strokeStyle = "#22483c";
        c.lineWidth = 1.75;
        c.beginPath();
        c.moveTo(-1.65, -0.3);
        c.lineTo(-0.39, 1);
        c.lineTo(1.8, -1.6);
        c.stroke();
        c.lineWidth = 0.89;
        c.strokeStyle = "#b3ffcd";
        c.stroke();
      }
      c.restore();
      if (!reduced)
        for (let j = 0; j < 3; j++) {
          const f = ((runtime.clock - town.rally.time) * 1.7 + 0.3 * j) % 1, x = p.x + (j % 2 ? 1 : -1) * (6 + j), v = y - 3 - f * 14;
          c.fillStyle = j === 0 ? "#fffce8" : "#ffd165";
          c.globalAlpha = Math.sin(f * PI);
          c.fillRect(x - 1, v, 2, 0.55);
          c.fillRect(x - 0.25, v - 0.75, 0.5, 2);
          c.globalAlpha = 1;
        }
    }
  }
  function townLeader() {
    return town.people.find((p) => p.k === P.leader) ?? town.people[0];
  }

  // ../src/town/buildings.js
  var buildings = [
    { id: "rest", title: "海月旅舍", short: "旅舍", icon: "moon", hint: "休整" },
    { id: "skills", title: "共鸣工坊", short: "工坊", icon: "forge", hint: "强化" },
    { id: "market", title: "海风集市", short: "集市", icon: "stall", hint: "材料" },
    { id: "bestiary", title: "钟塔图书馆", short: "图鉴", icon: "book", hint: "图鉴" }
  ];

  // ../src/town/services.js
  function captionTeam() {
    return formation().map((i) => supports[i].owner).join(" · ");
  }
  function closeService() {
    town.shopType = "";
    $("#notice").className = "";
    $("#townShop").hidden = true;
    $("#townShop").innerHTML = "";
    $("#townMain").inert = false;
  }
  function offer(attr, key, title, note, label, lock = "", cost = null, sand = false) {
    const attrs = lock ? "disabled" : cost == null ? "" : `data-cost="${cost}"${sand ? ' data-needs-sand="' + Number(sand) + '"' : ""}`;
    return `<button class="offer" ${attr} ${attrs}>${small(key)}<span><b>${title}</b><small>${note}</small></span><em>${lock || label}</em></button>`;
  }
  function townService(type, tab = 0) {
    const box = $("#townShop"), b = buildings.find((a) => a.id === type);
    const scroll = town.shopType === type ? box.querySelector(".shopScroll")?.scrollTop || 0 : 0;
    town.shopType = type;
    box.hidden = false;
    $("#townMain").inert = true;
    let html = "";
    if (type === "skills") {
      const training = supports.map((d, k) => {
        const level = P.skills[k], cost = trainingCost(k);
        return offer(
          'data-train="' + k + '"',
          d.key,
          d.owner + " · " + d.name + "　Lv." + level,
          d.type + "技能　威力 +" + 8 * level + "%" + (level < 5 ? " → +" + (8 * level + 8) + "%" : ""),
          cost.minutes + " 分钟<br>晶砂 ×" + cost.sand,
          level === 5 ? "已满级" : "",
          cost.minutes,
          cost.sand
        );
      }).join("");
      html = "<p>伙伴技能 · 升级后下次出发时生效。</p>" + training + '<button class="shopLink" data-visit="market">前往集市购买晶砂　→</button><p class="sectionLabel">小队强化 · 全队共享</p>' + UPS.map((u) => {
        const l = up(u.id), cost = upgradeCost(u), sand = u.id === "pow";
        const summary = u.id === "rate" ? `队友出块 ${(rateOf(l) * 4 / 0.7).toFixed(2)} 秒 → ${(rateOf(l + 1) * 4 / 0.7).toFixed(2)} 秒` : u.now(l) + " · " + u.next(l);
        return offer(
          `data-upgrade="${u.id}"`,
          u.icon,
          `${u.name}　Lv.${l} · ${u.tip}`,
          l >= u.max ? u.now(l) : summary,
          fmt(cost) + " 分钟" + (sand ? "<br>晶砂 ×1" : ""),
          l >= u.max ? "已满级" : "",
          cost,
          sand
        );
      }).join("") + `<button class="shopLink" data-visit="market">前往集市购买晶砂　→</button>`;
    } else if (type === "market") {
      html = `<p>每秒获得 ${fmtF(incomeOf())} 分钟。买下纪念品，可以持续增加收入。</p>` + offer('id="buyMaterial"', "gem", "共鸣晶砂 ×1", "用于升级伙伴技能和全队方块威力", "12 分钟", "", 12) + GENS.map(
        (g) => offer(
          `data-generator="${g.id}"`,
          g.icon,
          g.name + " ×" + P.gen[g.id],
          g.tip + "　每件 +" + g.out + " 分钟/秒",
          fmt(genCost(g)) + " 分钟",
          P.far < g.need ? "通过 " + chapters[g.need - 1].title : "",
          genCost(g)
        )
      ).join("") + `<button class="shopLink" data-visit="skills">前往工坊升级　→</button>`;
    } else if (type === "rest") {
      html = `<div class="inn"><div><b>${captionTeam()}</b><p>队伍已休整。下次出发时，生命会回满，药剂补足两瓶。</p></div>${small("flask")}</div>`;
      if (P.canLoop)
        html += `<div class="loopPanel">十关已通过。转生后保留编队、星尘与永恒强化，重置关卡、分钟、晶砂、技能与本周强化。<button class="shopLink" id="nextLoop">${tab ? "确认转生" : "拥抱星期六"} · 星尘 +${dustGain()}</button></div>`;
      html += "<p>永恒强化 · 通关后使用星尘升级，转生时保留。</p>" + PERKS.map((u) => {
        const l = upk(u.id), cost = perkCost(u);
        return offer(
          `data-perk="${u.id}"`,
          u.icon,
          u.name + "　Lv." + l,
          u.tip + " · " + u.info,
          cost + " 星尘",
          l >= u.max ? "已满级" : P.dust < cost ? cost + " 星尘" : ""
        );
      }).join("");
    } else {
      html = `<p>境界图鉴　共 30 种 · 轻点小怪查看它的习性</p><div class="bestiary">${ENEMIES.map((e) => `<button data-enemy="${e.id}"><small>${chapters[Math.floor(e.id / 3)].title}　${e.kind}</small><canvas class="pixels" width="96" height="96"></canvas><b>${e.name}</b></button>`).join("")}</div>`;
    }
    box.innerHTML = `<div class="shopPage" role="dialog" aria-modal="true" aria-label="${b.title}"><div class="shopHead"><h2>${icon(b.icon)}${b.title}</h2>${closeBtn("shopClose", "返回小镇")}</div>
  <div class="shopCurrency">${resources()}<span>分钟 / 晶砂 / 星尘</span></div><div class="shopScroll">${html}</div></div>`;
    updatePurse();
    $("#shopClose").focus({ preventScroll: true });
    box.querySelector(".shopScroll").scrollTop = scroll;
    for (const btn2 of box.querySelectorAll("[data-enemy]")) {
      enemy(btn2.querySelector("canvas").getContext("2d"), +btn2.dataset.enemy, 48, 94, 0, "idle", 90);
    }
    box.onclick = (e) => {
      if (e.target === box) {
        closeService();
        return;
      }
      const btn2 = e.target.closest("button");
      if (!btn2 || btn2.disabled) return;
      if (btn2.id === "shopClose") {
        closeService();
        return;
      }
      if (btn2.dataset.visit) {
        townService(btn2.dataset.visit);
        return;
      }
      if (btn2.id === "nextLoop") {
        if (!tab) {
          townService("rest", 1);
          return;
        }
        if (nextLoop()) {
          runtime.selectedLevel = 0;
          closeService();
          routes.startGame();
        }
        return;
      }
      if (btn2.dataset.enemy != null) {
        const unit = ENEMIES[+btn2.dataset.enemy], m = chapters[Math.floor(unit.id / 3)];
        box.querySelector(".beastNote")?.remove();
        const note = document.createElement("div");
        note.className = "beastNote";
        note.innerHTML = `<button aria-label="关闭详情">${icon("exit")}</button><b>${unit.name} · ${unit.info}</b><p>${unit.note}</p>基础生命 ${round(m.hp * unit.hp)}　攻击 ${round(m.attack * unit.atk)}　间隔 ${(m.pace * unit.pace).toFixed(2)} 秒`;
        note.onclick = () => note.remove();
        box.querySelector(".shopPage").append(note);
        return;
      }
      let bought = false;
      if (btn2.id === "buyMaterial") bought = buySand();
      if (btn2.dataset.train != null) bought = trainSkill(+btn2.dataset.train);
      if (btn2.dataset.generator) bought = buyGen(btn2.dataset.generator);
      if (btn2.dataset.upgrade) bought = buyUp(btn2.dataset.upgrade);
      if (btn2.dataset.perk) bought = buyPerk(btn2.dataset.perk);
      if (bought) {
        chime([587, 880]);
        townService(type);
        message(
          btn2.id === "buyMaterial" ? "获得共鸣晶砂 ×1" : btn2.dataset.generator ? "分钟收入已提高" : "强化成功"
        );
      }
    };
  }

  // ../src/app/assets.js
  var { ART, PREVIEW_DATA, SAR_CARD_DATA, LIVE } = JSON.parse(document.getElementById("assets").textContent);

  // ../src/story/lines.js
  var homeLines = [
    "道口的铃声，你也听见了吗？",
    "小鹿说，今天已经是第三次星期五了。",
    "明天一起坐第一班电车去海边吧。",
    "这次，我想亲眼看见星期六的日出。"
  ];
  var script = [
    ["嘉潼", "奇怪……刚才那班电车，怎么又开回来了？"],
    ["嘉潼", "连车窗边那个打瞌睡的孩子，手里的冰棒都还没化。"],
    ["白鹿", "嘉潼，看一下你的表。"],
    ["嘉潼", "八点半。可我在这里，已经站了快一个钟头了。"],
    ["白鹿", "有人把今天的最后一分钟偷走了。等到午夜，一切都会退回这个早晨。"],
    ["嘉潼", "那，明天呢？我和大家约好了，星期六要去看日出的。"],
    ["白鹿", "看见铁轨边的黑影了吗？它们正从「境界」里钻出来。"],
    ["白鹿", "我把力量留在了你们的方块里。相同角色的方块连在一起，就能释放更强的技能。"],
    ["嘉潼", "嗯，追到最后一班车，就能找回那一分钟吧。"],
    ["嘉潼", "走吧，小鹿。明天的太阳，我们一起去看。"]
  ];

  // ../src/live2d/renderer.js
  function sample(clip2, seconds) {
    const t = seconds % clip2.Meta.Duration;
    const pose = {};
    for (const { Id, Segments: s } of clip2.Curves) {
      let k = 3;
      while (k < s.length - 2 && s[k] < t) k += 3;
      const f = (t - s[k - 3]) / (s[k] - s[k - 3]);
      pose[Id] = s[k - 2] + (s[k + 1] - s[k - 2]) * f;
    }
    return pose;
  }
  function blend(keys, pose, axes, start) {
    let list = [[start, 1]], stride = 1;
    for (const id of axes) {
      const stops = keys[id], value2 = pose[id];
      let i = 0;
      while (i + 2 < stops.length && value2 > stops[i + 1]) i++;
      const u = Math.min(1, Math.max(0, (value2 - stops[i]) / (stops[i + 1] - stops[i])));
      const next = [];
      for (const [k, w] of list) {
        if (u < 1) next.push([k + i * stride, w * (1 - u)]);
        if (u > 0) next.push([k + (i + 1) * stride, w * u]);
      }
      list = next;
      stride *= stops.length;
    }
    return list;
  }
  async function createLive(model) {
    const d = model.layout;
    const port = document.createElement("canvas");
    port.width = d.width;
    port.height = d.height;
    const texture = new Image();
    texture.src = model.texture;
    const [bin] = await Promise.all([
      fetch(model.moc).then((res) => {
        if (!res.ok) throw Error("模型读取失败");
        return res.arrayBuffer();
      }),
      texture.decode()
    ]);
    if (new DataView(bin).getUint32(0) !== 1297040179 || texture.naturalWidth !== 2048)
      throw Error("立绘资源的版本不匹配");
    const gl = port.getContext("webgl", {
      alpha: true,
      preserveDrawingBuffer: false,
      antialias: false,
      premultipliedAlpha: true
    });
    if (!gl) throw Error("需要启用 WebGL");
    let render;
    function init() {
      const P2 = gl.createProgram();
      for (const [type, src] of [
        [
          gl.VERTEX_SHADER,
          "attribute vec2 pt,uv; varying highp vec2 v; void main(){v=uv;gl_Position=vec4(pt.x*2.,-pt.y/.75,0.,1.);}"
        ],
        [
          gl.FRAGMENT_SHADER,
          "precision highp float; varying highp vec2 v; uniform sampler2D tex; uniform float op; void main(){gl_FragColor=texture2D(tex,v)*op;}"
        ]
      ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(P2, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(P2);
      if (!gl.getProgramParameter(P2, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P2));
      gl.useProgram(P2);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const xy = new Float32Array(bin, d.xy, (d.uv - d.xy) / 4);
      const op = gl.getUniformLocation(P2, "op");
      const pos = gl.getAttribLocation(P2, "pt"), uv = gl.getAttribLocation(P2, "uv");
      gl.enableVertexAttribArray(pos);
      gl.enableVertexAttribArray(uv);
      let io = d.idx, uo = d.uv;
      const meshes = d.meshes.map((m) => {
        const index = gl.createBuffer(), tex = gl.createBuffer(), pt = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, io, m.count), gl.STATIC_DRAW);
        io += m.count * 2;
        gl.bindBuffer(gl.ARRAY_BUFFER, tex);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bin, uo, m.v * 2), gl.STATIC_DRAW);
        uo += m.v * 8;
        gl.bindBuffer(gl.ARRAY_BUFFER, pt);
        gl.bufferData(gl.ARRAY_BUFFER, m.v * 8, gl.DYNAMIC_DRAW);
        return { ...m, index, tex, pt, data: new Float32Array(m.v * 2) };
      });
      const B = new Float32Array(8);
      render = (pose) => {
        B.fill(0);
        for (const [k, w] of blend(d.keys, pose, ["ParamBodyAngleZ", "ParamBreath"], 0))
          for (let i = 0; i < 8; i++) B[i] += w * xy[d.body[k] + i];
        gl.clear(gl.COLOR_BUFFER_BIT);
        for (const m of meshes) {
          const keys = blend(d.keys, pose, m.ax, m.start);
          let alpha = 0;
          for (const [k, w] of keys) alpha += d.opacity[k] * w;
          if (alpha < 1e-4) continue;
          const q = m.data;
          q.fill(0);
          for (const [k, w] of keys) {
            const base = d.offset[k];
            for (let i = 0; i < q.length; i++) q[i] += xy[base + i] * w;
          }
          for (let i = 0; i < q.length; i += 2) {
            const x = q[i], y = q[i + 1];
            for (let j = 0; j < 2; j++) q[i + j] = B[j] + x * (B[j + 2] - B[j]) + y * (B[j + 4] - B[j]);
          }
          gl.bindBuffer(gl.ARRAY_BUFFER, m.tex);
          gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, m.pt);
          gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, q);
          gl.uniform1f(op, alpha);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.index);
          gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
        }
      };
    }
    init();
    port.addEventListener("webglcontextlost", (e) => e.preventDefault());
    port.addEventListener("webglcontextrestored", init);
    let last2, active2, from, entered;
    return (mode, seconds, clock = seconds) => {
      if (gl.isContextLost()) return null;
      if (active2 !== mode) {
        active2 = mode;
        from = last2;
        entered = clock;
      }
      const next = sample(model.clips[mode], seconds);
      const t = Math.max(0, (clock - entered) / 0.16);
      if (from && t < 1) {
        const u = t * t * (3 - 2 * t);
        for (const key of Object.keys(next)) next[key] = from[key] + u * (next[key] - from[key]);
      }
      last2 = next;
      render(next);
      return port;
    };
  }

  // ../src/story/portrait.js
  var livePlayer = null;
  var selectedMotion;
  var motionStart;
  var active;
  var started;
  var comparing = false;
  async function preparePortrait() {
    try {
      livePlayer = await createLive({ ...LIVE, texture: ART.liveTexture });
    } catch (e) {
      console.warn("Live2D 无法启用，已切换到原画", e);
    }
    portrait.dataset.renderer = livePlayer && !reduced ? "moc3" : "portrait";
  }
  function look() {
    const { clock, view } = runtime;
    const speaking = view === "story" ? script[dialogue.page][0] === "嘉潼" && dialogue.talking > 0 : clock < dialogue.chatUntil - 1;
    const mode = speaking ? "Talk" : view === "home" && clock < dialogue.chatUntil || view === "story" && dialogue.expression === "smile" ? "Smile" : view === "story" && dialogue.expression === "serious" ? "Nod" : "Idle";
    if (active !== mode) {
      active = mode;
      started = clock;
    }
    const frame2 = !reduced && livePlayer?.(mode, clock - started, clock);
    if (!frame2 && portrait.dataset.motion === "Still") return;
    portrait.dataset.renderer = frame2 ? "moc3" : "portrait";
    portrait.dataset.motion = frame2 ? mode : "Still";
    face.clearRect(0, 0, portrait.width, portrait.height);
    face.drawImage(frame2 || illustration, 0, 0);
  }
  function openLivePreview() {
    if (!livePlayer) {
      message("当前浏览器无法启用 WebGL，显示原版立绘");
      $("#fullportrait").click();
      return;
    }
    selectedMotion = "Idle";
    motionStart = runtime.clock;
    comparing = false;
    overlay(
      `<div class="liveReview">
      <div class="liveLens">
        <canvas class="liveCanvas" width="1024" height="1152" aria-label="嘉潼的动态立绘"></canvas>
      </div>
      <div class="liveTools">
        <div class="chips" role="group" aria-label="动作">
        ${Object.entries({ Idle: "待机", Talk: "说话", Nod: "点头", Smile: "微笑" }).map(
        ([key, label]) => `<button data-clip="${key}" class="${key === "Idle" ? "chosen" : ""}" aria-pressed="${key === "Idle"}">${label}</button>`
      ).join("")}
        </div>
        <div class="lensOptions">
          <button id="faceZoom" aria-pressed="false">面部特写</button>
          <button id="compareArt" aria-pressed="false">对照原画</button>
        </div>
      </div>
    </div>`,
      true
    );
    function compare(on) {
      comparing = on;
      const btn2 = $("#compareArt");
      btn2.setAttribute("aria-pressed", String(on));
      btn2.textContent = on ? "返回动画" : "对照原画";
    }
    $("#compareArt").onclick = () => compare(!comparing);
    $("#faceZoom").onclick = (e) => {
      const on = $(".liveLens").classList.toggle("zoom");
      e.currentTarget.setAttribute("aria-pressed", String(on));
      e.currentTarget.textContent = on ? "查看半身" : "面部特写";
    };
    for (const b of $$("[data-clip]")) {
      b.onclick = () => {
        compare(false);
        selectedMotion = b.dataset.clip;
        motionStart = runtime.clock;
        for (const c of $$("[data-clip]")) {
          c.classList.toggle("chosen", c === b);
          c.setAttribute("aria-pressed", String(c === b));
        }
      };
    }
    drawLivePreview();
  }
  function drawLivePreview() {
    const canvas = $(".liveCanvas"), ctx = canvas.getContext("2d");
    const frame2 = !comparing && livePlayer(selectedMotion, runtime.clock - motionStart, runtime.clock);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frame2 || illustration, 0, 0);
  }

  // ../src/app/load.js
  var postcards = (() => {
    const by = (id) => document.getElementById(id), layer = by("waitScreen"), born = performance.now();
    const images = PREVIEW_DATA;
    const captions = [
      ["海风小镇", "同伴会在小镇里散步。轻点她们，看看今天的心情。", "15%"],
      ["工坊的午后", "在集市买一份晶砂，带到工坊就能强化方块技能。", "35%"]
    ];
    let held = false, ready = false, no = 0, advanceTimer;
    function paint() {
      const [name, tip, focus] = captions[no];
      by("postcard").src = images[no];
      by("postcard").style.objectPosition = focus + " 50%";
      by("folioNo").textContent = "海岸手记　0" + (no + 1) + " / 02";
      by("placeName").textContent = name;
      by("loadTip").textContent = tip;
    }
    function exit() {
      clearInterval(timer);
      clearTimeout(advanceTimer);
      layer.classList.add("leaving");
      setTimeout(() => {
        layer.hidden = true;
        layer.classList.remove("leaving");
      }, 370);
    }
    function progress(value2, msg) {
      by("waitFill").style.width = value2 + "%";
      by("loadPercent").textContent = value2 + "%";
      by("waitBar").setAttribute("aria-valuenow", value2);
      by("loadState").textContent = msg;
    }
    paint();
    const timer = setInterval(() => {
      if (!held && !ready) {
        no = 1 - no;
        paint();
      }
    }, 6200);
    by("flipArt").onclick = () => {
      no = 1 - no;
      held = true;
      paint();
      if (ready) {
        clearTimeout(advanceTimer);
        by("enterGame").hidden = false;
      }
    };
    by("enterGame").onclick = exit;
    by("loadRetry").onclick = () => location.reload();
    return {
      progress,
      upgrade(i, src) {
        images[i] = src;
        if (no === i) paint();
      },
      finish() {
        progress(100, "场景与伙伴已就绪");
        ready = true;
        if (held) by("enterGame").hidden = false;
        else advanceTimer = setTimeout(exit, Math.max(250, 1250 - (performance.now() - born)));
      },
      fail(msg) {
        clearInterval(timer);
        by("loadState").textContent = msg;
        by("loadRetry").hidden = false;
      },
      gallery() {
        held = true;
        layer.hidden = false;
        by("enterGame").textContent = "返回";
        by("enterGame").hidden = false;
        paint();
      }
    };
  })();
  async function loadGameAssets() {
    const required = { hero: illustration, map: coast, portraitX: $("#xina-art"), ...battleAtlas };
    let done = 0, failed = false;
    const total = Object.keys(required).length + 1;
    const decode = async (img, url) => {
      img.src = url;
      if (typeof img.decode === "function") await img.decode();
      else if (!img.complete)
        await new Promise((ok, bad) => {
          img.onload = ok;
          img.onerror = bad;
        });
      if (!img.naturalWidth) throw Error("image unavailable");
    };
    for (const [i, name] of ["town", "workshop"].entries()) {
      const pic = new Image();
      pic.fetchPriority = "low";
      decode(pic, ART[name]).then(() => postcards.upgrade(i, pic.src)).catch(() => {
      });
    }
    let timer;
    try {
      const jobs = Object.entries(required).map(async ([key, img]) => {
        await decode(img, ART[key]);
        if (!failed)
          postcards.progress(
            Math.floor(++done * 100 / total),
            "正在准备场景与伙伴　" + done + " / " + (total - 1)
          );
      });
      jobs.push(preparePortrait());
      await Promise.race([
        Promise.all(jobs),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(Error("asset timeout")), 9e4);
        })
      ]);
      postcards.progress(98, "正在绘制第一帧…");
    } catch (error) {
      failed = true;
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  // ../src/town/scene.js
  var streetPlate;
  var streetExposure;
  function drawTown() {
    const cv = $("#townCanvas");
    if (!cv) return;
    const panel2 = cv.getContext("2d"), dt = Math.max(0, Math.min(0.1, runtime.clock - town.last));
    town.last = runtime.clock;
    const { scale, w, h } = measureTown(cv);
    if (!w || !h) return;
    if (cv.dataset.mode !== (w < 110 ? "narrow" : "wide")) {
      cv.dataset.mode = w < 110 ? "narrow" : "wide";
      if (w < 110 && !town.rally)
        town.goal = town.goal === 150 ? 112.5 : 37.5 + 75 * Math.round((town.goal - 37.5) / 75);
    }
    const dpr = Math.min(2, devicePixelRatio || 1), W = round(cv.clientWidth * dpr), H = round(cv.clientHeight * dpr);
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    const ratio = scale * dpr;
    town.goal = clip(town.goal, w / 2, 300 - w / 2);
    town.camera = clip(mix(town.camera, town.goal, reduced ? 1 : Math.min(1, dt * 8)), w / 2, 300 - w / 2);
    if (Math.abs(town.goal - town.camera) < 0.06) town.camera = town.goal;
    const left = town.camera - w / 2, blur = townBlur(cv, left, ratio, dt);
    const t = reduced ? 0 : runtime.clock;
    if (!streetPlate) streetPlate = bakeStreet();
    if (blur && (!streetExposure || streetExposure.width !== W + 32 || streetExposure.height !== H)) {
      streetExposure = pixelCanvas(W + 32, H);
    }
    const c = blur ? streetExposure.getContext("2d") : panel2, offset = blur ? 16 : 0;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    if (blur) {
      c.drawImage(streetPlate, 0, 0, 1, streetPlate.height, 0, H - 100 * ratio, 18, 100 * ratio);
      c.drawImage(
        streetPlate,
        streetPlate.width - 1,
        0,
        1,
        streetPlate.height,
        W + 14,
        H - 100 * ratio,
        18,
        100 * ratio
      );
    }
    c.drawImage(
      streetPlate,
      round(-left * ratio) + offset,
      round(H - ratio * 100),
      round(300 * ratio),
      round(100 * ratio)
    );
    c.setTransform(ratio, 0, 0, ratio, offset - left * ratio, H - ratio * 100);
    movingShade(c, t, left, w);
    for (let i = 0; i < 8; i++) {
      const u = (t * 0.75 + i * 0.17) % 1, xx = [72, 152, 158, 228, 153, 222, 144, 155][i];
      if (u < 0.5) {
        c.fillStyle = "#fffbd9";
        c.globalAlpha = Math.sin(u * 2 * PI);
        c.fillRect(xx + u, 37 + i % 4 * 1.6, 0.8, 0.34);
      }
    }
    c.globalAlpha = 1;
    if (!reduced)
      for (let i = 0; i < 3; i++) {
        const x = (t * 5 + i * 5) % 325, y = 11 + i * 1.8 + Math.sin(t * 0.85 + i), dy = Math.sin(t * 4 + i) * 0.77;
        c.beginPath();
        c.moveTo(x - 1.2, y - dy);
        c.lineTo(x, y);
        c.lineTo(x + 1.2, y - dy);
        c.lineWidth = 0.32;
        c.strokeStyle = "#36566f";
        c.stroke();
      }
    sunRays(c, t, left, w);
    drawResidents(c, w, t, dt);
    if (blur) exposeTown(panel2, streetExposure, blur, W, H);
    const locate = $("#findParty"), leader = townLeader();
    locate.hidden = !!town.rally || Math.abs(leader.x - town.camera) < w * 0.47;
    if (!locate.hidden) locate.classList.toggle("onLeft", leader.x < town.camera);
    for (const [i, pin] of [...$$(".pin")].entries()) {
      const x = (37.5 + i * 75 - left) * scale, r = pin.offsetWidth / 2 + 5;
      pin.style.visibility = x < r * 0.7 || x > cv.clientWidth - r * 0.7 ? "hidden" : "visible";
      pin.style.left = clip(x, r, cv.clientWidth - r) + "px";
      pin.style.top = Math.max(56, cv.clientHeight - scale * (i === 3 ? 89 : 77) - pin.offsetHeight) + "px";
    }
    const bar = $("#track span");
    bar.style.width = w / 3 + "%";
    bar.style.left = left / 3 + "%";
    $("#townLeft").disabled = town.goal === w / 2;
    $("#townRight").disabled = town.goal === 300 - w / 2;
  }

  // ../src/town/screen.js
  var lastSave = 0;
  function townTick(dt) {
    gain(incomeOf() * dt);
    if (runtime.clock - lastSave > 10) {
      lastSave = runtime.clock;
      save();
    }
    if (runtime.view === "town") {
      updatePurse();
      if (town.rally) advanceRally();
    }
  }
  function openTown(result = null) {
    const battle = runtime.battle, fromEditor = runtime.view === "formation";
    if (result === "reward" || result === "win") runtime.selectedLevel = P.level;
    showView("town");
    save();
    town.shopType = "";
    const el = section("townPanel");
    const done = result === "win" || result === "reward", msg = result ? (done ? "关卡 " + chapters[battle.index].title + " 通过" : "已撤回小镇") + " · 击退 " + battle.kills + " 只" : "";
    el.innerHTML = `<div id="townMain">
 <div class="townHead">${closeBtn("townHome", "回到标题", "home")}<div class="townName"><small>SEA BREEZE</small><h2>海风小镇</h2></div>${resources()}${closeBtn("gallery", "浏览加载插画", "art")}</div>
 <div id="street"><canvas id="townCanvas" aria-label="拖动街道或用左右键移动，点击伙伴打招呼"></canvas>
 ${buildings.map((b, i) => `<button class="pin" data-service="${b.id}">${icon(b.icon)}${b.title}</button>`).join("")}
 <button id="townLeft" class="orb" aria-label="向左移动">${icon("left")}</button><button id="townRight" class="orb" aria-label="向右移动">${icon("right")}</button>
 <div id="townHint">${msg || "左右拖动街道，轻点伙伴打招呼"}</div>
 <button id="findParty" aria-label="镜头移至队长" hidden>${icon("crown")}寻找队长</button>
 <div id="track"><span></span></div></div>
 <div class="dock">
 <div class="dockServices">${buildings.map((b, i) => `<button class="goShop" data-service="${b.id}" aria-label="${b.title} · ${b.hint}">${icon(b.icon)}<span>${b.short}</span></button>`).join("")}</div>
 <div class="embark"><div><small>${P.canLoop ? "已通关 · 可在旅舍转生" : "关卡 " + chapters[runtime.selectedLevel].title + "　/　" + chapters[runtime.selectedLevel].count + " 波"}</small><b>${captionTeam()}</b></div><button class="plate gold" id="townDepart">${icon("swords")}编辑小队</button></div>
 </div></div><div id="townShop" hidden></div>`;
    $("#townHome").onclick = routes.home;
    $("#gallery").onclick = () => postcards.gallery();
    $("#townDepart").onclick = () => town.rally ? finishRally() : gatherParty();
    $("#findParty").onclick = () => {
      town.goal = townLeader().x;
    };
    const pan = (dir) => {
      const v2 = measureTown($("#townCanvas"));
      town.goal = v2.w < 121 ? 37.5 + 75 * (Math.round((town.goal - 37.5) / 75) + dir) : town.goal + dir * 62;
    };
    $("#townLeft").onclick = () => pan(-1);
    $("#townRight").onclick = () => pan(1);
    $("#townMain").onclick = (e) => {
      const b = e.target.closest("[data-service]");
      if (!b || town.rally) return;
      town.goal = 37.5 + 75 * buildings.findIndex((a) => a.id === b.dataset.service);
      if (b.classList.contains("goShop")) town.camera = town.goal;
      townService(b.dataset.service);
    };
    const cv = $("#townCanvas");
    const v = measureTown(cv);
    if (v.w < 108) town.goal = town.goal === 150 ? 112.5 : 37.5 + 75 * Math.round((town.goal - 37.5) / 75);
    town.camera = town.goal = clip(town.goal, v.w / 2, 300 - v.w / 2);
    const team = formation();
    town.people = arriveInTown(team, town.camera, v.w, fromEditor ? town.people : []);
    town.last = runtime.clock;
    let drag;
    cv.onpointerdown = (e) => {
      if (town.rally) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cam: town.camera };
      cv.setPointerCapture(e.pointerId);
    };
    cv.onpointermove = (e) => {
      if (town.rally || !drag || drag.id !== e.pointerId) return;
      const v2 = measureTown(cv);
      town.camera = town.goal = clip(drag.cam + (drag.x - e.clientX) / v2.scale, v2.w / 2, 300 - v2.w / 2);
    };
    cv.onpointerup = (e) => {
      if (!town.rally && drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) {
        const box = cv.getBoundingClientRect(), v2 = measureTown(cv), x = (e.clientX - box.left) / v2.scale + town.camera - v2.w / 2;
        const p = town.people.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
        const y = 100 - (box.bottom - e.clientY) / v2.scale;
        if (p && Math.abs(p.x - x) < residentSize(v2.w) * 0.43 && y > 93 - residentSize(v2.w) && y < 97) {
          react(p, 1 + p.cycle++ % 4);
          chime([659, 988]);
        } else {
          const index = Math.floor(x / 75);
          if (y > 33 && y < 83 && Math.abs(x - index * 75 - 37.5) < 26 && buildings[index]) {
            townService(buildings[index].id);
          }
        }
      }
      drag = null;
    };
    cv.onpointercancel = () => {
      drag = null;
    };
    cv.onwheel = (e) => {
      e.preventDefault();
      if (town.rally) return;
      town.goal += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.12;
    };
    setTimeout(
      () => {
        if (!town.rally) el.querySelector("#townHint")?.classList.add("faded");
      },
      msg ? 4300 : 3700
    );
    updatePurse();
    drawTown();
  }
  document.addEventListener("keydown", (e) => {
    if (runtime.view !== "town" || town.rally || town.shopType || !$("#waitScreen").hidden || !["ArrowLeft", "ArrowRight"].includes(e.key))
      return;
    e.preventDefault();
    town.goal += e.key === "ArrowLeft" ? -24 : 24;
  });

  // ../src/battle/panels.js
  function help() {
    if (!runtime.battle || runtime.battle.mode !== "play") return;
    runtime.paused = true;
    const html = "<h2>角色方块手册</h2><p>每人独立计算生命和护盾。前锋和守卫攻击前排，法师瞄准后排。队员倒下后会离场并移除自己的方块，仅当队长倒下时，由最前方的存活队员接任。全员倒下才算失败，下一场全员满血出击。</p><p>队员会自动前进并普攻。点按相邻同角色方块，最多三枚一起消除，由该角色释放技能。消除后方块向左靠拢，新块从右侧补充；超过三枚时保留剩余方块，不自动连锁消除。</p><p>技能按出手帧生效，每人最多等候三次技能。赶路时可以提前下达指令，接敌后执行。未消块时不会自动施法。解锁自动消除后，可在暂停菜单开启「自动消块」；它同样消耗实际方块。</p>" + supports.filter((_, k) => runtime.battle.team.includes(k)).map(
      (d) => '<div class="explain">' + small(d.key) + "<div><b>" + d.owner + " · " + d.name + "　Lv." + P.skills[supports.indexOf(d)] + "</b><p>" + d.info + "<br>单消 " + value(runtime.battle, supports.indexOf(d), 1) + "　双消 " + value(runtime.battle, supports.indexOf(d), 2) + "　三消 " + value(runtime.battle, supports.indexOf(d), 3) + "</p></div></div>"
    ).join("") + "<p>分钟用于在海风集市购买晶砂与纪念品，在共鸣工坊升级技能。守住星期六可转生为星尘：星尘升级永久保留，敌人会随每次循环变强，收入也会更快。</p><p>离线期间会以 " + (50 + 10 * upk("offline")) + "% 的效率继续积累分钟（上限 8 小时）。鹿灵造成 " + (128 + Math.round(runtime.battle.atk * 1.5)) + " 点伤害，冷却 " + runtime.battle.cool + " 秒。每人护盾上限 220。药剂会恢复生命比例最低的在场队员。紫色法球有 18% 伤害穿透护盾。</p><p>按数字键 1 至 8 消除方块，关卡结束后在城镇工坊升级，按 Esc 暂停。进度自动保存。</p>" + btn("继续战斗", "resume", true);
    panel(html);
  }
  function btn(title, name, gold = false) {
    return '<button data-do="' + name + '" class="plate' + (gold ? " gold" : " sub") + '">' + title + "</button>";
  }
  function panel(html) {
    for (const el2 of $$("#board > :not(#layer)")) el2.inert = true;
    const el = $("#layer");
    el.innerHTML = '<div class="popup" role="dialog" aria-modal="true" tabindex="-1">' + html + "</div>";
    el.hidden = false;
    el.firstElementChild.focus({ preventScroll: true });
  }
  function pauseGame() {
    if (!runtime.battle || runtime.battle.mode !== "play") return;
    if (runtime.paused) {
      runtime.paused = false;
      $("#layer").hidden = true;
      $("#layer").replaceChildren();
      for (const el of $$("#board > [inert]")) el.inert = false;
      $("#pausebtn").focus({ preventScroll: true });
      return;
    }
    runtime.paused = true;
    gameModal("pause");
  }
  function gameModal(mode) {
    if (mode === "pause") {
      const weak = wounded(runtime.battle), need = weak && weak.hp < weak.max, has = !!up("auto");
      const upgrades = runtime.battle.team.filter((k) => P.skills[k]).map((k) => supports[k].owner + " " + P.skills[k]);
      for (const u of UPS) if (up(u.id)) upgrades.push(u.name + " " + up(u.id));
      const mark2 = '<div class="kicker">关卡 ' + chapters[runtime.battle.index].title + " · 第 " + (runtime.battle.wave + 1) + " 波 · 攻击 " + fmt(runtime.battle.atk) + "</div>";
      panel(
        mark2 + '<h2>战斗暂停</h2><div class="reserves"><button data-do="deer" id="special" ' + (runtime.battle.cd > 0 || !inRange(runtime.battle) ? "disabled" : "") + ">" + small("deer") + "鹿灵<small>" + (runtime.battle.cd > 0 ? Math.ceil(runtime.battle.cd) + " 秒" : inRange(runtime.battle) ? "可召唤" : "接敌后可用") + '</small></button><button data-do="flask" id="potion" ' + (!need || !runtime.battle.potions ? "disabled" : "") + ">" + small("flask") + "药剂 ×" + runtime.battle.potions + "<small>" + (need ? "治疗" + supports[weak.k].owner : "全员满血") + '</small></button><button data-do="blocks" id="autoblocks" aria-pressed="' + runtime.battle.autoEnabled + '" ' + (has ? "" : "disabled") + ">" + small("leaf") + "自动消块<small>" + (has ? runtime.battle.autoEnabled ? "已开启" : "已关闭" : "工坊解锁") + '</small></button></div><div id="buffs">' + upgrades.join("　") + "</div>" + btn("继续战斗", "resume", true) + '<div class="pause-links">' + btn("支援手册", "help") + btn(runtime.sound ? "关闭声音" : "开启声音", "music") + btn("重新编队", "retry") + btn("撤回小镇", "town") + "</div>"
      );
      return;
    }
    if (runtime.battle && mode === runtime.battle.mode && mode !== "play") showResult();
  }
  function connectBoard() {
    connectSlots();
    $("#pausebtn").onclick = pauseGame;
    $("#layer").onclick = (e) => {
      const action = e.target.closest("button")?.dataset.do;
      if (!playable(runtime.battle)) {
        selectOutcome(action);
        return;
      }
      if (action === "resume") pauseGame();
      if (action === "blocks" && runtime.paused && up("auto")) {
        runtime.battle.autoEnabled = !runtime.battle.autoEnabled;
        runtime.battle.autot = 0;
        gameModal("pause");
      }
      if (runtime.paused && (action === "deer" || action === "flask")) {
        const effect = useItem(runtime.battle, action);
        if (effect) {
          pop(effect);
          chime([659, 784, 1047]);
          pauseGame();
          drawBoard();
        }
      }
      if (action === "help") help();
      if (action === "retry") {
        save();
        routes.startGame();
      }
      if (action === "town") routes.openTown("leave");
      if (action === "music") {
        $("#audio").click();
        setTimeout(() => {
          if (runtime.paused) gameModal("pause");
        }, 120);
      }
    };
  }
  var resultStart = 0;
  function showResult() {
    const lost = runtime.battle.mode === "lose", last2 = runtime.battle.mode === "win", destination = followingStage(runtime.battle);
    const wave = runtime.battle.wave + 1, stage = chapters[runtime.battle.index], next = chapters[destination];
    const heading = lost ? "战斗失利" : last2 ? "守住了星期六" : "关卡通过";
    const onward = lost ? "重新挑战" : last2 ? "再次挑战" : "下一关";
    const line = last2 ? "可回旅舍转生" : next.count + " 波";
    const elapsed = Math.floor(runtime.battle.age);
    const seconds = (elapsed % 60).toString().padStart(2, "0");
    const elapsedLabel = Math.floor(elapsed / 60) + "′" + seconds + "″";
    const income = fmt(Math.max(0, P.earned - runtime.battle.startingEarned));
    resultStart = runtime.clock;
    drawBoard();
    for (const el of $$("#board > :not(#layer)")) el.inert = true;
    const layer = $("#layer");
    layer.innerHTML = `<article class="popup outcome ${lost ? "retreat" : ""}" role="dialog" aria-modal="true" aria-labelledby="outcomeTitle">
  <div class="outcomeTag"><i></i> 关卡 ${stage.title}　·　第 ${wave} / ${stage.count} 波 <i></i></div>
  <h2 id="outcomeTitle">${heading}</h2>
  <canvas class="pixels" id="celebrate" width="840" height="201" aria-label="${captionTeam()}"></canvas>
  <div class="outcomeStats">
   <div><span>击退</span><b>${runtime.battle.kills} 只</b></div>
   <div><span>战斗用时</span><b>${elapsedLabel}</b></div>
   <div><span>获得分钟</span><b>+${income}</b></div>
  </div>
  <div class="outcomeNext">${onward}　<b>${next.title}</b>　·　${line}</div>
  <div class="outcomeActions">${btn(icon("home") + "返回城镇", "backTown")}${btn(icon("swords") + "继续战斗", "continue", true)}</div>
 </article>`;
    layer.hidden = false;
    const dialog = layer.querySelector(".outcome");
    dialog.tabIndex = -1;
    dialog.focus({ preventScroll: true });
    paintResult();
    chime(lost ? [440, 392, 330, 261] : [523, 659, 784, 988]);
  }
  function paintResult() {
    const cv = $("#celebrate");
    if (!cv || !runtime.battle || runtime.battle.mode === "play") return;
    const c = cv.getContext("2d"), elapsed = runtime.clock - resultStart, win = runtime.battle.mode !== "lose";
    c.setTransform(3, 0, 0, 3, 0, -69);
    c.imageSmoothingEnabled = false;
    drawField(c, 90, runtime.battle.index, 0, runtime.battle.distance);
    const slots = runtime.battle.team.length === 3 ? [0, -43, 43] : runtime.battle.team.length === 2 ? [-21, 21] : [0];
    for (const [i, k] of runtime.battle.team.entries()) {
      const x = 140 + slots[i], y = i ? 73 : 76, time = reduced ? 1.6 : Math.max(0, elapsed - i * 0.115);
      const hop = win && time < 0.7 ? Math.sin(time * PI / 0.7) * 7 : 0;
      const pose = win ? time < 0.16 ? 14 : time < 0.59 ? 12 : time < 0.92 ? 9 : time < 1.2 ? 8 : i === 0 ? 15 : 9 : time < 0.4 ? 16 : 13;
      shadows(c, x, y, 12);
      drawBattleFrame(c, battleAtlas[supports[k].actor], pose, x, y - hop, 43);
    }
    if (win)
      for (let j = 0; j < 12; j++) {
        const t = ((reduced ? 0 : elapsed * 0.55) + j * 0.271) % 1;
        if (t < 0.5) continue;
        const x = (j % 2 ? 1 : -1) * (68 + 9 * (j % 6));
        mark(c, 140 + x, 48 + j % 4 * 6 - t * 13, j % 3 === 0 ? "#fffdeb" : "#ffd466", t > 0.8 ? 1 : 2);
      }
  }
  function selectOutcome(action) {
    if (runtime.view !== "game" || !runtime.battle || !["reward", "win", "lose"].includes(runtime.battle.mode))
      return;
    if (action !== "continue" && action !== "backTown") return;
    const finished = runtime.battle.mode;
    runtime.selectedLevel = followingStage(runtime.battle);
    $("#layer").hidden = true;
    $("#layer").replaceChildren();
    if (action === "backTown") {
      routes.openTown(finished);
      return;
    }
    P.level = runtime.selectedLevel;
    const keepAuto = runtime.battle.autoEnabled;
    routes.launchBattle();
    runtime.battle.autoEnabled = !!(up("auto") && keepAuto);
  }

  // ../src/story/prologue.js
  var sequence = 0;
  function setStory(i) {
    if (i >= script.length) {
      routes.startGame();
      return;
    }
    dialogue.page = i;
    sequence = 0;
    dialogue.nextLine = 0;
    dialogue.talking = script[dialogue.page][1].length;
    dialogue.expression = [3, 4, 6, 7, 8].includes(i) ? "serious" : "smile";
    $("#speaker").textContent = script[i][0];
    $("#line span").textContent = "";
    $("#actor").style.filter = script[i][0] === "嘉潼" ? "" : "brightness(.83)";
    if (script[i][0] === "白鹿") chime([784, 988]);
  }
  function advance() {
    if (runtime.view !== "story" || !$("#overlay").hidden) return;
    if (dialogue.talking) {
      sequence = script[dialogue.page][1].length;
      updateStory(0);
    } else setStory(dialogue.page + 1);
  }
  function updateStory(dt) {
    if (!$("#overlay").hidden) return;
    const line = script[dialogue.page][1];
    if (dialogue.talking) {
      sequence += dt * 14;
      dialogue.talking = Math.max(0, line.length - Math.floor(sequence));
      $("#line span").textContent = line.slice(0, Math.floor(sequence));
      if (!dialogue.talking) dialogue.nextLine = runtime.clock + 2.2;
    } else if (dialogue.auto && runtime.clock > dialogue.nextLine) advance();
  }
  function startStory() {
    showView("story");
    dialogue.auto = false;
    $("#auto").className = "";
    setStory(0);
    chime([523, 659, 784]);
  }

  // ../src/ui/actors.js
  var loops = [
    ["待机", "pose", [0, 0, 0, 0, 0, 0, 1, 0], 0.19],
    ["散步", "stroll", [0, 1, 2, 3], 0.25],
    ["跑步", "motion", [4, 5, 6, 7], 0.11],
    ["挥手", "pose", [2, 3, 15, 15, 3, 0], 0.23],
    ["施法", "cast", Array.from({ length: CAST_CELS }, (_, i) => i), CAST_DURATION / CAST_CELS],
    ["受击", "motion", [12, 13, 14, 15], 0.21]
  ];
  var reviewState = null;
  var backupLoad = null;
  function loadBackup() {
    if (!backupLoad) {
      const img = new Image();
      img.src = ART.jiatongBackup;
      backupLoad = img.decode().then(() => img).catch((error) => {
        backupLoad = null;
        throw error;
      });
    }
    return backupLoad;
  }
  async function switchJiatong(archived) {
    const state = reviewState, button = $("#backupSprite");
    const request = ++state.request;
    if (archived && !state.backup) {
      button.textContent = "读取中…";
      try {
        state.backup = await loadBackup();
      } catch {
        if (request === state.request && state === reviewState) button.textContent = "重新读取";
        return;
      }
    }
    if (request !== state.request || state !== reviewState || !button.isConnected) return;
    state.archived = archived;
    button.textContent = "扎辫版存档";
    button.setAttribute("aria-pressed", archived);
    $("#currentSprite").setAttribute("aria-pressed", !archived);
    paintActorReview();
  }
  function openActorReview() {
    reviewState = { index: 0, start: runtime.clock, still: reduced ? 0 : null, archived: false, request: 0 };
    overlay(`<section class="actor-review">
  <div class="reviewTop">
   <h2>四人动作对照</h2>
   <div class="spriteSwitch" role="group" aria-label="切换嘉潼的像素造型">
    <button id="currentSprite" aria-pressed="true">嘉潼 · 原版</button>
    <button id="backupSprite" aria-pressed="false">扎辫版存档</button>
   </div>
  </div>
  <div class="poseGrid">${[0, 1, 3, 2].map((k) => `<figure><canvas width="96" height="96" class="pixels" data-sample="${k}"></canvas><figcaption>${supports[k].owner}</figcaption></figure>`).join("")}</div>
  <div class="reviewModes">${loops.map(([label], i) => `<button data-mode="${i}" aria-pressed="${!i}">${label}</button>`).join("")}</div>
  <div class="scrub"><button id="previousPose" aria-label="上一帧">${icon("left")}</button><button id="freezePose"></button><button id="nextPose" aria-label="下一帧">${icon("right")}</button></div>
 </section>`);
    $("#currentSprite").onclick = () => switchJiatong(false);
    $("#backupSprite").onclick = () => switchJiatong(true);
    for (const button of $$("[data-mode]"))
      button.onclick = () => {
        reviewState.index = +button.dataset.mode;
        reviewState.start = runtime.clock;
        if (reviewState.still !== null) reviewState.still = 0;
        for (const other of $$("[data-mode]")) other.setAttribute("aria-pressed", String(other === button));
        paintActorReview();
      };
    const step = (d) => {
      const len = loops[reviewState.index][2].length;
      reviewState.still = (reviewFrame() + d + len) % len;
      paintActorReview();
    };
    $("#previousPose").onclick = () => step(-1);
    $("#nextPose").onclick = () => step(1);
    $("#freezePose").onclick = () => {
      if (reviewState.still === null) reviewState.still = reviewFrame();
      else {
        reviewState.start = runtime.clock - reviewState.still * loops[reviewState.index][3];
        reviewState.still = null;
      }
      paintActorReview();
    };
    paintActorReview();
  }
  function reviewFrame() {
    const { index, still, start } = reviewState;
    return still ?? Math.floor((runtime.clock - start) / loops[index][3]) % loops[index][2].length;
  }
  function paintActorReview() {
    const [, source, frames] = loops[reviewState.index], step = reviewFrame();
    const state = reviewState.still === null ? "暂停" : "播放";
    entry("#freezePose", state + "　" + (step + 1) + " / " + frames.length);
    for (const cv of $$("[data-sample]")) {
      const k = +cv.dataset.sample, walk = source === "stroll", c = cv.getContext("2d");
      const old = k === 1 && reviewState.archived;
      const label = cv.nextElementSibling, name = supports[k].owner + (source === "cast" ? " · " + supports[k].name : "");
      if (label.textContent !== name) label.textContent = name;
      const atlas = old ? reviewState.backup : walk ? battleAtlas.stroll : battleAtlas[supports[k].actor + (source === "motion" ? "Walk" : "")];
      const first = old ? walk ? 40 : source === "motion" ? 24 : 0 : walk ? strollRow[k] * 4 : 0;
      const dim = source === "cast" ? CAST_CELL : 96;
      if (cv.width !== dim) cv.width = cv.height = dim;
      c.clearRect(0, 0, dim, dim);
      if (source === "cast") {
        c.drawImage(castCell(k, step, old ? reviewState.backup : null), 0, 0);
        continue;
      }
      drawBattleFrame(c, atlas, first + frames[step], 48, 92, 96);
    }
  }
  function showJiatongPoses() {
    const c = $("#newPoses").getContext("2d");
    const { jiatong: poses, jiatongWalk: motion, stroll } = battleAtlas;
    drawBattleFrame(c, poses, 0, 47, 101, 96);
    drawBattleFrame(c, motion, 6, 152, 101, 96);
    drawBattleFrame(c, poses, 15, 249, 101, 96);
    $("#sheetbtn").onclick = () => {
      overlay('<section class="pose-book"><h2>嘉潼 · 动作图集</h2></section>');
      for (const [title, img, rows, source] of [
        ["表情与施法", poses, 6, 0],
        ["战斗动作", motion, 4, 0],
        ["小镇散步", stroll, 1, 96]
      ]) {
        const canvas = pixelCanvas(384, rows * 96), label = document.createElement("h3");
        label.textContent = title + "　" + 4 * rows + " 帧";
        canvas.className = "pixels";
        canvas.setAttribute("aria-label", label.textContent);
        canvas.getContext("2d").drawImage(img, 0, source, 384, canvas.height, 0, 0, 384, canvas.height);
        $(".pose-book").append(label, canvas);
      }
    };
  }

  // ../src/ui/formation.js
  function startGame() {
    showView("formation");
    section("formationPanel");
    renderFormation();
  }
  function squadPreview(team, m) {
    const ally = [2, 1, 0].map((i) => {
      const k = team[i], d = supports[k];
      if (!d)
        return `<div class="duelSlot vacant" data-position="${i + 1}"><span class="emptyMark"></span><span class="duelName">空位</span></div>`;
      return `<button class="duelSlot allySlot" data-remove="${k}" data-position="${i + 1}" title="点击${d.owner}退队" aria-label="第 ${i + 1} 位${k === P.leader ? "队长" : ""}${d.owner}，点击退队">
    ${k === P.leader ? `<i class="leadMark">${icon("crown")}</i>` : ""}
    <canvas class="pixels" width="96" height="96" data-ally="${k}" aria-hidden="true"></canvas>
    <span class="duelName"><i>${i + 1}</i>${d.owner}</span>
   </button>`;
    }).join("");
    const foes = [0, 1, 2].map((j) => {
      const e = ENEMIES[runtime.selectedLevel * 3 + j];
      return `<div class="duelSlot foeSlot" title="${e.name} · ${e.kind}">
   <canvas width="96" height="96" class="pixels" aria-label="${e.name}" data-foe="${e.id}"></canvas>
   <span class="duelName"><span class="fullName">${e.name}</span><span class="shortName">${e.kind}</span></span>
  </div>`;
    }).join("");
    return `<section id="lineupPreview" aria-label="出战预览" aria-live="polite">
   <canvas id="duelSky" class="pixels" width="1024" height="512" aria-hidden="true"></canvas>
   <div class="duelTitles"><div><b>我方</b><span>${team.length ? "点击角色退队" : "请在下方选人"}</span></div>
   <div><b>关卡 ${m.title}</b><span>${m.count} 波 · 每波 ${Math.min(...m.waves)}–${Math.max(...m.waves)} 只</span></div></div>
   <div class="duelLine">
    <div class="allyPeek" role="group" aria-label="我方队伍，右侧是前排">${ally}</div>
    <div class="duelCross" aria-hidden="true">${icon("swords")}</div>
    <div class="enemyPeek" role="group" aria-label="关卡怪物预览">${foes}</div>
   </div>
  </section>`;
  }
  function editSquad(el, k) {
    if (el.dataset.empty) {
      P.team = [k];
      P.leader = k;
      delete el.dataset.empty;
      save();
    } else if (P.team.length === 1 && P.team[0] === k) {
      el.dataset.empty = "true";
    } else return toggleMember(k);
  }
  function renderFormation() {
    normalizeTeam();
    const el = $("#formationPanel"), lead = el.dataset.empty ? null : P.leader, m = chapters[runtime.selectedLevel];
    const team = lead == null ? [] : formation();
    const keep = el.scrollTop;
    el.innerHTML = `<div class="prep">
  <div class="prepTitle">${closeBtn("toTown", "返回小镇", "left")}<div><small>PARTY</small><h2>出战编队</h2></div>
   <div class="slotsCount">出战　<b>${team.length}</b> / 3</div></div>
  <div class="stageOptions" role="group" aria-label="选择关卡">${chapters.map((ch, i) => `<button data-stage="${i}" aria-label="关卡 ${ch.title}${i > P.far ? "，尚未解锁" : ""}" aria-pressed="${i === runtime.selectedLevel}" ${i > P.far ? "disabled" : ""}>${ch.title}${i > P.far ? icon("lock") : ""}</button>`).join("")}</div>
  ${squadPreview(team, m)}
  <button class="plate gold" id="depart" ${!team.length ? "disabled" : ""}>${icon("swords")}开始战斗</button>
  <div class="paceNote"><b>选择队员</b><span>${team.length ? icon("crown") + "队长出块速度 ×2，站位不变" : "至少选择 1 位伙伴才能出战"}</span></div>
  <div class="team-cards">${supports.map((d, k) => {
      const has = team.includes(k), captain = lead === k;
      const label = has ? "移出" + d.owner : "加入" + d.owner;
      return `<article class="team-card ${has ? "chosen" : ""} ${captain ? "captain" : ""}" style="--ink:${d.color}">
    <div class="cardBand"><b>${d.owner}</b><span>${d.type}</span></div>
    <button class="cardArt" data-portrait="${k}" aria-label="${d.owner}，${has ? "点击退队" : "点击入队"}"><canvas class="pixels" width="128" height="128" data-preview="${k}"></canvas>
    <span class="crest">${captain ? icon("crown") : has ? icon("check") : ""}</span></button>
    <div class="cardTitle">${small(d.key)}${d.name}${P.skills[k] ? " Lv." + P.skills[k] : ""}</div>
    <button class="appoint" data-leader="${k}" ${!has ? "disabled" : ""} aria-pressed="${captain}" aria-label="${captain ? d.owner + "是队长" : "设" + d.owner + "为队长"}">${captain ? icon("crown") + "队长" : has ? "设为队长" : "候补"}</button>
    <button class="roster" data-select="${k}" aria-pressed="${has}" aria-label="${label}">${has ? "移出小队" : icon("plus") + "加入小队"}</button></article>`;
    }).join("")}</div>
 </div>`;
    const sky = $("#duelSky").getContext("2d");
    sky.imageSmoothingEnabled = false;
    sky.drawImage(
      battleAtlas.landscapes,
      0,
      terrainByStage[runtime.selectedLevel] * 512 + 2,
      1024,
      508,
      0,
      0,
      1024,
      512
    );
    el.scrollTop = keep;
    drawSquad();
    el.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      if (b.id === "depart") {
        if (team.length) {
          P.level = runtime.selectedLevel;
          save();
          routes.launchBattle();
        }
        return;
      }
      if (b.id === "toTown") {
        routes.openTown();
        return;
      }
      const { stage, select, remove, portrait: portrait2, leader } = b.dataset;
      if (stage != null) runtime.selectedLevel = +stage;
      const key = select ?? remove ?? portrait2;
      if (key != null) {
        const error = editSquad(el, +key);
        if (error) {
          message(error);
          return;
        }
        chime(team.includes(+key) ? [523, 392] : [523, 659]);
      }
      if (leader != null && team.includes(+leader)) {
        P.leader = +leader;
        save();
        chime([659, 880]);
      }
      renderFormation();
      if (e.detail === 0) {
        const target = stage != null ? '[data-stage="' + stage + '"]' : leader != null ? '[data-leader="' + leader + '"]' : '[data-select="' + key + '"]';
        el.querySelector(target)?.focus();
      }
    };
  }
  function drawSquad() {
    const time = reduced ? 0 : runtime.clock;
    for (const canvas of $$("[data-ally]")) {
      const k = +canvas.dataset.ally, c = canvas.getContext("2d");
      c.clearRect(0, 0, 96, 96);
      shadows(c, 48, 89, 28);
      hero(c, 48, 89, time + k * 0.58, "idle", 0, k, 88);
    }
    for (const canvas of $$("#lineupPreview [data-foe]")) {
      const id = +canvas.dataset.foe, c = canvas.getContext("2d");
      c.clearRect(0, 0, 96, 96);
      shadows(c, 48, 89, 31);
      enemy(c, id, 48, 89, time, "idle", 86);
    }
    for (const canvas of $$("[data-preview]")) {
      const k = +canvas.dataset.preview, c = canvas.getContext("2d");
      c.clearRect(0, 0, 128, 128);
      const t = reduced ? 0 : (runtime.clock + k * 1.88) % 5;
      const frame2 = t > 4.8 ? 1 : canvas.closest(".captain") && t > 3.3 ? [8, 9, 10, 11, 9][Math.floor((t - 3.3) * 3)] : 0;
      drawBattleFrame(c, battleAtlas[supports[k].actor], frame2 || 0, 64, 121, 122);
    }
  }

  // ../src/ui/gallery.js
  function previewXina() {
    const preview = $("#xina");
    const sky = preview.querySelector("canvas");
    const context = sky.getContext("2d");
    context.drawImage(wideBase, 0, 0);
    const scene = context.getImageData(0, 0, sky.width, sky.height);
    for (let row = 0; row < sky.height; row++) {
      for (let column = 0; column < sky.width; column++) {
        const i = (row * sky.width + column) * 4;
        const pixels = scene.data;
        const dusk = grade(pixels[i], pixels[i + 1], pixels[i + 2], row / sky.height, 2);
        pixels.set(dusk, i);
      }
    }
    context.putImageData(scene, 0, 0);
    for (let i = 0; i < 48; i++) {
      const x = (i * 109 + 19) % sky.width;
      const y = (i * i * 3 + 11) % 62;
      if (i % 9 === 0) mark(context, x, y, "#fae7c7", 1);
      else pix(context, "#d0c9d4", x, y);
    }
    preview.showModal();
    chime([493.88, 659.25, 739.99]);
  }
  function book(num) {
    showView("bookview");
    $("#tab0").className = !num ? "active" : "";
    $("#tab1").className = num ? "active" : "";
    gallery.stageIndex = 0;
    gallery.artAction = 0;
    gallery.onlyScenery = false;
    const demo = '<div class="shot"><canvas id="specimen" class="pixels" width="840" height="420"></canvas><button id="openstage" class="peek" aria-label="放大战场" title="放大战场">' + glyph("expand") + '</button></div><div class="chips">' + chapters.map(
      (m, i) => '<button data-time="' + i + '" class="' + (i === 0 ? "chosen" : "") + '">' + m.title + "</button>"
    ).join("") + "</div>";
    $("#paper").innerHTML = num === 0 ? '<div class="split"><div><div class="kicker">DESIGN　/　玩法</div><h2>把最后一分钟找回来</h2><p>星期五早上八点半，海边的电车第二次经过同一个道口。嘉潼要在午夜之前找到偷走时间的黑影，打破循环。</p><div class="acts"><div><b>自动推进</b>最多三人按入队顺序站位，队长可站任意位置。击倒前方的敌人后，全队会继续向右追击。每个人都有自己的血量。前排倒下后，后面的伙伴会补位。</div><div><b>单行消除</b>点按同角色连块，最多三枚，由对应少女出手。消掉中间的异色块能把两端连起来，三消拥有强化效果。</div><div><b>增量循环</b>分钟随时间自动积累，过关可以继续出击，也可以回镇强化技能。守住星期六后可转生获得星尘。</div></div><div class="row"><button class="plate gold" id="nextpage">查看美术设定</button><button class="txt" id="trydemo">开始序章</button></div></div><div>' + demo + "<p>共十关，从五波递增至十波，每波二至六名敌人。三十种敌人分布在各关卡。</p></div></div>" : '<div class="split"><div><div class="kicker">ART　/　角色与场景</div><h2>嘉潼与海风小镇</h2><button id="sheetbtn" class="shot"><canvas class="pixels" id="newPoses" width="304" height="111" aria-label="嘉潼的待机、奔跑与挥手动作"></canvas><span>查看嘉潼的 44 帧动作　›</span></button><div class="acts"><div><b>剧情立绘</b>银白短发挽成小发髻，翡翠蝶饰与领口的绿宝石相呼应。</div><div><b>战斗造型</b>嘉潼和伙伴们都是约两头身。选择「四人动作对照」可逐帧查看每个人的专属施法动作，也能回看嘉潼的扎辫版存档。</div></div><div class="row"><button class="plate gold" id="trydemo">观看序章</button><button class="txt" id="trybattle">战斗试玩</button><button class="txt" id="fullportrait">查看立绘</button><button class="txt" id="livePreview">Live2D 动作</button></div></div><div>' + demo + '<div class="chips">' + ["待机", "跑动", "施法", "受击", "仅背景", "敌群入场"].map(
      (v, i) => '<button data-action="' + i + '" class="' + (i === 0 ? "chosen" : "") + '">' + v + "</button>"
    ).join("") + "</div><p>选择关卡查看敌人和伙伴。点「敌群入场」重播该关最后一波，第 05 关起可看到六只小怪同时上场。</p></div></div>";
    $("#paper").scrollTop = 0;
    $("#trydemo").onclick = startStory;
    $("#openstage").onclick = () => overlay('<canvas class="cleanstage pixels" width="840" height="420"></canvas>', true);
    if (num === 0) $("#nextpage").onclick = () => book(1);
    else {
      $("#sheetbtn").insertAdjacentHTML(
        "afterend",
        '<button class="plate gold" id="compareActors">四人动作对照　' + icon("right") + "</button>"
      );
      $("#compareActors").onclick = openActorReview;
      const heading = $("#paper h2");
      const xinaButton = $("[data-preview-xina]").cloneNode(true);
      xinaButton.onclick = previewXina;
      const characterRow = document.createElement("div");
      characterRow.className = "character-heading";
      heading.replaceWith(characterRow);
      characterRow.append(heading, xinaButton);
      $("#fullportrait").onclick = () => overlay('<canvas class="cleangirl" width="1024" height="1536"></canvas>', true);
      $("#livePreview").onclick = openLivePreview;
      showJiatongPoses();
      $("#trybattle").onclick = routes.startGame;
    }
    for (let el of $$("[data-time],[data-action]"))
      el.onclick = () => {
        for (let b of el.parentElement.children) b.className = "";
        el.className = "chosen";
        gallery.previewStarted = runtime.clock;
        if (el.dataset.time != null) gallery.stageIndex = +el.dataset.time;
        else {
          gallery.artAction = +el.dataset.action;
          gallery.onlyScenery = gallery.artAction === 4;
        }
      };
  }

  // ../src/sar-card.js
  (function(global) {
    "use strict";
    const W = 700, H = 1e3, clamp = (n, a, b, f) => Number.isFinite(+n) ? Math.max(a, Math.min(b, +n)) : f;
    const color = (v, f) => /^#[0-9a-f]{6}$/i.test(v || "") ? v : f;
    const defaults = { format: "langcore-sar-card", version: 1, kind: "card", name: "希娜 · 星夜来信", author: "BeatMercy", face: { title: "希娜 · 星夜来信", rarity: "SSR", fit: { scale: 1.04, x: 0, y: 15 } }, effect: { pattern: 2, material: 1, lighting: 3, motif: 1, holo: 78, glass: 65, sand: 46, depth: 80, colors: { edgeSpec: "#f8e1a9", edgeBase: "#877052", metalTint: "#c5b0ff", aura: "#778bdc", sand1: "#fceac2", sand2: "#9fb9ff", part1: "#e8dbff", part2: "#e5f3ff" } }, settings: { back: 1, angle: 14, motion: 75, speed: 80 } };
    function validImage(s) {
      return typeof s === "string" && s.length < 17e6 && (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=\s]+$/i.test(s) || /^https:\/\/(raw\.githubusercontent\.com\/|cdn\.jsdelivr\.net\/gh\/)[A-Za-z0-9_./@-]+\.(png|jpe?g|webp)$/i.test(s) && !s.includes("..") || /^[A-Za-z0-9_./-]+\.(png|jpe?g|webp)$/i.test(s) && !s.includes("..") && !s.startsWith("/"));
    }
    function normalize(v = {}) {
      const d = JSON.parse(JSON.stringify(defaults)), f = v.face || {}, e = v.effect || {}, s = v.settings || {}, fit2 = f.fit || {};
      d.name = String(v.name || d.name).slice(0, 100);
      d.author = String(v.author || d.author).slice(0, 100);
      d.face.title = String(f.title || d.name).slice(0, 70);
      d.face.rarity = String(f.rarity || "SSR").slice(0, 8);
      for (const k of ["character", "background", "frame"]) if (validImage(f[k])) d.face[k] = f[k];
      if (validImage(v.cover)) d.cover = v.cover;
      for (const [k, a, b] of [["scale", 0.3, 2], ["x", -500, 500], ["y", -700, 500]]) d.face.fit[k] = clamp(fit2[k], a, b, d.face.fit[k]);
      for (const [k, b] of [["pattern", 5], ["material", 5], ["lighting", 3], ["motif", 5], ["holo", 100], ["glass", 100], ["sand", 100], ["depth", 100]]) d.effect[k] = clamp(e[k], 0, b, d.effect[k]);
      for (const k in d.effect.colors) d.effect.colors[k] = color(e.colors?.[k], d.effect.colors[k]);
      if (Array.isArray(e.colors?.sequins)) d.effect.colors.sequins = e.colors.sequins.slice(0, 4).map((c) => color(c, "#ffffff"));
      for (const [k, b] of [["back", 2], ["angle", 45], ["motion", 100], ["speed", 200]]) d.settings[k] = clamp(s[k], 0, b, d.settings[k]);
      return d;
    }
    function loadImage(src) {
      return new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("图片加载失败"));
        im.src = src;
      });
    }
    const stars = Array.from({ length: 125 }, (_, i) => ({ x: (i * 149.73 + 31) % W, y: (i * i * 71.17 + 57) % H, r: 1 + i % 5 * 0.39, p: i * 2.399 }));
    function render(ctx, raw, images = {}, t = 0, px = 0, py = 0) {
      const c = normalize(raw), e = c.effect, s = c.settings, C = e.colors;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      const bg = ctx.createRadialGradient(320, 290, 20, 350, 490, 670);
      bg.addColorStop(0, C.aura);
      bg.addColorStop(0.6, "#292c54");
      bg.addColorStop(1, "#101321");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      if (images.background) ctx.drawImage(images.background, 0, 0, W, H);
      const light = ctx.createRadialGradient(350 + px * 130, 330 + py * 130, 0, 350 + px * 130, 330 + py * 130, 440);
      light.addColorStop(0, [C.aura + "48", "#c5b0ff85", "#ffd78d88", "#b2d6ff80"][Math.round(e.lighting)]);
      light.addColorStop(1, C.aura + "00");
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.24 * e.holo / 100;
      ctx.translate(W / 2, H / 2);
      ctx.rotate(px * 0.18 + t * 0.035);
      ctx.strokeStyle = C.metalTint;
      ctx.lineWidth = 1.4;
      const pat = Math.round(e.pattern);
      if (pat === 0 || pat === 2) {
        for (let i = 0; i < 9; i++) {
          ctx.beginPath();
          ctx.ellipse(0, 0, 160 + i * 53, 100 + i * 48, i * 0.25, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (pat === 1 || pat === 5) {
        for (let i = -1100; i < 1100; i += pat === 1 ? 85 : 125) {
          ctx.beginPath();
          ctx.moveTo(i, -900);
          ctx.lineTo(i + 1300, 900);
          ctx.moveTo(i, 900);
          ctx.lineTo(i + 1300, -900);
          ctx.stroke();
        }
      } else if (pat === 3) {
        for (let i = 0; i < 32; i++) {
          let a = i * 2.399;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 90, Math.sin(a) * 90);
          ctx.lineTo(Math.cos(a + 0.3) * 660, Math.sin(a + 0.3) * 660);
          ctx.stroke();
        }
      } else {
        for (let i = -900; i < 900; i += 44) {
          ctx.beginPath();
          ctx.moveTo(i, -800);
          ctx.lineTo(i + 600, 800);
          ctx.stroke();
        }
      }
      ctx.restore();
      if (images.character) {
        let im = images.character, ratio = im.width / im.height, hh = H * 0.93 * c.face.fit.scale, ww = hh * ratio;
        let par = e.depth / 100;
        ctx.save();
        ctx.shadowColor = C.aura;
        ctx.shadowBlur = 18;
        ctx.drawImage(im, (W - ww) / 2 + c.face.fit.x + px * 10 * par, H - hh + 30 + c.face.fit.y + py * 8 * par, ww, hh);
        ctx.restore();
      }
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      let shift = px * 340 + Math.sin(t * 0.65) * 290;
      let g = ctx.createLinearGradient(-380 + shift, 200, 700 + shift, 800);
      [["#e9a3f000", 0], ["#7fc3ff00", 0.24], ["#bfa5ff99", 0.42], ["#e9ffffb0", 0.49], ["#fbe4a4a0", 0.54], ["#83e7f900", 0.72], ["#f8a5ff00", 1]].forEach(([v, p]) => g.addColorStop(p, v));
      ctx.globalAlpha = (0.25 * e.holo / 100 + 0.28 * e.glass / 100) * [0.8, 1.25, 1.05, 0.95, 0.45, 0.3][Math.round(e.material)];
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      for (const [i, a] of stars.entries()) {
        let yy = (a.y + t * (3 + i % 7)) % H;
        let alpha = (0.25 + 0.75 * (Math.sin(t * (0.7 + i % 3 * 0.2) + a.p) + 1) / 2) * e.sand / 100;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 ? C.sand1 : C.sand2;
        ctx.beginPath();
        ctx.arc(a.x + px * 6, yy, a.r, 0, Math.PI * 2);
        ctx.fill();
        if (i % 13 === 0) {
          ctx.strokeStyle = C.edgeSpec;
          ctx.beginPath();
          ctx.moveTo(a.x - 7, yy);
          ctx.lineTo(a.x + 7, yy);
          ctx.moveTo(a.x, yy - 7);
          ctx.lineTo(a.x, yy + 7);
          ctx.stroke();
        }
      }
      ctx.restore();
      const grad = ctx.createLinearGradient(0, 740, 0, 1e3);
      grad.addColorStop(0, "#11152300");
      grad.addColorStop(0.55, "#13182de8");
      grad.addColorStop(1, "#080b19");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 735, W, 265);
      if (images.frame) ctx.drawImage(images.frame, 0, 0, W, H);
      else {
        ctx.strokeStyle = C.edgeSpec;
        ctx.lineWidth = 8;
        ctx.strokeRect(12, 12, W - 24, H - 24);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(25, 25, W - 50, H - 50);
      }
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = C.edgeSpec;
      ctx.font = "bold 22px Georgia,serif";
      ctx.letterSpacing = "5px";
      ctx.fillText("SAVE SATURDAY", 350, 61);
      ctx.font = "bold 40px Georgia,serif";
      ctx.fillText(c.face.rarity, 97, 105);
      ctx.font = "18px Georgia,serif";
      ctx.fillText("✦  ✧  ✦", 97, 128);
      ctx.font = "18px Georgia,serif";
      ctx.fillText("✦  STELLAR COLLECTION  ✦", 350, 849);
      ctx.font = 'bold 46px "Noto Serif CJK SC", "Songti SC", serif';
      ctx.fillStyle = "#fff3d9";
      ctx.shadowColor = "#111";
      ctx.shadowBlur = 5;
      ctx.fillText(c.face.title, 350, 911, 620);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = C.edgeSpec;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(120, 932);
      ctx.lineTo(580, 932);
      ctx.stroke();
      ctx.font = "18px Georgia,serif";
      ctx.fillStyle = "#d2c8e8";
      ctx.fillText("SAVE SATURDAY  /  COLLECTION", 350, 961);
      ctx.restore();
      ctx.restore();
    }
    function attach(canvas, getCard, getImages, active2 = () => true) {
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d"), reduced2 = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let px = 0, py = 0, x = 0, y = 0, id = 0, stopped = false;
      const move = (ev) => {
        const r = canvas.getBoundingClientRect();
        if (!r.width) return;
        px = Math.max(-1, Math.min(1, (ev.clientX - r.left) / r.width * 2 - 1));
        py = Math.max(-1, Math.min(1, (ev.clientY - r.top) / r.height * 2 - 1));
      };
      const reset = () => {
        px = py = 0;
      };
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerdown", move);
      canvas.addEventListener("pointerleave", reset);
      canvas.addEventListener("pointerup", reset);
      canvas.addEventListener("pointercancel", reset);
      function frame2(t) {
        if (stopped) return;
        if (active2()) {
          let card = getCard();
          x += (px - x) * 0.12;
          y += (py - y) * 0.12;
          const a = reduced2 ? 0 : card.settings.angle * card.settings.motion / 100;
          canvas.style.transform = "perspective(1000px) rotateY(" + x * a + "deg) rotateX(" + -y * a + "deg)";
          render(ctx, card, getImages(), reduced2 ? 0 : t / 1e3 * card.settings.speed / 100, x, y);
        }
        id = requestAnimationFrame(frame2);
      }
      id = requestAnimationFrame(frame2);
      return () => {
        stopped = true;
        cancelAnimationFrame(id);
        for (const k of ["pointermove", "pointerdown"]) canvas.removeEventListener(k, move);
        for (const k of ["pointerleave", "pointerup", "pointercancel"]) canvas.removeEventListener(k, reset);
      };
    }
    global.SaturdaySAR = { defaults, normalize, validImage, loadImage, render, attach };
  })(window);

  // ../src/ui/card.js
  (function() {
    const api = window.SaturdaySAR, dialog = document.getElementById("sar-dialog"), canvas = document.getElementById("sar-canvas");
    const card = api.normalize(SAR_CARD_DATA), images = { character: document.getElementById("xina-art") };
    Promise.all([api.loadImage(ART.cardSky), api.loadImage(ART.cardFrame)]).then(([background, frame2]) => Object.assign(images, { background, frame: frame2 })).catch(() => {
    });
    api.attach(
      canvas,
      () => card,
      () => ({
        ...images,
        character: images.character.complete && images.character.naturalWidth ? images.character : null
      }),
      () => dialog.open
    );
    function reveal() {
      const stage = dialog.querySelector(".sar-stage");
      stage.classList.remove("sar-reveal");
      void stage.offsetWidth;
      stage.classList.add("sar-reveal");
    }
    document.getElementById("sar-open").addEventListener("click", () => {
      dialog.showModal();
      reveal();
    });
    document.getElementById("sar-replay").addEventListener("click", reveal);
    document.getElementById("sar-close").addEventListener("click", () => dialog.close());
    document.getElementById("sar-download").addEventListener("click", () => {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "xina-starlight.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
      });
    });
  })();

  // ../src/app/main.js
  var last = 0;
  var lastRender = -1;
  var chatIndex = 0;
  function launchBattle() {
    showView("game");
    runtime.battle = newRun(runtime.selectedLevel);
    $("#actor").style.filter = "";
    $("#layer").hidden = true;
    resetBoard();
    chime([523, 659, 784, 1047]);
  }
  function home() {
    showView("home");
    $("#actor").style.filter = "";
  }
  function frame(ms) {
    const dt = Math.max(0, Math.min(0.1, (ms - last) / 1e3));
    last = ms;
    if (!document.hidden) {
      runtime.clock += dt;
      music();
      if (runtime.view === "town" || runtime.view === "formation") townTick(dt);
      if (runtime.view === "game" && !runtime.paused && runtime.battle.mode === "play") {
        const prev = runtime.battle.mode;
        tick(runtime.battle, dt);
        if (prev !== runtime.battle.mode) gameModal(runtime.battle.mode);
      } else if (runtime.view === "story") updateStory(dt);
      if (ms - lastRender >= 1e3 / 30 - 1) {
        lastRender = ms;
        if (runtime.view === "home" && runtime.clock >= dialogue.chatUntil) $("#aside").hidden = true;
        if (runtime.view === "home" || runtime.view === "story") {
          drawMenu(runtime.clock);
          drifting(runtime.clock);
          look();
        } else if (runtime.view === "bookview") {
          const c = $("#specimen").getContext("2d");
          c.setTransform(3, 0, 0, 3, 0, 0);
          c.imageSmoothingEnabled = false;
          drawStagePreview(c);
          if (!$("#overlay").hidden) {
            if ($(".actor-review")) paintActorReview();
            if ($(".cleanstage")) $(".cleanstage").getContext("2d").drawImage(c.canvas, 0, 0);
            if ($(".liveCanvas")) drawLivePreview();
            if ($(".cleangirl")) {
              const p = $(".cleangirl").getContext("2d");
              p.clearRect(0, 0, 1024, 1536);
              p.drawImage(illustration, 0, 0, 1024, 1536);
            }
          }
        } else if (runtime.view === "town") drawTown();
        else if (runtime.view === "formation") drawSquad();
        else if (runtime.view === "game" && !runtime.paused) {
          if (playable(runtime.battle)) drawBoard();
          else if (!reduced) paintResult();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  function fit() {
    let cv = $("#wind");
    cv.height = 196;
    cv.width = round(196 * innerWidth / innerHeight);
  }
  async function boot() {
    Object.assign(routes, { openTown, launchBattle, startGame, home });
    if (offlineGained >= 1) message("离开期间收集了 " + fmt(offlineGained) + " 分钟");
    $$("[data-icon]").forEach((el) => el.innerHTML = glyph(el.dataset.icon));
    $$("[data-spr]").forEach((el) => el.src = sprites[el.dataset.spr]);
    await loadGameAssets();
    $(".xina-icon img").src = $("#xina-art").src;
    $("[data-preview-xina]").onclick = () => $("#sar-open").click();
    $("#enterTown").onclick = () => openTown();
    landscape();
    fit();
    drawMenu(0);
    look();
    window.addEventListener("resize", fit);
    $("#begin").onclick = startStory;
    $("#quick").onclick = startGame;
    $("#dev").onclick = $("#tab0").onclick = () => book(0);
    $("#artwork").onclick = $("#tab1").onclick = () => book(1);
    $("#closebook").onclick = $("#leave").onclick = home;
    $("#chat").onclick = () => {
      $("#aside").textContent = homeLines[chatIndex++ % homeLines.length];
      $("#aside").hidden = false;
      dialogue.chatUntil = runtime.clock + 3.5;
      chime([784, 988]);
      setTimeout(() => {
        if (runtime.clock >= dialogue.chatUntil - 0.15) $("#aside").hidden = true;
      }, 3600);
    };
    $("#dismiss").onclick = () => $("#overlay").hidden = true;
    $("#overlay").onclick = (e) => {
      if (e.target === $("#overlay")) $("#overlay").hidden = true;
    };
    $("#auto").onclick = () => {
      dialogue.auto = !dialogue.auto;
      $("#auto").classList.toggle("on", dialogue.auto);
      dialogue.nextLine = runtime.clock + 1.8;
    };
    $("#log").onclick = () => overlay(
      script.slice(0, dialogue.page + 1).map(([who, line]) => "<p><b>" + who + "</b>" + line + "</p>").join("")
    );
    $("#skip").onclick = startGame;
    $("#story").onclick = (e) => {
      if (!e.target.closest(".storytools")) advance();
    };
    $("#audio").onclick = async () => {
      try {
        runtime.audio = runtime.audio || new (window.AudioContext || window.webkitAudioContext)();
        await runtime.audio.resume();
        runtime.sound = !runtime.sound;
        $("#audio").innerHTML = glyph(runtime.sound ? "sound" : "mute");
        $("#audio").title = runtime.sound ? "关闭声音" : "开启声音";
        $("#audio").setAttribute("aria-label", $("#audio").title);
        if (runtime.sound) chime([523, 784]);
        else await runtime.audio.suspend();
      } catch {
        message("当前浏览器不支持音频");
      }
    };
    $("#full").onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        message("此浏览器未启用全屏功能");
      }
    };
    if (!document.fullscreenEnabled) $("#full").hidden = true;
    $("#save").onclick = () => {
      const a = document.createElement("a");
      a.href = ART.hero.startsWith("data:") ? location.href : "game.html";
      a.download = "Save-Saturday-v0.14.html";
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    document.addEventListener("keydown", (e) => {
      if (e.repeat || !$("#waitScreen").hidden || $("#xina").open || $("#sar-dialog")?.open) return;
      if (e.key === "Escape") {
        if (!$("#overlay").hidden) $("#overlay").hidden = true;
        else if (runtime.view === "game") pauseGame();
        else if (runtime.view === "town" && town.rally) finishRally();
        else if (runtime.view === "town" && !$("#townShop").hidden) closeService();
        else if (runtime.view === "formation") openTown();
        else home();
      } else if (runtime.view === "story" && (e.code === "Space" || e.code === "Enter") && (!e.target.closest("button") || e.target.closest("#line"))) {
        e.preventDefault();
        advance();
      } else if (runtime.view === "game" && /^[1-8]$/.test(e.key)) playSlot(Number(e.key) - 1);
    });
    document.addEventListener("click", (e) => {
      if (e.target.closest("button")) voice(659, 0.085, 0.02);
    });
    document.addEventListener("visibilitychange", () => {
      save();
      if (document.hidden && runtime.view === "game" && !runtime.paused && runtime.battle.mode === "play")
        pauseGame();
    });
    connectBoard();
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    postcards.finish();
    if (window.parent !== window) window.parent.postMessage({ type: "saturday-ready" }, "*");
    requestAnimationFrame(frame);
  }
  boot().catch((err) => {
    console.error(err);
    postcards.fail("部分素材未能载入，请检查网络后重试。");
    if (window.parent !== window) window.parent.postMessage({ type: "saturday-error" }, "*");
  });
})();
