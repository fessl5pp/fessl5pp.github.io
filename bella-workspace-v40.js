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
      <label>شلون تبيني أساعدك؟<select name="task"><option value="auto">تلقائي</option><option value="teach">اشرح لي</option><option value="quiz">اختبرني</option><option value="translate">ترجم لي</option><option value="plan">رتّب لي خطة</option><option value="debug">حل مشكلة</option></select></label>
      <label>طول الرد<select name="length"><option value="auto">حسب السؤال</option><option value="short">مختصر</option><option value="deep">مفصل</option></select></label>
      <label>سياق الرد<select name="scope"><option value="auto">السياق المعتاد</option><option value="recent">آخر ٦ رسائل متاحة بلا استرجاع ذكريات</option><option value="single">الرسالة الحالية فقط بلا استرجاع ذكريات</option></select></label>
      <p>الخيارات تخص ردود الذكاء الاصطناعي بهالصفحة. تقليل السياق ما يمسح السجل ولا يوقف الحفظ. للاختبار المتتابع اختر سياق يشمل الرسائل السابقة.</p>
      <button data-reset>رجّع التلقائي</button><button data-done>تم</button>
    </section>
    <section><input type="search" aria-label="بحث في المحادثة" placeholder="دور على كلمة بالمحادثة"><p role="status"></p><div data-results></div></section>
    <section><p>اكتب كل بطاقة بسطر، وبين السؤال والجواب علامة |. البطاقات محلية وتروح إذا حدّثت الصفحة.</p>
      <textarea maxlength="16000" rows="5" aria-label="بطاقات المراجعة" placeholder="وحدة المقاومة | أوم&#10;وحدة القدرة | واط"></textarea>
      <button data-start>ابدأ المراجعة</button><p data-score role="status"></p><div data-card></div><button data-clear>مسح البطاقات</button>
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
  function find() {
    const term = norm(search.value.trim());
    results.replaceChildren();
    const hits = [...box.querySelectorAll(".m.user,.m.bot")].reverse().filter(x=>x.isConnected && x.innerText.trim() && x.innerText.trim()!=="يكتب..." && norm(x.innerText).includes(term));
    q("[role=status]").textContent = hits.length ? "النتائج " + hits.length + (hits.length>40 ? " · أحدث ٤٠" : "") : "ما لقيت رسائل";
    for (const hit of hits.slice(0,40)) {
      const row = document.createElement("article"), p=document.createElement("p");
      const content=hit.innerText.trim();
      p.textContent=(hit.classList.contains("user")?"أنت · ":"بيلا · ")+content.slice(0,180);
      row.append(p); results.append(row);
      button(row,"انتقل",()=>{dialog.close();hit.scrollIntoView({block:"center"});hit.animate([{outline:"2px solid #67e8f9"},{outline:"2px solid transparent"}],1200);});
      button(row,"اقتبس",()=>{
        const next="«"+content+"» "+input.value;
        if(next.length>4000){q("[role=status]").textContent="الاقتباس مع مسودتك أطول من ٤٠٠٠ حرف";return;}
        input.value=next; input.dispatchEvent(new Event("input",{bubbles:true}));dialog.close();input.focus();
      });
    }
  }
  search.oninput=find;
  dialog.onclose=()=>{search.value="";results.replaceChildren();};
  [...bar.children].forEach((b,i)=>b.onclick=()=>{
    q("strong").textContent=["أسلوب الرد", "بحث واقتباس","بطاقات المراجعة"][i];
    dialog.querySelectorAll("section").forEach((s,j)=>s.hidden=i!==j);
    dialog.showModal();
    if(i===1){find();search.focus();}
  });
  const source=q("textarea"), score=q("[data-score]"), card=q("[data-card]");
  let deck=[], total=0, attempts=0;
  function render(){
    card.replaceChildren();
    score.textContent="أتقنت "+(total-deck.length)+" من "+total+" · المحاولات "+attempts;
    if(!deck.length){score.textContent+=" · خلصت المراجعة!";source.hidden=q("[data-start]").hidden=false;return;}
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
    deck=rows;total=deck.length;attempts=0;source.hidden=q("[data-start]").hidden=true;render();
  };
  q("[data-clear]").onclick=()=>{deck=[];source.value=score.textContent="";card.replaceChildren();source.hidden=q("[data-start]").hidden=false;};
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