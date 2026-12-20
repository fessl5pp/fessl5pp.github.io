(() => {
  "use strict";

  const SESSION_KEY = "bella_account_session_v1";
  // This label partitions local history only. Authentication stays server-side.
  function scope() {
    try {
      const token = JSON.parse(localStorage.getItem(SESSION_KEY) || "null")?.access_token;
      if (!token) return "guest";
      const encoded = token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
      const sub = JSON.parse(atob(encoded.padEnd(Math.ceil(encoded.length/4)*4,"="))).sub;
      return typeof sub === "string" && /^[a-z0-9-]{1,80}$/i.test(sub) ? "user:" + sub : null;
    } catch { return null; }
  }
  // Never import the old shared key: its original owner cannot be determined.
  const owner = scope();
  const STORAGE_KEY = "bella_context_v41:" + owner;
  const isCurrentScope = () => owner === scope();
  window.addEventListener("storage", event => {
    if ((event.key === SESSION_KEY || event.key === null) && !isCurrentScope()) location.reload();
  });
  const SETTINGS_KEY = "bella_ui_settings_v1";
  const MAX_TURNS = 56;
  const MAX_CONTENT = 700;
  const RETENTION_MS = 14 * 24 * 60 * 60 * 1000;

  const errorPhrases = [
    "بيلا تكتب",
    "النت أو السيرفر طول شوي",
    "النت مقطوع الحين",
    "الربط مع الذكاء الاصطناعي تعطل شوي",
    "بيلا ما رجعت رد هالمرة",
    "صار شي بالربط الحين",
    "الواير لعب فيني",
    "بيلا تعيد المحاولة","تعذّر الاتصال ببيلا","الرد طوّل","أرفق الملف من جديد","تعذّر الوصول إلى نموذج الرد","خدمة الردود مشغولة"
  ];

  const stopWords = new Set([
    "انا", "انت", "انتي", "هو", "هي", "هذا", "هذي", "هاذا", "اللي", "الي", "في", "من", "على", "عن",
    "مع", "ويا", "بس", "عاد", "يعني", "او", "ولا", "اي", "ايه", "مو", "ما", "لا", "ابي", "تبي", "شنو", "وش",
    "شلون", "كيف", "ليش", "صار", "صارت", "جذي", "كذا", "ترى", "والله", "صج", "مره", "مرة"
  ]);

  let state = load();
  let observer = null;

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[أإآ]/g, "ا")
      .replace(/[ة]/g, "ه")
      .replace(/[ى]/g, "ي")
      .replace(/[ؤئ]/g, "ء")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function settings() {
    try {
      return { longContext: true, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
    } catch {
      return { longContext: true };
    }
  }

  function enabled() {
    return owner !== null && isCurrentScope() && settings().longContext !== false;
  }

  function load() {
    if (!owner) return { version: 2, turns: [] };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      const now = Date.now();
      const turns = Array.isArray(raw?.turns)
        ? raw.turns
            .filter(x => x && (x.role === "user" || x.role === "assistant") && typeof x.content === "string")
            .filter(x => !x.ts || now - Number(x.ts) < RETENTION_MS)
            .slice(-MAX_TURNS)
        : [];
      return { version: 2, turns };
    } catch {
      return { version: 2, turns: [] };
    }
  }

  function save() {
    if (!enabled()) return;
    state.version = 2;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function clear() {
    state = { version: 2, turns: [] };
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }

  function setEnabled(next) {
    if (!next) {
      clear();
      return;
    }
    save();
  }

  function tokens(value) {
    return normalize(value)
      .split(" ")
      .filter(x => x.length > 1 && !stopWords.has(x));
  }

  function trigramSet(value) {
    const text = normalize(value).replace(/\s+/g, " ");
    const out = new Set();
    if (text.length < 3) {
      if (text) out.add(text);
      return out;
    }
    for (let i = 0; i <= text.length - 3; i++) out.add(text.slice(i, i + 3));
    return out;
  }

  function setSimilarity(a, b) {
    if (!a.size || !b.size) return 0;
    let common = 0;
    for (const item of a) if (b.has(item)) common++;
    return common / Math.max(1, a.size + b.size - common);
  }

  function similarity(a, b) {
    const na = normalize(a);
    const nb = normalize(b);
    if (!na || !nb) return 0;
    if (na === nb) return 1;
    if (na.length >= 8 && (na.includes(nb) || nb.includes(na))) {
      const ratio = Math.min(na.length, nb.length) / Math.max(na.length, nb.length);
      if (ratio >= 0.72) return Math.max(0.86, ratio);
    }
    const wordScore = setSimilarity(new Set(tokens(na)), new Set(tokens(nb)));
    const charScore = setSimilarity(trigramSet(na), trigramSet(nb));
    return Math.min(1, wordScore * 0.62 + charScore * 0.38);
  }

  function openingKey(value) {
    const words = normalize(value).split(" ").filter(Boolean);
    if (!words.length) return "";
    return words.slice(0, Math.min(4, words.length)).join(" ");
  }

  function endingKey(value) {
    const words = normalize(value).split(" ").filter(Boolean);
    if (!words.length) return "";
    return words.slice(-Math.min(3, words.length)).join(" ");
  }

  function laughterKey(value) {
    const raw = String(value || "");
    if (/ه{4,}/.test(raw) || /هههه/.test(raw)) return "هههه";
    if (/😭/.test(raw)) return "😭";
    if (/😂|🤣/.test(raw)) return "😂";
    return "";
  }

  function isNoise(role, text) {
    const clean = String(text || "").trim();
    if (!clean) return true;
    if(role==="assistant" && /^(وقّفت الرد بطلبك|الرد انقطع بالنص)/.test(clean))return true;
    if (role === "assistant" && errorPhrases.some(x => clean.includes(x))) return true;
    return false;
  }

  function isClearCommand(text) {
    const n = normalize(text);
    return /^(?:انسي? كل شي[ء]?|امسحي? (?:ذاكرتج|الذاكره))$/.test(n);
  }

  function recordTurn(role, text, sourceOnly=false) {
    if (!enabled()) return;
    if (role !== "user" && role !== "assistant") return;
    const clean = String(text || "").replace(/[^\S\n]+/g, " ").trim().slice(0, MAX_CONTENT);
    if (role === "user" && !sourceOnly && isClearCommand(clean)) {
      clear();
      return;
    }
    if (isNoise(role, clean)) return;


    state.turns.push({ role, content: clean, ts: Date.now() });
    state.turns = state.turns.slice(-MAX_TURNS);
    save();
  }

  function cleanNodeText(node) {
    if (!node) return "";
    const copy = node.cloneNode(true);
    copy.querySelectorAll(".vnext-time,.source-row,.bella-error-actions").forEach(x => x.remove());
    copy.querySelectorAll("br").forEach(br=>br.replaceWith("\n"));
    return (copy.innerText || copy.textContent || "").trim();
  }

  function observeMessages() {
    if (observer || !enabled()) return;
    const box = document.getElementById("box");
    if (!box) return;

    const observed = new WeakSet();
    const take = node => {
      if (!(node instanceof HTMLElement) || !node.classList.contains("m")) return;
      const role = node.classList.contains("user") ? "user" : node.classList.contains("bot") ? "assistant" : null;
      if (!role || observed.has(node)) return;
      observed.add(node);
      queueMicrotask(() => recordTurn(role, cleanNodeText(node),node.dataset?.task73==="1"));
    };

    box.querySelectorAll(".m").forEach(take);
    observer = new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) take(node);
    });
    observer.observe(box, { childList: true });
  }

  function storedTurns() {
    return enabled() ? state.turns.filter(x => !x.ts || Date.now() - x.ts < RETENTION_MS).map(x => ({...x})) : [];
  }

  function mergeBaseHistory(baseHistory, currentText) {
    const previous = storedTurns();
    const last = previous.at(-1);
    // The DOM history already excludes the pending send.
    if (last?.role === "user" && last.content === String(currentText || "").replace(/[^\S\n]+/g," ").trim().slice(0,MAX_CONTENT)) previous.pop();
    const visible = (Array.isArray(baseHistory) ? baseHistory : [])
      .filter(x => ["user","assistant"].includes(x?.role) && typeof x.content === "string" && !isNoise(x.role,x.content))
      .slice(-MAX_TURNS).map(x => ({role:x.role,content:x.content.replace(/[^\S\n]+/g," ").trim().slice(0,900)}));
    // Collapse only the contiguous overlap between two views of the same turns.
    let n = Math.min(previous.length, visible.length);
    while (n && !visible.slice(0,n).every((x,i) => {
      const y = previous[previous.length-n+i];
      return x.role === y.role && x.content.slice(0,MAX_CONTENT) === y.content;
    })) n--;
    return previous.slice(0,previous.length-n).concat(visible).map((x,order)=>({...x,order}));
  }

  function buildHistory(currentText, baseHistory = []) {
    if (!isCurrentScope()) return [];
    if (!enabled()) return Array.isArray(baseHistory) ? baseHistory.slice(-14) : [];
    const merged = mergeBaseHistory(baseHistory,currentText);
    if (merged.length <= 14) return merged.map(({ role, content }) => ({ role, content: content.slice(0, 900) }));

    const recentStart = Math.max(0, merged.length - 10);
    const recent = merged.slice(recentStart);
    const older = merged.slice(0, recentStart);
    const ranked = older
      .map((item, index) => ({
        item,
        index,
        score: similarity(currentText, item.content) + (item.role === "user" ? 0.035 : 0) + (index / Math.max(1, older.length)) * 0.035
      }))
      .filter(x => x.score >= 0.12)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    const selected = [...ranked.map(x => x.item), ...recent]
      .sort((a, b) => a.order - b.order)
      .slice(-14);

    return selected.map(({ role, content }) => ({ role, content: content.slice(0, 900) }));
  }

  function antiRepeatProfile(baseReplies = []) {
    const candidates = [
      ...state.turns.filter(x => x.role === "assistant").map(x => x.content),
      ...(Array.isArray(baseReplies) ? baseReplies : [])
    ].filter(Boolean).slice(-16);

    const openingCounts = new Map();
    const endingCounts = new Map();
    const laughCounts = new Map();
    const recentOpenings = [];

    for (const value of candidates) {
      if (isNoise("assistant", value)) continue;
      const opener = openingKey(value);
      const ending = endingKey(value);
      const laugh = laughterKey(value);
      if (opener) {
        openingCounts.set(opener, (openingCounts.get(opener) || 0) + 1);
        recentOpenings.push(opener);
      }
      if (ending) endingCounts.set(ending, (endingCounts.get(ending) || 0) + 1);
      if (laugh) laughCounts.set(laugh, (laughCounts.get(laugh) || 0) + 1);
    }

    const hot = map => [...map.entries()]
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([value]) => value);

    const hotOpenings = hot(openingCounts);
    const hotEndings = hot(endingCounts);
    const hotLaughter = hot(laughCounts);
    const recent = [...new Set(recentOpenings.slice(-6))];
    const pressure = hotOpenings.length >= 2 || hotLaughter.length >= 2 ? "high" : hotOpenings.length || hotLaughter.length ? "medium" : "low";

    return { version: 2, pressure, recentOpenings: recent, hotOpenings, hotEndings, hotLaughter };
  }

  function getRecentReplies(baseReplies = []) {
    if (!enabled()) return Array.isArray(baseReplies) ? baseReplies.slice(-8) : [];
    const candidates = [
      ...state.turns.filter(x => x.role === "assistant").map(x => x.content),
      ...(Array.isArray(baseReplies) ? baseReplies : [])
    ].filter(Boolean);

    const unique = [];
    for (let i = candidates.length - 1; i >= 0 && unique.length < 8; i--) {
      const value = String(candidates[i]).slice(0, 260);
      if (isNoise("assistant", value)) continue;
      if (unique.some(existing => similarity(existing, value) >= 0.78)) continue;
      unique.push(value);
    }
    unique.reverse();

    const profile = antiRepeatProfile(baseReplies);
    const meta = [];
    if (profile.recentOpenings.length) meta.push(`افتتاحيات بيلا الأخيرة: ${profile.recentOpenings.join(" | ")}`);
    if (profile.hotLaughter.length) meta.push(`ضحكات/إيموجيز تكررت مؤخرًا: ${profile.hotLaughter.join(" | ")}`);
    if (profile.hotEndings.length) meta.push(`نهايات تكررت مؤخرًا: ${profile.hotEndings.join(" | ")}`);
    return [...unique.slice(-6), ...meta.slice(0, 2)].slice(-8);
  }

  function repeatInfo(text) {
    const userTurns = state.turns.filter(x => x.role === "user").slice(-12);
    const scores = userTurns.map(x => similarity(text, x.content)).sort((a, b) => b - a);
    const high = scores.filter(x => x >= 0.92).length;
    const near = scores.filter(x => x >= 0.78).length;
    return { high, near, best: scores[0] || 0, shouldUseAI: high >= 1 || near >= 2 };
  }

  function shouldUseAIForRepeat(text) {
    if (!enabled()) return false;
    return repeatInfo(text).shouldUseAI;
  }

  function addPrivacyNote(modal) {
    if (!modal || modal.querySelector(".bella-context-privacy")) return;
    const card = modal.querySelector(".vnext-card");
    if (!card) return;
    const note = document.createElement("p");
    note.className = "bella-context-privacy";
    note.textContent = "إذا كانت ذاكرة سياق السوالف مفعلة، ينحفظ آخر سياق مختصر محلياً على هالجهاز لمدة محدودة عشان بيلا ما تنسى نص السالفة. تقدر تطفيها من الإعدادات أو تمسح الذاكرة بأي وقت.";
    const button = card.querySelector("button");
    if (button) card.insertBefore(note, button);
    else card.appendChild(note);
  }

  const uiObserver = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.id === "bellaPrivacy") addPrivacyNote(node);
      }
    }
  });

  function start() {
    if (!enabled()) clear();
    observeMessages();
    if (document.body) uiObserver.observe(document.body, { childList: true });
  }

  window.BellaContext = Object.freeze({
    buildHistory,
    getRecentReplies,
    antiRepeatProfile,
    openingKey,
    repeatInfo,
    shouldUseAIForRepeat,
    similarity,
    recordTurn,
    clear,
    setEnabled,
    isEnabled: enabled,
    storedTurns, mergeBaseHistory, isCurrentScope,
    personalScope: () => isCurrentScope() ? owner : null,
    size: () => storedTurns().length
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
