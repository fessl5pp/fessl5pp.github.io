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
    q("[role=status]").textContent = hits.length ? "النتائج " + hits.length + (hits.length>limit ? " · المعروض "+limit : "") : "ما لقيت رسائل";
    for (const hit of hits.slice(0,limit)) {
      const row = document.createElement("article"), p=document.createElement("p");
      const content=hit.innerText.trim();
      p.textContent=(hit.classList.contains("user")?"أنت · ":"بيلا · ")+content.slice(0,180);
      row.append(p); results.append(row);
      button(row,stars.has(hit)?"★ شيل من المفضلة":"☆ فضّل",()=>{if(stars.has(hit))stars.delete(hit);else stars.add(hit);find();});
      button(row,"انتقل",()=>{dialog.close();hit.scrollIntoView({block:"center"});hit.animate([{outline:"2px solid #67e8f9"},{outline:"2px solid transparent"}],1200);});
      button(row,"اقتبس",()=>{
        const next="«"+content+"» "+input.value;
        if(next.length>4000){q("[role=status]").textContent="الاقتباس مع مسودتك أطول من ٤٠٠٠ حرف";return;}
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
  window.BellaWorkspace40 = {prepare(body){
    const workspace=settings();
    if(Object.values(workspace).every(x=>x==="auto"))return body;
    const next={...body,workspace};
    if(workspace.scope!=="auto"){
      next.history=workspace.scope==="recent" && Array.isArray(body.history)?body.history.slice(-6):[];
      next.memory=[];next.recentReplies=[];next.contextRepeat=null;
    }
    return next;
  }};
})();