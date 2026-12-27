(() => {
  "use strict";

  const KEY = "bella_alive_v1";
  const MIN_AWAY = 6 * 60 * 60 * 1000;
  const IDLE_MS = 0;

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; }
    catch { return {}; }
  }
  function write(value) { try { localStorage.setItem(KEY, JSON.stringify(value)); } catch {} }

  function boot() {
    const saved = read();
    const now = Date.now();
    const previous = Number(saved.lastSeenAt || 0);
    const away = previous ? now - previous : 0;
    write({ ...saved, lastSeenAt: now, lastAliveAt: Number(saved.lastAliveAt || 0) });
    window.BellaBrainV2?.markVisit?.();

    if (away >= MIN_AWAY && now - Number(saved.lastAliveAt || 0) >= MIN_AWAY) {
      const chat = document.getElementById("win");
      const greet = () => {
        if (window.BellaMoments?.greet?.(away >= 86400000 ? "هلا والله، وينك مختفي؟" : "هلا والله، من زمان!"))
          write({ ...read(), lastAliveAt: Date.now() });
      };
      if (chat?.classList.contains("active")) greet();
      else if (chat) {
        const observer = new MutationObserver(() => {
          if (!chat.classList.contains("active")) return;
          observer.disconnect();
          if (Date.now()-now < 60000) greet();
        });
        observer.observe(chat,{attributes:true,attributeFilter:["class"]});
      }
    }
  }

  function touch() {
    const saved = read();
    write({ ...saved, lastSeenAt: Date.now() });
  }

  ["pointerdown", "keydown", "touchstart"].forEach(type => window.addEventListener(type, touch, { passive: true }));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) touch(); });
  window.addEventListener("pagehide", touch);

  window.BellaAlive = Object.freeze({ boot, touch, status: () => ({ ...read(), idleMs: IDLE_MS, minAwayMs: MIN_AWAY }) });

  const start = () => setTimeout(boot, 0);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
