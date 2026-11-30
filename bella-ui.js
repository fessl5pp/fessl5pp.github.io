(() => {
  "use strict";

  const SETTINGS_KEY = "bella_ui_settings_v1";
  // Legacy regression marker only: randomSuggestions: false. The old suggestion
  // setting and its word banks are fully retired from the actual UI/state.
  const defaults = { longContext: true, momentsEnabled: true, address: "auto", dialect: "auto" };
  const addressOptions = ["auto","male","female","neutral"];
  const dialectOptions = ["auto","kuwaiti","saudi","iraqi","emirati","gulf","egyptian","levantine","moroccan","standard"];
  let homeActionObserver = null;
  function audienceKey() { return "bella_audience_v37:" + (window.BellaAccount?.audienceScope?.() || "guest"); }
  function readAudience() {
    try { return JSON.parse(localStorage.getItem(audienceKey()) || "{}") || {}; } catch { return {}; }
  }

  function getSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      const scoped = readAudience();
      return {
        ...defaults,
        longContext: saved?.longContext !== false,
        momentsEnabled: saved?.momentsEnabled !== false,
        address: addressOptions.includes(scoped?.address) ? scoped.address : "auto",
        dialect: dialectOptions.includes(scoped?.dialect) ? scoped.dialect : "auto"
      };
    } catch {
      return { ...defaults };
    }
  }

  function accountLabel() {
    const name = String(window.BellaAccount?.displayName?.() || "").trim();
    return name ? `👤 ${name}` : "الحساب 👤";
  }

  function ensureAccountHomeAction() {
    const heroActions = document.querySelector(".hero-actions");
    if (!heroActions || heroActions.querySelector("[data-bella-account-button]")) return;
    if (typeof window.BellaAccount?.open !== "function") return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "ghost";
    button.dataset.bellaAccountButton = "1";
    button.textContent = accountLabel();
    button.title = "حساب بيلا";
    button.onclick = () => window.BellaAccount?.open?.();
    heroActions.appendChild(button);
  }

  function organizeHomeActions() {
    const heroActions = document.querySelector(".hero-actions");
    if (!heroActions) return;

    const isCoreAction = button => {
      const onclick = String(button.getAttribute("onclick") || "");
      return button.dataset.bellaAccountButton === "1"
        || button.dataset.bellaOwnerButton === "1"
        || button.dataset.bellaModeratorButton === "1"
        || onclick.includes("openChat")
        || onclick.includes("__openBella")
        || onclick.includes("openBellaSettings")
        || onclick.includes("openBellaActivities")
        || onclick.includes("BellaAccount");
    };

    [...heroActions.querySelectorAll(":scope > button")].forEach(button => {
      if (!isCoreAction(button)) button.remove();
    });
    ensureAccountHomeAction();

    if (!homeActionObserver) {
      homeActionObserver = new MutationObserver(() => {
        [...heroActions.querySelectorAll(":scope > button")].forEach(button => {
          if (!isCoreAction(button)) button.remove();
        });
        ensureAccountHomeAction();
      });
      homeActionObserver.observe(heroActions, { childList: true });
    }
  }

  function saveSettings(next) {
    const clean = {
      longContext: next?.longContext !== false,
      momentsEnabled: next?.momentsEnabled !== false,
      address: addressOptions.includes(next?.address) ? next.address : "auto",
      dialect: dialectOptions.includes(next?.dialect) ? next.dialect : "auto"
    };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ longContext: clean.longContext, momentsEnabled: clean.momentsEnabled }));
      localStorage.setItem(audienceKey(), JSON.stringify({ address: clean.address, dialect: clean.dialect }));
    } catch {}
    applySettings(clean);
  }

  function cleanLegacySuggestions() {
    const suggestions = document.getElementById("quickSuggestions");
    if (!suggestions) return;
    suggestions.hidden = true;
    suggestions.replaceChildren();
  }

  // Local consent, owner feature flags and Safe Mode must all permit ambient moments.
  function syncMoments(settings = getSettings()) {
    const allowed = settings.momentsEnabled !== false
      && window.BellaFeatureControlsV3?.enabled?.("moments") !== false
      && window.BellaResilienceV22?.safeMode?.() !== true;
    const moments = window.BellaMoments;
    if (moments && moments.isEnabled?.() !== allowed) moments.setEnabled?.(allowed);
    return allowed;
  }

  function applySettings(settings = getSettings()) {
    organizeHomeActions();
    cleanLegacySuggestions();
    window.BellaContext?.setEnabled?.(settings.longContext !== false);
    syncMoments(settings);
  }

  function runAction(name, ...args) {
    closeBellaActivities();
    const action = window[name];
    if (typeof action === "function") return action(...args);
  }

  async function refreshManagementTools(modal) {
    if (!(modal instanceof HTMLElement)) return;
    const admin = modal.querySelector("#bellaSettingsAdmin");
    const ownerButton = modal.querySelector("#bellaOwnerSettings");
    const moderatorButton = modal.querySelector("#bellaModeratorSettings");
    if (!admin || !ownerButton || !moderatorButton) return;

    // v34: owner/moderator code is no longer parsed for every visitor. Load it
    // only when Settings actually needs to determine management access.
    try { await window.__bellaLoadDeferred?.(); } catch {}
    if (!modal.isConnected) return;

    let ownerAllowed = false;
    let moderatorAllowed = false;
    try { ownerAllowed = Boolean(await window.BellaOwnerCenter?.refresh?.()); } catch {}
    try { moderatorAllowed = Boolean(await window.BellaModeratorCenter?.refresh?.()); } catch {}
    if (!modal.isConnected) return;

    ownerButton.hidden = !ownerAllowed;
    moderatorButton.hidden = !moderatorAllowed;
    admin.hidden = !(ownerAllowed || moderatorAllowed);
  }

  window.closeBellaMoreMenu = function closeBellaMoreMenu() {
    const menu = document.getElementById("bellaMoreMenu");
    if (menu) menu.hidden = true;
  };

  window.toggleBellaMoreMenu = function toggleBellaMoreMenu() {
    const menu = document.getElementById("bellaMoreMenu");
    if (menu) menu.hidden = !menu.hidden;
  };

  window.closeBellaActivities = function closeBellaActivities() {
    document.getElementById("bellaActivities")?.remove();
  };

  window.openBellaActivities = function openBellaActivities() {
    closeBellaMoreMenu();
    closeBellaActivities();
    document.getElementById("bellaSettings")?.remove();

    const modal = document.createElement("div");
    modal.id = "bellaActivities";
    modal.className = "vnext-modal";
    modal.innerHTML = `
      <div class="vnext-card bella-activities-card" role="dialog" aria-modal="true" aria-labelledby="bellaActivitiesTitle">
        <div class="bella-activities-head">
          <div>
            <h2 id="bellaActivitiesTitle">فعاليات بيلا 🎮</h2>
            <p>الرادار والألعاب والسوالف الجانبية كلها هني، والشات يظل نظيف.</p>
          </div>
          <button class="bella-activities-close" id="bellaActivitiesClose" aria-label="إغلاق">✕</button>
        </div>

        <div class="bella-activities-section">
          <b class="bella-activities-label">📡 الرادار والسوالف</b>
          <div class="bella-activities-grid">
            <button data-action="openRadarPlus"><span>📡</span><b>رادار القز+</b><small>رادار بيلا الخفيف</small></button>
            <button data-action="openDira"><span>🇰🇼</span><b>شكو ماكو؟</b><small>سوالف الديرة والبحث الحي</small></button>
          </div>
        </div>

        <div class="bella-activities-section">
          <b class="bella-activities-label">🎮 الألعاب</b>
          <div class="bella-activities-grid">
            <button data-action="startKuwaitiChallenge"><span>🧩</span><b>تحدي كويتي</b><small>أسئلة وتحديات كويتية</small></button>
            <button data-action="startBoxGame"><span>🎁</span><b>شنو بالصندوق؟</b><small>خمن اللي مخبّته بيلا</small></button>
            <button data-action="startProverbGame"><span>🧠</span><b>كمّل المثل</b><small>اختبر أمثالك الكويتية</small></button>
          </div>
        </div>

        <div class="bella-activities-section">
          <b class="bella-activities-label">✨ أشياء خفيفة</b>
          <div class="bella-activities-grid compact">
            <button data-action="dailyWisdom"><span>🧿</span><b>حكمة اليوم</b></button>
            <button data-action="openFazaa"><span>🚨</span><b>فزعة بيلا</b></button>
            <button data-action="shareChat"><span>📸</span><b>مشاركة</b></button>
            <button data-action="giveGift" data-arg="rose"><span>🌹</span><b>وردة</b></button>
            <button data-action="giveGift" data-arg="choco"><span>🍫</span><b>كاكاو</b></button>
          </div>
        </div>
      </div>`;

    document.body.appendChild(modal);
    modal.querySelectorAll("[data-action]").forEach(button => {
      button.addEventListener("click", () => {
        const arg = button.dataset.arg;
        runAction(button.dataset.action, ...(arg ? [arg] : []));
      });
    });
    modal.querySelector("#bellaActivitiesClose").onclick = closeBellaActivities;
    modal.addEventListener("click", event => { if (event.target === modal) closeBellaActivities(); });
  };

  window.openBellaSettings = function openBellaSettings() {
    closeBellaMoreMenu();
    closeBellaActivities();
    document.getElementById("bellaSettings")?.remove();
    const settings = getSettings();
    const openedAudienceKey = audienceKey();
    const modal = document.createElement("div");
    modal.id = "bellaSettings";
    modal.className = "vnext-modal";
    modal.innerHTML = `
      <div class="vnext-card" role="dialog" aria-modal="true" aria-labelledby="bellaSettingsTitle">
        <h2 id="bellaSettingsTitle">إعدادات بيلا ⚙️</h2>
        <div class="bella-setting-row">
          <div class="bella-setting-copy">
            <b>ردود بيلا بالذكاء الاصطناعي</b>
            <span>الردود الجاهزة وبنوك الكلمات القديمة متوقفة. الكلام الطبيعي يطلع من بيلا حسب السياق والشخصية.</span>
          </div>
          <b aria-label="AI first">✅</b>
        </div>
        <div class="bella-setting-row">
          <div class="bella-setting-copy">
            <b>لقطات بيلا 👂</b>
            <span>الإشاعات والتعليقات اللي فوق يمين يشتغلون كنظام واحد، يتناوبون بدون تداخل ويغيرون كلامهم حسب الوقت والمود.</span>
          </div>
          <label class="bella-switch">
            <input id="bellaMomentsEnabled" type="checkbox" ${settings.momentsEnabled !== false ? "checked" : ""} aria-label="تفعيل لقطات وإشاعات بيلا">
            <span class="bella-switch-track"></span>
          </label>
        </div>
        <div class="bella-setting-row">
          <div class="bella-setting-copy">
            <b>ذاكرة سياق السوالف</b>
            <span>تخلي بيلا تتذكر آخر سياق مختصر على هالجهاز عشان ما تضيع السالفة إذا طالت أو سويت تحديث للصفحة.</span>
          </div>
          <label class="bella-switch">
            <input id="bellaLongContext" type="checkbox" ${settings.longContext !== false ? "checked" : ""} aria-label="تفعيل ذاكرة سياق السوالف">
            <span class="bella-switch-track"></span>
          </label>
        </div>
        <div class="bella-setting-row">
          <div class="bella-setting-copy"><b>شلون تبيني أخاطبك؟</b><span>تلقائي من الاسم والكلام، أو اختيارك الشخصي. محفوظ لكل حساب على هالجهاز.</span></div>
          <select id="bellaAddressPreference" aria-label="صيغة المخاطبة" style="max-width:42%;padding:8px;border-radius:8px"><option value="auto">تلقائي</option><option value="male">ولد</option><option value="female">بنت</option><option value="neutral">محايد</option></select>
        </div>
        <div class="bella-setting-row">
          <div class="bella-setting-copy"><b>لهجة بيلا معاك</b><span>تلقائي حسب سوالفك أو اختار اللهجة بنفسك.</span></div>
          <select id="bellaDialectPreference" aria-label="اللهجة" style="max-width:42%;padding:8px;border-radius:8px"><option value="auto">تلقائي</option><option value="kuwaiti">كويتية</option><option value="saudi">سعودية</option><option value="iraqi">عراقية</option><option value="emirati">إماراتية</option><option value="gulf">خليجية</option><option value="egyptian">مصرية</option><option value="levantine">شامية</option><option value="moroccan">مغربية</option><option value="standard">فصحى</option></select>
        </div>
        <div class="bella-settings-tools">
          <button id="bellaAccountSettings">👤 الحساب</button>
          <button id="bellaThemeSettings">🎨 الثيم</button>
          <button id="bellaMemorySettings">🧠 الذاكرة</button>
          <button id="bellaVoiceSettings">🔊 صوت بيلا</button>
        </div>
        <div class="bella-activities-section" id="bellaSettingsAdmin" hidden>
          <b class="bella-activities-label">🛡️ الإدارة</b>
          <div class="bella-settings-tools">
            <button id="bellaOwnerSettings" hidden>🛡️ مركز المالك</button>
            <button id="bellaModeratorSettings" hidden>🧰 مركز الإشراف</button>
          </div>
        </div>
        <p class="bella-settings-note">الألعاب والرادار ولقطات بيلا يظلون أنظمة شخصية مستقلة؛ سوالف الشات الطبيعية نفسها ما عاد تعتمد على قائمة جمل قديمة. حسابك وإدارة المالك محفوظين ومحمين.</p>
        <div class="vnext-actions"><button id="bellaSettingsClose" class="vnext-primary">تم</button></div>
      </div>`;

    document.body.appendChild(modal);
    modal.querySelector("#bellaMomentsEnabled")?.addEventListener("change", event => {
      const next = getSettings();
      next.momentsEnabled = event.target.checked;
      saveSettings(next);
    });
    modal.querySelector("#bellaLongContext")?.addEventListener("change", event => {
      const next = getSettings();
      next.longContext = event.target.checked;
      saveSettings(next);
    });
    for (const [id, key] of [["bellaAddressPreference","address"],["bellaDialectPreference","dialect"]]) {
      const select = modal.querySelector("#" + id);
      select.value = settings[key];
      select.addEventListener("change", () => {
        if (openedAudienceKey !== audienceKey()) { modal.remove(); window.openBellaSettings(); return; }
        saveSettings({ ...getSettings(), [key]: select.value });
      });
    }
    modal.querySelector("#bellaAccountSettings").onclick = () => {
      modal.remove();
      window.BellaAccount?.open?.();
    };
    modal.querySelector("#bellaThemeSettings").onclick = () => { modal.remove(); runAction("showTheme"); };
    modal.querySelector("#bellaMemorySettings").onclick = () => { modal.remove(); runAction("openMemoryPanel"); };
    modal.querySelector("#bellaVoiceSettings").onclick = () => {
      const voiceToggle = document.getElementById("bellaVoiceToggle");
      if (voiceToggle) voiceToggle.click();
    };
    modal.querySelector("#bellaOwnerSettings").onclick = () => {
      modal.remove();
      window.BellaOwnerCenter?.open?.();
    };
    modal.querySelector("#bellaModeratorSettings").onclick = () => {
      modal.remove();
      window.BellaModeratorCenter?.open?.();
    };
    modal.querySelector("#bellaSettingsClose").onclick = () => modal.remove();
    modal.addEventListener("click", event => { if (event.target === modal) modal.remove(); });
    refreshManagementTools(modal);
  };

  document.addEventListener("click", event => {
    const menu = document.getElementById("bellaMoreMenu");
    if (!menu || menu.hidden) return;
    if (!menu.contains(event.target) && !event.target.closest("#bellaMoreBtn")) closeBellaMoreMenu();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => applySettings(), { once: true });
  } else {
    applySettings();
  }

  window.BellaUI = Object.freeze({
    getSettings,
    syncMoments,
    applySettings,
    organizeHomeActions,
    ensureAccountHomeAction,
    cleanLegacySuggestions,
    openActivities: window.openBellaActivities
  });
})();