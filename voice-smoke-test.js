const assert=require("node:assert/strict");
const fs=require("node:fs");
const read=p=>fs.readFileSync(p,"utf8");
for(const path of ["bella-voice.js","bella-live-v71.js","bella-vnext.js","bella-ui.js"]){
  assert.doesNotMatch(read(path),/getUserMedia|RTCPeerConnection|SpeechRecognition|speechSynthesis|new Audio\(|bellaVoiceSettings|bellaMic|data-live71|AudioContext/,path);
}
const voice=read("api/voice.js");
assert.match(voice,/voice_disabled/);
assert.doesNotMatch(voice,/fetch\(|claimBellaAi|OPENAI_API_KEY/);
assert.match(read("api/gated-voice.js"),/checkBellaAccountAccess/);
assert.match(read("vercel.json"),/microphone=\(\)/);
assert.match(read("bella-live-v71.js"),/BellaFiles71/);
console.log("Text only: mic, calls and playback disabled, attachments available");
