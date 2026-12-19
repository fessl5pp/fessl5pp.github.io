(()=>{
  "use strict";
  const bar=document.getElementById("bw40"),win=document.getElementById("win"),inp=document.getElementById("inp");
  if(!bar||!win||!inp)return;
  const scope=()=>window.BellaContext?.personalScope?.();
  const toolbar=document.createElement("div");
  toolbar.id="tools71";
  toolbar.innerHTML='<button type="button" data-add71>＋ مرفق</button><button type="button" data-live71>مكالمة مباشرة</button><button type="button" data-mem71>ذاكرتي</button>';
  bar.before(toolbar);
  const line=document.createElement("div");line.id="line71";line.hidden=true;toolbar.after(line);
  line.innerHTML='<span role="status"></span><button type="button">إزالة</button>';
  const say=(text,label="إزالة")=>{line.hidden=false;line.firstChild.textContent=text;line.lastChild.textContent=label;};
  const pick=document.createElement("input");pick.type="file";pick.hidden=true;
  pick.accept="image/png,image/jpeg,image/webp,application/pdf,text/plain,.txt";toolbar.append(pick);
  let file=null,reading=false,call=null,version=0;
  const add=toolbar.children[0],live=toolbar.children[1];
  toolbar.children[2].onclick=()=>{
    bar.children[0].click();
    const p=document.getElementById("bellaPersonal50");p.open=true;p.scrollIntoView({block:"start"});
  };
  function clear(){
    version++;file=null;reading=false;pick.value="";line.hidden=true;add.disabled=false;
  }
  add.onclick=()=>{
    if(call||reading)return;
    if(!scope())return say("انتظر تحميل حسابك","إغلاق");
    if(confirm("اختر صورة JPG أو PNG أو WebP أو PDF حتى ٢ م.ب، أو TXT حتى ٤٨ ك.ب. للي مسجلين دخول. يرسل المرفق للتحليل مع رسالتك التالية فقط. تجنب المعلومات الحساسة."))pick.click();
  };
  pick.onchange=async()=>{
    const chosen=pick.files[0];if(!chosen)return;
    clear();const ticket=version,owner=scope();
    const mime=chosen.type||(/\.txt$/i.test(chosen.name)?"text/plain":"");
    if(!["image/png","image/jpeg","image/webp","application/pdf","text/plain"].includes(mime)||
      !chosen.size||chosen.size>(mime==="text/plain"?48000:2097152))return say("صيغة أو حجم غير مدعوم","إغلاق");
    reading=true;add.disabled=true;say("جاري تجهيز الملف…");
    const reader=new FileReader();
    reader.onerror=()=>{if(ticket===version){clear();say("تعذرت قراءة الملف","إغلاق");}};
    reader.onload=()=>{
      if(ticket!==version)return;
      if(!owner||owner!==scope())return clear();
      reading=false;add.disabled=false;
      file={owner,data:"data:"+mime+";base64,"+String(reader.result).split(",")[1]};
      say("مرفق · "+chosen.name.slice(0,50)+" · اكتب طلبك ثم أرسل");
      inp.focus();
    };
    reader.readAsDataURL(chosen);
  };
  window.BellaFiles71=Object.freeze({
    get busy(){return reading||!!call;},
    take(){
      if(!file)return null;
      const data=file.owner===scope()?file.data:null;clear();return data;
    }
  });
  function end(msg){
    const c=call;call=null;
    if(c){
      clearTimeout(c.limit);clearInterval(c.tick);c.abort.abort();c.pc?.close();
      c.stream?.getTracks().forEach(t=>t.stop());c.audio.pause();c.audio.srcObject=null;
      document.getElementById("chatAvatar")?.removeAttribute("data-speaking");
      inp.disabled=false;live.textContent="مكالمة مباشرة";
      const other=document.getElementById("bellaCall60");if(other)other.style.display="";
    }
    clear();if(msg)say(msg,"إغلاق");
  }
  line.lastChild.onclick=()=>end();
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&call)end();});
  window.addEventListener("pagehide",()=>end());
  new MutationObserver(()=>{if(!win.classList.contains("active"))end();}).observe(win,{attributes:true,attributeFilter:["class"]});
  const sheet=document.createElement("dialog");sheet.id="live71";sheet.dir="rtl";
  sheet.innerHTML='<form method="dialog"><strong>مكالمة بيلا المباشرة</strong><p>صوت بيلا مولّد. المايك يرتبط بخدمة OpenAI أثناء الاتصال. تقدر تقاطعها بصوتك. المكالمة مستقلة عن سجل الشات.</p><label>صوت بيلا <select><option value="marin">Marin</option><option value="coral">Coral</option></select></label><p>حتى ٣ محاولات يومياً للحسابات المصرّح لها. تنتهي المكالمة بعد ٥ دقايق أو عند مغادرة الصفحة.</p><button value="cancel">رجوع</button> <button value="start">بدء الاتصال</button></form>';
  document.body.append(sheet);
  live.onclick=()=>{
    if(call)return end();
    if(file||reading||window.BellaVoice?.calling||document.querySelector(".send:disabled"))return say("خلص الرسالة أو المحادثة الصوتية أول");
    if(!window.RTCPeerConnection||!navigator.mediaDevices?.getUserMedia)return say("المتصفح ما يدعم المكالمات","إغلاق");
    sheet.returnValue="";sheet.showModal();
  };
  sheet.onclose=async()=>{
    if(sheet.returnValue!=="start"||call||document.hidden||!win.classList.contains("active"))return;
    if(!scope())return say("سجّل دخولك أول","إغلاق");
    const c=call={owner:scope(),audio:new Audio(),abort:new AbortController()};
    c.audio.autoplay=true;c.audio.playsInline=true;
    const other=document.getElementById("bellaCall60");if(other)other.style.display="none";
    window.BellaVoice?.stop();inp.disabled=true;add.disabled=true;live.textContent="إنهاء";
    say("جاري الاتصال…","إنهاء");
    c.limit=setTimeout(()=>end("انتهت مدة الاتصال"),300000);
    const started=Date.now();
    c.tick=setInterval(()=>{
      if(c.owner!==scope())return end();
      if(c.pc?.connectionState==="connected"){
        const sec=Math.floor((Date.now()-started)/1000);
        say("مباشر · "+Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")+" · "+(c.label||"أسمعك"),"إنهاء");
      }
    },500);
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
      if(c!==call){stream.getTracks().forEach(t=>t.stop());return;}
      c.stream=stream;
      const pc=c.pc=new RTCPeerConnection();
      stream.getAudioTracks().forEach(t=>{t.onended=()=>{if(c===call)end();};pc.addTrack(t,stream);});
      pc.ontrack=e=>{
        if(c!==call)return;
        c.audio.srcObject=e.streams[0]||new MediaStream([e.track]);
        c.audio.play().catch(()=>{if(c===call)end("المتصفح منع تشغيل الصوت");});
      };
      pc.onconnectionstatechange=()=>{if(c===call&&["failed","closed","disconnected"].includes(pc.connectionState))end("انقطع الاتصال");};
      const channel=pc.createDataChannel("oai-events");
      channel.onmessage=e=>{
        if(c!==call)return;
        let type;try{type=JSON.parse(e.data).type;}catch{return;}
        if(type==="error")return end("تعذّر استمرار المكالمة");
        const avatar=document.getElementById("chatAvatar");
        if(type==="output_audio_buffer.started"){c.label="بيلا تتكلم";avatar?.setAttribute("data-speaking","yes");}
        if(["output_audio_buffer.cleared","output_audio_buffer.stopped","input_audio_buffer.speech_started"].includes(type)){
          c.label="أسمعك";avatar?.removeAttribute("data-speaking");
        }
      };
      const offer=await pc.createOffer();await pc.setLocalDescription(offer);
      if(call!==c)return;
      const res=await fetch("/api/voice",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({live:true,sdp:offer.sdp,voice:sheet.querySelector("select").value}),signal:c.abort.signal});
      const data=await res.json();if(c!==call)return;
      if(!res.ok||!data.sdp)return end(data.error||"تعذّر الاتصال");
      await pc.setRemoteDescription({type:"answer",sdp:data.sdp});
    }catch{if(c===call)end("تعذّر الاتصال. تأكد من إذن المايك والشبكة.");}
  };
})();
