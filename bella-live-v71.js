(()=>{
  "use strict";
  const bar=document.getElementById("bw40"),win=document.getElementById("win"),inp=document.getElementById("inp");
  if(!bar||!win||!inp)return;
  const scope=()=>window.BellaContext?.personalScope?.();
  const toolbar=document.createElement("div");
  toolbar.id="tools71";
  toolbar.innerHTML='<button type="button" data-add71>＋ مرفق</button><button type="button" data-mem71>ذاكرتي</button>';
  bar.before(toolbar);
  const line=document.createElement("div");line.id="line71";line.hidden=true;toolbar.after(line);
  line.innerHTML='<span role="status"></span><button type="button">إزالة</button>';
  const say=(text,label="إزالة")=>{line.hidden=false;line.firstChild.textContent=text;line.lastChild.textContent=label;};
  const pick=document.createElement("input");pick.type="file";pick.hidden=true;
  pick.accept="image/png,image/jpeg,image/webp,application/pdf,text/plain,.txt";toolbar.append(pick);
  let file=null,reading=false,version=0;
  const add=toolbar.children[0];
  toolbar.children[1].onclick=()=>{
    bar.children[0].click();
    const p=document.getElementById("bellaPersonal50");p.open=true;p.scrollIntoView({block:"start"});
  };
  function clear(){
    version++;file=null;reading=false;pick.value="";line.hidden=true;add.disabled=false;
  }
  add.onclick=()=>{
    if(reading)return;
    if(!scope())return say("انتظر لين يكتمل تحميل حسابك.","إغلاق");
    if(scope()==="guest")return say("سجّل دخولك عشان ترفق صورة أو ملف.","إغلاق");
    if(confirm("اختر صورة JPG أو PNG أو WebP أو ملف PDF بحجم أقصاه ٢ ميغابايت، أو ملف TXT حتى ٤٨ كيلوبايت. بنرسل المرفق للتحليل مع رسالتك الجاية فقط. تجنّب المعلومات الحساسة."))pick.click();
  };
  pick.onchange=async()=>{
    const chosen=pick.files[0];if(!chosen)return;
    clear();const ticket=version,owner=scope();
    const mime=chosen.type||(/\.txt$/i.test(chosen.name)?"text/plain":"");
    if(!["image/png","image/jpeg","image/webp","application/pdf","text/plain"].includes(mime)||
      !chosen.size||chosen.size>(mime==="text/plain"?48000:2097152))return say("تأكّد من نوع الملف وحجمه.","إغلاق");
    reading=true;add.disabled=true;say("نجهّز الملف…");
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
    get busy(){return reading;},
    get pending(){return !!file;},
    take(){
      if(!file)return null;
      const data=file.owner===scope()?file.data:null;clear();return data;
    }
  });
  line.lastChild.onclick=clear;
  window.addEventListener("pagehide",clear);
  new MutationObserver(()=>{if(!win.classList.contains("active"))clear();}).observe(win,{attributes:true,attributeFilter:["class"]});
})();
