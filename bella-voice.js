(() => {
  "use strict";
  // Clear saved preferences before the legacy UI loads.
  try {
    localStorage.removeItem("bella_voice_v1");
    const key="bella_vnext_v2";
    const legacy=JSON.parse(localStorage.getItem(key)||"null");
    if(legacy){
      legacy.voiceEnabled=false;
      legacy.sfxEnabled=false;
      localStorage.setItem(key,JSON.stringify(legacy));
    }
  } catch {}
  window.BellaVoice = Object.freeze({
    enabled:false, calling:false, speak:()=>false, toggle:()=>false, stop(){}, syncButton(){}
  });
})();
