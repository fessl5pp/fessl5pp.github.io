(() => {
  "use strict";

  const KEY = "bella_voice_v1";
  const LEGACY_KEY = "bella_vnext_v2";
  const MAX_SPOKEN_CHARS = 700;
  const defaults = { enabled: false, migrated: false, provider: "openai" };

  let state = load();
  let audioCtx = null;
  let currentSource = null;
  let sequence = 0;
  let boundButton = null;
  let processing = false;
  const queue = [];

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      return saved ? { ...defaults, ...saved } : { ...defaults };
    } catch {
      return { ...defaults };
    }
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }

  function migrateLegacyPreference() {
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null");
      if (legacy && legacy.voiceEnabled === true) state.enabled = true;
      if (legacy && legacy.voiceEnabled !== false) {
        legacy.voiceEnabled = false;
        localStorage.setItem(LEGACY_KEY, JSON.stringify(legacy));
      }
    } catch {}
    state.migrated = true;
    persist();
  }

  function cleanText(value) {
    return String(value || "")
      .replace(/مصادر التحقق:[\s\S]*$/u, "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/[😂🤣🥺😡🙂✨🌸💕🔎📡🇰🇼]/gu, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, MAX_SPOKEN_CHARS);
  }

  function currentMood() {
    const avatar = document.getElementById("chatAvatar") || document.getElementById("heroAvatar");
    if (avatar?.classList.contains("mood-angry")) return "angry";
    if (avatar?.classList.contains("mood-cute")) return "cute";
    if (avatar?.classList.contains("mood-happy")) return "happy";
    return "chill";
  }

  function getAudioContext() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch {
      return null;
    }
  }

  function stop() {
    quiet();
    sequence += 1;
    queue.length = 0;
    try { currentSource?.stop?.(); } catch {}
    currentSource = null;
    try { window.speechSynthesis?.cancel?.(); } catch {}
  }

  function fallbackSpeak(text, mySequence) {
    if (!state.enabled || !("speechSynthesis" in window) || mySequence !== sequence) return Promise.resolve(false);
    return new Promise(resolve => {
      try {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = speechSynthesis.getVoices();
        utterance.voice = voices.find(v => /ar-KW/i.test(v.lang)) || voices.find(v => /^ar/i.test(v.lang)) || null;
        utterance.lang = utterance.voice?.lang || "ar-KW";
        utterance.rate = 0.96;
        utterance.pitch = 1.03;
        utterance.onend = () => resolve(true);
        utterance.onerror = () => resolve(false);
        utterance.onstart=()=>{if(mySequence===sequence)expression(text);};
        speechSynthesis.speak(utterance);
      } catch {
        resolve(false);
      }
    });
  }

  async function playServer(text, mySequence) {
    const response = await fetch("/api/voice", {
      ...(typeof AbortSignal.timeout==="function"?{signal:AbortSignal.timeout(25000)}:{}),
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text, mood: currentMood() })
    });
    if (!response.ok) throw new Error(`voice_http_${response.status}`);
    const bytes = await response.arrayBuffer();
    if (mySequence !== sequence || !state.enabled) return false;

    const ctx = getAudioContext();
    if (!ctx) throw new Error("audio_context_unavailable");
    const decoded = await ctx.decodeAudioData(bytes.slice(0));
    if (mySequence !== sequence || !state.enabled) return false;

    return new Promise(resolve => {
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.connect(ctx.destination);
      source.onended = () => {
        if (currentSource === source) currentSource = null;
        resolve(mySequence === sequence);
      };
      currentSource = source;
      expression(text);
      source.start(0);
    });
  }

  async function drain() {
    if (processing) return;
    processing = true;
    try {
      while (queue.length && state.enabled) {
        const text = queue.shift();
        const mySequence = sequence;
        try {
          await playServer(text, mySequence);
        } catch (error) {
          console.warn("Bella server voice fallback:", error?.message || "unknown");
          await fallbackSpeak(text, mySequence);
        }
        quiet();
        if (mySequence !== sequence) break;
      }
    } finally {
      processing = false;
      if (queue.length && state.enabled) drain();
    }
  }

  function speak(value) {
    if (!state.enabled) return false;
    const text = cleanText(value);
    if (!text || text.startsWith("بيلا تكتب")) return false;
    queue.push(text);
    drain();
    return true;
  }

  function toast(text) {
    try {
      if (typeof window.showPopupCustom === "function") return window.showPopupCustom(text);
    } catch {}
    const el = document.createElement("div");
    el.className = "vnext-toast";
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function syncButton() {
    const btn = document.getElementById("bellaVoiceToggle");
    if (!btn) return;
    if (boundButton !== btn) {
      boundButton = btn;
      btn.onclick = toggle;
    }
    const text = state.enabled ? "🔊" : "🔇";
    const label = state.enabled ? "إيقاف صوت بيلا" : "تشغيل صوت بيلا";
    const title = state.enabled ? "صوت بيلا الحقيقي شغال" : "شغّل صوت بيلا الحقيقي";
    if (btn.textContent !== text) btn.textContent = text;
    if (btn.getAttribute("aria-label") !== label) btn.setAttribute("aria-label", label);
    if (btn.title !== title) btn.title = title;
  }

  function toggle() {
    if(call)return endCall();
    state.enabled = !state.enabled;
    persist();
    if (state.enabled) {
      getAudioContext();
      toast("صوت بيلا الحقيقي اشتغل 🔊");
    } else {
      stop();
      toast("طفيت صوت بيلا");
    }
    syncButton();
  }

  function messageText(node) {
    if (!(node instanceof Element)) return "";
    const clone = node.cloneNode(true);
    clone.querySelectorAll(".vnext-time,.source-row,.bella-cite-inline").forEach(el => el.remove());
    return cleanText(clone.innerText || clone.textContent || "");
  }

  function watchMessages() {
    const box = document.getElementById("box");
    if (!box || box.dataset.bellaVoiceObserved === "1") return;
    box.dataset.bellaVoiceObserved = "1";
    const observer = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        for (const added of mutation.addedNodes) {
          if (!(added instanceof Element)) continue;
          const nodes = [added, ...(added.querySelectorAll?.(".m") || [])];
          for (const node of nodes) {
            if (!node.classList?.contains("m")) continue;
            if (node.classList.contains("user")) {
              if (state.enabled) stop();
              continue;
            }
            if (!state.enabled || !node.classList.contains("bot")) continue;
            if (node.dataset.bellaVoiceSpoken === "1") continue;
            const text = messageText(node);
            if (!text || text.startsWith("بيلا تكتب")) continue;
            node.dataset.bellaVoiceSpoken = "1";
            const ticket=sequence;
            setTimeout(() => {
              if(ticket!==sequence || !node.isConnected)return;
              const finalText = messageText(node);
              if (finalText && !finalText.startsWith("بيلا تكتب")) speak(finalText);
            }, 40);
          }
        }
      }
    });
    observer.observe(box, { childList: true, subtree: true });
  }


  let call=null;
  const win=document.getElementById("win"), input=document.getElementById("inp");
  const controls=document.createElement("div");
  controls.id="bellaCall60";
  controls.innerHTML='<button type="button" data-call>محادثة صوتية</button><span role="status"></span><button type="button" data-cut hidden>بقاطعج</button>';
  const start=controls.firstChild, status=controls.children[1], cut=controls.lastChild;
  const SR=window.SpeechRecognition || window.webkitSpeechRecognition;
  const host=document.getElementById("bw40");
  if(host && SR && win && input){
    host.after(controls);
    new MutationObserver(()=>{if(call&&!win.classList.contains("active"))endCall();})
      .observe(win,{attributes:true,attributeFilter:["class"]});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)endCall();});
    window.addEventListener("pagehide",()=>endCall());
    input.addEventListener("input",()=>{if(call)endCall();});
  }
  function endCall(reason=""){
    if(!call)return;
    const old=call; call=null;
    clearTimeout(old.timer);
    try{old.rec?.abort();}catch{}
    stop();
    state.enabled=old.wasEnabled;
    start.textContent="محادثة صوتية";status.textContent=reason;cut.hidden=true;syncButton();
  }
  function listen(c){
    if(c!==call)return;
    if(document.hidden || !win.classList.contains("active") || input.value.trim() ||
       c.scope!==window.BellaContext?.personalScope?.())return endCall();
    clearTimeout(c.timer);
    cut.hidden=true;
    status.textContent="أسمعك…";
    try{
      const rec=c.rec=new SR();
      rec.lang="ar-KW";rec.continuous=false;rec.interimResults=false;
      rec.onerror=()=>{if(call===c && c.rec===rec)endCall("تأكد من إذن المايك وجرب مرة ثانية");};
      rec.onend=()=>{if(call===c && c.rec===rec)endCall("ما وصلني صوت");};
      rec.onresult=async event=>{
        if(call!==c || c.rec!==rec)return;
        c.rec=null;
        const text=event.results[0][0].transcript.trim();
        if(!text || input.value.trim() || c.scope!==window.BellaContext?.personalScope?.() ||
           /^(?:انهي المكالمة|انهي المكالمه|سكري الخط|وقف المكالمة)[.؟]?$/.test(text))return endCall();
        status.textContent="بيلا ترد…";
        input.value=text;
        try{
          const ok=await window.send();
          if(c!==call)return;
          if(ok===false || input.value.trim() || window.BellaPersonal50?.paused())return endCall();
          const wait=()=>{
            if(c!==call)return;
            if(processing || queue.length){
              cut.hidden=false;
              c.timer=setTimeout(wait,150);
            }else listen(c);
          };
          c.timer=setTimeout(wait,300);
        }catch{if(c===call)endCall("تعذر إرسال الكلام");}
      };
      rec.start();
    }catch{endCall("تعذر تشغيل المايك");}
  }
  start.onclick=()=>{
    if(call)return endCall();
    if(input.value.trim()||document.querySelector(".send:disabled")){status.textContent="خلص رسالتك أول";return;}
    if(!window.confirm("بيلا بتسمع دورك وترسل كلامك تلقائياً للشات. المتصفح ممكن يعالج الصوت على خوادمه. اضغط إنهاء بأي وقت. نبدأ؟"))return;
    stop();getAudioContext();
    call={wasEnabled:state.enabled,scope:window.BellaContext?.personalScope?.()};
    state.enabled=true;start.textContent="إنهاء";listen(call);
  };
  cut.onclick=()=>{if(call){stop();listen(call);}};
  function expression(text){
    const avatar=document.getElementById("chatAvatar");
    if(!avatar)return;
    avatar.dataset.speaking="yes";
    const reaction=/ههه|😂|🤣/.test(text)?"laugh":/مبروك|برافو|كفو|فديت/.test(text)?"wink":null;
    if(reaction)window.reactAvatar?.(reaction);
  }
  function quiet(){document.getElementById("chatAvatar")?.removeAttribute("data-speaking");}

  migrateLegacyPreference();

  const domObserver = new MutationObserver(() => {
    syncButton();
    watchMessages();
  });
  domObserver.observe(document.documentElement, { childList: true, subtree: true });
  syncButton();
  watchMessages();

  window.BellaVoice = Object.freeze({
    version: 9,
    get calling(){return !!call;},
    get enabled() { return state.enabled; },
    speak,
    stop,
    toggle,
    syncButton,
    provider: "gpt-4o-mini-tts"
  });
})();
