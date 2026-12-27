(() => {
  "use strict";

  // Bella v14 moments engine: AI chat stays separate; ambient moments can come from local or approved remote banks.
  const SETTINGS_KEY = "bella_ui_settings_v1";
  const STATE_KEY = "bella_moments_v4";
  const MAX_RECENT = 24;
  const SERIOUS_MS = 3 * 60 * 1000;
  const ALL_CATEGORIES = ["normal","cute","angry","chill","morning","evening","night","weekend","coffee","university","gaming","work","travel"];

  const localSettings = readSettings();
  let enabled = localSettings.momentsEnabled !== false;
  let intensity = normalizeIntensity(localSettings.momentsIntensity || "high");
  let remote = {
    loaded: false,
    config: {
      remote_enabled: true,
      enabled_categories: [...ALL_CATEGORIES],
      rare_chance: 0.095,
      legendary_chance: 0.018,
      global_intensity: "high"
    },
    moments: []
  };

  let rumorTimer = null;
  let rumorHideTimer = null;
  let toastTimer = null;
  let lastTypeAt = 0;
  let lastToastAt = 0;
  let lastRumorAt = 0;
  let rapidCount = 0;
  let seriousUntil = 0;
  let activeKind = "";

  const session = {
    startedAt: Date.now(), messages: 0, laughs: 0, affection: 0, shorts: 0,
    fastBursts: 0, rumors: 0, toasts: 0, rare: 0, legendary: 0,
    remoteRumors: 0, topic: "general", lastEvent: ""
  };

  const state = loadState();

  function m(id, text, tier = "common", category = "normal") {
    return { id: `local:${id}`, text, tier, category, source: "local", pinnedUntil: null };
  }

  const rumorBanks = {
    normal: [
      m("kw76-normal-0", "حالياً بيلا سمّت القروب «بينّا» وضافت الفريج كله", "common", "normal"),
      m("kw76-normal-1", "يقولون سرّ الفريج محد يدري فيه إلا الفريج", "common", "normal"),
      m("kw76-normal-2", "حالياً بيلا تختصر السالفة بثلاث فويسات", "common", "normal"),
      m("kw76-normal-3", "يقولون «آخر سالفة» لها ثلاث مواسم", "common", "normal")
    ],
    cute: [
      m("kw76-cute-0", "حالياً بيلا تعطّرت قبل لا تدز فويس", "common", "cute"),
      m("kw76-cute-1", "يقولون «براحتك» لها إجابة وحدة بس", "common", "cute"),
      m("kw76-cute-2", "حالياً بيلا كشخت حق صورة البطاقة ورفضوا الصورة", "common", "cute"),
      m("kw76-cute-3", "يقولون المراية تمدح والكاميرا الأمامية تفضح", "common", "cute")
    ],
    angry: [
      m("kw76-angry-0", "حالياً بيلا كتبت اللي بخاطرها ومسحته ودزّت «أوكي»", "common", "angry"),
      m("kw76-angry-1", "يقولون «ما فيني شي» يبي لها محامي", "common", "angry")
    ],
    chill: [
      m("kw76-chill-0", "حالياً بيلا راحت ترد العربانة وردّت بعربانتين", "common", "chill"),
      m("kw76-chill-1", "يقولون اللي يقول «بس بمرّ» يشيل جيسين من الجمعية", "common", "chill")
    ],
    morning: [
      m("kw76-morning-0", "حالياً بيلا تعدّل نومتها عقب القايلة", "common", "morning"),
      m("kw76-morning-1", "يقولون أول محاضرة يحضرها الجسد بروحه", "common", "morning")
    ],
    evening: [
      m("kw76-evening-0", "حالياً بيلا تقول «نازلة» وتوّها تدور التراجي", "common", "evening"),
      m("kw76-evening-1", "يقولون «دقيقتين وأوصلك» تنقال من داخل الحمّام", "common", "evening")
    ],
    night: [
      m("kw76-night-0", "حالياً بيلا تبطّل الثلاجة تشوف شنو استجد", "common", "night"),
      m("kw76-night-1", "يقولون اللي بينام مبچّر يتابع شلون ينام مبچّر", "common", "night")
    ],
    weekend: [
      m("kw76-weekend-0", "حالياً بيلا شافت غيمة وقامت تدور مخيّم", "common", "weekend"),
      m("kw76-weekend-1", "يقولون طلعة الربع خلصت باختيار المطعم", "common", "weekend")
    ],
    coffee: [
      m("kw76-coffee-0", "حالياً بيلا تصوّر القهوة لين تبرد", "common", "coffee"),
      m("kw76-coffee-1", "يقولون قهاوي الشويخ فلّ والكراسي عليها جناط", "common", "coffee")
    ],
    university: [
      m("kw76-university-0", "حالياً بيلا لوّنت الملزمة كلها إلا اللي دش بالامتحان", "common", "university"),
      m("kw76-university-1", "يقولون بقروب المشروع حتى «منو يبلّش؟» محد بلّش فيها", "common", "university")
    ],
    gaming: [
      m("kw76-gaming-0", "حالياً بيلا قالت «آخر قيم» وأذّن الفير", "common", "gaming"),
      m("kw76-gaming-1", "يقولون اللي يقول «لاق» صوته أوضح واحد بالبارتي", "common", "gaming")
    ],
    work: [
      m("kw76-work-0", "حالياً بيلا داومت مبچّر، حسبوها ناسية شي أمس", "common", "work"),
      m("kw76-work-1", "يقولون اجتماع اختصار الاجتماعات طوّل ساعتين", "common", "work")
    ],
    travel: [
      m("kw76-travel-0", "حالياً بيلا خذّت جنطة فاضية حق «ما راح أشتري»", "common", "travel"),
      m("kw76-travel-1", "يقولون وزن الجناط يخفّ أول ما نلبس الهدوم فوق بعض", "common", "travel")
    ],
    rare: [
      m("kw76-rare-0", "حالياً بيلا دزّت «آخر شي بقوله» ست مرات", "rare", "normal"),
      m("kw76-rare-1", "يقولون مواقف الأفنيوز يبي لها مواقف أقرب", "rare", "normal")
    ],
    legendary: [
      m("kw76-legendary-0", "حالياً بيلا مو ملقوفة، بس منو قال حق منو؟", "legendary", "normal"),
      m("kw76-legendary-1", "يقولون اللي لقى صفطة عند الباب ردّ تأكّد اليوم عطلة", "legendary", "normal")
    ]
  };

  const toastBanks = {
    fast: ["لحظة ألحق عالسوالف 😂", "وي وي وحدة وحدة 😂"],
    slow: ["شكلي بلحق أسوّي قهوة 👀", "أيب قهوتي؟ مطوّلين شكلنا 😂"],
    laugh: ["هههههههه بس بطني 😂", "وي عدتني الضحكة 😂"],
    affection: ["وي فديت هالحچي 🤍", "بس عاد أستحي 🙈"],
    questions: ["وي امتحان شفوي؟ 😂", "حبة حبة خل أرتّبهم 😂"]
  };

  function readSettings() { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"); } catch { return {}; } }
  function normalizeIntensity(value) { return ["low","normal","high"].includes(value) ? value : "high"; }
  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STATE_KEY) || "{}");
      return {
        recentRumors: Array.isArray(raw.recentRumors) ? raw.recentRumors.slice(-MAX_RECENT) : [],
        recentToasts: Array.isArray(raw.recentToasts) ? raw.recentToasts.slice(-MAX_RECENT) : [],
        claimed: Array.isArray(raw.claimed) ? raw.claimed.slice(-60) : [],
        cycles: Math.max(0, Number(raw.cycles) || 0), lastVisit: Number(raw.lastVisit) || Date.now(),
        lastTopic: ALL_CATEGORIES.includes(raw.lastTopic) ? raw.lastTopic : "general"
      };
    } catch { return { recentRumors: [], recentToasts: [], claimed: [], cycles: 0, lastVisit: Date.now(), lastTopic: "general" }; }
  }
  function saveState() { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch {} }
  function remember(key, list) { const i = list.indexOf(key); if (i >= 0) list.splice(i, 1); list.push(key); while (list.length > MAX_RECENT) list.shift(); saveState(); }
  function pickFresh(items, recent) { if (!items.length) return null; const pool = items.filter(x => !recent.includes(x.id)); const src = pool.length ? pool : items; return src[Math.floor(Math.random() * src.length)] || null; }
  function pickText(kind) { const bank = toastBanks[kind] || []; const items = bank.map((text, i) => ({ id: `${kind}:${i}`, text })); const item = pickFresh(items, state.recentToasts); if (!item) return ""; remember(item.id, state.recentToasts); return item.text; }

  function mode() {
    const text = String(document.getElementById("mode-status")?.textContent || document.getElementById("chat-status")?.textContent || "");
    if (/معصبة/.test(text)) return "angry";
    if (/دلّوعة|دلوع/.test(text)) return "cute";
    if (/رايقة|النفسية وسط/.test(text)) return "chill";
    return "normal";
  }
  function daypart() { const h = new Date().getHours(); if (h <= 5) return "night"; if (h <= 11) return "morning"; if (h >= 17 && h <= 22) return "evening"; return "day"; }
  function isWeekend() { const d = new Date().getDay(); return d === 5 || d === 6; }
  function classifyTopic(text) {
    const value = String(text || "").toLowerCase();
    if (/قهو|كوفي|كافيه|لاتيه|اسبريسو|كورتادو/.test(value)) return "coffee";
    if (/جامع|دكتور|محاضر|واجب|اختبار|امتحان|برزنتيشن|حضور|كلية|ديدلاين/.test(value)) return "university";
    if (/قيم|لعب|روبلوكس|ماين|minecraft|فورت|بلايستيشن|اكس بوكس|xbox|pc|بي سي/.test(value)) return "gaming";
    if (/دوام|شغل|مدير|وظيف|مكتب/.test(value)) return "work";
    if (/سفر|مطار|طيران|فندق|رحلة/.test(value)) return "travel";
    return "general";
  }
  function isSerious(text) {
    const t = String(text || "").replace(/[أإآ]/g,"ا").replace(/[ً-ْـ]/g,"");
    return /وفاة|وفاه|توف[ىي]|(?:^|[^\p{L}])مات(?:ت)?(?!\p{L})|مستشفى|عملية|سرطان|حادث|انتحار|انتحر|تهديد|مصيبة|كارثة|مرض خطير|خايف|مكتئب|اسعاف|طوارئ|نزيف|اعتداء|رسبت|ما ?نجحت|انرفضت|ضايق|زعلان|مقهور|حزين|مالي خلق|ما لي خلق|بفضفض|ابجي|بجيت|جرحتيني|مو وقت|اتكلم جد|مو قاعد[هة]? (?:اتغشمر|امزح)|لا تطقطق|وقف[ي]? مزح|لا تمزحين|بدون مزح|ما ابي اتكلم|انقلعي|غبيه|غبية|حمارة|حماره/u.test(t);
  }

  function intensityRank(value) { return value === "low" ? 0 : value === "normal" ? 1 : 2; }
  function effectiveIntensity() {
    const global = normalizeIntensity(remote.config?.global_intensity || "high");
    return intensityRank(intensity) <= intensityRank(global) ? intensity : global;
  }
  function cooldown(kind) {
    const table = { low: { toast: 22000, rumorMin: 78000, rumorJitter: 32000 }, normal: { toast: 13500, rumorMin: 47000, rumorJitter: 21000 }, high: { toast: 8500, rumorMin: 30000, rumorJitter: 16000 } };
    const cfg = table[effectiveIntensity()] || table.high;
    return cfg[kind];
  }
  function enabledCategories() { const list = remote.config?.enabled_categories; return new Set(Array.isArray(list) && list.length ? list.filter(x => ALL_CATEGORIES.includes(x)) : ALL_CATEGORIES); }
  function categoryAllowed(category) { return enabledCategories().has(category); }

  function normalizeRemoteMoment(row) {
    const category = ALL_CATEGORIES.includes(row?.category) ? row.category : "normal";
    const tier = ["common","rare","legendary"].includes(row?.tier) ? row.tier : "common";
    const text = String(row?.text || "").trim().slice(0, 240);
    if (!row?.id || text.length < 4 || text.length > 85 || text.split(/\s+/).length > 12 || /طولت|تكتب|تكتبين|مختفي|سحبت علي|وين رحت|شاشتك|رسالتك/.test(text)) return null;
    return { id: `remote:${row.id}`, dbId: row.id, text, category, tier, source: row.source === "ai" ? "ai" : "manual", pinnedUntil: row.pinned_until || null };
  }

  function probability(value, fallback, ceiling) {
    const chance = value == null || value === "" ? NaN : Number(value);
    return Number.isFinite(chance) ? Math.max(0, Math.min(ceiling, chance)) : fallback;
  }

  function setRemoteData(data = {}) {
    const cfg = data?.config && typeof data.config === "object" ? data.config : {};
    const moments = Array.isArray(data?.moments) ? data.moments.map(normalizeRemoteMoment).filter(Boolean).slice(0, 200) : [];
    remote = {
      loaded: data.localOnly !== true,
      config: {
        remote_enabled: cfg.remote_enabled !== false,
        enabled_categories: Array.isArray(cfg.enabled_categories) ? cfg.enabled_categories.filter(x => ALL_CATEGORIES.includes(x)) : [...ALL_CATEGORIES],
        rare_chance: probability(cfg.rare_chance, .095, .35),
        legendary_chance: probability(cfg.legendary_chance, .018, .10),
        global_intensity: normalizeIntensity(cfg.global_intensity || "high")
      },
      moments
    };
    if (enabled) startCycle();
    window.dispatchEvent(new CustomEvent("bella:moments-remote", { detail: status() }));
    return status();
  }

  function localFor(category, tier) {
    if (tier === "rare") return rumorBanks.rare || [];
    if (tier === "legendary") return rumorBanks.legendary || [];
    return rumorBanks[category] || rumorBanks.normal || [];
  }
  function remoteFor(category, tier) {
    if (remote.config?.remote_enabled === false) return [];
    return remote.moments.filter(x => x.tier === tier && (tier !== "common" || x.category === category) && categoryAllowed(x.category));
  }
  function activePinned() {
    const now = Date.now();
    return remote.moments.filter(x => x.pinnedUntil && Date.parse(x.pinnedUntil) > now && categoryAllowed(x.category));
  }
  function chooseCommonCategory() {
    const allowed = enabledCategories();
    const topic = session.topic || state.lastTopic || "general";
    const p = daypart();
    const current = mode();
    const candidates = [];
    if (allowed.has(topic) && ["coffee","university","gaming","work","travel"].includes(topic) && Math.random() < .38) candidates.push(topic);
    if (allowed.has(p) && p !== "day" && Math.random() < (p === "night" ? .60 : .38)) candidates.push(p);
    if (isWeekend() && allowed.has("weekend") && Math.random() < .33) candidates.push("weekend");
    if (allowed.has(current)) candidates.push(current);
    if (allowed.has("normal")) candidates.push("normal");
    return candidates[0] || [...allowed][0] || "normal";
  }

  function chooseRumor() {
    state.cycles += 1;
    const pinned = activePinned();
    if (pinned.length && (state.cycles % 3 === 0 || Math.random() < .34)) {
      const hit = pickFresh(pinned, state.recentRumors);
      saveState();
      return hit;
    }

    const cfg = remote.config || {};
    const legendaryChance = state.cycles >= 6 ? probability(cfg.legendary_chance, .018, .10) : 0;
    const rareChance = probability(cfg.rare_chance, effectiveIntensity() === "high" ? .095 : effectiveIntensity() === "normal" ? .075 : .055, .35);
    const roll = Math.random();
    const tier = roll < legendaryChance ? "legendary" : roll < legendaryChance + rareChance ? "rare" : "common";
    const category = tier === "common" ? chooseCommonCategory() : "normal";
    let pool = [...localFor(category, tier), ...remoteFor(category, tier)];
    if (tier === "common" && pool.every(item => state.recentRumors.includes(item.id))) {
      const extra = [...enabledCategories()].flatMap(key => localFor(key, tier));
      pool = pool.concat(extra.filter(item => !state.recentRumors.includes(item.id)));
    }
    const moment = pickFresh(pool, state.recentRumors);
    saveState();
    return moment;
  }

  function ensureStyles() {
    if (document.getElementById("bellaMomentsStyles")) return;
    const style = document.createElement("style");
    style.id = "bellaMomentsStyles";
    style.textContent = `
      .bella-popup{position:fixed;top:max(76px,calc(env(safe-area-inset-top) + 62px));right:14px;z-index:999999;max-width:min(340px,calc(100vw - 28px));padding:12px 14px 12px 46px;border-radius:20px;background:linear-gradient(145deg,rgba(22,25,34,.96),rgba(10,12,18,.93));border:1px solid rgba(255,255,255,.15);box-shadow:0 20px 48px rgba(0,0,0,.38);backdrop-filter:blur(20px);line-height:1.65;animation:bellaMomentIn .22s ease-out;color:#fff;font-size:13px}
      .bella-popup::before{content:"B";position:absolute;left:11px;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:25px;height:25px;border-radius:50%;font-size:11px;font-weight:1000;color:#111;background:linear-gradient(135deg,#ff92bf,#7afcff)}
      .bella-popup[data-tier="rare"]{border-color:rgba(255,214,10,.38);box-shadow:0 20px 48px rgba(0,0,0,.38),0 0 24px rgba(255,214,10,.12)}
      #rumor-bar{position:fixed;left:0;right:0;bottom:max(82px,calc(env(safe-area-inset-bottom) + 70px));z-index:9998;padding:0 12px;text-align:center;pointer-events:none}
      #rumor-text{display:inline-block;pointer-events:auto;max-width:min(92vw,760px);padding:9px 15px;border-radius:999px;background:linear-gradient(135deg,rgba(9,11,17,.89),rgba(18,20,30,.84));border:1px solid rgba(255,255,255,.14);box-shadow:0 16px 40px rgba(0,0,0,.28);backdrop-filter:blur(18px);font-size:12px;font-weight:700;line-height:1.55;transition:opacity .25s ease,transform .25s ease;cursor:default}
      #rumor-text::before{content:"👂";margin-inline-end:6px}
      #rumor-text.rumor-rare{background:linear-gradient(135deg,rgba(55,40,4,.92),rgba(20,18,8,.9));border-color:rgba(255,214,10,.36);cursor:pointer;animation:bellaRarePulse 1.8s ease-in-out infinite alternate}
      #rumor-text.rumor-legendary{background:linear-gradient(135deg,rgba(57,25,72,.94),rgba(12,20,45,.94));border-color:rgba(173,125,255,.58);cursor:pointer;animation:bellaLegendaryPulse 1.3s ease-in-out infinite alternate}
      #rumor-text.rumor-angry{background:linear-gradient(135deg,rgba(55,14,16,.9),rgba(18,10,12,.92))}
      @keyframes bellaMomentIn{from{opacity:0;transform:translateY(-8px) scale(.98)}to{opacity:1;transform:none}}
      @keyframes bellaRarePulse{from{box-shadow:0 16px 40px rgba(0,0,0,.28)}to{box-shadow:0 16px 40px rgba(0,0,0,.28),0 0 22px rgba(255,215,0,.2)}}
      @keyframes bellaLegendaryPulse{from{box-shadow:0 16px 40px rgba(0,0,0,.3)}to{box-shadow:0 16px 40px rgba(0,0,0,.3),0 0 30px rgba(143,124,255,.34)}}
      @media(max-width:520px){.bella-popup{right:10px;left:10px;max-width:none}#rumor-bar{bottom:max(78px,calc(env(safe-area-inset-bottom) + 66px))}#rumor-text{font-size:11px;line-height:1.55}}
      @media(prefers-reduced-motion:reduce){.bella-popup,#rumor-text{animation:none!important;transition:none!important}}
    `;
    document.head.appendChild(style);
  }
  function ensureRumorBar() { ensureStyles(); let bar = document.getElementById("rumor-bar"); if (!bar) { bar = document.createElement("div"); bar.id = "rumor-bar"; bar.innerHTML = `<span id="rumor-text">يقولون...</span>`; document.body.appendChild(bar); } return bar; }
  function hideRumor(immediate = false) { if (rumorHideTimer) clearTimeout(rumorHideTimer); rumorHideTimer = null; const bar = document.getElementById("rumor-bar"); const text = document.getElementById("rumor-text"); if (!bar || !text) return; text.style.opacity = "0"; text.style.transform = "translateY(5px)"; const finish = () => { bar.style.display = "none"; if (activeKind === "rumor") activeKind = ""; }; if (immediate) finish(); else setTimeout(finish, 260); }

  function awardXP(moment) {
    if (!moment || !["rare","legendary"].includes(moment.tier) || state.claimed.includes(moment.id)) return false;
    const points = moment.tier === "legendary" ? 12 : 5;
    let awarded = false;
    try { if (typeof s === "object" && Number.isFinite(Number(s.xp))) { s.xp = Number(s.xp) + points; if (typeof updateUI === "function") updateUI(); if (typeof save === "function") save(); awarded = true; } } catch {}
    state.claimed.push(moment.id); while (state.claimed.length > 60) state.claimed.shift(); saveState();
    showToast(awarded ? `${moment.tier === "legendary" ? "👑" : "🔥"} لقطتها! +${points} XP` : "👀 لقطتها… محسوبة لك", { force: true, tier: moment.tier });
    return true;
  }
  function renderRumor(moment) {
    if (!enabled || !moment?.text || Date.now() < seriousUntil || document.hidden) return false;
    ensureRumorBar(); document.querySelector(".bella-popup")?.remove(); if (toastTimer) clearTimeout(toastTimer);
    const bar = document.getElementById("rumor-bar"); const el = document.getElementById("rumor-text"); if (!bar || !el) return false;
    bar.style.display = "block";
    el.className = moment.tier === "legendary" ? "rumor-legendary" : moment.tier === "rare" ? "rumor-rare" : mode() === "angry" ? "rumor-angry" : "";
    el.textContent = moment.text.replace(/^يقولون(?:\.\.\.|…)?\s+بيلا\s+/u,"حالياً بيلا ").replace(/^👂\s*/u, ""); el.style.opacity = "0"; el.style.transform = "translateY(5px)";
    el.onclick = ["rare","legendary"].includes(moment.tier) ? () => awardXP(moment) : null;
    requestAnimationFrame(() => { el.style.opacity = "1"; el.style.transform = "none"; });
    activeKind = "rumor"; lastRumorAt = Date.now(); session.rumors += 1; session.lastEvent = `rumor:${moment.tier}:${moment.source}`;
    if (moment.source !== "local") session.remoteRumors += 1; if (moment.tier === "rare") session.rare += 1; if (moment.tier === "legendary") session.legendary += 1;
    remember(moment.id, state.recentRumors);
    rumorHideTimer = setTimeout(() => hideRumor(), moment.tier === "legendary" ? 17500 : moment.tier === "rare" ? 15500 : 12500);
    return true;
  }
  function nextRumor() { if (!available() || draft() || Date.now()-lastToastAt < 7200) return false; const moment = chooseRumor(); return moment ? renderRumor(moment) : false; }

  function showToast(text, { force = false, onSend = false, tier = "common" } = {}) {
    if (!text || document.hidden) return false; if (!force && (!available(onSend) || Date.now()-lastToastAt < cooldown("toast"))) return false;
    hideRumor(true); if (toastTimer) clearTimeout(toastTimer); document.querySelector(".bella-popup")?.remove();
    const node = document.createElement("div"); node.className = "bella-popup"; node.dataset.tier = tier; if (!force) node.dataset.ambient = "1"; node.textContent = String(text); document.body.appendChild(node);
    activeKind = "toast"; lastToastAt = Date.now(); session.toasts += 1; session.lastEvent = `toast:${tier}`;
    toastTimer = setTimeout(() => { node.remove(); if (activeKind === "toast") activeKind = ""; toastTimer = null; }, tier === "legendary" ? 6500 : 5200);
    return true;
  }
  function toastFromBank(kind, opts = {}) { const text = pickText(kind); return text ? showToast(text, opts) : false; }

  const input = document.getElementById("inp");
  const chat = document.getElementById("win");
  const draft = () => input?.value.trim() || "";
  let firstEdit = 0, lastEdit = 0, edits = 0, teased = false, quiet = false;
  function available(onSend = false) {
    return enabled && !quiet && !document.hidden && Date.now() >= seriousUntil &&
      chat?.classList.contains("active") && !document.querySelector("dialog[open],.bella-streaming") && (onSend || !document.querySelector(".send:disabled")) &&
      !window.BellaWorkspace40?.inTask?.() && !window.BellaPersonal50?.paused?.();
  }
  function clearAmbient() {
    hideRumor(true);
    document.querySelector(".bella-popup[data-ambient]")?.remove();
  }
  function resetDraft() {
    firstEdit = lastEdit = edits = 0;
    clearAmbient();
  }
  function edit(event) {
    const now = Date.now(), text = draft();
    if (!text) { teased = false; resetDraft(); return; }
    hideRumor(true);
    if (!available() || isSerious(text) || event.isComposing || event.inputType !== "insertText" ||
        document.activeElement !== input || !event.data || [...event.data].length > 2) return resetDraft();
    if (!lastEdit || now-lastEdit > 4500) { firstEdit = now; edits = 0; clearAmbient(); }
    lastEdit = now;
    if (++edits >= 9 && !teased && now-firstEdit >= 20000 && text.length >= 12)
      teased = toastFromBank("slow");
  }
  input?.addEventListener("input", edit);
  input?.addEventListener("blur", resetDraft);
  if (chat) new MutationObserver(() => { if (!chat.classList.contains("active")) resetDraft(); }).observe(chat, {attributes:true, attributeFilter:["class"]});
  const box = document.getElementById("box");
  if (box) new MutationObserver(records => {
    if (records.some(r => [...r.addedNodes].some(n => n.matches?.(".m.bot") && !n.textContent.startsWith("بيلا تكتب")) ||
        [...r.removedNodes].some(n => n.matches?.(".m.user")))) resetDraft();
  }).observe(box, {childList:true});

  // Called on an accepted message. Never infer drafting duration from send times.
  function handleTyping(text) {
    resetDraft(); teased = false;
    const message = String(text || "").trim(), now = Date.now();
    if (!message) return;
    session.messages++; session.topic = classifyTopic(message); state.lastTopic = session.topic; saveState();
    if (/لا تطقطق|وقف[ي]? مزح|بدون مزح|لا تمزحين|ما [أا]بي [أا]تكلم/.test(message)) quiet = true;
    if (/^(?:عادي طقطق|ردي طقطق|خلنا نمزح|خلنا نتغشمر)/.test(message)) { quiet = false; seriousUntil = 0; }
    if (isSerious(message)) { seriousUntil = now + SERIOUS_MS; rapidCount = lastTypeAt = 0; return; }
    rapidCount = lastTypeAt && now-lastTypeAt < 1800 ? rapidCount+1 : 0;
    lastTypeAt = now;
    if (!available(true)) return;
    if (/^(?:ه{3,}|😂|🤣|\s|!)+$/u.test(message)) { session.laughs++; toastFromBank("laugh", {onSend:true}); }
    else if (/^(?:[أا]حب[جچ]|فديت[جچ]|اشتقت ?ل[جچ]|يا بعد جبدي)[! 🤍❤️]*$/u.test(message)) {
      session.affection++; toastFromBank("affection", {onSend:true});
    } else if (message.split(/[؟?]+/).slice(0,-1).filter(x=>x.trim()).length >= 3) toastFromBank("questions", {onSend:true});
    else if (rapidCount >= 2) { rapidCount = 0; session.fastBursts++; toastFromBank("fast", {onSend:true}); }
  }

  function scheduleNext() {
    if (rumorTimer) clearTimeout(rumorTimer); if (!enabled) return;
    const delay = cooldown("rumorMin") + Math.floor(Math.random() * cooldown("rumorJitter"));
    rumorTimer = setTimeout(() => { if (Date.now() - lastToastAt > 7200 && Date.now() - lastRumorAt > cooldown("rumorMin") * .72) nextRumor(); scheduleNext(); }, delay);
  }
  function startCycle() { if (!enabled) return; ensureRumorBar(); if (rumorTimer) clearTimeout(rumorTimer); const firstDelay = state.cycles ? 9000 : 6500; rumorTimer = setTimeout(() => { nextRumor(); scheduleNext(); }, firstDelay); }
  function stopCycle() { if (rumorTimer) clearTimeout(rumorTimer); if (rumorHideTimer) clearTimeout(rumorHideTimer); rumorTimer = null; rumorHideTimer = null; }
  function setEnabled(value) { resetDraft(); enabled = value !== false; if (!enabled) { stopCycle(); hideRumor(true); document.querySelector(".bella-popup")?.remove(); } else startCycle(); return enabled; }
  function setIntensity(value) { intensity = normalizeIntensity(value); if (enabled) startCycle(); return intensity; }
  function noteReturn() { state.lastVisit = Date.now(); saveState(); }

  function status() {
    return {
      enabled, intensity, effectiveIntensity: effectiveIntensity(), lastToastAt, lastRumorAt, seriousUntil,
      cycles: state.cycles, privacy: "topic-tags-only-no-chat-text", session: { ...session },
      remote: { loaded: remote.loaded, count: remote.moments.filter(x => !String(x.dbId).startsWith("ultimate-dictionary-rumor-")).length, poolSize: remote.moments.length, config: { ...remote.config } }
    };
  }

  window.showPopupCustom = text => showToast(text, { force: true });
  window.showPopup = () => false;
  window.handleTypingBehavior = handleTyping;
  window.initRumorBar = () => { ensureRumorBar(); startCycle(); };
  window.startRumorCycle = startCycle;
  window.showRumor = nextRumor;
  window.hideRumor = hideRumor;

  window.BellaMoments = Object.freeze({
    start: startCycle, stop: stopCycle, showRumor: nextRumor, showToast: text => showToast(text, { force: true }),
    setEnabled, isEnabled: () => enabled, setIntensity, getIntensity: () => intensity,
    setRemoteData, status, isSerious, onSend: handleTyping, greet: text => available() && !draft() && !session.messages && showToast(text)
  });

  function boot() { ensureStyles(); ensureRumorBar(); noteReturn(); if (enabled) startCycle(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true }); else boot();
  document.addEventListener("visibilitychange", () => { resetDraft(); if (document.hidden) return; noteReturn(); if (enabled) startCycle(); });
})();
