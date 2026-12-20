(()=>{
"use strict";
// Local, extractive tools only. No API client, credentials or remote assets.
const norm=text=>text.normalize("NFKC").toLowerCase().replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[ً-ْـ]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const digits=s=>s.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g,".").replace(/٬/g,"");
const tokens=s=>norm(s).split(" ").filter(x=>x.length>1&&!/^(من|في|ما|هذي|هذا|the|and|to|is|of|on|عن|الي|ان|علي|هو|هي|ابي|شنو|شلون)$/.test(x));
function vectorize(text){
 const m=new Map();
 const add=(k,n)=>m.set(k,(m.get(k)||0)+n);
 for(const w of tokens(text)){
   add(w,1);if(w.length>3)for(let i=0;i<=w.length-3;i++)add(":"+w.slice(i,i+3),.25);
 }
 return m;
}
function rank(query,docs){
 const list=docs.map(vectorize),q=vectorize(query),df=new Map();
 for(const m of list)for(const k of m.keys())df.set(k,(df.get(k)||0)+1);
 function weight(m){
   let size=0;
   for(const [k,v] of m){const w=Math.log1p(v)*(1+Math.log((1+docs.length)/(1+(df.get(k)||0))));size+=w*w;m.set(k,w);}
   for(const [k,v] of m)m.set(k,v/(Math.sqrt(size)||1));
 }
 weight(q);
 return list.map((m,i)=>{
   weight(m);let score=0;
   for(const [k,v] of m)score+=v*(q.get(k)||0);
   return {i,score:norm(query)&&norm(query)===norm(docs[i])?1:Math.min(1,score)};
 }).sort((a,b)=>b.score-a.score);
}
function extract(text,query){
 const docs=text.replace(/\r/g,"").split(/\n+|(?<=[.؟!?])\s+/u).flatMap(x=>x.match(/.{1,600}/gu)||[]).map(x=>x.trim()).filter(Boolean);
 const freq=new Map();
 for(const line of docs)for(const word of new Set(tokens(line)))freq.set(word,(freq.get(word)||0)+1);
 const keywords=[...freq].sort((a,b)=>b[1]-a[1]).slice(0,12).map(x=>x[0]);
 const seen=new Set(),result=[];
 for(const r of rank(query.trim()||keywords.join(" "),docs)){
   const k=docs[r.i].trim();
   if(!k||seen.has(k)||(query.trim()&&r.score<0.035))continue;
   seen.add(k);result.push({...r,text:docs[r.i]});
   if(result.length>=5)break;
 }
 if(!query.trim())result.sort((a,b)=>a.i-b.i);
 return {keywords,result};
}
function table(text){
 const sep=text.split(/\r?\n/)[0].includes("\t")?"\t":",";
 const rows=[];let line=[],field="",quoted=false;
 for(let i=0;i<=text.length;i++){
   const c=text[i]??"\n";
   if(c==='"'){
     if(quoted&&text[i+1]==='"'){field+='"';i++;}
     else quoted=!quoted;
   }else if(!quoted&&(c===sep||c==="\n")){
     line.push(field.trim());field="";
     if(c==="\n"){if(line.some(Boolean))rows.push(line);line=[];}
   }else field+=c;
 }
 if(quoted||rows.length<2||rows.some(r=>r.length!==rows[0].length)||rows[0].length>60)throw Error("راجع علامات الاقتباس وعدد الأعمدة. اكتب عناوين ثم صف بيانات واحد على الأقل.");
 return rows;
}
function stats(rows,index){
 const nums=[],missing=[],invalid=[];
 rows.forEach((r,i)=>{
   const v=digits(r[index]);
   if(!v)missing.push(i+2);
   else if(/^[+-]?(?:\d*\.?\d+|\d+\.?)$/.test(v)&&Number.isFinite(+v))nums.push({n:+v,row:i+2});
   else invalid.push(i+2);
 });
 const sorted=nums.map(x=>x.n).sort((a,b)=>a-b),total=sorted.reduce((a,b)=>a+b,0);
 const quant=p=>{const f=(sorted.length-1)*p,l=Math.floor(f);return sorted[l]+(sorted[Math.ceil(f)]-sorted[l])*(f-l)};
 const lo=quant(.25),hi=quant(.75),gap=1.5*(hi-lo);
 const outliers=nums.length<4?[]:nums.filter(x=>x.n<lo-gap||x.n>hi+gap).map(x=>x.row);
 return {nums,missing,invalid,total,median:quant(.5),mean:total/nums.length,outliers,sorted};
}
function vision(a,b){
 const bins=new Map();let changed=0,sum=0;
 for(let i=0;i<a.length;i+=4){
   const k=((a[i]>>4)<<8)|((a[i+1]>>4)<<4)|(a[i+2]>>4);
   bins.set(k,(bins.get(k)||0)+1);
   sum+=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];
   if(b&&Math.max(...[0,1,2].map(c=>Math.abs(a[i+c]-b[i+c])))>32)changed++;
 }
 return {changed:changed*400/a.length,brightness:sum*4/a.length,palette:[...bins].sort((x,y)=>y[1]-x[1]).slice(0,6).map(([k])=>"#"+k.toString(16).padStart(3,"0").split("").map(x=>x+x).join(""))};
}
function network(text){
 const adj=new Map(),incoming=new Map(),order=[];
 for(const line of text.trim().split("\n").filter(x=>x.trim())){
   const path=line.split(">").map(x=>x.trim());
   if(path.some(x=>!x||x.length>55))throw Error("اسم كل خطوة من حرف إلى ٥٥ حرفًا.");
   for(const x of path)if(!adj.has(x)){adj.set(x,new Set());incoming.set(x,0);}
   for(let i=1;i<path.length;i++){
     const x=path[i-1],y=path[i];
     if(!adj.get(x).has(y)){adj.get(x).add(y);incoming.set(y,incoming.get(y)+1);}
   }
 }
 if(!adj.size||adj.size>50)throw Error("اكتب من خطوة إلى ٥٠ خطوة.");
 let ready=[...incoming.keys()].filter(k=>incoming.get(k)===0);
 while(ready.length){
   order.push(ready);const next=[];
   for(const x of ready)for(const y of adj.get(x)){
     incoming.set(y,incoming.get(y)-1);if(!incoming.get(y))next.push(y);
   }
   ready=next;
 }
 if([...incoming.values()].some(Boolean))throw Error("فيه حلقة اعتماد تمنع البدء. راجع "+[...incoming.keys()].filter(k=>incoming.get(k)).join("، "));
 return {order,adj};
}
function affected(adj,x){
 const s=new Set([x]);for(const k of s)for(const v of adj.get(k))s.add(v);return s;
}
function localAnswer(query,facts){
 const intent=s=>JSON.stringify([/(?:^| )(?:مو|ما|لا|ليس|غير|not|never|بدون)(?: |$)/.test(norm(s)),digits(s).match(/\d+(?:\.\d+)?/g)||[]]);
 const matches=rank(query,facts.map(x=>x.q)).filter(r=>intent(query)===intent(facts[r.i].q));
 const best=matches[0],next=matches[1];
 if(!best||best.score<.48)return null;
 if(next&&next.score>best.score-.09&&facts[best.i].a!==facts[next.i].a)return {ask:[facts[best.i].q,facts[next.i].q]};
 return {answer:facts[best.i].a,source:facts[best.i].q,score:best.score};
}
function schedule(graph,durations,deadline){
 const {order,adj}=graph;
 const all=order.flat(),start=new Map(all.map(k=>[k,0])),late=new Map();
 let span=0;
 for(const k of all){
   const d=durations.get(k);if(!Number.isFinite(d)||d<=0||d>10000)throw Error("راجع مدة "+k);
   const end=start.get(k)+d;span=Math.max(span,end);
   for(const n of adj.get(k))start.set(n,Math.max(start.get(n),end));
 }
 for(const k of all.slice().reverse()){
   const children=[...adj.get(k)];
   late.set(k,(children.length?Math.min(...children.map(c=>late.get(c))):span)-durations.get(k));
 }
 return {span,margin:deadline-span,rows:all.map(k=>({k,at:start.get(k),slack:late.get(k)-start.get(k),end:durations.get(k)+start.get(k)}))};
}
function jk(q,j,k){return j&&k?1-q:j?1:k?0:q;}
function flip(){
 note("تتغيّر الحالة عند الحافة الصاعدة. العداد الثنائي المستقل يزيد مرة بكل نبضة ويلتف بعد ١٥.");
 const inputs=["J","K"].map(name=>{const s=field(name,"select");for(const x of [0,1])s.add(new Option(String(x),String(x)));return s});
 const state=output(),log=output();let q=0,clock=0,records=[];
 function draw(){
  const j=+inputs[0].value,k=+inputs[1].value;
  state.textContent="Q = "+q+"   ·   Q′ = "+(1-q)+"\nالنبضة الجاية · "+jk(q,j,k)+" · "+["حفظ الحالة","تصفير","ضبط إلى ١","عكس الحالة"][2*j+k]+"\nالعدّاد · "+(clock%16).toString(2).padStart(4,"0");
  log.textContent=records.slice(-12).join("\n");
 }
 inputs.forEach(s=>s.onchange=draw);
 function pulse(){
   const j=+inputs[0].value,k=+inputs[1].value,next=jk(q,j,k);
   records.push(++clock+" · J="+j+" K="+k+"   "+q+" → "+next);
   q=next;draw();
 }
 log.dir="ltr";
 run("نبضة ↑",pulse);
 run("٨ نبضات عشوائية",()=>{for(let i=0;i<8;i++){inputs.forEach(s=>s.value=String(Math.floor(Math.random()*2)));pulse()}});
 run("نزّل السجل",()=>save("JK.txt",records.join("\n")));
 run("تصفير",()=>{clock=q=0;records=[];draw()});
 draw();
}
function electric(){
 note("تجربة حسابية لمقاومتين مثاليتين. غيّر التوصيل وشوف أثره على التيار وقراءة كل مقاومة.");
 const type=field("التوصيل","select");type.add(new Option("توالي","series"));type.add(new Option("توازي","parallel"));
 const r=[["جهد المصدر V",12],["R1 Ω",1000],["R2 Ω",2000]].map(([label,value])=>field(label,"input",{type:"number",min:1,max:100000,step:1,value}));
 const output1=output(),meter=node(body,"canvas",null,{width:480,height:168});
 function draw(){
   const ctx=meter.getContext("2d");ctx.clearRect(0,0,480,168);
   if(!r.every(x=>x.value&&x.checkValidity())){output1.textContent="أدخل أعدادًا صحيحة من ١ إلى ١٠٠٠٠٠.";return;}
   const [v,a,b]=r.map(x=>+x.value),series=type.value==="series";
   const total=series?a+b:a*b/(a+b),current=v/total;
   const ua=series?a*current:v,ub=series?b*current:v;
   const f=x=>Number(x.toPrecision(5));
   output1.textContent="المقاومة المكافئة "+f(total)+" Ω\nالتيار الكلي "+f(current*1000)+" mA\nR1 · "+f(ua)+" V · "+f(1000*ua/a)+" mA\nR2 · "+f(ub)+" V · "+f(1000*ub/b)+" mA\nالقدرة "+f(v*current)+" W";
   const p1=ua*ua/a,p2=ub*ub/b;
   ctx.font="18px sans-serif";ctx.textAlign="left";ctx.direction="ltr";
   [p1,p2].forEach((p,i)=>{ctx.fillStyle=i?"#c4afff":"#93ebcf";ctx.fillText("R"+(i+1)+"   "+f(p)+" W",8,26+i*74);ctx.fillRect(8,36+i*74,455*p/(p1+p2),22)});
 }
 r.forEach(x=>x.oninput=draw);type.onchange=draw;draw();
}
function quiz(){
 let attempted=0,points=0;
 const out=output();
 function ask(){
  out.replaceChildren();const r=1+Math.floor(Math.random()*10),i=1+Math.floor(Math.random()*8),v=r*i;
  const id=attempted%3;
  const [question,answer,formula]=[
   ["فرق الجهد "+v+" V والمقاومة "+r+" Ω. جم التيار بالأمبير؟",i,"I = V ÷ R"],
   ["التيار "+i+" A والمقاومة "+r+" Ω. جم الجهد بالفولت؟",v,"V = I × R"],
   ["الجهد "+v+" V والتيار "+i+" A. جم المقاومة بالأوم؟",r,"R = V ÷ I"]
  ][id];
  node(out,"p","صح "+points+" من "+attempted+"\n"+question);
  const x=node(out,"input",null,{inputMode:"numeric",placeholder:"رقم فقط",maxLength:6});
  const b=button(out,"تحقّق",()=>{
   if(!/^\d+$/.test(digits(x.value.trim())))return;
   b.disabled=x.disabled=true;attempted++;const ok=+digits(x.value.trim())===answer;if(ok)points++;
   node(out,"p",(ok?"صح عليك!":"راجع القانون")+"\n"+formula+" = "+answer+"\nالنتيجة "+points+" من "+attempted);
   button(out,"مسألة ثانية",ask);
  });
 }
 ask();
}
function board(){
 const text=field("كل سطر مسار، افصل المهام بعلامة >","textarea",{maxLength:3000,dir:"ltr",rows:4,value:"بحث > كتابة > مراجعة > تسليم\nتصميم > مراجعة"});
 const days=field("الأيام المتاحة","input",{type:"number",min:1,max:10000,value:10});
 const fields=node(body,"div"),out=output();
 function build(){
   fields.replaceChildren();out.replaceChildren();
   const g=network(text.value),durations=new Map();
   function update(){
     try{
       if(!days.value||!days.checkValidity())throw Error("راجع عدد الأيام.");
       const {span,margin,rows}=schedule(g,durations,+days.value);
       out.textContent="المدة الدنيا "+span+" يوم · "+(margin<0?"تأخير ":"احتياط ")+Math.abs(margin)+" يوم\nالمهام الحرجة ● بلا هامش تأخير داخلي";
       for(const r of rows)node(out,"p",(r.slack?"":"● ")+r.k+" · يبدأ بعد "+r.at+" يوم · ينتهي بعد "+r.end+" · هامش "+Number(r.slack.toFixed(3)));
     }catch(e){out.textContent=e.message;}
   }
   for(const key of g.order.flat()){
     const row=node(fields,"label",key+" · أيام");
     const n=node(row,"input",null,{type:"number",min:1,max:10000,value:1});durations.set(key,1);
     n.oninput=()=>{durations.set(key,n.checkValidity()?+n.value:0);update()};
   }
   text.oninput=()=>{fields.replaceChildren();out.textContent="اضغط إعادة البناء بعد تغيير المهام.";days.oninput=null;};
   days.oninput=update;update();
 }
 run("إعادة البناء بمدة يوم لكل مهمة",build);build();
}

function expression74(source){
 const t=source.replace(/\s/g,"").toUpperCase();
 if(!t||t.length>120||/[^ABC01!&|^()]/.test(t))throw Error("استخدم A B C والرموز الموضّحة فقط.");
 let pos=0;
 function atom(){
   const v=t[pos++];
   if(v==="!")return ["NOT",atom()];
   if(v==="("){const sub=parse(1);if(t[pos++]!==")")throw Error("راجع الأقواس.");return sub;}
   if(["A","B","C","1","0"].includes(v))return v;
   throw Error("ناقص مدخل أو قوس.");
 }
 function parse(min){
   let a=atom();
   const p={"|":1,"^":2,"&":3};
   while(p[t[pos]]>=min){
     const op=t[pos++];a=[{"|":"OR","&":"AND","^":"XOR"}[op],a,parse(p[op]+1)];
   }
   return a;
 }
 const tree=parse(1);
 if(pos!==t.length)throw Error("راجع ترتيب العمليات.");
 const gates=[];
 function build(n){
   if(typeof n==="string")return n;
   const args=n.slice(1).map(build),name="G"+(gates.length+1);
   gates.push({name,op:n[0],args});return name;
 }
 const output=build(tree);
 const values=Array.from({length:8},(_,i)=>{
   const m={A:i>>2,B:i>>1&1,C:i&1,0:0,1:1};
   for(const {name,op,args} of gates){
     const [a,b]=args.map(k=>m[k]);
     m[name]=op==="NOT"?1-a:op==="OR"?a|b:op==="AND"?a&b:a^b;
   }
   return m[output];
 });
 const groups=[];
 for(let mask=0;mask<8;mask++)for(let fixed=0;fixed<8;fixed++){
   if((fixed&mask)!==fixed)continue;
   const cells=values.flatMap((_,i)=>(i&mask)===fixed?[i]:[]);
   if(cells.every(i=>values[i]))groups.push(cells);
 }
 const primes=groups.filter(g=>!groups.some(h=>h.length>g.length&&g.every(i=>h.includes(i))));
 return {gates,output,values,primes};
}
function logicLab(){
 note("ثلاثة مداخل. ! للنفي، & للتقاطع، ^ للاختلاف، | للاتحاد. الأولوية بهذا الترتيب أو غيّرها بالأقواس.");
 const e=field("التعبير","input",{value:"(A & B) | (!A & C)",maxLength:120,dir:"ltr"});
 const out=output();out.dir="ltr";
 function solve(){
   out.replaceChildren();const {gates,output,values,primes}=expression74(e.value);
   const lines=gates.map(g=>g.name+" = "+g.op+"("+g.args.join(", ")+")");
   lines.push("F = "+output,"","A B C  │ F",...values.map((v,i)=>i.toString(2).padStart(3,"0").split("").join(" ")+"  │ "+v),"","A \\ BC    00   01   11   10");
   for(const a of [0,1])lines.push(a+"          "+[0,1,3,2].map(b=>values[a*4+b]).join("    "));
   node(out,"pre",lines.join("\n"));node(out,"p","مجموعات الواحد القصوى في خريطة كارنوف بأرقام الخلايا من ٠ إلى ٧");
   node(out,"pre",primes.map(g=>"{ "+g.join(", ")+" }").join("\n")||"F = 0");
 }
 run("احسب جدول الحقيقة والبوابات",solve);solve();
}
function mystery(){
 const out=output();let n=0,correct=0,prev="";
 const functions={AND:(x,y)=>x&y,OR:(x,y)=>x|y,XOR:(x,y)=>x^y,NAND:(x,y)=>1-(x&y),NOR:(x,y)=>1-(x|y),XNOR:(x,y)=>1-(x^y)};
 function round(){
   out.replaceChildren();const keys=Object.keys(functions).filter(x=>x!==prev);
   prev=keys[Math.floor(Math.random()*keys.length)];const f=functions[prev];
   node(out,"p","اكتشف البوابة من جدول الحقيقة");
   const table=node(out,"pre","A  B  F\n"+[0,1,2,3].map(i=>[i>>1,i&1,f(i>>1,i&1)].join("  ")).join("\n"));table.dir="ltr";
   const choices=node(out,"div");
   for(const k of Object.keys(functions))button(choices,k,()=>{
      n++;if(k===prev)correct++;
      choices.remove();const mismatch=[0,1,2,3].find(i=>f(i>>1,i&1)!==functions[k](i>>1,i&1));
      node(out,"p",mismatch===undefined?"صح عليك!":"الصح "+prev+" · جرّب "+(mismatch>>1)+" و "+(mismatch&1)+" وشوف الفرق.");
      node(out,"p","نتيجتك "+correct+" من "+n);button(out,"جولة ثانية",round);
   });
 }
 round();
}
function recipe(){
 note("كل سطر قسم | مكوّن | كمية | وحدة. تُجمع الكميات المتطابقة بالاسم والوحدة والقسم.");
 const a=field("تكفي كم شخص؟","input",{type:"number",min:1,max:1000,value:2});
 const b=field("عدد الضيوف","input",{type:"number",min:1,max:1000,value:6});
 const ingredients=field("مكوّنات الوصفات","textarea",{rows:6,maxLength:9000,value:"الخضار | خيار | ٢ | حبة\nالألبان | روب | ١ | علبة\nالخضار | خيار | ١ | حبة"});
 const out=output();
 run("احسب قائمة المشتريات",()=>{
   out.replaceChildren();if(!a.value||!b.value||!a.checkValidity()||!b.checkValidity())throw Error("راجع عدد الأشخاص.");
   const totals=new Map();
   for(const row of ingredients.value.split("\n").filter(x=>x.trim())){
     const cols=row.split("|").map(x=>x.trim()),[group,name,num,unit]=cols;
     if(cols.length!==4||!group||!name||!unit||!Number.isFinite(+digits(num))||+digits(num)<=0)throw Error("راجع السطر "+row);
     const key=[group,name,unit].join("|");totals.set(key,(totals.get(key)||0)+Number(digits(num))*b.value/a.value);
   }
   let group="";
   for(const key of [...totals.keys()].sort((x,y)=>x.localeCompare(y,"ar"))){
     const [section,name,unit]=key.split("|");if(group!==section){group=section;node(out,"p",section);}
     const label=node(out,"label",name+" · "+Number(totals.get(key).toFixed(3))+" "+unit);label.style.display="block";
     const check=node(label,"input",null,{type:"checkbox"});check.onchange=()=>label.style.textDecoration=check.checked?"line-through":"none";
   }
 });
 run("تنزيل القائمة",()=>{if(out.innerText)save("Shopping.txt",out.innerText)});
}
function plans(){
 const title=field("المحاضرة","input",{maxLength:70,placeholder:"ET 131"});
 const date=field("أول موعد","input",{type:"date"});
 const start=field("الوقت بالكويت","input",{type:"time",value:"09:00"});
 const duration=field("المدة بالدقائق","input",{type:"number",min:1,max:600,value:50});
 const count=field("عدد الأسابيع","input",{type:"number",min:1,max:52,value:12});
 const omit=field("تواريخ مستثناة بصيغة YYYY-MM-DD، كل تاريخ بسطر","textarea",{rows:3,maxLength:800});
 const out=output(),entries=[];
 run("أضف للمعاينة",()=>{
  if(!title.value.trim()||!date.value||!start.value||!duration.value||!duration.checkValidity()||!count.value||!count.checkValidity())throw Error("راجع العنوان والتاريخ والوقت والمدة.");
  const skip=omit.value.split("\n").map(s=>s.trim()).filter(Boolean);
  if(skip.some(d=>!/^\d{4}-\d\d-\d\d$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d))throw Error("راجع تواريخ الاستثناءات.");
  const first=Date.parse(date.value+"T"+start.value+"+03:00"),pending=[];
  for(let i=0;i<+count.value;i++){
   const t=first+i*604800000,end=t+duration.value*60000;
   const label=new Date(t+10800000).toISOString().slice(0,16).replace("T"," ");
   if(skip.includes(label.slice(0,10)))continue;
   const conflict=entries.find(x=>x.t<end&&x.end>t);
   if(conflict)throw Error("تداخل مع "+conflict.name+" يوم "+label+"، ما انضافت هالمجموعة.");
   pending.push({name:title.value.trim(),t,end,label});
  }
  if(!pending.length||entries.length+pending.length>300)throw Error("تأكد إن فيه موعد واحد على الأقل والحد ٣٠٠ موعد.");
  entries.push(...pending);draw();
 });
 function draw(){
   entries.sort((a,b)=>a.t-b.t);out.replaceChildren();
   for(const e of entries){
     const row=node(out,"p",e.name+"\nالكويت "+e.label+"\nUTC "+new Date(e.t).toISOString().slice(0,16).replace("T"," "));
     button(row,"إزالة",()=>{entries.splice(entries.indexOf(e),1);draw()});
   }
 }
 run("تنزيل التقويم",()=>{
    if(!entries.length)throw Error("أضف موعدًا للمعاينة.");
    const dt=t=>new Date(t).toISOString().replace(/[:-]/g,"").split(".")[0]+"Z";
    const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Bella//Class//AR"];
    for(const e of entries)lines.push("BEGIN:VEVENT","UID:"+e.t+"@bella.local","DTSTAMP:"+dt(Date.now()),"DTSTART:"+dt(e.t),"DTEND:"+dt(e.end),"SUMMARY:"+e.name.replace(/([\\,;])/g,"\\$1"),"END:VEVENT");
    lines.push("END:VCALENDAR","");save("Bella-class.ics",lines.join("\r\n"),"text/calendar;charset=utf-8");
 });
}
function report(){
 const total=field("الحد المطلوب للكلمات","input",{type:"number",value:800,min:1,max:100000});
 const sections=field("قسم | وزن نسبي | الطالب","textarea",{maxLength:4000,rows:6,value:"مقدمة | ١ | الأول\nتطبيقات | ٤ | الثاني\nنتائج | ٣ | الثالث\nخاتمة | ١ | الرابع"});
 const out=output();
 run("وزّع الكلمات",()=>{
   const rows=sections.value.split("\n").filter(x=>x.trim()).map(x=>x.split("|").map(y=>y.trim()));
   if(!total.value||!total.checkValidity()||!rows.length||rows.some(r=>r.length!==3||!r[0]||!r[2]||!/^\d{1,5}$/.test(digits(r[1]))||!+digits(r[1])))throw Error("أدخل أسماء الأقسام والأعضاء وأوزان صحيحة موجبة.");
   const sum=rows.reduce((s,r)=>s+(+digits(r[1])),0);let sofar=0,words=0;
   const people=new Map();out.replaceChildren();
   for(const [label,w,name] of rows){
    sofar+=+digits(w);const target=Math.round(sofar*total.value/sum);
    node(out,"p",label+" · "+name+" · "+(target-words)+" كلمة");
    people.set(name,(people.get(name)||0)+target-words);words=target;
   }
   node(out,"b","مجموع كل عضو");for(const [k,v] of people)node(out,"p",k+" · "+v);
 });
 run("تنزيل التقسيم",()=>{if(out.innerText)save("Bella-report.txt",out.innerText)});
}

const host=document.querySelector("#lab73");
if(!host)return;
const node=(parent,tag,text,props={})=>{
 const el=document.createElement(tag);if(text!=null)el.textContent=text;
 Object.assign(el,props);parent.append(el);return el;
};
const button=(p,name,onclick)=>node(p,"button",name,{type:"button",onclick});
const scope=()=>window.BellaContext?.personalScope?.();
const root=node(document.body,"dialog",null,{id:"studio74",dir:"rtl"});
root.setAttribute("aria-label","أدوات بيلا المحلية");
const head=node(root,"header");node(head,"b","بيلا · على جهازك");
button(head,"رجوع",()=>root.close());
const nav=node(root,"select");nav.setAttribute("aria-label","أداة محلية");
const body=node(root,"section"),notice=node(root,"p");notice.setAttribute("role","status");
const launch=button(host,"أدوات الذكاء المحلي والصور والملفات",()=>{root.showModal();render();});
host.querySelector("header").after(launch);
const field=(title,tag="input",props={})=>node(node(body,"label",title),tag,null,{dir:"auto",...props});
const note=t=>node(body,"p",t);
const output=()=>node(body,"article",null,{dir:"auto"});
const run=(name,fn)=>button(body,name,async()=>{notice.textContent="";try{await fn()}catch(e){notice.textContent=e.message||"تعذّر إكمال العملية."}});
const save=(name,data,type="text/plain;charset=utf-8")=>{
 const a=node(body,"a",null,{download:name,href:URL.createObjectURL(new Blob([data],{type}))});
 a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};
let cleanup=()=>{},generation=0;
function reset(){generation++;cleanup();cleanup=()=>{};body.replaceChildren();notice.textContent="";}
function render(){reset();pages[nav.selectedIndex][1]();}
root.onclose=reset;
window.addEventListener("pagehide",()=>root.close());
window.BellaLocal74=Object.freeze({open(question){
 if(root.open||!scope())return false;
 nav.selectedIndex=0;root.showModal();render();
 const ask=body.querySelector("input");if(ask){ask.value=question;ask.focus();}
 return true;
}});
window.addEventListener("storage",e=>{if(root.open&&(!e.key||e.key==="bella_account_session_v1"||e.key.startsWith("bella74:")))root.close();});
function teach(){
 const owner=scope();if(!owner){note("حدّث الصفحة بعد تغيّر الحساب.");return;}
 const key="bella74:lessons:"+owner;
 note("نموذج تشابه نصّي يختار جوابًا من أمثلتك. ما يولّد معلومات جديدة. الحفظ على هذا المتصفح فقط."+(owner==="guest"?" بيانات الزائر مشتركة على الجهاز.":""));
 let examples=[];
 try{const a=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(a))examples=a.filter(x=>typeof x?.q==="string"&&typeof x.a==="string").slice(0,150);}catch{}
 const ask=field("جرّب سؤالًا","input",{maxLength:180,placeholder:"شنو وحدة التيار؟"});
 const result=output();
 const suggestions=node(body,"div");
 ask.oninput=()=>{
   suggestions.replaceChildren();
   const query=norm(ask.value);
   if(scope()!==owner||query.length<2)return;
   for(const x of examples.filter(x=>norm(x.q).includes(query)).slice(0,4))button(suggestions,x.q,()=>{ask.value=x.q;suggestions.replaceChildren();test()});
 };
 const verify=()=>{if(scope()!==owner){root.close();throw Error("تغيّر الحساب");}};
 const test=()=>{verify();const best=localAnswer(ask.value,examples);result.textContent=!best?"ما لقيت مثال قريب كفاية. علّمني الجواب تحت.":best.ask?"تقصد أي سؤال؟\n"+best.ask.join("\n"):best.answer+"\n\nالمثال الأقرب · "+best.source+"\nتشابه نصّي "+Math.round(best.score*100)+"٪";};
 run("اسأل بدون نت",test);
 const q=field("سؤال للتعلّم","input",{maxLength:180}),a=field("الجواب أو التصحيح","textarea",{maxLength:600,rows:3});
 run("نقل السؤال لخانة الشات",()=>{
   verify();const inp=document.getElementById("inp");
   if(!ask.value.trim()||!confirm("أنقل السؤال فقط إلى مسودة الشات؟ ما ينرسل للسحابة إلا إذا ضغطت إرسال. راجع أي مرفق قبل الإرسال."))return;
   if(inp.value.trim()&&!confirm("أستبدل المسودة الحالية بالسؤال؟"))return;
   inp.value=ask.value;root.close();host.close();inp.focus();
 });
 run("صحّح جوابي",()=>{q.value=ask.value;a.focus();});
 const persist=()=>{verify();try{localStorage.setItem(key,JSON.stringify(examples));}catch{notice.textContent="الحفظ غير متاح. التغييرات تبقى لين تسكّر الأداة.";}draw();result.textContent="";};
 run("احفظ المثال",()=>{
   verify();const query=q.value.trim(),answer=a.value.trim();
   if(!norm(query)||!answer)throw Error("أدخل السؤال والجواب.");
   const remaining=examples.filter(x=>norm(x.q)!==norm(query));
   if(remaining.length>=150)throw Error("وصلت ١٥٠ مثال. احذف مثالًا قبل الإضافة.");
   examples=[{q:query,a:answer},...remaining];persist();q.value=a.value="";ask.value=query;test();
 });
 run("جرّب أمثلة الكهرباء",()=>{
   for(const [q,a] of [["وحدة التيار الكهربائي","أمبير"],["وحدة المقاومة الكهربائية","أوم"],["وحدة فرق الجهد","فولت"]])if(!examples.some(x=>norm(x.q)===norm(q))&&examples.length<150)examples.push({q,a});
   persist();ask.value="شنو وحدة التيار؟";test();
 });
 run("تنزيل الأمثلة",()=>{verify();save("Bella-examples.json",JSON.stringify(examples,null,2),"application/json")});
 run("مسح الأمثلة",()=>{verify();if(confirm("مسح أمثلة التعلّم المحلية لهذا الحساب؟")){localStorage.removeItem(key);examples=[];draw();result.textContent=q.value=a.value=ask.value="";}});
 const pack=field("استيراد أمثلة من ملف بيلا","input",{type:"file",accept:".json"});
 const ticket=generation;
 pack.onchange=async()=>{
   const f=pack.files[0];if(!f)return;
   try{
     if(f.size>600000)throw Error();
     const data=JSON.parse(await f.text());if(ticket!==generation)return;verify();
     if(!Array.isArray(data)||!data.length||data.length>150)throw Error();
     const updated=new Map(examples.map(x=>[norm(x.q),x]));
     const conflicts=[];
     for(const x of data){
       if(typeof x?.q!=="string"||typeof x?.a!=="string"||!norm(x.q)||!x.a.trim()||x.q.length>180||x.a.length>600)throw Error();
       const k=norm(x.q);
       if(updated.has(k)&&updated.get(k).a!==x.a)conflicts.push(x.q);
       updated.set(k,{q:x.q,a:x.a});
     }
     if(updated.size>150)throw Error();
     if(confirm("المجموع بعد الدمج "+updated.size+" مثال. عدد الإجابات اللي بتتبدّل "+conflicts.length+"\n"+conflicts.slice(0,5).join("\n")+"\nاعتماد؟")){
       examples=[...updated.values()];persist();
     }
   }catch{notice.textContent="راجع تنسيق الملف. الحد ١٥٠ مثالًا بعد الدمج.";}
   pack.value="";
 };
 const list=node(body,"details");
 function draw(){
   suggestions.replaceChildren();list.replaceChildren();node(list,"summary","أمثلتي · "+examples.length);
   for(const item of examples){
     const r=node(list,"article",item.q+"\n"+item.a);
     button(r,"تعديل",()=>{verify();q.value=item.q;a.value=item.a;a.focus()});
     button(r,"حذف",()=>{verify();examples=examples.filter(x=>x!==item);persist()});
   }
 }
 draw();
}

function documents(){
 note("اختر حتى ٨ ملفات نصية بترميز UTF-8. الحد الإجمالي ٣٠٠ كيلوبايت. النتيجة مقتطفات من النص الأصلي.");
 const files=field("ملفات نصية","input",{type:"file",multiple:true,accept:".txt,.md,.csv,.log,text/plain"});
 const text=field("أو الصق نصًا","textarea",{rows:5,maxLength:50000});
 const query=field("موضوع البحث · اتركه فاضي للتلخيص","input",{maxLength:140});
 const result=output(),version=generation;
 run("من مسودتي بدون إرسال",()=>{const draft=document.getElementById("inp").value;if(!draft.trim())throw Error("المسودة فاضية.");text.value=draft;});
 run("تحليل محلي",async()=>{
   const chosen=Array.from(files.files);
   if(chosen.length>8||chosen.reduce((t,x)=>t+x.size,0)>300000)throw Error("تجاوزت حد الملفات أو الحجم.");
   const data=await Promise.all(chosen.map(async f=>[f.name,await f.text()]));
   if(version!==generation)return;
   if(text.value.trim())data.push(["النص",text.value]);
   result.replaceChildren();
   if(!data.length)throw Error("أضف نص أو ملف.");
   const seen=new Set();
   for(const [name,s] of data){
     node(result,"b",name);
     if(seen.has(s)){node(result,"p","محتوى مكرر");continue;}seen.add(s);
     if(/[\x00\uFFFD]/.test(s)){node(result,"p","تعذّرت قراءة النص. راجع الترميز.");continue;}
     const {keywords,result:pieces}=extract(s,query.value);
     node(result,"p",s.trim().split(/\s+/).filter(Boolean).length+" كلمة · "+keywords.slice(0,6).join("، "));
     if(!pieces.length)node(result,"p","ما لقيت مقطع مناسب.");
     for(const r of pieces)node(result,"p","مقطع "+(r.i+1)+" · "+r.text);
   }
 });
 run("نزّل المقتطفات",()=>{if(result.textContent)save("Bella-summary.txt",result.innerText)});
}
function numbers(){
 const file=field("فتح CSV أو TSV","input",{type:"file",accept:".csv,.tsv"});
 const input=field("الصق جدولًا بالعناوين","textarea",{rows:6,maxLength:160000,value:"المادة,الساعات,الدرجة\nET,٣,٨٠\nENGL,٢,٩٢\nECET,٣,٨٧"});
 const col=field("العمود المطلوب","select"),weight=field("الوزن الاختياري","select");
 const result=output(),version=generation;
 let rows=[];
 function setup(){
   rows=[];col.replaceChildren();weight.replaceChildren();result.replaceChildren();
   try{
     const [header,...data]=table(input.value);
     rows=data;
     weight.add(new Option("بدون وزن","-1"));
     header.forEach((title,i)=>{for(const s of [col,weight])s.add(new Option(title||"عمود "+(i+1),String(i)));});
     col.selectedIndex=header.length-1;draw();
   }catch(e){result.textContent=e.message;}
 }
 function draw(){
   if(!rows.length)return;
   const r=stats(rows,+col.value),fmt=x=>Number(x.toFixed(4)).toLocaleString("ar-KW",{maximumFractionDigits:4});
   const list=a=>a.length?a.slice(0,15).join("، ")+(a.length>15?" …":""):"ماكو";
   const info=["الصفوف "+rows.length+" · صفوف مكررة "+(rows.length-new Set(rows.map(x=>JSON.stringify(x))).size),"الخانات الفارغة بصفوف "+list(r.missing),"قيم غير رقمية بصفوف "+list(r.invalid)];
   if(r.nums.length){
     info.push("المجموع "+fmt(r.total)+" · المتوسط "+fmt(r.mean)+" · الوسيط "+fmt(r.median),"الأصغر "+fmt(r.sorted[0])+" · الأكبر "+fmt(r.sorted.at(-1)),"صفوف تحتاج مراجعة حسب المدى الربيعي · "+list(r.outliers));
     if(+weight.value>=0){
       const weights=stats(rows,+weight.value);
       info.push(weights.nums.length!==rows.length||r.nums.length!==rows.length||weights.total<=0||weights.nums.some(n=>n.n<0)?"راجع القيم والأوزان قبل حساب المتوسط الموزون.":"المتوسط الموزون "+fmt(r.nums.reduce((t,x,i)=>t+x.n*weights.nums[i].n,0)/weights.total));
     }
   }
   result.textContent=info.join("\n");
   if(r.nums.length>1){
     const c=node(result,"canvas",null,{width:600,height:180});
     c.setAttribute("aria-label","اتجاه القيم الرقمية بترتيب الصفوف");
     const ctx=c.getContext("2d");ctx.strokeStyle="#82efcc";ctx.lineWidth=3;ctx.beginPath();
     r.nums.forEach(({n},i)=>ctx.lineTo(8+584*i/(r.nums.length-1),170-158*(n-r.sorted[0])/(r.sorted.at(-1)-r.sorted[0]||1)));ctx.stroke();
   }
 }
 file.onchange=async()=>{
   const f=file.files[0];if(!f)return;
   try{if(f.size>160000)throw Error();const t=await f.text();if(version===generation){input.value=t;setup();}}catch{notice.textContent="اختر ملف نصّي أصغر من ١٦٠ كيلوبايت.";}
 };
 input.onchange=setup;col.onchange=weight.onchange=draw;
 run("تنزيل التحليل",()=>save("Bella-stats.txt",col.selectedOptions[0]?.textContent+"\n"+result.innerText));setup();
}
function photos(){
 note("صورتان لنفس المشهد بنفس الأبعاد. التحليل محلي ومصغّر. الأحمر يبيّن فرق اللون بين البكسلات، وقد يشمل فرق الإضاءة.");
 const first=field("الصورة الأصلية","input",{type:"file",accept:"image/png,image/jpeg,image/webp"});
 const second=field("للمقارنة اختياريًا","input",{type:"file",accept:first.accept});
 const canvas=node(body,"canvas");canvas.hidden=true;canvas.style.touchAction="none";
 const result=output(),details=output();
 const mix=field("تراكب الصورتين","input",{type:"range",min:0,max:100,value:50});
 mix.disabled=true;
 let a,b,seq=0,start=null,dead=false;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});
 cleanup=()=>{dead=true;seq++;canvas.width=1;canvas.height=1;};
 async function decode(file){
   if(!file||!/^image\/(jpeg|webp|png)$/.test(file.type)||file.size>8000000)throw Error("اختر JPG أو PNG أو WebP حتى ٨ ميغابايت.");
   const img=await createImageBitmap(file);
   try{
     if(img.width*img.height>36000000)throw Error("أبعاد الصورة كبيرة.");
     const ratio=Math.min(1,1280/Math.max(img.width,img.height)),c=document.createElement("canvas");
     c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio));
     const d=c.getContext("2d");d.fillStyle="white";d.fillRect(0,0,c.width,c.height);d.drawImage(img,0,0,c.width,c.height);
     return {image:d.getImageData(0,0,c.width,c.height),w:img.width,h:img.height};
   }finally{img.close();}
 }
 function blend(diff){
   if(!a||!b)return;
   const out=ctx.createImageData(a.width,a.height),k=mix.value/100;
   for(let i=0;i<a.data.length;i+=4){
     const mark=diff&&[0,1,2].some(c=>Math.abs(a.data[i+c]-b.data[i+c])>32);
     for(let j=0;j<3;j++)out.data[i+j]=mark?[255,49,74][j]:diff?a.data[i+j]*.55:(1-k)*a.data[i+j]+k*b.data[i+j];
     out.data[i+3]=255;
   }
   ctx.putImageData(out,0,0);
 }
 function invalidate(){seq++;a=b=null;mix.disabled=true;canvas.hidden=true;result.replaceChildren();details.textContent="";}
 first.onchange=second.onchange=invalidate;
 run("حلّل الصور",async()=>{
   invalidate();const ticket=seq;
   const one=await decode(first.files[0]);if(dead||ticket!==seq)return;
   const two=second.files.length?await decode(second.files[0]):null;if(dead||ticket!==seq)return;
   if(two&&(one.w!==two.w||one.h!==two.h))throw Error("وحّد أبعاد الصورتين أول عشان تصير المقارنة دقيقة.");
   a=one.image;b=two?.image;mix.disabled=!b;
   canvas.width=a.width;canvas.height=a.height;canvas.hidden=false;ctx.putImageData(a,0,0);
   const info=vision(a.data,b?.data);
   result.textContent=one.w+" × "+one.h+" · متوسط السطوع "+Math.round(info.brightness)+" من ٢٥٥"+(b?"\nمساحة التغيّر التقريبية "+info.changed.toFixed(2)+"٪":"")+"\nأبرز الألوان التقريبية\n";
   for(const color of info.palette){const chip=node(result,"span",color+" ");chip.style.borderBottom="5px solid "+color;chip.dir="ltr";}
   if(b)blend(true);
 });
 mix.oninput=()=>blend(false);
 run("خريطة الفروقات",()=>blend(true));
 run("عرض الأصل",()=>{if(a)ctx.putImageData(a,0,0)});
 note("اسحب فوق الصورة لتغطية جزء بلون ثابت. نزّل النسخة وراجعها قبل مشاركتها. الأصلية ما تتغيّر.");
 function point(e){const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(canvas.width-1,Math.floor((e.clientX-r.left)*canvas.width/r.width))),Math.max(0,Math.min(canvas.height-1,Math.floor((e.clientY-r.top)*canvas.height/r.height)))];}
 canvas.onpointerdown=e=>{if(a){canvas.setPointerCapture(e.pointerId);start=point(e);}};
 canvas.onpointercancel=()=>{start=null;};
 canvas.onpointerup=e=>{
   if(!a||!start)return;
   const [x,y]=point(e),[u,v]=start;start=null;
   if(Math.abs(x-u)<3&&Math.abs(y-v)<3){details.textContent="لون النقطة · #"+Array.from(ctx.getImageData(x,y,1,1).data.slice(0,3),v=>v.toString(16).padStart(2,"0")).join("");return;}
   ctx.fillStyle="#11121b";ctx.fillRect(Math.min(x,u),Math.min(y,v),Math.abs(x-u)+1,Math.abs(y-v)+1);
   details.textContent="تمت التغطية على المعاينة الحالية. إعادة عرض الأصل أو المقارنة تلغي التغطية.";
 };
 run("تنزيل المعاينة PNG",()=>{if(a)canvas.toBlob(blob=>{if(blob&&!dead)save("Bella-image.png",blob,"image/png")});});
}
function graph(){
 note("كل سطر مسار. اكتب اسم الخطوة ثم > ثم الخطوة اللي تعتمد عليها. اضغط أي خطوة لمعرفة شنو يتأثر إذا تغيّرت.");
 const text=field("الخطوات من اليسار لليمين","textarea",{rows:5,dir:"ltr",maxLength:3000,value:"جمع المصادر > كتابة التقرير > مراجعة > تسليم\nجمع الصور > إعداد العرض > مراجعة"});
 const out=output();out.dir="rtl";
 function draw(){
   out.replaceChildren();
   const {order,adj}=network(text.value),buttons=new Map();
   for(const [i,layer] of order.entries()){
     const row=node(out,"div");node(row,"p","المرحلة "+(i+1));
     for(const name of layer)buttons.set(name,button(row,name,()=>{
       const hit=affected(adj,name);
       for(const [k,b] of buttons)b.setAttribute("aria-pressed",String(hit.has(k)));
       notice.textContent="عدد الخطوات اللاحقة المتأثرة · "+(hit.size-1);
     }));
   }
 }
 run("بناء الخريطة",draw);run("تنزيل المسارات",()=>save("Bella-graph.txt",text.value));draw();
}

function practice(){
 note("اكتب سؤال | جواب في كل سطر. المراجعة موزّعة حسب أخطائك وثقتك. بيانات الجلسة مؤقتة لين تطلع من الأداة.");
 const input=field("بطاقاتك","textarea",{rows:5,maxLength:16000,value:document.querySelector("#bw40panel textarea")?.value||"وحدة المقاومة | أوم\nوحدة التيار | أمبير\nوحدة الجهد | فولت"});
 const out=output();let cards=[],n=0;
 function next(){
   out.replaceChildren();
   const item=cards.filter(c=>c.streak<2).sort((a,b)=>a.due-b.due||b.errors-a.errors)[0];
   if(!item){
     out.textContent="أتقنت "+cards.length+" بطاقة بعد "+n+" محاولات.";
     for(const x of cards.filter(x=>x.errors))node(out,"p",x.q+" · أخطاء "+x.errors+" · أخطاء بثقة "+x.surprises);
     return;
   }
   node(out,"b",item.q);const answer=node(out,"input",null,{placeholder:"اكتب الجواب من ذاكرتك",maxLength:500,dir:"auto"});
   answer.setAttribute("aria-label","جوابك");
   const confidence=node(out,"select");confidence.setAttribute("aria-label","الثقة");
   ["أخمّن","شبه متأكد","متأكد"].forEach(x=>confidence.add(new Option(x)));
   const tip=button(out,"تلميح",()=>{tip.disabled=true;node(out,"p","عدد الكلمات "+item.a.split(/\s+/).length+(item.a.length>3?" · يبدأ بـ "+item.a[0]:""));});
   const check=button(out,"تحقّق",()=>{
     if(!answer.value.trim())return;
     answer.disabled=confidence.disabled=check.disabled=true;
     const assisted=tip.disabled;tip.disabled=true;n++;
     const ok=digits(answer.value.trim())===digits(item.a);
     if(!ok){item.errors++;if(confidence.selectedIndex===2)item.surprises++;}
     item.streak=ok&&!assisted&&confidence.selectedIndex>0?item.streak+1:0;
     item.due=n+(ok?2+item.streak*2:confidence.selectedIndex===2?1:2);
     node(out,"p",(ok?"مطابق":"الجواب المسجّل · "+item.a)+"\nإجابات متتالية من غير تلميح أو تخمين · "+item.streak+" من ٢");
     button(out,"التالي",next);
   });
 }
 run("ابدأ من جديد",()=>{
   const rows=input.value.split("\n").filter(x=>x.trim()).map(x=>x.split("|").map(x=>x.trim()));
   if(!rows.length||rows.some(x=>x.length!==2||!x[0]||!x[1])||new Set(rows.map(x=>x[0])).size!==rows.length)throw Error("كل سؤال مرة وحدة مع جوابه، وبينهم |");
   n=0;cards=rows.map(([q,a],i)=>({q,a,due:i/rows.length,streak:0,errors:0,surprises:0}));next();
 });
}
function focus(){
 note("جلسة صامتة. المؤقت يحسب الوقت حتى لو انتقلت لتطبيق ثاني. إغلاق الأداة ينهي الجلسة ويمسح الملاحظات.");
 const title=field("مهمة واحدة","input",{maxLength:100});
 const minutes=field("الدقائق","input",{type:"number",min:1,max:180,value:25});
 const clock=output(),thought=field("فكرة جانبية أرجع لها عقب","textarea",{maxLength:2000}),resume=field("أول خطوة عقب الاستراحة");
 let remaining=0,end=0,timer=0;
 function tick(){
   if(end)remaining=Math.max(0,end-Date.now());
   const seconds=Math.ceil(remaining/1000);
   clock.textContent=seconds?Math.floor(seconds/60)+" : "+String(seconds%60).padStart(2,"0"):"خلص وقتك · "+(resume.value||"خذ لك استراحة");
   if(!remaining){clearInterval(timer);end=0;}
 }
 function start(){end=Date.now()+remaining;clearInterval(timer);timer=setInterval(tick,400);tick();}
 run("ابدأ",()=>{if(!minutes.checkValidity()||!minutes.value)throw Error("اختَر من دقيقة إلى ١٨٠ دقيقة.");remaining=minutes.value*60000;start();});
 run("وقف مؤقت",()=>{if(end){tick();clearInterval(timer);end=0;}});
 run("كمّل",()=>{if(!end&&remaining)start()});
 run("نزّل ملاحظاتي",()=>save("Bella-focus.txt",[title.value,thought.value,resume.value].join("\n")));
 cleanup=()=>clearInterval(timer);
}
function game(){
 const entries=[
 ["قالت لي «انقلعي» شرد عليها؟","نقل كلام","طرد مباشر","تنقل كلام شخص ثاني وتبي رد."],
 ["سكتي!","طلب سكوت","طرد","المقصود توقف الكلام."],
 ["ليش سكتي؟","سؤال عن الصمت","أمر بالسكوت","يسأل عن سبب السكوت."],
 ["إي خوش شغل، خربت كل شي!","سخرية","مدح","آخر الجملة يقلب معنى المدح."],
 ["توني ياي","وصلت الحين","بطلع الحين","توني تدل على شي صار قبل شوي."],
 ["طاف، خل نغيّر السالفة","تجاوز الموضوع","طلب تفاصيل","يبي يطوي الموضوع."],
 ["ضايق خلقي 😂","يمكن متضايق","أكيد مرتاح","الضحكة بروحها ما تثبت شعوره."],
 ["باجر عندي امتحان","غدًا","أمس","باجر اليوم اللي عقب اليوم."],
 ["يا معوّد شكو؟","استغراب من العلاقة","سؤال عن السعر","شكو يسأل شنو علاقة شي بشي."],
 ["الشرح حيل زين","مدح قوي","ذكر حيلة","حيل تقوّي المعنى هني."]];
 const out=output();let points=0;
 function turn(i){
   out.replaceChildren();
   if(i===entries.length){out.textContent="نتيجتك "+points+" من "+i;button(out,"العب مرة ثانية",()=>{points=0;turn(0)});return;}
   const [line,yes,no,why]=entries[i];node(out,"p",(i+1)+" / "+entries.length);node(out,"b",line);
   const group=node(out,"div");
   for(const choice of Math.random()<.5?[yes,no]:[no,yes])button(group,choice,()=>{
     group.remove();if(choice===yes)points++;
     node(out,"p",(choice===yes?"صح عليك! ":"الصح «"+yes+"». ")+why);button(out,"التالي",()=>turn(i+1));
   });
 }
 turn(0);
}
function teams(){
 const people=field("الأسماء أو الألقاب · اسم بكل سطر","textarea",{rows:5,maxLength:1500});
 const n=field("عدد الفرق","input",{type:"number",value:2,min:2,max:12});
 const score=output(),list=output();let totals=[];
 function show(){score.textContent=totals.map((v,i)=>"فريق "+(i+1)+" · "+v).join("\n");}
 run("قسّم الفرق",()=>{
   const a=people.value.split("\n").map(x=>x.trim()).filter(Boolean);
   if(!n.value||!n.checkValidity()||a.length<+n.value||new Set(a).size!==a.length)throw Error("تأكد من عدد الفرق والأسماء وميّز الأسماء المتشابهة.");
   for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
   totals=Array(+n.value).fill(0);list.replaceChildren();show();
   totals.forEach((_,i)=>{
     const item=node(list,"p","فريق "+(i+1)+" · "+a.filter((_,k)=>k%totals.length===i).join("، "));
     button(item,"+١",()=>{totals[i]++;show()});button(item,"−١",()=>{totals[i]=Math.max(0,totals[i]-1);show()});
   });
 });
 run("النتيجة بالأرقام فقط",()=>{if(totals.length)save("Bella-score.txt",score.textContent)});
}
function writing(){
 note("تحليل على جهازك. التغييرات تظهر في المعاينة فقط. راجع الأسماء والأرقام قبل النسخ.");
 const text=field("مسودتك","textarea",{rows:6,maxLength:40000});
 const before=field("نسخة سابقة للمقارنة · اختياري","textarea",{rows:3,maxLength:40000});
 const from=field("المصطلح القديم","input",{maxLength:60});
 const to=field("المصطلح المعتمد","input",{maxLength:60});
 const preview=field("المعاينة","textarea",{rows:6,readOnly:true});
 const info=output();
 function show(value){
   preview.value=value;
   const lines=value.split(/\n+/).map(x=>x.trim()).filter(Boolean);
   const words=value.match(/[\p{N}\p{L}]+/gu)||[],freq=new Map();
   for(const x of lines){const k=x.split(/\s+/).slice(0,2).join(" ");freq.set(k,(freq.get(k)||0)+1);}
   const messages=["عدد الكلمات "+words.length+" · الفقرات "+lines.length+" · وقت تقريبي للعرض بسرعة ١١٠ كلمات بالدقيقة "+Math.ceil(words.length/110*60)+" ثانية"];
   const duplicate=[...freq].filter(x=>x[1]>1).map(x=>x[0]);
   if(duplicate.length)messages.push("بدايات متكررة · "+duplicate.slice(0,10).join("، "));
   if(before.value.trim()){
     const old=new Set(before.value.split(/\n+/).map(x=>x.trim()).filter(Boolean)),current=new Set(lines);
     const num=s=>digits(s).match(/[0-9]+(?:\.[0-9]+)?/g)?.join("، ")||"—";
     if(num(value)!==num(before.value))messages.push("الأرقام تغيّرت. قبل · "+num(before.value)+"\nبعد · "+num(value));
     messages.push("فقرات جديدة أو معدّلة\n"+lines.filter(x=>!old.has(x)).join("\n"),"فقرات سابقة غير مطابقة\n"+[...old].filter(x=>!current.has(x)).join("\n"));
   }
   info.textContent=messages.join("\n");
 }
 run("قارن وحلّل",()=>show(text.value));
 run("رتّب المسافات والترقيم",()=>show(text.value.replace(/[ \t]+/g," ").replace(/ +([،؟!.؛])/g,"$1").replace(/([،؛؟])(?=\p{L})/gu,"$1 ").trim()));
 run("وحّد المصطلح",()=>{if(!from.value.trim()||!to.value.trim())throw Error("حدّد المصطلحين.");show(text.value.split(from.value).join(to.value));});
 run("أخفِ البريد والأرقام الطويلة",()=>show(text.value.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g,"[بريد]").replace(/\+?[\d٠-٩](?:[ \-]?[\d٠-٩]){6,}/g,"[رقم]")));
 run("احذف الفقرات المكررة",()=>show([...new Set(text.value.split(/\n+/).map(x=>x.trim()))].join("\n")));
 run("تنزيل المعاينة",()=>save("Bella-text.txt",preview.value));
}
function accessibility(){
 const owner=scope();if(!owner)return;
 const key="bella74:view:"+owner;
 note("تخصيص شكل المحادثة على هالجهاز. وضع الدراسة يخفي زر الألعاب وأزرار الاقتراحات.");
 for(const [name,title] of [["large","تكبير الرسائل"],["space","توسيع السطور"],["contrast","تباين عالٍ"],["calm","تقليل الحركة"],["study","وضع الدراسة"],["private","تمويه المحادثة عند مغادرة الصفحة"]]){
   const el=field(title,"input",{type:"checkbox",checked:document.body.classList.contains("b74-"+name)});
   el.onchange=()=>{
     if(owner!==scope())return root.close();
     document.body.classList.toggle("b74-"+name,el.checked);
     try{localStorage.setItem(key,Array.from(document.body.classList).filter(x=>x.startsWith("b74-")).join(" "));}catch{notice.textContent="التفضيل مؤقت.";}
   };
 }
}
function habits(){
 const id=scope();if(!id)return;
 note("سجل أسبوعي محلي اختياري. تعديل الأيام ما يمسح باقي الأسبوع. بيانات الزائر مشتركة على المتصفح.");
 const key="bella74:habits:"+id, name=field("اسم العادة","input",{maxLength:48}),target=field("مرات بالأسبوع","input",{type:"number",min:1,max:7,value:4});
 const list=output();let entries=[];
 try{const data=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(data))entries=data.filter(x=>typeof x?.name==="string"&&Array.isArray(x.days)&&Number.isInteger(x.goal)).slice(0,12);}catch{}
 function commit(){
   if(id!==scope())return root.close();
   try{localStorage.setItem(key,JSON.stringify(entries));}catch{notice.textContent="ما انحفظت التغييرات على الجهاز.";}
   draw();
 }
 function draw(){
   list.replaceChildren();
   const days=Array.from({length:7},(_,i)=>new Date(Date.now()+10800000-(6-i)*86400000).toISOString().slice(0,10));
   for(const item of entries){
     const r=node(list,"article");node(r,"b",item.name);
     const hit=days.filter(d=>item.days.includes(d)).length;
     node(r,"p","آخر ٧ أيام · "+hit+" من "+item.goal+"   |   كل الأيام المنجزة "+item.days.length);
     for(const d of days){
       const checked=item.days.includes(d);
       const b=button(r,d===days[6]?"اليوم":d.slice(5),()=>{
         item.days=checked?item.days.filter(x=>x!==d):[...item.days,d];commit();
       });
       b.setAttribute("aria-pressed",String(checked));
     }
     button(r,"تعديل الهدف",()=>{const v=prompt("كم يوم بالأسبوع؟",String(item.goal));if(v&&/^[1-7]$/.test(digits(v))){item.goal=+digits(v);commit();}});
     button(r,"حذف",()=>{if(confirm("حذف العادة وسجلّها؟")){entries=entries.filter(x=>item!==x);commit();}});
   }
 }
 run("إضافة",()=>{if(!name.value.trim()||entries.length>=12||entries.some(x=>norm(x.name)===norm(name.value))||!target.value||!target.checkValidity())throw Error("حدّد اسم مختلف وهدف من ١ إلى ٧. الحد ١٢ عادة.");
 entries.push({name:name.value.trim(),goal:+target.value,days:[]});name.value="";commit();});
 run("تنزيل سجلّي",()=>save("Bella-habits.json",JSON.stringify(entries,null,2),"application/json"));draw();
}
function tracker(){
 const el=document.querySelector("#box");
 note("التصدير يشمل رسائل المحادثة الظاهرة على جهازك فقط. راجع المعاينة قبل حفظ الملف.");
 const search=field("فلتر بالنص","input",{maxLength:90});
 const who=field("الطرف","select");["الكل","أنا","بيلا"].forEach(x=>who.add(new Option(x)));
 const result=field("معاينة قابلة للتعديل","textarea",{rows:9});
 function draw(){
   result.value=Array.from(el.querySelectorAll(".m.user,.m.bot")).flatMap(row=>{
     const me=row.classList.contains("user");
     if(who.selectedIndex&&who.selectedIndex!==(me?1:2))return [];
     const clone=row.cloneNode(true);clone.querySelectorAll(".source-row,.bella-error-actions").forEach(x=>x.remove());
     const value=clone.textContent.trim();
     if(!value||!norm(value).includes(norm(search.value))||value.startsWith("بيلا تكتب"))return [];
     return [(me?"أنا · ":"بيلا · ")+value];
   }).join("\n\n");
 }
 search.oninput=who.onchange=draw;
 run("إخفاء البريد والأرقام الطويلة",()=>{result.value=result.value.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g,"[بريد]").replace(/\+?[\d٠-٩](?:[ \-]?[\d٠-٩]){6,}/g,"[رقم]");});
 run("تنزيل النص المعروض",()=>{if(result.value.trim())save("Bella-chat.txt",result.value);});draw();
}
window.addEventListener("load",()=>{
 if(!scope())return;
 try{for(const name of (localStorage.getItem("bella74:view:"+scope())||"").split(" "))if(/^b74-(large|space|contrast|calm|study|private)$/.test(name))document.body.classList.add(name);}catch{}
});
document.addEventListener("visibilitychange",()=>document.body.classList.toggle("b74-away",document.hidden));

const pages=[["علّمني وجاوبني",teach],["البحث والتلخيص في الملفات",documents],["الجداول والبيانات",numbers],["الألوان والمقارنة وإخفاء التفاصيل",photos],["خريطة الاعتماد بين المهام",graph],["مراجعة حسب الثقة",practice],["جلسة تركيز",focus],["الكتابة ومقارنة النسخ",writing],["العادات الأسبوعية",habits],["تنزيل المحادثة",tracker],["تخصيص الشاشة",accessibility],["تحدّي اللهجة الكويتية",game],["تقسيم الفرق والنقاط",teams],["المسار الحرج ووقت التسليم",board],["محاكاة قلاب JK والعدّاد",flip],["التوالي والتوازي",electric],["تدريب قانون أوم",quiz],["المنطق وخريطة كارنوف",logicLab],["اكتشف البوابة",mystery],["الوصفات والتسوّق",recipe],["تقويم المحاضرات",plans],["تقسيم التقرير",report]];
for(const [name] of pages)nav.add(new Option(name));
nav.onchange=render;
})();

