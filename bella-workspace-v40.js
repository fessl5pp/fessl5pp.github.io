(() => {
  "use strict";
  const box = document.getElementById("box"), input = document.getElementById("inp");
  if (!box || !input || document.getElementById("bw40")) return;
  const bar = document.createElement("div");
  bar.id = "bw40";
  bar.dir = "rtl";
  bar.innerHTML = '<button type="button" aria-haspopup="dialog">أسلوب الرد</button><button type="button">بحث واقتباس</button><button type="button">بطاقات المراجعة</button>';
  input.closest(".input-area").before(bar);
  const dialog = document.createElement("dialog");
  dialog.id = "bw40panel";
  dialog.dir = "rtl";
  dialog.setAttribute("aria-labelledby","bw40title");
  dialog.innerHTML = `<header><strong id="bw40title"></strong><button type="button" aria-label="إغلاق">×</button></header>
    <section>
      <label>شلون تبيني أساعدك؟<select name="task"><option value="auto">تلقائي</option><option value="cards">حوّل الدرس لبطاقات</option><option value="interview">ناقشني مثل الدكتور</option><option value="english">صحّح إنجليزيتي</option><option value="teach">اشرح لي</option><option value="quiz">اختبرني</option><option value="translate">ترجم لي</option><option value="plan">رتّب لي خطة</option><option value="debug">حل مشكلة</option></select></label>
      <label>طول الرد<select name="length"><option value="auto">حسب السؤال</option><option value="short">مختصر</option><option value="deep">مفصل</option></select></label>
      <label>سياق الرد<select name="scope"><option value="auto">السياق المعتاد</option><option value="recent">آخر ٦ رسائل متاحة بلا استرجاع ذكريات</option><option value="single">الرسالة الحالية فقط بلا استرجاع ذكريات</option></select></label>
      <p>الخيارات تخص ردود الذكاء الاصطناعي بهالصفحة. تقليل السياق ما يمسح السجل ولا يوقف الحفظ. للاختبار المتتابع اختر سياق يشمل الرسائل السابقة.</p>
      <button data-reset>رجّع التلقائي</button><button data-done>تم</button>
    </section>
    <section><div data-filter><button data-who="all" aria-pressed="true">الكل</button><button data-who="user">رسايلي</button><button data-who="bot">بيلا</button><button data-who="star">المفضلة</button></div><input type="search" aria-label="بحث في المحادثة" placeholder="دور على كلمة بالمحادثة"><p role="status"></p><div data-results></div></section>
    <section><div data-intro><b>مذاكرة واختبار</b><p>اكتب سؤال | جواب بكل سطر، أو اختر «حوّل الدرس لبطاقات» من أسلوب الرد وأرسل درسك. راجع الأجوبة قبل الاختبار.</p><p>البطاقات والمفضلة مؤقتة بهالصفحة. نزّل البطاقات إذا تبي تستخدمها بعدين.</p></div>
      <textarea maxlength="16000" rows="5" aria-label="بطاقات المراجعة" placeholder="وحدة المقاومة | أوم&#10;وحدة القدرة | واط"></textarea>
      <div data-tools><button data-import>من آخر رد فيه بطاقات</button><button data-example>جرّب مثال كهرباء</button><label class="bw-file">فتح ملف TXT<input data-file type="file" accept=".txt,text/plain"></label><button data-save>تنزيل TXT</button></div>
      <button data-quiz>اختبرني بـ ٤ خيارات</button><button data-start>ابدأ المراجعة</button><p data-score role="status"></p><progress hidden aria-label="تقدم المراجعة"></progress><div data-card></div><div data-summary></div><button hidden data-edit>ارجع للتعديل</button><button data-clear>مسح البطاقات</button>
    </section>`;
  document.body.append(dialog);
  const q = s => dialog.querySelector(s);
  const choices = [...dialog.querySelectorAll("select")];
  const settings = () => Object.fromEntries(choices.map(x=>[x.name,x.value]));
  const sync = () => {
    const selected = choices.filter(x=>x.value !== "auto").map(x=>x.selectedOptions[0].textContent.split(" بلا")[0]);
    bar.children[0].textContent = selected.join(" · ") || "أسلوب الرد";
    bar.children[0].title = bar.children[0].textContent;
    bar.children[0].classList.toggle("chosen", !!selected.length);
  };
  choices.forEach(x=>x.onchange=sync);
  q("[data-reset]").onclick = () => { choices.forEach(x=>x.value="auto"); sync(); };
  q("header button").onclick = q("[data-done]").onclick = () => dialog.close();
  const search = q("input"), results = q("[data-results]");
  const norm = s => s.toLowerCase().replace(/[أآإ]/g,"ا").replace(/[ى]/g,"ي").replace(/[ً-ْـ]/g,"");
  function button(parent,label,run) {
    const b=document.createElement("button"); b.type="button"; b.textContent=label; b.onclick=run; parent.append(b);
  }
  const stars=new WeakSet();
  let who="all", limit=40;
  q("[data-filter]").onclick=e=>{
    if(!e.target.dataset.who)return;
    who=e.target.dataset.who;limit=40;
    for(const b of q("[data-filter]").children)b.setAttribute("aria-pressed",String(b.dataset.who===who));
    find();
  };
  function find() {
    const term = norm(search.value.trim());
    results.replaceChildren();
    const hits = [...box.querySelectorAll(".m.user,.m.bot")].reverse().filter(x=>(who==="all"||(who==="star"?stars.has(x):x.classList.contains(who)))&&x.isConnected && x.innerText.trim() && x.innerText.trim()!=="يكتب..." && norm(x.innerText).includes(term));
    q("[data-results]").previousElementSibling.textContent = hits.length ? "النتائج " + hits.length + (hits.length>limit ? " · المعروض "+limit : "") : "ما لقيت رسائل";
    for (const hit of hits.slice(0,limit)) {
      const row = document.createElement("article"), p=document.createElement("p");
      const content=hit.innerText.trim();
      p.textContent=(hit.classList.contains("user")?"أنت · ":"بيلا · ")+content.slice(0,180);
      row.append(p); results.append(row);
      button(row,stars.has(hit)?"★ شيل من المفضلة":"☆ فضّل",()=>{if(stars.has(hit))stars.delete(hit);else stars.add(hit);find();});
      button(row,"انتقل",()=>{dialog.close();hit.scrollIntoView({block:"center"});hit.animate([{outline:"2px solid #67e8f9"},{outline:"2px solid transparent"}],1200);});
      button(row,"اقتبس",()=>{
        const next="«"+content+"» "+input.value;
        if(next.length>4000){q("[data-results]").previousElementSibling.textContent="الاقتباس مع مسودتك أطول من ٤٠٠٠ حرف";return;}
        input.value=next; input.dispatchEvent(new Event("input",{bubbles:true}));dialog.close();input.focus();
      });
    }
    if(hits.length>limit)button(results,"عرض المزيد",()=>{limit+=40;find();});
  }
  search.oninput=()=>{limit=40;find();};
  dialog.onclose=()=>{search.value="";results.replaceChildren();};
  [...bar.children].forEach((b,i)=>b.onclick=()=>{
    q("strong").textContent=["أسلوب الرد", "بحث واقتباس","بطاقات المراجعة"][i];
    dialog.querySelectorAll("section").forEach((s,j)=>s.hidden=i!==j);
    dialog.showModal();
    if(i===1){find();search.focus();}
  });
  const source=q("textarea"), score=q("[data-score]"), card=q("[data-card]");
  const quiz=q("[data-quiz]"), tools=q("[data-tools]"), intro=q("[data-intro]");
  const progress=q("progress"), summary=q("[data-summary]");
  const lines = text => text.split(/\r?\n/).filter(s=>s.trim()).map(line=>line.split("|").map(s=>s.trim()));
  const valid = row => row.length===2 && row.every(Boolean);
  const key = s => s.normalize("NFC").trim().replace(/\s+/g," ");
  let round=[], bank=[], missed=[], position=0, correct=0, run=0, best=0;
  function shuffle(array){
    const copy=[...array];
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  function stage(active){
    source.hidden=q("[data-start]").hidden=quiz.hidden=tools.hidden=intro.hidden=active;
    q("[data-edit]").hidden=!active;
    progress.hidden=!active;
    summary.replaceChildren();
  }
  function edit(){
    stage(false); deck=[]; round=[]; bank=[]; missed=[];
    card.replaceChildren(); score.textContent="";
  }
  function appendRows(rows){
    if(!rows.length){score.textContent="ما لقيت بطاقات بصيغة سؤال | جواب";return;}
    if(!q("[data-edit]").hidden){score.textContent="ارجع للتعديل قبل ما تضيف بطاقات";return;}
    const draft=[source.value.trim(),...rows.map(x=>x.join(" | "))].filter(Boolean).join("\n");
    if(draft.length>source.maxLength){score.textContent="ماكو مساحة كافية. اختصر المجموعة أو صدّرها أول.";return;}
    source.value=draft;
    score.textContent="تمت إضافة "+rows.length+" بطاقة. راجعها قبل الاختبار.";
  }
  function startRound(rows){
    stage(true);
    round=shuffle(rows); missed=[]; position=correct=run=best=0;
    progress.max=round.length;progress.value=0;ask();
  }
  function write(parent,text){
    const p=document.createElement("p"); p.dir="auto"; p.textContent=text; parent.append(p);return p;
  }
  function ask(){
    card.replaceChildren();
    if(position===round.length){
      score.textContent="نتيجتك "+correct+" من "+round.length+" · "+Math.round(correct*100/round.length)+"٪";
      write(summary,"أطول سلسلة صحيحة "+best);
      if(missed.length){
        button(card,"أعد الأخطاء فقط",()=>startRound(missed.map(item=>item.row)));
        for(const {row,answer} of missed){
          const item=document.createElement("article");summary.append(item);
          write(item,row[0]);write(item,"إجابتك «"+answer+"» · الصح «"+row[1]+"»");
        }
      } else write(summary,"كل إجاباتك صحيحة!");
      button(card,"اختبار كامل",()=>startRound(bank));
      return;
    }
    const row=round[position], solution=row[1];
    score.textContent="السؤال "+(position+1)+" من "+round.length+" · صح "+correct+" · متتالية "+run;
    write(card,row[0]);
    const other=[...new Set(bank.map(x=>x[1]))].filter(x=>x!==solution);
    const options=shuffle([solution,...shuffle(other).slice(0,3)]);
    const group=document.createElement("div");group.className="bw-options";card.append(group);
    let answered=false;
    options.forEach((value,i)=>{
      button(group,"ABCD"[i]+" · "+value,()=>{
        if(answered)return;
        answered=true;
        const right=value===solution;
        if(right){correct++;run++;best=Math.max(best,run);}
        else {run=0;missed.push({row,answer:value});}
        for(const [j,b] of Array.from(group.children).entries()){
          b.disabled=true;
          if(options[j]===solution)b.className="bw-right";
          else if(j===i)b.className="bw-wrong";
        }
        progress.value=position+1;
        score.textContent=right?"صح عليك! · "+correct+" إجابات صحيحة":"الجواب الصحيح «"+solution+"»";
        button(card,position+1===round.length?"شوف النتيجة":"السؤال التالي",()=>{position++;ask();});
      });
    });
  }
  quiz.onclick=()=>{
    const rows=lines(source.value);
    if(!rows.length||!rows.every(valid)){score.textContent="اكتب سؤال وجواب بكل سطر وافصل بينهم بعلامة |";return;}
    const unique=new Map();
    for(const [question,answer] of rows){
      const id=key(question);
      if(unique.has(id)&&unique.get(id)!==key(answer)){score.textContent="نفس السؤال له جوابين. راجع «"+question+"»";return;}
      unique.set(id,key(answer));
    }
    if(new Set(unique.values()).size<4){score.textContent="للاختبار تحتاج ٤ أجوبة مختلفة على الأقل. تقدر تستخدم المراجعة العادية الحين.";return;}
    bank=[...unique];startRound(bank);
  };
  q("[data-edit]").onclick=edit;
  q("[data-example]").onclick=()=>appendRows([["وحدة المقاومة الكهربائية","أوم"],["وحدة التيار","أمبير"],["وحدة فرق الجهد","فولت"],["وحدة القدرة","واط"],["وحدة التردد","هرتز"]]);
  q("[data-import]").onclick=()=>{
    const rows=[...box.querySelectorAll(".m.bot")].reverse().map(node=>lines(node.innerText).filter(valid)).find(x=>x.length);
    appendRows(rows||[]);
  };
  q("[data-file]").onchange=async e=>{
    const file=e.target.files[0]; e.target.value="";
    if(!file)return;
    if(file.size>64000){score.textContent="اختر ملف نصي أصغر من ٦٤ كيلوبايت";return;}
    try{
      const rows=lines(await file.text());
      if(!rows.every(valid)){score.textContent="صيغة الملف المطلوبة سؤال | جواب بكل سطر";return;}
      appendRows(rows);
    }catch{score.textContent="تعذر فتح الملف";}
  };
  q("[data-save]").onclick=()=>{
    if(!source.value.trim()){score.textContent="أضف بطاقات أول";return;}
    const url=URL.createObjectURL(new Blob([source.value],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="Bella-Study.txt";dialog.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  };
  let deck=[], total=0, attempts=0;
  function render(){
    card.replaceChildren();
    score.textContent="أتقنت "+(total-deck.length)+" من "+total+" · المحاولات "+attempts;
    progress.max=total;progress.value=total-deck.length;
    if(!deck.length){score.textContent+=" · خلصت المراجعة!";stage(false);return;}
    const [question,answer]=deck[0];
    const p=document.createElement("p");p.textContent=question;card.append(p);
    button(card,"شوف الجواب",()=>{
      card.lastChild.remove();
      const a=document.createElement("p");a.textContent=answer;card.append(a);
      button(card,"عرفتها",()=>{attempts++;deck.shift();render();});
      button(card,"راجعها بعدين",()=>{attempts++;deck.push(deck.shift());render();});
    });
  }
  q("[data-start]").onclick=()=>{
    const rows=source.value.split(/\r?\n/).filter(x=>x.trim()).map(x=>x.split("|").map(y=>y.trim()));
    if(!rows.length||rows.some(x=>x.length!==2||!x[0]||!x[1])){score.textContent="تأكد إن كل سطر فيه سؤال | جواب";return;}
    deck=rows;total=deck.length;attempts=0;stage(true);render();
  };
  q("[data-clear]").onclick=()=>{edit(); source.value="";};
function react50(state,text,now,enabled=true){
  const t=String(text).toLowerCase().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/[ً-ْـ]/g,"").replace(/[!؟،,.?]+/g," ").replace(/\s+/g," ").trim();
  const urgent=/طوارئ|طارئ|اسعاف|انتح|اذي نفسي|اموت|اختنق|اتنفس|نزيف|حريق|اغتصاب|استغاث|ساعدني بسرعه|الحقني|خطر|اغمي|جرعه|طبيب|الم صدر|emergency|suicid|self.harm|overdose|911|112|999|danger|can't breathe|kill myself|امسح.*ذاكر|انس[ي]? كل شي/.test(t);
  if(!enabled){state.hits=state.until=state.last=0;return null;}
  if(urgent)return null;
  if(state.until>now)return {silent:true};
  if(state.until || now-state.last>300000)state.hits=state.until=state.last=0;
  if(/^(?:يا بيلا |بيلا )?(?:اسف|اسفه|سامحيني|حقج علي|حقك علي|ما قصدت|امزح|اتغشمر)(?: |$)/.test(t)){
    const upset=state.hits;state.hits=state.last=0;
    if(upset && t.split(" ").length<=3)return {reply:"خلاص طاف، ما بخاطري شي 🤍",calm:true};
    return null;
  }
  const playful=/😂|🤣|هههه|اطقطق|امزح|اتغشمر/.test(t);
  const insult=/^(?:(?:يا )?بيلا )?(?:(?:انتي|انت|يا) )?(?:غبيه|غبي|حماره|حمار|تافهه|فاشله|زباله|انقلعي|انقلع|تقلعي|تقلع|اخرسي|يا كلبه|كلبه)(?:$| (?:انتي|انت|يا بيلا|بيلا|والله|حيل|ترجمي.*|سوي.*)$)/.test(t);
  if(playful)return null;
  if(insult){
    state.refused=false;
    state.last=now;state.hits=(state.hits||0)+1;
    if(state.hits>=3){
      state.until=now+300000;
      return {reply:"بس، بفصل خمس دقايق عن السوالف. عقبها نرجع بهدوء.",angry:true};
    }
    return {reply:state.hits===1?"شدعوة؟ كلّمني عدل عشان نتفاهم.":"خلاص عاد، الثالثة باخذ لي خمس دقايق 😤",angry:true};
  }
  if(state.hits>=2 && !state.refused && /^(?:يا بيلا |بيلا )?(?:ابي[جك] |ممكن |تكفين )?(?:ترجمي|ترجم|اختصري|حلي|سوي|اكتبي|جاوبي|اشرحي|ساعديني)/.test(t)){
    state.refused=true;
    return {reply:/ترجم/.test(t)?"لا والله، شرهان! بعد تبيني أترجم لك؟ أقول تقلّع بس 😤":"شرهان بعد هالحچي؟ خلّني أروق شوي.",angry:true};
  }
  return null;
}
  const profile=document.createElement("details");
  profile.id="bellaPersonal50";
  profile.innerHTML=`<summary>شخصية بيلا ومناسباتي</summary>
  <p data-member></p>
  <label><input type="checkbox" data-temper checked> تسمح لبيلا تزعل وتوقف السوالف ٥ دقايق بعد ٣ إهانات مباشرة</label>
  <label><input type="checkbox" data-adapt> تذكّري أسلوبي واهتماماتي على هالجهاز</label>
  <p>تقدر تطفي الزعل بأي وقت. التفضيلات والمناسبات محلية لهالحساب أو لزائر المتصفح. بيانات الزائر مشتركة على الجهاز.</p>
  <label>مناسبة تبيني أتذكرها<input data-event maxlength="65" placeholder="مثال اختبار الدوائر"></label>
  <input data-date type="date" aria-label="تاريخ المناسبة"><button data-add>حفظ المناسبة</button>
  <label>تصحيح تبيني أتذكره<input data-note maxlength="100" placeholder="مثلاً ناديني فيصل"></label>
  <button data-remember>حفظ التصحيح</button><div data-list></div>
  <button data-forget>نسيان التخصيص المحلي والمناسبات</button><p role="status" data-notice></p>`;
  dialog.querySelector("section").append(profile);
  const field=s=>profile.querySelector("[data-"+s+"]");
  const badge=document.createElement("div");badge.id="bellaPause50";badge.hidden=true;bar.before(badge);
  let remoteTemper=true, local={}, identity="";
  const day=()=>new Date(Date.now()+10800000).toISOString().slice(0,10);
  function state(){
    const scope=window.BellaContext?.personalScope?.();
    if(!scope)return null;
    if(identity!==scope){
      identity=scope;local={};
      try{local=JSON.parse(localStorage.getItem("bella50:"+scope)||"{}")||{};}catch{}
      if(!Array.isArray(local.events))local.events=[];
      if(!Array.isArray(local.notes))local.notes=[];
      local.topics=local.topics||{};
    }
    return local;
  }
  function save50(){
    if(!identity || window.BellaContext?.personalScope?.()!==identity)return;
    try{localStorage.setItem("bella50:"+identity,JSON.stringify(local));}
    catch{field("notice").textContent="الحفظ المحلي غير متاح، التغييرات لهالصفحة فقط.";}
  }
  function show50(){
    const s=state();if(!s)return;
    field("temper").checked=s.temper!==false && remoteTemper;
    field("temper").disabled=!remoteTemper;
    field("adapt").checked=!!s.adapt;
    const list=field("list");list.replaceChildren();
    for(const kind of ["events","notes"]){
      s[kind].forEach((item,i)=>{
        const row=document.createElement("article");list.append(row);
        write(row,kind==="events"?item.date+" · "+item.name:item);
        button(row,"حذف",()=>{s[kind].splice(i,1);save50();show50();});
      });
    }
    if(s.adapt)write(list,"اهتمامات متكررة · "+(interests(s).join("، ")||"ما تحددت للحين"));
  }
  function interests(s){return Object.keys(s.topics).filter(k=>s.topics[k]>=2).sort((a,b)=>s.topics[b]-s.topics[a]).slice(0,3);}
  function tick(){
    const s=state(); const left=Math.ceil(((s?.until||0)-Date.now())/1000);
    badge.hidden=!(left>0 && remoteTemper && s.temper!==false);
    if(!badge.hidden)badge.textContent="بيلا تروق · "+Math.floor(left/60)+":"+String(left%60).padStart(2,"0")+" · للطوارئ اكتب «طارئ» مع طلبك";
  }
  field("temper").onchange=()=>{const s=state();if(!s)return;s.temper=field("temper").checked;s.until=s.hits=0;save50();tick();};
  field("adapt").onchange=()=>{const s=state();if(!s)return;s.adapt=field("adapt").checked;if(!s.adapt){s.topics={};delete s.detail;}save50();show50();};
  field("add").onclick=()=>{
    const s=state(),name=field("event").value.trim(),date=field("date").value;
    if(!s||!date||!name||s.events.length>=12){field("notice").textContent="اكتب الاسم والتاريخ. الحد ١٢ مناسبة.";return;}
    s.events.push({name,date});s.events.sort((a,b)=>a.date.localeCompare(b.date));
    field("event").value=field("date").value="";field("notice").textContent="";save50();show50();
  };
  field("remember").onclick=()=>{
    const s=state(),note=field("note").value.trim();if(!s||!note)return;
    s.notes=[...new Set([note,...s.notes])].slice(0,6);field("note").value="";save50();show50();
  };
  function forget(){const s=state();if(!s)return;s.events=[];s.notes=[];s.topics={};s.adapt=false;delete s.detail;save50();show50();}
  field("forget").onclick=forget;
  profile.ontoggle=()=>{if(profile.open)show50();};
  bar.children[0].addEventListener("click",show50);
  window.addEventListener("storage",e=>{if(e.key==="bella50:"+identity){identity="";tick();show50();}});
  function observe50(text){
    const s=state();if(!s)return null;
    if(/^(انس[ي]? كل شي|امسح[ي]? الذاكر[هة])/.test(text))forget();
    const result=react50(s,text,Date.now(),remoteTemper&&s.temper!==false);
    if(!result && s.adapt && settings().scope==="auto"){
      for(const [name,re] of [["الدراسة",/اختبار|محاضره|دكتور|درس|جامعه/],["الكهرباء",/دائره|فولت|اوم|مقاومه|هندسه/],["الألعاب",/لعبه|ماين كرافت|روبلكس|قيم/],["السيارات",/سياره|كامري|لكزس/],["البرمجة",/برمجه|كود|تطبيق|github/],["الإنجليزي",/انجليزي|انقليزي|ترجم/]]){
        if(re.test(norm(text)))s.topics[name]=Math.min(50,(s.topics[name]||0)+1);
      }
      if(/لا تختصر|بالتفصيل|بالتفاصيل|فصل لي/.test(text))s.detail="deep";
      else if(/اختصر|باختصار|مختصر/.test(text))s.detail="short";
    }
    save50();tick();return result;
  }
  function context50(){
    const s=state();if(!s)return [];
    const today=day(), tomorrow=new Date(Date.now()+10800000+86400000).toISOString().slice(0,10);
    const yesterday=new Date(Date.now()+10800000-86400000).toISOString().slice(0,10);
    return [...s.notes.map(x=>"تصحيح مستخدم: "+x),...s.events.filter(x=>[yesterday,today,tomorrow].includes(x.date)).map(x=>
      "مناسبة "+(x.date===today?"اليوم":x.date===tomorrow?"غداً":"أمس")+" "+x.name),
      ...(s.adapt?interests(s).map(x=>"موضوع متكرر: "+x):[])];
  }
  window.BellaPersonal50=Object.freeze({observe:observe50,paused:()=>{tick();return !badge.hidden;}});
  setInterval(()=>{if(!badge.hidden)tick();},1000);
  async function pulse(){
    if(document.hidden||!state())return;
    tick();
    try{
      const token=JSON.parse(localStorage.getItem("bella_account_session_v1")||"null")?.access_token;
      const res=await fetch("https://buxicnxkhaalwzjmbkgv.supabase.co/rest/v1/rpc/bella_pulse_v50",{method:"POST",headers:{apikey:"sb_publishable_vXo33zqOIgPh-oMP6fhtvg_FbLFM7tW","Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:"{}"});
      if(!res.ok)return;
      const data=await res.json();remoteTemper=data.temper!==false;
      field("member").textContent=data.member?"باقتك "+data.member.plan+" لغاية "+data.member.expires:"الباقة المجانية";
      tick();if(profile.open)show50();
    }catch{}
  }
  window.addEventListener("load",pulse);document.addEventListener("visibilitychange",pulse);setInterval(pulse,50000);
  window.BellaWorkspace40 = {prepare(body){
    const workspace=settings();
    if(workspace.scope==="auto"){
      const personal=context50();
      if(personal.length)body={...body,personal50:personal};
      if(workspace.length==="auto"&&state()?.adapt&&state().detail)workspace.length=state().detail;
    }
    if(Object.values(workspace).every(x=>x==="auto"))return body;
    const next={...body,workspace};
    if(workspace.scope!=="auto"){
      next.history=workspace.scope==="recent" && Array.isArray(body.history)?body.history.slice(-6):[];
      next.memory=[];next.recentReplies=[];next.contextRepeat=null;
    }
    return next;
  }};
})();