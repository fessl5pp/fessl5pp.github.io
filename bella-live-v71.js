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
  function bounds73(w,h,x,y,width,height){
    const left=Math.floor(w*x/100),top=Math.floor(h*y/100);
    return [left,top,Math.min(w-left,Math.max(1,Math.round(w*width/100))),Math.min(h-top,Math.max(1,Math.round(h*height/100)))];
  }
  const crop=document.createElement("button");crop.type="button";crop.hidden=true;crop.textContent="معاينة وقص";line.lastChild.before(crop);
  const editor=document.createElement("dialog");editor.id="crop73";editor.dir="rtl";editor.setAttribute("aria-label","تحديد جزء من الصورة");document.body.append(editor);
  editor.innerHTML='<b>حدّد الجزء اللي تبي ترسله</b><p>القص على جهازك. بعد الاعتماد تنرسل المنطقة المحددة فقط مع سؤالك.</p><div><img alt="معاينة المرفق"><i></i></div><section></section><p role="status"></p><button>اعتماد القص</button><button>إلغاء</button>';
  const img=editor.querySelector("img"),rect=editor.querySelector("i"),status=editor.querySelector('[role="status"]');
  const [apply,cancel]=editor.querySelectorAll("button");
  let target=null;
  function redraw(){
    const [x,y,w,h]=sliders;
    w.max=100-x.valueAsNumber;h.max=100-y.valueAsNumber;
    Object.assign(rect.style,{left:x.value+"%",top:y.value+"%",width:w.value+"%",height:h.value+"%"});
  }
  const sliders=["من اليسار","من فوق","العرض","الارتفاع"].map((name,i)=>{
    const el=document.createElement("label"),r=document.createElement("input");
    Object.assign(r,{type:"range",min:i<2?0:1,max:i<2?99:100,value:i<2?0:100,dir:"ltr"});
    el.append(name,r);editor.querySelector("section").append(el);r.oninput=redraw;return r;
  });
  crop.onclick=()=>{
    if(!file||scope()!==file.owner)return clear();
    target=file;status.textContent="";apply.disabled=true;
    sliders.forEach((r,i)=>{r.max=i<2?99:100;r.value=i<2?0:100;});redraw();
    img.onload=()=>{apply.disabled=false;};
    img.onerror=()=>{status.textContent="تعذّر عرض الصورة.";};
    img.src=file.data;editor.showModal();
  };
  editor.onclose=()=>{img.removeAttribute("src");target=null;};
  cancel.onclick=()=>editor.close();
  apply.onclick=()=>{
    if(!target||target!==file||scope()!==file.owner)return clear();
    try{
      const rect=bounds73(img.naturalWidth,img.naturalHeight,...sliders.map(r=>r.valueAsNumber));
      const scale=Math.min(1,1800/Math.max(rect[2],rect[3]));
      const c=document.createElement("canvas");
      c.width=Math.max(1,Math.round(rect[2]*scale));c.height=Math.max(1,Math.round(rect[3]*scale));
      const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);
      ctx.drawImage(img,...rect,0,0,c.width,c.height);
      const data=c.toDataURL("image/jpeg",0.9);
      if(data.length>2796200||!data.startsWith("data:image/jpeg;base64,"))throw Error();
      file={owner:file.owner,data};editor.close();say("الجزء المحدد فقط · "+c.width+" × "+c.height);inp.focus();
    }catch{status.textContent="تعذّر تجهيز القص. جرّب مساحة أصغر أو اضغط إلغاء للاحتفاظ بالأصل.";}
  };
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
    if(editor.open)editor.close();crop.hidden=true;version++;file=null;reading=false;pick.value="";line.hidden=true;add.disabled=false;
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
      crop.hidden=!mime.startsWith("image/");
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

(()=>{
  "use strict";
  function divider73(v,a,b){
    if(![v,a,b].every(Number.isFinite)||a<=0||b<=0||v<0||v>1000||a>1e9||b>1e9)return null;
    const i=v/(a+b);
    return {i,drop:i*a,out:i*b,power:v*i};
  }
  function logic73(g,a,b){
    const gates={AND:a&b,OR:a|b,XOR:a^b,NAND:1-(a&b),NOR:1-(a|b),XNOR:1-(a^b)};
    return gates[g];
  }
  function scenario73(days,hours,work,loss){
    const available=Math.max(0,days-loss)*hours;
    return {available,margin:available-work,required:days>loss?work/(days-loss):null};
  }
  function compare73(rows){
    const total=rows.reduce((t,[w])=>t+w,0);
    if(!total)return null;
    const a=rows.reduce((t,[w,x])=>t+w*x,0), b=rows.reduce((t,[w,,y])=>t+w*y,0);
    return {a:a/total,b:b/total,driver:rows.map(([w,x,y],i)=>[i,Math.abs(w*(x-y))]).sort((a,b)=>b[1]-a[1])[0][0]};
  }
  const tools=document.getElementById("tools71");
  if(!tools)return;
  const launch=document.createElement("button");launch.type="button";launch.textContent="مختبر بيلا";tools.append(launch);
  const modal=document.createElement("dialog");modal.id="lab73";modal.dir="rtl";modal.setAttribute("aria-label","مختبر بيلا");
  document.body.append(modal);
  modal.innerHTML='<header><b>مختبر بيلا</b><button type="button" aria-label="إغلاق">×</button></header><p>الحسابات على جهازك، وما تنرسل للشات.</p><select aria-label="التجربة"><option>مقسّم الجهد</option><option>البوابات المنطقية</option><option>خطة المذاكرة</option><option>مقارنة قرارين</option><option>حساب الدرجات</option><option>استهلاك الأجهزة</option><option>تقسيم الفاتورة</option><option>تجهيز عرض</option></select><section></section><output aria-live="polite"></output>';
  const select=modal.querySelector("select"),area=modal.querySelector("section"),output=modal.querySelector("output");
  modal.querySelector("button").onclick=()=>modal.close();
  launch.onclick=()=>{modal.showModal();render();};
  const fmt=n=>Number(n.toFixed(3)).toLocaleString("ar-KW",{maximumFractionDigits:3});
  const specs=[
    [["جهد المصدر بالفولت",12,0,48,0.5],["R1 بالأوم",1000,100,10000,100],["R2 بالأوم",2000,100,10000,100]],
    [["A",1,0,1,1],["B",0,0,1,1]],
    [["أيام قبل الاختبار",7,1,60,1],["ساعات يومية",2,0.5,12,0.5],["الساعات المطلوبة",10,1,200,1],["أيام ممكن تنشغل فيها",1,0,7,1]],
    ["الجودة","التوفير","سهولة الاستخدام"].flatMap((x,i)=>[["أهمية "+x,5-i,0,10,1],[x+" · أ",8-i,0,10,1],[x+" · ب",6+i,0,10,1]]),
    [["نقاط جمعتها من الدرجة النهائية",55,0,100,1],["وزن الاختبار المتبقي من ١٠٠",30,1,100,1],["الدرجة المستهدفة",80,0,100,1]],
    [["قدرة الجهاز بالواط",100,1,5000,1],["عدد الأجهزة",2,1,100,1],["ساعات التشغيل يوميًا",6,0,24,0.5],["عدد الأيام",30,1,365,1]],
    [["الفاتورة بالفلس",12500,1,500000,1],["عدد الأشخاص",4,1,40,1]],
    [["عدد الكلمات",300,10,3000,10],["كلمة بالدقيقة",110,50,220,5],["الوقت بالدقائق",3,1,60,1]]
  ];
  function render(){
    const m=select.selectedIndex;area.replaceChildren();
    const gate=document.createElement("select");
    if(m===1){
      gate.setAttribute("aria-label","البوابة");
      for(const name of ["AND","OR","XOR","NAND","NOR","XNOR"])gate.add(new Option(name,name));
      area.append(gate);
    }
    if(m===0)area.innerHTML='<div dir="ltr" class="circuit73">Vin → R1 → <b>Vout</b> → R2 → GND</div>';
    const fields=specs[m].map(([title,value,min,max,step])=>{
      const label=document.createElement("label"),n=document.createElement("input"),b=document.createElement("b");
      Object.assign(n,{type:"range",min,max,step,value,dir:"ltr"});
      label.append(title," ",b,n);area.append(label);return {n,b};
    });
    function draw(){
      const values=fields.map(({n,b})=>{b.textContent=fmt(+n.value);return +n.value;});
      const [x,y,z,w]=values;
      let result="";
      if(m===0){
        const r=divider73(x,y,z);
        result="جهد الخرج دون حمل "+fmt(r.out)+" V\nالهبوط على R1 يساوي "+fmt(r.drop)+" V\nالتيار "+fmt(r.i*1000)+" mA\nالقدرة الكلية "+fmt(r.power*1000)+" mW\nVout = Vin × R2 ÷ (R1 + R2)";
      }else if(m===1){
        const g=gate.value;
        result="الناتج "+logic73(g,x,y)+"\n"+[[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>"\u2066"+a+" "+g+" "+b+" = "+logic73(g,a,b)+"\u2069"+(a===x&&b===y?" ◀":"")).join("\n");
      }else if(m===2){
        fields[3].n.max=x;const loss=Math.min(w,x);fields[3].b.textContent=fmt(loss);
        result=[0,loss].map((d,i)=>{
          const r=scenario73(x,y,z,d);
          return (i?"بعد الانشغال":"الخطة الأصلية")+" · "+fmt(r.available)+" ساعة متاحة\n"+(r.margin>=0?"فائض ":"عجز ")+fmt(Math.abs(r.margin))+" ساعة"+(r.required===null?" · ما بقى يوم للمذاكرة":" · تحتاج "+fmt(r.required)+" ساعة باليوم");
        }).join("\n\n");
      }else if(m===3){
        const r=compare73([0,3,6].map(i=>values.slice(i,i+3)));
        result=!r?"عطِ معيار واحد على الأقل أهمية فوق الصفر.":"أ · "+fmt(r.a)+" من ١٠     ب · "+fmt(r.b)+" من ١٠\n"+(r.a===r.b?"تعادل":(r.a>r.b?"أ":"ب")+" يتفوّق. أكبر فرق موزون في "+["الجودة","التوفير","سهولة الاستخدام"][r.driver]);
      }else if(m===4){
        result=x+y>100?"راجع النقاط والوزن، مجموعهم فوق ١٠٠.":z<=x?"وصلت لهدفك بالنقاط الحالية.":z>x+y?"أعلى نتيجة ممكنة "+fmt(x+y):"تحتاج "+fmt(100*(z-x)/y)+"٪ بالاختبار.";
      }else if(m===5)result="الاستهلاك اليومي "+fmt(x*y*z/1000)+" kWh\nالمجموع "+fmt(x*y*z*w/1000)+" kWh";
      else if(m===6)result="لكل شخص "+fmt(Math.floor(x/y))+" فلس"+(x%y?"، ويزيد فلس واحد على "+fmt(x%y)+" من المجموعة.":" بالضبط.");
      else result="مدة تقريبية "+fmt(Math.ceil(x/y*60))+" ثانية\n"+(x>y*z?"اختصر "+fmt(x-y*z)+" كلمة تقريبًا.":"يبقى "+fmt((z-x/y)*60)+" ثانية تقريبًا.");
      output.textContent=result;
    }
    area.oninput=draw;gate.onchange=draw;draw();
  }
  select.onchange=render;
})();
