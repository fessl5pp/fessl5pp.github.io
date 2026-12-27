(() => {
  "use strict";
  const box = document.getElementById("box"), input = document.getElementById("inp");
  if (!box || !input || document.getElementById("bw40")) return;
  function messageBody71(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll(".vnext-time,.source-row,.bella-error-actions").forEach(el => el.remove());
    copy.querySelectorAll("br").forEach(br=>br.replaceWith("\n"));
    return (copy.innerText || copy.textContent || "").trim();
  }
  const bar = document.createElement("div");
  bar.id = "bw40";
  bar.dir = "rtl";
  bar.innerHTML = '<button type="button" aria-haspopup="dialog">أسلوب الرد</button><button type="button">بحث وتقييم</button><button type="button">بطاقات المراجعة</button>';
  input.closest(".input-area").before(bar);
  const dialog = document.createElement("dialog");
  dialog.id = "bw40panel";
  dialog.dir = "rtl";
  dialog.setAttribute("aria-labelledby","bw40title");
  dialog.innerHTML = `<header><strong id="bw40title"></strong><button type="button" aria-label="إغلاق">×</button></header>
    <section>
      <label>شلون تبيني أساعدك؟<select name="task"><option value="auto">تلقائي</option><option value="cards">حوّل الدرس لبطاقات</option><option value="interview">ناقشني مثل الدكتور</option><option value="english">صحّح إنجليزيتي</option><option value="teach">اشرح لي</option><option value="quiz">اختبرني</option><option value="translate">ترجم لي</option><option value="plan">رتّب لي خطة</option><option value="compare">قارني الحلول ودقّقي</option><option value="scenario">شنو يصير لو؟</option><option value="listen">بس بفضفض</option><option value="verify">راجعي الجواب والقيود</option><option value="debug">حل مشكلة</option><optgroup label="الفهم والتحقق"><option value="logic">حلّ بمسارين</option><option value="debate">اختبري رأيي</option><option value="proof">اختبري الفرضية</option><option value="sources">راجعي المصادر</option><option value="query">خطّة بحث</option></optgroup><optgroup label="التخطيط والتطوير الشخصي"><option value="buy">اختيار بين بدائل</option><option value="project">خطّة فريق</option><option value="day">رتبي يومي</option><option value="negotiate">تدريب تفاوض</option><option value="habit">درّبيني على عادة</option><option value="reflection">مراجعة تجربتي</option></optgroup><optgroup label="الدراسة والبرمجة"><option value="tutor">شرح كويتي بمستويين</option><option value="student">خلّيني أدرّس بيلا</option><option value="course">تغطية المنهج</option><option value="slides">حضّري العرض</option><option value="panel">لجنة مناقشة</option><option value="trace">تتبّع الكود</option><option value="reviewcode">مراجعة تعديل برمجي</option></optgroup><optgroup label="النصوص والإبداع"><option value="letter">كتابة رسالة بأسلوبي</option><option value="paper">تدقيق تقرير</option><option value="parallel">ترجمة متقابلة</option><option value="spot">دلّيني على الصورة</option><option value="ideate">ورشة ابتكار</option><option value="story">قصة بقراراتي</option></optgroup></select></label>
      <label>طول الرد<select name="length"><option value="auto">حسب السؤال</option><option value="short">مختصر</option><option value="deep">مفصل</option></select></label>
      <label>سياق الرد<select name="scope"><option value="auto">السياق المعتاد</option><option value="recent">آخر ٦ رسائل متاحة بلا استرجاع ذكريات</option><option value="single">الرسالة الحالية فقط بلا استرجاع ذكريات</option></select></label>
      <p>الخيارات تخص ردود الذكاء الاصطناعي بهالصفحة. تقليل السياق ما يمسح السجل ولا يوقف الحفظ. للاختبار المتتابع اختر سياق يشمل الرسائل السابقة.</p>
      <button data-reset>رجّع التلقائي</button><button data-done>تم</button>
    </section>
    <section><div data-filter><button data-who="all" aria-pressed="true">الكل</button><button data-who="user">رسايلي</button><button data-who="bot">بيلا</button><button data-who="star">المفضلة</button></div><input type="search" aria-label="بحث في المحادثة" placeholder="دور على كلمة بالمحادثة"><label>تاريخ الرسالة بتوقيت الكويت<input type="date" data-searchday74></label><p role="status"></p><div data-results></div></section>
    <section><div data-intro><b>مذاكرة واختبار</b><label><input style="display:inline;width:auto" type="checkbox" data-adaptive73> اختبار متكيّف · خيارين عقب الغلط وكتابة من الذاكرة عقب ٣ إجابات صح</label><p>اكتب سؤال | جواب بكل سطر، أو اختر «حوّل الدرس لبطاقات» من أسلوب الرد وأرسل درسك. راجع الأجوبة قبل الاختبار.</p><p>البطاقات والمفضلة مؤقتة بهالصفحة. نزّل البطاقات إذا تبي تستخدمها بعدين.</p></div>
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
  const pin=document.createElement("div");pin.hidden=true;pin.id="pin74";box.before(pin);
  const dateFilter=q("[data-searchday74]");
  dateFilter.onchange=()=>{limit=40;find();};
  const stars=new WeakSet();
  let who="all", limit=40;
  q("[data-filter]").onclick=e=>{
    if(!e.target.dataset.who)return;
    who=e.target.dataset.who;limit=40;
    for(const b of q("[data-filter]").children)b.setAttribute("aria-pressed",String(b.dataset.who===who));
    find();
  };
  const origins73=new WeakMap();
  const savedDraft73=[];
  const undo73=document.createElement("button");undo73.type="button";undo73.textContent="رجّع مسودتي";undo73.hidden=true;
  q("[data-filter]").after(undo73);
  undo73.onclick=()=>{
    const saved=savedDraft73.pop();undo73.hidden=!savedDraft73.length;
    if(!saved||saved.scope!==window.BellaContext?.personalScope?.())return;
    input.value=saved.value;input.dispatchEvent(new Event("input",{bubbles:true}));dialog.close();input.focus();
  };
  function rememberDraft73(){
    if(!input.value.trim())return;
    savedDraft73.push({scope:window.BellaContext?.personalScope?.(),value:input.value});
    if(savedDraft73.length>5)savedDraft73.shift();
    undo73.hidden=false;
  }
  function find() {
    const term = norm(search.value.trim());
    results.replaceChildren();
    const hits = [...box.querySelectorAll(".m.user,.m.bot")].reverse().filter(x=>{const t=messageBody71(x);return (who==="all"||(who==="star"?stars.has(x):x.classList.contains(who)))&&x.isConnected && (!dateFilter.value||x.dataset.date74===dateFilter.value) && t && !/^(?:بيلا تكتب|يكتب)[.⁝…]*$/.test(t) && norm(t).includes(term);});
    q("[data-results]").previousElementSibling.textContent = hits.length ? "النتائج " + hits.length + (hits.length>limit ? " · المعروض "+limit : "") : "ما لقيت رسائل";
    for (const hit of hits.slice(0,limit)) {
      const row = document.createElement("article"), p=document.createElement("p");
      const content=messageBody71(hit);
      p.textContent=(hit.classList.contains("user")?"أنت · ":"بيلا · ")+content.slice(0,180);
      row.append(p); results.append(row);
      if(content.length>180){
        let full=false;
        button(row,"عرض النص كاملًا",e=>{
          full=!full;
          p.textContent=(hit.classList.contains("user")?"أنت · ":"بيلا · ")+(full?content:content.slice(0,180));
          e.currentTarget.textContent=full?"طي النص":"عرض النص كاملًا";
        });
      }
      button(row,"نسخ النص",async()=>{
        const notice=q("[data-results]").previousElementSibling;
        try{await navigator.clipboard.writeText(content);notice.textContent="نسخت النص بدون التوقيت.";}
        catch{notice.textContent="تعذّر النسخ التلقائي. حدّد النص وانسخه يدويًا.";p.textContent=content;}
      });
      button(row,stars.has(hit)?"★ شيل من المفضلة":"☆ فضّل",()=>{if(stars.has(hit))stars.delete(hit);else stars.add(hit);find();});
      if(hit.classList.contains("bot")){
        for(const style of ["اختصري","فصّلي بمثال","خففي المزح","خلي الأسلوب عفوي"]){
          button(row,style,()=>{
            const s=state();if(!s)return;
            if(!s.adapt&&!confirm("تفعيل تذكّر الأسلوب على هالجهاز وحفظ هالتقييم للمحادثات الجاية؟"))return;
            s.adapt=true;s.feedback=style;
            if(style==="اختصري"||style==="فصّلي بمثال")s.detail=style==="اختصري"?"short":"deep";
            save50();q("[data-results]").previousElementSibling.textContent="حفظت تقييمك · "+style;
          });
        }
      }else {
        if(content.length<=180)button(row,"جرّب السؤال محليًا",()=>{
          if(!window.BellaLocal74||!window.BellaContext?.personalScope?.())return;
          dialog.close();window.BellaLocal74.open(content);
        });
        button(row,"احفظ كذكرى",()=>{
          const s=state();if(!s||s.facts.length>=24||content.length>96){q("[data-results]").previousElementSibling.textContent="الحد ٢٤ ذكرى و٩٦ حرفًا للرسالة. تقدر تختصرها من ذاكرتي.";return;}
          const name=prompt("عنوان الذكرى المحلية اللي تبي بيلا تستخدمها مع أسئلتك المرتبطة فيها")?.trim();
          if(!name||state()!==s)return;
          if(name.length>34||s.facts.some(x=>norm(x.name)===norm(name))){q("[data-results]").previousElementSibling.textContent="اختَر عنوانًا مختلفًا لغاية ٣٤ حرفًا.";return;}
          const fact={kind:"رسالة",name,desc:content,created:day()};
          s.facts.unshift(fact);origins73.set(fact,hit);save50();q("[data-results]").previousElementSibling.textContent="انضافت للذاكرة المحلية.";
        });
        button(row,"عدّل قبل الإرسال",()=>{rememberDraft73();input.value=content.slice(0,4000);dialog.close();input.focus();});
      }
      button(row,"ثبّت فوق المحادثة",()=>{
        pin.replaceChildren();pin.hidden=false;
        button(pin,content.slice(0,80),()=>{if(hit.isConnected)hit.scrollIntoView({block:"center"});else pin.hidden=true;});
        button(pin,"فك التثبيت",()=>{pin.hidden=true;pin.replaceChildren();});dialog.close();
      });
      button(row,"انتقل",()=>{dialog.close();hit.scrollIntoView({block:"center"});hit.animate([{outline:"2px solid #67e8f9"},{outline:"2px solid transparent"}],1200);});
      button(row,"اقتبس",()=>{
        const next="«"+content+"» "+input.value;
        if(next.length>4000){q("[data-results]").previousElementSibling.textContent="الاقتباس مع مسودتك أطول من ٤٠٠٠ حرف";return;}
        rememberDraft73();input.value=next; input.dispatchEvent(new Event("input",{bubbles:true}));dialog.close();input.focus();
      });
    }
    if(hits.length>limit)button(results,"عرض المزيد",()=>{limit+=40;find();});
  }
  search.oninput=()=>{limit=40;find();};
  dialog.onclose=()=>{dateFilter.value="";search.value="";results.replaceChildren();};
  [...bar.children].forEach((b,i)=>b.onclick=()=>{
    q("strong").textContent=["أسلوب الرد", "بحث وتقييم","بطاقات المراجعة"][i];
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
  let lastCorrect74=-1;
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
  function difficulty73(streak,failed){
    return failed?2:streak>=3?0:4;
  }
  function ask(){
    card.replaceChildren();
    if(position===round.length){
      score.textContent="نتيجتك "+correct+" من "+round.length+" · "+Math.round(correct*100/round.length)+"٪";
      write(summary,"أطول سلسلة صحيحة "+best);
      if(missed.length){
        button(card,"راجع الأسئلة اللي غلطت فيها",()=>startRound(missed.map(item=>item.row)));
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
    const size=q("[data-adaptive73]").checked?difficulty73(run,missed.at(-1)?.row===round[position-1]&&position>0):4;
    const options=size?shuffle([solution,...shuffle(other).slice(0,size-1)]):[solution];
    if(size>1){
      let slot=options.indexOf(solution);
      if(slot===lastCorrect74){
        const swap=(slot+1+Math.floor(Math.random()*(size-1)))%size;
        [options[slot],options[swap]]=[options[swap],options[slot]];slot=swap;
      }
      lastCorrect74=slot;
    }
    const group=document.createElement("div");group.className="bw-options";card.append(group);
    let answered=false;
    if(!size){
      const answer=document.createElement("input");answer.placeholder="ثلاث صح ورا بعض! اكتب الجواب من ذاكرتك";answer.setAttribute("aria-label","إجابتك");group.append(answer);
      button(group,"تحقّق",()=>{
        if(answered||!answer.value.trim())return;
        answered=true;answer.disabled=true;
        if(key(answer.value)===solution || (/^[\u0600-\u06ff ]+$/.test(solution)&&norm(key(answer.value))===norm(solution))){correct++;run++;best=Math.max(best,run);score.textContent="صح عليك!";}
        else{run=0;missed.push({row,answer:answer.value});score.textContent="الجواب الصحيح «"+solution+"»";}
        progress.value=position+1;button(card,"متابعة",()=>{position++;ask();});
      });return;
    }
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
    const rows=[...box.querySelectorAll(".m.bot")].reverse().map(node=>lines(messageBody71(node)).filter(valid)).find(x=>x.length);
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
function react50(state,text,now,enabled=true,address="auto"){
  const t=String(text).toLowerCase().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/[ً-ْـ]/g,"").replace(/[!؟،,.?]+/g," ").replace(/\s+/g," ").trim();
  const urgent=/طوارئ|طارئ|اسعاف|انتح|اذي نفسي|اموت|اختنق|اتنفس|نزيف|حريق|اغتصاب|استغاث|ساعدني بسرعه|الحقني|خطر|اغمي|جرعه|طبيب|الم صدر|emergency|suicid|self.harm|overdose|911|112|999|danger|can't breathe|kill myself|امسح.*ذاكر|انس[ي]? كل شي/.test(t);
  if(!enabled)return null;
  const clean=t.replace(/ههه+$/u,"").trim().replace(/چ/g,"ج").replace(/(.)\1{2,}/gu,"$1").replace(/^(?:(?:يا )?بيلا |هم |رديت اقول |اسمعي |انتي? )+/,"");
  const support=/توفى|وفاه|رسبت|حزين|مقهور|ابجي|بجيت|ما ابي اتكلم|زعلان|متضايق|ضايق خلقي|مالي خلق|ما لي خلق|مو وقت|اتكلم جد|لا تطقطق|بفضفض|خايف|مكتئب|محتاج مساعده/.test(t);
  if(urgent||support)return null;
  if(state.until>now)return {silent:true};
  const f=address==="female",neutral=address==="neutral"||address==="auto";
  const last=state.last_insult;
  const grudge=state.status==="grudge_active";
  const reply=(text,angry=false)=>({reply:text,angry});
  if((grudge||state.status==="reminded") && /^(?:انا )?(?:اسف[ه]?|حقج علي|سامحيني|اعذريني|اعتذر|ما كان قصدي|مو قصدي)(?: (?:يا |والله )?(?:بيلا|ما كان قصدي|سامحيني|والله|حقج علي|ما قصدت|ما اعيدها))*$/.test(clean)){
    state.status="forgiven";state.until=0;state.level78=0;
    return reply("خلاص، طوّفتها هالمرّة. بس ما نعيدها عاد.");
  }
  if(grudge && /^(?:شدعوه )?(?:انا )?(?:كنت |قاعد[ه]? )?(?:اتغشمر|امزح|اطقطق|اغشمر)(?: وياج| معاج)?[ 😂🤣]*$/u.test(clean)){
    state.status="reminded";
    return reply("إي عاد، مو كل ما غلطنا قلنا غشمرة.",true);
  }
  if(grudge && /^(?:هلا|مرحبا|سلام|قوه|شلونج|السلام عليكم)(?: بيلا| والله| شلونج| شخبارج| شلونك)*$/.test(clean)){
    state.status="reminded";
    return reply("هلا، ترى للحين بخاطري من آخر مرّة.",true);
  }
  if(/[«»“”"'\n]/u.test(text))return null;
  const playful=/😂|🤣|ههه|اتغشمر|اطقطق|امزح/.test(t);
  const bare=clean.replace(/(?:😂|🤣| اتغشمر| امزح| اطقطق|\s)+$/gu,"").trim();
  const origin=/^(?:شصلج|شاصلج|شنو اصلج|من اي قبيله|شقبيلتج|وش اصلج) يا *(.+)$/.exec(bare);
  const word=(origin?origin[1]:bare).replace(/^يا */,"").replace(/ (?:انتي?|يا بيلا|بيلا|والله|حيل)$/,"");
  const rules=[
    [/^(?:مفهيه|سوالفج مصخره|تقطين نغزات)$/,0,"حدّك عاد، لا تزودها.","حدّج عاد، لا تزودينها."],
    [/^(?:حماره|حمار)$/,5,"أنا حمارة؟ الشرهة عليّ قاعدة أسولف وياك يا الأهبل!","أنا حمارة؟ الشرهة عليّ قاعدة أسولف وياج يا الهبلة!"],
    [/^(?:غبيه|غبي|هبله|خبله)$/,5,"وي، شوف منو يتكلّم عن الذكا!","وي، شوفي منو تتكلّم عن الذكا!"],
    [/^(?:تافهه|سخيفه|زباله)$/,5,"التافه هالحچي اللي قاعد تقوله.","التافه هالحچي اللي قاعدة تقولينه."],
    [/^(?:جاهله|عقلج صغير|ما تفهمين شي)$/,5,"إي عاد يا عبقري زمانك!","إي عاد يا عبقرية زمانج!"],
    [/^(?:نفسيه|بثره|غثيثه|غثيث)$/,5,"من زين نفسيتك عاد يا بثر!","من زين نفسيتج عاد يا بثرة!"],
    [/^(?:ملقوفه|حشريه)$/,5,"ومن اللي ياي يسولف عندي يا ملقوف؟","ومن اللي ياية تسولف عندي يا ملقوفة؟"],
    [/^(?:كذابه|خراطه?|خراط)$/,5,"الخرطي حچيك، وين اللي جذبت فيه؟","الخرطي حچيج، وين اللي جذبت فيه؟"],
    [/^(?:متكبره|خقاقه)$/,5,"مو خقّاقة، بس مو عاجبتك ثقتي بنفسي.","مو خقّاقة، بس مو عاجبتج ثقتي بنفسي."],
    [/^دلوعه$/,5,"إي أتدلّع، إنت شكو؟","إي أتدلّع، إنتي شكو؟"],
    [/^(?:دمج ثقيل|سامجه?)$/,5,"إي من زين خفّة دمك!","إي من زين خفّة دمج!"],
    [/^فاشله$/,5,"فاشلة؟ وين الدليل؟"],
    [/^(?:انقلعي?|تقلعي?|اذلفي?)$/,10,neutral?"أنا أنقلع؟ الباب هناك!":"إنت اللي انقلع، أنا قاعدة هني!","إنتي اللي انقلعي، أنا قاعدة هني!"],
    [/^(?:جب|انطمي|ا?سكتي|اخرسي)$/,15,"شكو أسكت؟ جب إنت!","شكو أسكت؟ جبّي إنتي!"],
    [/^(?:حيوانه|كلبه?)$/,15,"من زين تربيتك عاد، عيب هالحچي!","من زين تربيتج عاد، عيب هالحچي!"],
    [/^(?:قليله ادب|طقي راسج)$/,15,"قليل الأدب إنت، استح على ويهك!","قليلة الأدب إنتي، استحي على ويهج!"],
    [/^كلي تبن$/,15,"خلّه لك، بالعافية.","خلّيه لج، بالعافية."],
    [/^(?:وصخه|وسخه|قذره|قحبه|شرموطه)$/,30,"الوصخ هالحچي، خلاص عاد!"],
    [/^(?:العن|يلعن|لعنه الله علي|تب[ا]? ل|كس) *(?:ام[جك]|ابو[جك]|اهل[جك]|اصل[جك]|شرف[جك]|مطير|قبيلتج|عرضج)$|^(?:اهلج|اصلج|مطير|قبيلتج|امج) (?:وصخين|وصخ|وصخه|زباله|كلاب|قذرين|قذر|قذره)$/,30,"حدّك عاد! الأهل والأصل ما أرضى عليهم.","حدّج عاد! الأهل والأصل ما أرضى عليهم."]
  ];
  if(origin && !/^(حماره|غبيه|هبله|خبله|سخيفه|تافهه)$/.test(word))return null;
  const rule=rules.find(([pattern])=>pattern.test(word));
  if(!rule)return null;
  const [,base,male,female]=rule;
  if(playful&&(base<15||/^ا?سكتي$/.test(word))){
    if(origin)return reply("مطيرية، والسبّة شكو؟");
    if(/خبله|مفهيه/.test(word))return reply(f?"حدّج عاد 😂":"حدّك عاد 😂");
    return null;
  }
  if(!base)return reply(f&&female?female:male);
  const previous=Number(state.level78)||0;
  const minutes=Math.max(base,previous>=15?30:previous?15:0);
  const duration=({5:"٥ دقايق",10:"١٠ دقايق",15:"١٥ دقيقة",30:"٣٠ دقيقة"})[minutes];
  let line=f&&female?female:male;
  if(origin)line=word==="حماره"?"مطيرية، والحمارة شكو؟":"مطيرية، والسبّة شحقّه؟";
  if(previous)line=(word===last?"نفس الكلمة مرّة ثانية؟ ":"ردّينا على الغلط؟ ")+line;
  state.strike_count=(Number(state.strike_count)||0)+1;
  state.last_insult=word;state.status="grudge_active";state.level78=minutes;
  state.until=now+minutes*60000;
  return {reply:line+" تايم أوت "+duration+".",angry:true,minutes};
}
  const profile=document.createElement("details");
  profile.id="bellaPersonal50";
  profile.innerHTML=`<summary>شخصية بيلا ومناسباتي</summary>
  <p data-member role="status">نتحقّق من باقتك…</p>
  <p>مع Plus تقدر تختار طبع بيلا بالسوالف. التفعيل يدوي من المالك، بدون تجديد تلقائي.</p>
  <label>طبع بيلا · Plus<select data-tone disabled><option value="">تلقائي</option><option value="soft">هادية وتسمعني</option><option value="fun">مرحة وتحب الطقطقة</option><option value="direct">صريحة ومباشرة</option></select></label>
  <p>اختيارك ينحفظ على هالجهاز ويشتغل بسياق الرد المعتاد.</p>
  <label><input type="checkbox" data-temper checked> زعل بيلا · توقف السوالف من ٥ إلى ٣٠ دقيقة حسب الغلط وتكراره. عدد المرّات وآخر كلمة ينحفظون محلياً. إطفاء الخيار يمسحهم.</label>
  <label><input type="checkbox" data-adapt> تذكّري أسلوبي واهتماماتي على هالجهاز</label>
  <p>مع تذكّر الأسلوب تقدر تقول «تذكري نكتتنا سالفة القهوة» أو «تذكري إني أحب البحر». تنحفظ آخر ٦ على هالجهاز وتدخل بسياق الرد المعتاد.</p>
  <label><input type="checkbox" data-follow> اسأليني عن المناسبة ثاني يوم. إذا فعّلت تذكّر الأسلوب، احفظي الاختبارات والعروض والمقابلات والمباريات اللي أقول إنّها باجر. إذا حدّدت يوم بالأسبوع، تأكدي مني قبل حفظ التاريخ.</label>
  <label><input type="checkbox" data-alerts> نبّهيني بإشعار عام إذا الشات مفتوح بالخلفية والمتصفح يسمح</label>
  <p>تقدر تطفي الزعل بأي وقت. التفضيلات والمناسبات محلية لهالحساب أو لزائر المتصفح. بيانات الزائر مشتركة على الجهاز.</p>
  <label>مناسبة تبيني أتذكرها<input data-event maxlength="65" placeholder="مثال اختبار الدوائر"></label>
  <input data-date type="date" aria-label="تاريخ المناسبة"><button data-add>حفظ المناسبة</button>
  <details><summary>الأشخاص والأهداف والذكريات</summary>
  <p>احفظ بس اللي تبي بيلا تستخدمه بالسياق المعتاد. تنحفظ هالذكريات على هالجهاز لحسابك، وتنرسل التفاصيل المرتبطة بسؤالك مع الطلب. تقدر تعدلها أو تحذفها، وخلّ التاريخ فاضي إذا تبيها دائمة.</p>
  <select data-kind71 aria-label="نوع الذكرى"><option>شخص</option><option>مشروع</option><option>هدف</option><option>تفضيل</option></select>
  <input data-name71 maxlength="34" placeholder="الاسم أو العنوان">
  <input data-tag75 maxlength="20" aria-label="علامة تمييز" placeholder="للتمييز بين اسمين، مثل الجامعة أو الدوام">
  <input data-desc71 maxlength="96" placeholder="مثال · عيسى رفيجي بالجامعة">
  <label>احتفظي بالذكرى لغاية<input type="date" data-until71></label>
  <button data-save71>حفظ أو تحديث بالاسم وعلامة التمييز</button>
  <p data-info71 role="status"></p></details>
  <details><summary>قاموسي الكويتي</summary>
  <p>تفضيلاتك على هالجهاز. تنرسل مع السياق المعتاد فقط. على جهاز مشترك، قاموس الزائر مشترك.</p>
  <label>بدل<input data-old73 maxlength="24" placeholder="اخرسي"></label>
  <label>قولي<input data-new73 maxlength="24" placeholder="سكتي"></label>
  <button data-set73>احفظي الكلمة</button><div data-words73></div></details>
  <details><summary>شنو راح تتذكّرين؟</summary><p>معاينة التفضيلات والذكريات المحلية المرتبطة بالنص في خانة الكتابة. السجل والذاكرة السحابية منفصلين.</p><button data-check73>معاينة</button><p data-preview73></p></details>
  <details><summary>أسلوبي وقواعدي</summary>
  <label>الرد بالسوالف<select data-chat74><option value="">تلقائي</option><option value="short">قصير</option><option value="deep">تفصيلي</option></select></label>
  <label>الرد بالدراسة<select data-study74><option value="">تلقائي</option><option value="short">قصير</option><option value="deep">تفصيلي</option></select></label>
  <label>الطقطقة<select data-joke74><option value="">حسب السالفة</option><option value="calm">بلا طقطقة</option><option value="play">إذا أنا بديت المزح</option></select></label>
  <label>موضوع ما تبي فيه طقطقة<input maxlength="40" data-limit74></label>
  <button data-rule74>اعتماد التفضيلات</button>
  <p>في السياق المعتاد بس. اختيار طول الرد من «أسلوب الرد» له الأولوية.</p></details>
  <details><summary>إدارة البيانات المحلية</summary><button data-export74>تنزيل الذكريات والتصحيحات والمناسبات</button>
  <button data-wipe74>مسح أمثلة المختبر والعادات</button><p>ملف التنزيل فيه بيانات شخصية. خزّنه بمكان خاص.</p></details>
  <label>تصحيح تبيني أتذكره<input data-note maxlength="100" placeholder="مثلاً ناديني فيصل"></label>
  <button data-remember>حفظ التصحيح</button><div data-list></div>
  <button data-forget>مسح التفضيلات والذكريات والمناسبات المحلية</button><p role="status" data-notice></p>`;
  dialog.querySelector("section").append(profile);
  const field=s=>profile.querySelector("[data-"+s+"]");
  function calendar73(item,now){
    const iso=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    const date=new Date(item.date+"T00:00:00Z");
    if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==item.date)return "";
    const name=item.name.replace(/\\/g,"\\\\").replace(/[\r\n]+/g," ").replace(/[,;]/g,"\\$&");
    const stamp=iso(now);
    return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Bella//Dates//AR","BEGIN:VEVENT","UID:"+stamp+"-"+date.getTime()+"@bella.local","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+iso(date).slice(0,8),"DTEND;VALUE=DATE:"+iso(new Date(+date+86400000)).slice(0,8),"SUMMARY:"+name,"END:VEVENT","END:VCALENDAR",""].join("\r\n");
  }
  const badge=document.createElement("div");badge.id="bellaPause50";badge.hidden=true;bar.before(badge);
  let remoteTemper=true, local={}, identity="";
  const day=()=>new Date(Date.now()+10800000).toISOString().slice(0,10);
  const tones=new Map([["soft","أسلوب مفضل: هادية، اسمعيني قبل ما تنصحيني"],["fun","أسلوب مفضل: مرحة ونغزات خفيفة إذا الجو يسمح"],["direct","أسلوب مفضل: صريحة ومباشرة من غير مجاملة"]]);
  let membership=null,requestNo=0;
  function plusActive(member,today){
    return member?.plan==="Plus" && typeof member.expires==="string" && /^\d{4}-\d\d-\d\d$/.test(member.expires) && member.expires>=today;
  }
  function showPlan(s){
    const active=plusActive(membership,day());
    field("member").textContent=active?"Plus · سارية لغاية "+membership.expires+" بتوقيت الكويت":membership===null?"نتحقّق من باقتك…":membership===false?"تعذّر التحقق من الباقة":"الباقة المجانية";
    if(active&&Date.parse(membership.expires)-Date.parse(day())<=3)field("member").textContent+=" · باقي ٣ أيام أو أقل، بدون تجديد تلقائي";
    field("tone").disabled=!active;
    field("tone").value=active&&tones.has(s.tone)?s.tone:"";
  }
  field("tone").onchange=()=>{
    const s=state();if(!s||!plusActive(membership,day()))return;
    s.tone=field("tone").value;save50();
  };
  function pair73(from,to){
    const valid=x=>typeof x==="string"&&/^[\p{L}\p{M} ]{1,24}$/u.test(x)&&/\p{L}/u.test(x);
    return valid(from)&&valid(to)&&norm(from)!==norm(to);
  }
  function update73(s,from,to){
    if(!pair73(from,to))return false;
    const rest=s.words73.filter(x=>norm(x.from)!==norm(from));
    if(rest.length>=12||rest.some(x=>norm(x.to)===norm(from)||norm(x.from)===norm(to)))return false;
    s.words73=[{from,to},...rest];return true;
  }
  function state(){
    const scope=window.BellaContext?.personalScope?.();
    if(!scope)return null;
    if(identity!==scope){
      identity=scope;local={};membership=null;requestNo++;
      try{local=JSON.parse(localStorage.getItem("bella50:"+scope)||"{}")||{};}catch{}
      if(!Array.isArray(local.events))local.events=[];
      if(!Array.isArray(local.notes))local.notes=[];
      if(!Array.isArray(local.shared))local.shared=[];
      local.words73=(Array.isArray(local.words73)?local.words73:[]).filter(x=>pair73(x?.from,x?.to)).slice(0,12);
      local.topics=local.topics||{};
    }
    const beforeCount=local.facts?.length;
    local.facts=(Array.isArray(local.facts)?local.facts:[]).filter(x=>x&&typeof x.name==="string"&&typeof x.desc==="string"&&(!x.until||x.until>=day())).slice(0,24);
    if(beforeCount>local.facts.length)save50();
    return local;
  }
  function save50(){
    if(!identity || window.BellaContext?.personalScope?.()!==identity)return false;
    try{localStorage.setItem("bella50:"+identity,JSON.stringify(local));return true;}
    catch{field("notice").textContent="الحفظ المحلي غير متاح، التغييرات لهالصفحة فقط.";}
  }
  field("save71").onclick=()=>{
    const s=state();if(!s)return;
    const kind=field("kind71").value,name=field("name71").value.trim(),desc=field("desc71").value.trim(),until=field("until71").value;
    if(!name||!desc||(until&&until<day())){field("info71").textContent="أكمل البيانات وراجع التاريخ";return;}
    const tag=field("tag75").value.trim();
    const same=s.facts.filter(x=>x.kind===kind&&key75(x.name)===key75(name));
    if(tag&&same.some(x=>!x.tag)){
      field("info71").textContent="عدّل الذكرى القديمة وحط لها علامة تمييز أول عشان نفرّق بينهم.";return;
    }
    if(!key75(name)||(tag&&!key75(tag))||(!tag&&same.length&&!same.some(x=>!x.tag))){
      field("info71").textContent="تأكّد من الاسم وحط علامة تميّزه عن الباجي.";return;
    }
    const rest=s.facts.filter(x=>!same.includes(x)||key75(x.tag)!==key75(tag));
    if(rest.length>=24){field("info71").textContent="الحد ٢٤ ذكرى. احذف وحدة قبل الإضافة.";return;}
    const prior=s.facts.find(x=>!rest.includes(x));
    s.facts=[{...prior,kind,name,tag,desc,until},...rest];
    const saved=save50();
    for(const k of ["name71","tag75","desc71","until71"])field(k).value="";
    field("info71").textContent=saved?"انحفظت الذكرى":"التغيير لهالصفحة بس.";show50();
  };
  field("check73").onclick=()=>{field("preview73").textContent=settings().scope!=="auto"?"السياق الحالي ما يستخدمها.":context50(input.value,previewHistory76()).slice(0,40).join("\n")||"ماكو تفضيلات أو ذكريات مرتبطة.";};
  field("set73").onclick=()=>{
    const s=state();if(!s)return;
    const from=field("old73").value.trim(),to=field("new73").value.trim();
    if(!update73(s,from,to)){field("notice").textContent="اكتب عبارتين مختلفتين بالحروف، بدون تعارض مع بديل سابق. الحد ١٢ تصحيح.";return;}
    field("old73").value=field("new73").value="";save50();show50();
  };
  function study74(message,task){
    return ["quiz","teach","cards","interview","english","tutor","student","course","slides","panel","trace","paper","logic"].includes(task)||/اختبار|محاضرة|امتحان|مذاكر|واجب|جامع[هة]|دكتور|اشرح|معادلة|محاضره/.test(message);
  }
  function choose74(s,message,task){
    const key=study74(message,task)?"study74":"chat74";
    return ["short","deep"].includes(s[key])?s[key]:s.adapt?s.detail:undefined;
  }
  function joke74(s,message){
    if(s.joke74==="calm"||(s.limit74&&norm(message).includes(norm(s.limit74))))return "calm";
    return s.joke74==="play"?"play":"";
  }
  field("rule74").closest("details").ontoggle=()=>{const s=state();if(s)for(const k of ["chat74","study74","joke74","limit74"])field(k).value=s[k]||"";};
  field("rule74").onclick=()=>{
    const s=state();if(!s)return;
    for(const k of ["chat74","study74","joke74","limit74"])s[k]=field(k).value.trim();
    if(save50())field("notice").textContent="حفظت تفضيلاتك على هالجهاز.";
  };
  field("wipe74").onclick=()=>{
    const id=window.BellaContext?.personalScope?.();if(!id||!confirm("مسح أمثلة التعلّم والعادات على هالجهاز؟"))return;
    try{for(const k of ["lessons","habits"])localStorage.removeItem("bella74:"+k+":"+id);field("notice").textContent="انمسحت أمثلة المختبر والعادات.";}catch{field("notice").textContent="تعذّر المسح.";}
  };
  field("export74").onclick=()=>{
    const s=state();if(!s||!confirm("تنزيل نسخة خاصة من التفضيلات والذكريات المحلية؟"))return;
    const link=document.createElement("a");
    const data={memories:s.facts,events:s.events,corrections:s.notes,dictionary:s.words73,shared:s.shared};
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));link.download="Bella-memory.json";
    dialog.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  };
  function show50(){
    const s=state();if(!s)return;
    showPlan(s);
    for(const k of ["chat74","study74","joke74","limit74"])if(!field(k).closest("details").open)field(k).value=s[k]||"";
    field("preview73").textContent="";
    const words=field("words73");words.replaceChildren();
    for(const pair of s.words73){
      const row=write(words,"بدل «"+pair.from+"» قولي «"+pair.to+"»");
      button(row,"تعديل",()=>{field("old73").value=pair.from;field("new73").value=pair.to;});
      button(row,"حذف",()=>{if(state()===s){s.words73=s.words73.filter(x=>x!==pair);save50();show50();}});
    }
    field("temper").checked=s.temper!==false && remoteTemper;
    field("temper").disabled=!remoteTemper;
    field("adapt").checked=!!s.adapt;
    field("follow").checked=!!s.follow;
    field("alerts").disabled=!s.follow;
    field("alerts").checked=!!s.alerts;
    const list=field("list");list.replaceChildren();
    for(const fact of s.facts){
      const row=document.createElement("article");list.append(row);
      write(row,fact.kind+" · "+fact.name+(fact.tag?" ("+fact.tag+")":"")+(fact.muted75?" · موقوفة":"")+" — "+fact.desc+(fact.until?" · لغاية "+fact.until:""));
      if(fact.kind==="هدف"){
        const meter=document.createElement("progress");
        meter.max=100;meter.value=fact.progress||0;meter.setAttribute("aria-label","تقدّم الهدف");row.append(meter);
        write(row,"التقدم "+meter.value+"٪"+(fact.step?" · الخطوة الجاية «"+fact.step+"»":""));
        button(row,"تحديث التقدم",()=>{
          if(state()!==s)return;
          const value=prompt("كم بالمية أنجزت؟",String(meter.value))?.trim().replace(/[٠-٩]/g,x=>"٠١٢٣٤٥٦٧٨٩".indexOf(x));
          if(!value||!/^\d{1,3}$/.test(value)||+value>100)return;
          const step=+value===100?"":prompt("شنو خطوتك الجاية؟",fact.step||"")?.trim();
          if(step===undefined||state()!==s)return;
          Object.assign(fact,{progress:+value,step:step.slice(0,70)});save50();show50();
        });
      }
      button(row,fact.muted75?"فعّلي الذكرى":"وقّفي استخدام هالذكرى",()=>{
        if(state()!==s)return;
        fact.muted75=!fact.muted75;save50();show50();
      });
      const origin=origins73.get(fact);
      if(fact.created)write(row,"من رسالة بتاريخ "+fact.created);
      if(origin?.isConnected)button(row,"عرض الرسالة الأصلية",()=>{dialog.close();origin.scrollIntoView({block:"center"});});
      button(row,"تعديل",()=>{
        if(state()!==s)return;
        const desc=prompt("تعديل "+fact.name,fact.desc)?.trim();
        if(!desc||desc.length>96)return;
        const until=prompt("آخر يوم YYYY-MM-DD أو اتركه فاضي",fact.until||"");
        if(until===null)return;
        if(until&&(!/^\d{4}-\d\d-\d\d$/.test(until)||until<day()||!Number.isFinite(Date.parse(until))||new Date(until).toISOString().slice(0,10)!==until)){field("notice").textContent="تأكّد من صحة التاريخ.";return;}
        const tag=prompt("علامة التمييز، مثل الجامعة أو الدوام",fact.tag||"")?.trim();
        if(tag===undefined||state()!==s)return;
        if(tag.length>20||(!tag&&s.facts.some(x=>x!==fact&&x.kind===fact.kind&&key75(x.name)===key75(fact.name)))||(tag&&!key75(tag))||s.facts.some(x=>x!==fact&&x.kind===fact.kind&&key75(x.name)===key75(fact.name)&&key75(x.tag)===key75(tag))){
          field("notice").textContent="اختَر علامة مختلفة بحد أقصى ٢٠ حرف.";return;
        }
        Object.assign(fact,{desc,until,tag});save50();show50();
      });
      button(row,"حذف",()=>{if(state()!==s)return;s.facts=s.facts.filter(x=>x!==fact);save50();show50();});
    }
    if(s.feedback){
      write(list,"أسلوب تعلمته من تقييمك · "+s.feedback);
      button(list,"نسيان التقييم",()=>{delete s.feedback;delete s.detail;save50();show50();});
    }
    for(const kind of ["events","notes","shared"]){
      s[kind].forEach((item,i)=>{
        const row=document.createElement("article");list.append(row);
        write(row,kind==="events"?item.date+" · "+item.name:item);
        if(kind==="events"){
          button(row,"غيّر الموعد",()=>{
            const date=prompt("التاريخ الجديد YYYY-MM-DD",item.date)?.trim();
            if(!date||s!==state())return;
            if(!/^\d{4}-\d\d-\d\d$/.test(date)||!calendar73({...item,date},new Date())){field("notice").textContent="راجع التاريخ.";return;}
            Object.assign(item,{date,asked:false,ping:false,auto:false});save50();show50();
          });
          button(row,"تنزيل للتقويم",()=>{
            if(s!==state())return;
            const data=calendar73(item,new Date());if(!data)return;
            const link=document.createElement("a");
            link.href=URL.createObjectURL(new Blob([data],{type:"text/calendar;charset=utf-8"}));link.download="Bella-"+item.date+".ics";
            dialog.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
          });
        }
        button(row,"حذف",()=>{s[kind].splice(i,1);save50();show50();});
      });
    }
    if(s.adapt)write(list,"اهتمامات متكررة · "+(interests(s).join("، ")||"ما تحددت للحين"));
  }
  function interests(s){return Object.keys(s.topics).filter(k=>s.topics[k]>=2).sort((a,b)=>s.topics[b]-s.topics[a]).slice(0,3);}
  function tick(){
    const s=state(); const left=Math.ceil(((s?.until||0)-Date.now())/1000);
    badge.hidden=!(left>0 && remoteTemper && s.temper!==false);
    if(!badge.hidden)badge.textContent="حالياً بيلا معصّبة · باقي "+Math.floor(left/60)+":"+String(left%60).padStart(2,"0")+" · للطوارئ اكتب «طارئ» مع طلبك";
  }
  function resetTemper78(s){
    for(const key of ["until","strike_count","last_insult","status","level78","lastRetort","hits","jokedAt"])delete s[key];
  }
  field("temper").onchange=()=>{const s=state();if(!s)return;s.temper=field("temper").checked;resetTemper78(s);save50();tick();};
  field("adapt").onchange=()=>{const s=state();if(!s)return;s.adapt=field("adapt").checked;if(!s.adapt){s.topics={};s.shared=[];delete s.feedback;s.events=s.events.filter(e=>!e.auto);delete s.detail;}save50();show50();};
  field("add").onclick=()=>{
    const s=state(),name=field("event").value.trim(),date=field("date").value;
    if(!s||!date||!name||s.events.length>=12||s.events.some(e=>e.name===name&&e.date===date)){field("notice").textContent="تأكد من الاسم والتاريخ وعدم تكرار المناسبة. الحد ١٢ مناسبة.";return;}
    s.events.push({name,date});s.events.sort((a,b)=>a.date.localeCompare(b.date));
    field("event").value=field("date").value="";field("notice").textContent="";save50();show50();
  };
  field("remember").onclick=()=>{
    const s=state(),note=field("note").value.trim();if(!s||!note)return;
    s.notes=[...new Set([note,...s.notes])].slice(0,6);field("note").value="";save50();show50();
  };
  function forget(){const account=state();if(account)resetTemper78(account);tick();pin.hidden=true;pin.replaceChildren();savedDraft73.length=0;undo73.hidden=true;const s=state();if(!s)return;for(const k of ["chat74","study74","joke74","limit74"])delete s[k];s.words73=[];s.events=[];s.notes=[];s.topics={};s.adapt=s.follow=s.alerts=false;s.shared=[];s.facts=[];delete s.feedback;delete s.tone;delete s.lastFollow;delete s.detail;save50();show50();}
  field("forget").onclick=forget;
  profile.ontoggle=()=>{if(profile.open){show50();pulse();}};
  bar.children[0].addEventListener("click",show50);
  window.addEventListener("storage",e=>{if(e.key==="bella50:"+identity){identity="";tick();show50();}});

  function remember60(s,text) {
    const match=text.trim().match(/^(?:تذكري|احفظي|خلي ببالج)\s+(نكتتنا|موقفنا|اني احب|إني أحب|احب|أحب|ما احب|ما أحب|اكره|أكره)\s+(.{1,90})$/u);
    if(match && !/https?:|@|\d{6}|كلمة مرور|باسورد|رقم سري/.test(text)){
      const note=match[1]+" "+match[2];
      s.shared=[note,...s.shared.filter(x=>x!==note)].slice(0,6);
      field("notice").textContent="حفظت التفضيل أو الموقف على هالجهاز.";
    }
    const timed=text.normalize("NFC").trim().match(/^(?:عندي|علي)\s+(اختبار|امتحان|برزنتيشن|مقابل[هة]|مبارا[هة])(?:\s+([\p{L}0-9٠-٩ ]{1,30}?))?\s+(?:يوم )?(ال[أا]حد|ال[إا]ثنين|الثلاثاء|ال[أا]ربعاء|الخميس|الجمع[هة]|السبت)[.!]?$/u);
    if(s.follow&&timed&&s.events.length<12&&!/الغ|تاجل|تأجل|مو |ما |يمكن|او |أو /.test(text)){
      const now=new Date(Date.now()+10800000);
      const index=["الاحد","الاثنين","الثلاثاء","الاربعاء","الخميس","الجمعه","السبت"].indexOf(timed[3].replace(/[أإ]/g,"ا").replace(/ة/g,"ه"));
      const delta=(index-now.getUTCDay()+7)%7;
      const date=new Date(+now+delta*86400000).toISOString().slice(0,10);
      const name=[timed[1],timed[2]].filter(Boolean).join(" ").replace(/ يوم$/,"");
      if(!s.events.some(e=>e.name===name&&e.date===date)&&confirm("أضيف «"+name+"» لمناسباتك المحلية بتاريخ "+date+" بتوقيت الكويت؟"))s.events.push({name,date,auto:true});
    }
    if(!s.follow||timed||s.events.length>=12)return;
    const line=text.trim().replace(/\s+/g," ").replace(/[!.]+$/,"");
    const body=line.match(/^(?:عندي|علي) (.+)$/u)?.[1];
    if(!body)return;
    const when=["بعد باجر","عقب باجر","بعد بكرة","بعد بكره","باجر","بكره","بكرة","اليوم"]
      .find(value=>body.startsWith(value+" ")||body.endsWith(" "+value));
    if(!when)return;
    const name=body.startsWith(when+" ")?body.slice(when.length+1):body.slice(0,-when.length-1);
    if(!/^(?:اختبار|امتحان|برزنتيشن|مقابل[هة]|مبارا[هة])(?: [\p{L}0-9٠-٩ ]{1,32})?$/u.test(name))return;
    if(/(?:^| )(?:اليوم|باجر|بكره|بكرة|بعد|عقب|يمكن|مو|او|أو|ما|ولا|بس|اذا|إذا|والا|و|ولا|تأجل|تاجل|انلغى|الغى|ملغي|انلغت|الغي|أُلغي|تكنسل|كنسلوه|و(?:اختبار|امتحان|مقابلة|مباراة))(?: |$)/.test(name))return;
    const offset=when==="اليوم"?0:when.includes(" ")?2:1;
    const date=new Date(Date.now()+10800000+offset*86400000).toISOString().slice(0,10);
    const eventKey=v=>v.toLowerCase().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/\s/g,"");
    if(s.events.some(e=>e.date===date&&eventKey(e.name)===eventKey(name)))return;
    if(typeof confirm==="function"&&!confirm("أضيف «"+name+"» لمناسباتك المحلية بتاريخ "+date+" بتوقيت الكويت؟"))return;
    s.events.push({name,date,auto:true});
  }
  const chat=document.getElementById("win");
  function followUp60(){
    const s=state();
    if(document.querySelector?.("#lab73[open]"))return;
    if(!s?.follow || settings().scope!=="auto" || s.until>Date.now() || s.lastFollow===day() ||
      input.value.trim() || dialog.open || document.querySelector(".send:disabled") || !chat?.classList.contains("active"))return;
    const yesterday=new Date(Date.now()+10800000-86400000).toISOString().slice(0,10);
    const e=s.events.find(e=>e.date===yesterday && !e.asked);
    if(!e || typeof window.addMsg!=="function")return;
    if(document.hidden){
      if(s.alerts && window.Notification?.permission==="granted" && !e.ping){
        try {
          new Notification("بيلا",{body:"عندي سؤال عن أمس، إذا ودك نسولف",tag:"bella-follow"});
          e.ping=true;save50();
        }catch{}
      }
      return;
    }
    if(window.BellaVoice?.calling)return;
    e.asked=true;s.lastFollow=day();save50();
    window.addMsg("بشّرني، شصار بخصوص «"+e.name+"» أمس؟","bot");
  }
  field("follow").onchange=()=>{
    const s=state();if(!s)return;
    s.follow=field("follow").checked;
    if(!s.follow){s.alerts=false;s.events=s.events.filter(e=>!e.auto);}
    save50();show50();
  };
  field("alerts").onchange=async()=>{
    const s=state();if(!s?.follow)return;
    const want=field("alerts").checked;
    let allowed=false;
    try{allowed=want && await Notification.requestPermission()==="granted";}catch{}
    if(s!==state() || !s.follow)return;
    s.alerts=allowed;
    if(want&&!allowed)field("notice").textContent="الإشعارات مو متاحة، المتابعة بتكون داخل الشات.";
    save50();show50();
  };
  if(chat)new MutationObserver(()=>setTimeout(followUp60,350)).observe(chat,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("visibilitychange",followUp60);
  setInterval(followUp60,60000);
  // Match only standalone turns. Leave quotes, tasks and mixed topics to chat.
  function direct77(message,previous="",calm=false,preference={},answer=""){
    if(preference.dialect && !["auto","kuwaiti"].includes(preference.dialect))return null;
    if(/[«»"“”\n]/u.test(message))return null;
    const norm77=x=>String(x||"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/چ/g,"ج")
      .replace(/[ً-ْـ]/g,"").replace(/[؟?!.,،]+/g," ").replace(/\s+/g," ").trim().replace(/^(?:يا )?بيلا /,"");
    const t=norm77(message),last=norm77(previous);
    const f=preference.address==="female";
    const said=reply=>({reply,angry:false});
    const origin=/^(?:شصلج|شاصلج|شنو اصلج|من اي قبيله|شقبيلتج|وش اصلج)(?: يا ?(حماره|غبيه))?$/;
    const asked=t.match(origin);
    if(asked){
      if(!asked[1]||calm)return said("مطيرية");
      return {reply:asked[1]==="حماره"?"مطيرية، والحمارة شكو؟":"مطيرية، والغبية شحقّه؟",angry:true};
    }
    if(/^(?:اسمعي )?(?:انتي? )?غبيه ولا(?: شنو)?$/.test(t)){
      if(origin.test(last))return said(/مطيريه/.test(norm77(answer))?"قلت مطيرية، شنو الغلط؟":"إي فهمت السؤال غلط، أنا مطيرية.");
      if(last)return null;
      return said(calm?"شنو اللي فهمته غلط؟":"خير؟ شنو قلت أنا؟");
    }
    if(/^(?:جم|كم) عمرج$/.test(t))return said("٢٦ سنة");
    if(/^(وين ساكنه|من اي منطقه|شمنطقتج)$/.test(t))return said("صباح الناصر");
    if(/^(شسيارتج|شنو سيارتج|شنو تسوقين)$/.test(t))return said("جيب لكزس ٢٠٢٥");
    if(/^(?:انتي )?(?:مطيريه )?(?:من اي فخذ|من اي المطران|شنو فخذج|من اي مطير)$/.test(t))return said("مطيرية وكافي عاد");
    if(/^(?:جم رقم لوحتج|شنو رقم لوحتج|جم رقم لوحه سيارتج)$/.test(t))return said(calm?"هذي خاصة فيني.":f?"ليش، بتدفعين القسط؟":"ليش، بتدفع القسط؟");
    if(/^(?:وين بصباح الناصر بالضبط|اي قطعه بصباح الناصر|شنو رقم بيتج|وين بيتج بالضبط)$/.test(t) ||
       (t==="اي قطعه" && /^(وين ساكنه|من اي منطقه|شمنطقتج)$/.test(last)))return said(calm?"المنطقة وبس.":"خلاص عاد، ما صارت تحقيق!");
    if(/^(سلام عليكم|السلام عليكم)$/.test(t))return said("وعليكم السلام، هلا والله");
    if(/^(?:هلا+|مرحبا|قوه|هلا والله)(?: بيلا)?$/.test(t))return said(t==="قوه"?(f?"الله يقوّيج":"الله يقوّيك"):"هلا والله");
    if(/^(?:انتي )?وايد تونسين$/.test(t))return said(f?"يا حلاتج، ما عليج زود 🤍":preference.address==="male"?"يا حلاتك، ما عليك زود 🤍":"فديت هالحچي 🤍");
    return null;
  }
  function observe50(text){
    const s=state();if(!s)return null;
    if(window.BellaFiles71?.pending||settings().task!=="auto")return null;
    if(/^(?:انسي? كل شي[ء]?|امسحي? (?:ذاكرتج|الذاكر[هة]))[.!؟]*$/.test(norm(text).trim()))forget();
    const correction=text.trim().match(/^لا تقولين(?: لي)?\s+([\p{L}\p{M} ]{1,24}?)[،, ]+\s*قولي\s+([\p{L}\p{M} ]{1,24})[.!]?$/u);
    if(correction&&!window.BellaFiles71?.pending&&settings().scope==="auto"&&pair73(correction[1],correction[2])&&confirm("أحفظ «"+correction[2]+"» بدل «"+correction[1]+"» في قاموسك المحلي وأرسل التفضيل مع طلبات السياق المعتاد؟")){
      if(!update73(s,correction[1],correction[2]))return {reply:"راجِع قاموسي الكويتي، إمّا فيه تعارض أو وصلنا حد ١٢ تصحيح."};
      if(!save50())return {reply:"التصحيح متاح لهالصفحة بس، تعذّر الحفظ على الجهاز."};return {reply:"تم، بفضّل «"+correction[2]+"» بدل «"+correction[1]+"» في سوالفنا على هالجهاز."};
    }
    const calm=settings().scope==="auto"&&joke74(s,text)==="calm";
    const prefs=window.BellaUI?.getSettings?.()||{};
    const prior=settings().scope==="single"?[]:previewHistory76();
    const last=prior.filter(row=>row.role==="user").at(-1)?.content;
    const answer=prior.at(-1)?.role==="assistant"?prior.at(-1).content:"";
    const result=react50(s,text,Date.now(),remoteTemper&&s.temper!==false&&(!calm||s.until>Date.now()),prefs.address)
      || direct77(text,last,calm||/لا تطقطق|لا تمزحين|بدون مزح/.test(last||""),prefs,answer);
    if(!result && s.adapt && settings().scope==="auto"){
      remember60(s,text);
      for(const [name,re] of [["الدراسة",/اختبار|محاضره|دكتور|درس|جامعه/],["الكهرباء",/دائره|فولت|اوم|مقاومه|هندسه/],["الألعاب",/لعبه|ماين كرافت|روبلكس|قيم/],["السيارات",/سياره|كامري|لكزس/],["البرمجة",/برمجه|كود|تطبيق|github/],["الإنجليزي",/انجليزي|انقليزي|ترجم/]]){
        if(re.test(norm(text)))s.topics[name]=Math.min(50,(s.topics[name]||0)+1);
      }
      if(/لا تختصر|بالتفصيل|بالتفاصيل|فصل لي/.test(text))s.detail="deep";
      else if(/اختصر|باختصار|مختصر/.test(text))s.detail="short";
    }
    if(result?.reply&&settings().scope==="auto"&&!(s.until>Date.now())){
      const pairs=new Map(s.words73.map(x=>[norm(x.from),x.to]));
      result.reply=result.reply.replace(/[\p{L}\p{M}]+/gu,word=>pairs.get(norm(word))||word);
    }
    save50();tick();return result;
  }
  function previewHistory76(){
    if(settings().task!=="auto"||window.BellaFiles71?.pending)return [];
    return [...box.querySelectorAll(".m")].slice(-2).map(node=>({
      role:node.classList.contains("user")?"user":"assistant",content:messageBody71(node)
    }));
  }
  function pickFacts71(facts,message,history=[]){
    const chosen=followName76(facts,message,history);
    if(chosen)return pickFacts71([chosen],chosen.name);
    const text=" "+key75(message)+" ";
    const has=key=>key&&text.includes(" "+key+" ");
    const matches=[],groups=new Map();
    for(const fact of facts){
      const key=fact.kind+":"+key75(fact.name);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(fact);
    }
    for(const group of groups.values()){
      const first=group[0],exact=has(key75(first.name));
      if(!exact&&(first.kind==="شخص"||group.length>1))continue;
      let fact=first;
      if(group.length>1){
        const tagged=group.filter(x=>has(key75(x.name+" "+(x.tag||"")))&&x.tag);
        if(tagged.length!==1){
          const labels=group.filter(x=>!x.muted75).map(x=>x.tag||"بدون علامة");
          if(labels.length>1)matches.push({score:30,line:"اسم مكرر: "+first.name+" · "+labels.join(" أو ")});
          continue;
        }
        fact=tagged[0];
      }
      if(fact.muted75)continue;
      const words=new Set(key75(fact.desc).split(" "));
      const score=exact?20:[...words].filter(w=>w.length>=4&&has(w)&&!["عندي","عشان","شلون","اليوم","احب","ابي","اللي","والله","عليك","شنو","تذكرين"].includes(w)).length;
      if(!score)continue;
      const progress=fact.kind==="هدف"&&Number.isFinite(fact.progress)?fact.progress+"٪ "+(fact.step?"الخطوة الجاية "+fact.step+" · ":""):"";
      matches.push({score,line:fact.kind+" · "+fact.name+(fact.tag?" ("+fact.tag+")":"")+" — "+progress+fact.desc});
    }
    return matches.sort((a,b)=>b.score-a.score).slice(0,4).map(x=>x.line);
  }
  function followName76(facts,message,history){
    const question=history.at(-1),prior=history.at(-2);
    if(question?.role!=="assistant"||prior?.role!=="user")return;
    const prompt=" "+key75(question.content)+" ";
    const clarifying=/(?: تقصد| قصدك | قصدج | اي واحد| اي وحده| اي شخص| منو )/.test(prompt);
    const answer=key75(message).replace(/^(?:لا |اي )?(?:اقصد |قصدي |اعني )?(?:مال |مالت |اللي في |اللي ب)?/,"");
    const previous=" "+key75(prior.content)+" ";
    const candidates=facts.filter(x=>x.kind==="شخص"&&!x.muted75&&x.tag&&previous.includes(" "+key75(x.name)+" ")&&prompt.includes(" "+key75(x.tag)+" "));
    const selected=candidates.filter(x=>key75(x.tag)===answer);
    if(selected.length!==1)return;
    const name=key75(selected[0].name);
    if(!clarifying&&!(prompt.includes(" "+name+" ")&&/[؟?]/.test(question.content)))return;
    if(!candidates.some(x=>x!==selected[0]&&key75(x.name)===name))return;
    return selected[0];
  }
  function key75(value=""){
    return String(value).toLowerCase().replace(/[أإآ]/g,"ا").replace(/[ة]/g,"ه")
      .replace(/[\u064B-\u065Fـ]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
  }
  function context50(message="",history=[]){
    const s=state();if(!s)return [];
    const today=day(), tomorrow=new Date(Date.now()+10800000+86400000).toISOString().slice(0,10);
    const yesterday=new Date(Date.now()+10800000-86400000).toISOString().slice(0,10);
    return [...pickFacts71(s.facts,message,history),...s.words73.map(x=>"تفضيل لفظي: بدل «"+x.from+"» قولي «"+x.to+"»"),...(s.adapt&&s.feedback?["تفضيل من تقييم سابق: "+s.feedback]:[]),...(plusActive(membership,today)&&tones.has(s.tone)?[tones.get(s.tone)]:[]),...(s.adapt?s.shared.map(x=>"ذوق أو ذكرى مشتركة: "+x):[]),...s.notes.map(x=>"تصحيح مستخدم: "+x),...s.events.filter(x=>x.date>=yesterday&&x.date<=new Date(Date.now()+10800000+6*86400000).toISOString().slice(0,10)).map(x=>
      "مناسبة "+(x.date===today?"اليوم":x.date===tomorrow?"غداً":x.date===yesterday?"أمس":x.date)+" "+x.name),
      ...(s.adapt?interests(s).map(x=>"موضوع متكرر: "+x):[])];
  }
  window.BellaPersonal50=Object.freeze({observe:observe50,paused:()=>{tick();return !badge.hidden;}});
  setInterval(()=>{if(!badge.hidden)tick();},1000);
  async function pulse(){
    if(document.hidden||!state())return;
    tick();
    const current=state(),serial=++requestNo;
    try{
      const token=JSON.parse(localStorage.getItem("bella_account_session_v1")||"null")?.access_token;
      const res=await fetch("https://buxicnxkhaalwzjmbkgv.supabase.co/rest/v1/rpc/bella_pulse_v50",{method:"POST",headers:{apikey:"sb_publishable_vXo33zqOIgPh-oMP6fhtvg_FbLFM7tW","Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:"{}"});
      if(!res.ok)throw Error("membership");
      const data=await res.json();
      if(current!==state()||serial!==requestNo)return;
      membership=data.member||{};
      remoteTemper=data.temper!==false;
      tick();if(profile.open)show50();
    }catch{if(current===state()&&serial===requestNo){membership=false;showPlan(current);}}
  }
  window.addEventListener("load",pulse);document.addEventListener("visibilitychange",pulse);setInterval(pulse,50000);
  window.BellaWorkspace40 = {inTask:()=>settings().task!=="auto",prepare(body){
    const workspace=settings();
    if(workspace.scope==="auto" && !body.relationshipVector && window.BellaBrainV2?.relationshipSnapshot){
      const {stage,vector}=window.BellaBrainV2.relationshipSnapshot();
      body={...body,relationshipVector:{...vector,stage}};
    }
    if(workspace.scope==="auto"){
      const personal=context50(body.message,workspace.task==="auto"&&!body.attachment&&Array.isArray(body.history)?body.history:[]);
      if(personal.length)body={...body,personal50:personal};
      const s=state();
      if(s){
        const preferred=choose74(s,body.message,workspace.task);
        if(workspace.length==="auto"&&preferred)workspace.length=preferred;
        const humor=joke74(s,body.message);
        if(humor)workspace.joke=humor;
      }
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
