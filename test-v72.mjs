import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const read=p=>fs.readFileSync(p,"utf8");
const pick=(p,a,b)=>{const s=read(p);assert.ok(s.indexOf(a)>=0&&s.indexOf(b,s.indexOf(a))>s.indexOf(a));return s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));};
const script=pick("script.js","function detectName(","function addNameFlavor(")+pick("script.js","function getReply(","async function send(");
const env={activeGame:null,s:{xp:0},save(){},kuwaitFx(){},giveGift(){throw Error("unwanted gift")}};
vm.runInNewContext(script,env);
for(const t of ["أنا زعلان","أنا عندي امتحان","شنو اسمي؟","قارن الكويت وعمان","وضح لي بمثال مثل الأول","اشرح معنى وردة","كمل مثل قبل","عطني اسم كافيه حق المشروع"])assert.equal(env.getReply(t),null,t);
assert.equal(env.s.userName,undefined);
assert.equal(env.s.xp,0);
env.detectName("اسمي فيصل");assert.equal(env.s.userName,"فيصل");
const memory={stored:[],addMemory(t){memory.stored.push(t)}};
vm.runInNewContext(pick("bella-vnext.js","function learnFromText","function trackStyle"),memory);
for(const t of ["تذكرين عيسى؟","لا تحفظي هالمعلومة","إذا قلت تذكري شي شتسوين؟"])memory.learnFromText(t);
assert.equal(memory.stored.length,0);
memory.learnFromText("احفظي إني أحب البحر");assert.equal(memory.stored[0],"أحب البحر");
const context={};
vm.runInNewContext(pick("bella-context.js","function normalize(","function settings(")+pick("bella-context.js","function isClearCommand(","function recordTurn("),context);
assert.equal(context.isClearCommand("لا تمسحين شي لو قلت انسي كل شي"),false);
assert.equal(context.isClearCommand("انسي كل شي"),true);
assert.equal(context.isClearCommand("امسحي ذاكرتج"),true);
assert.doesNotMatch(read("bella-ultimate-content.js"),/AudioContext|data-setting="sfx"/);
const requests=[];
let mode="ok";
process.env.OPENAI_API_KEY="test-only";
globalThis.fetch=async(url,init={})=>{
  const json=(data,status=200)=>Response.json(data,{status});
  if(typeof url==="string"&&url.includes("supabase.co/")){
    if(url.endsWith("bella_account_status"))return json({account_status:"active",staff_role:"user"});
    if(url.endsWith("bella_claim_ai_request_v50"))return json({allowed:true,live_web_enabled:true});
    if(url.endsWith("bella_options_v71"))return json({uploads:true,humor:1,warmth:2});
    return json({});
  }
  if(url instanceof URL){
    assert.equal(url.href,"https://api.openai.com/v1/responses");
    return json({output:[{type:"message",content:[{type:"output_text",text:"KEEP"}]}]});
  }
  assert.equal(url,"https://api.openai.com/v1/responses");
  const payload=JSON.parse(init.body);requests.push(payload);
  if(mode==="missing"&&payload.model==="gpt-5-mini")return json({error:{code:"model_not_found"}},404);
  if(mode==="quota")return json({error:{code:"insufficient_quota"}},429);
  if(mode==="partial")return json({status:"incomplete",output:[]});
  if(payload.stream)return new Response('data: {"type":"response.output_text.delta","delta":"هلا"}\n\ndata: {"type":"response.completed"}\n\n',{headers:{"content-type":"text/event-stream"}});
  return json({output:[{type:"message",content:[{type:"output_text",text:"هلا فيصل"}]}]});
};
const {default:handler}=await import("./api/gated-chat.js");
async function chat(body,status=200,member=false){
  const req={method:"POST",headers:{"content-type":"application/json",...(member?{authorization:"Bearer test"}:{})},body};
  const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.statusCode=n;return this},json(data){this.data=data;return this},write(buffer){this.stream=(this.stream||"")+String(buffer)},end(){}};
  await handler(req,res);assert.equal(res.statusCode,status,JSON.stringify(res.data));return res;
}
await chat(null,400);
await chat({message:" "},400);
await chat({message:"ع".repeat(4001)},413);
await chat({message:"بيلا",attachment:"wrong"},400);
const file="data:text/plain;base64,"+Buffer.from("درس الكهرباء").toString("base64");
await chat({message:"بيلا",attachment:file},403);
assert.equal(requests.length,0);
const response=await chat({message:"بيلا",history:[null,{role:"assistant",content:"هلا"}]});
assert.equal(response.data.reply,"هلا فيصل");
for(const message of ["وش تبغى الحين مره حلو كذا","عايز أعرف إزاي أتكلم كده دلوقتي","شو بدك تحكي معي كتير هيك"]){
  await chat({message,audiencePreference:{dialect:"auto"}});
  assert.match(requests.at(-1).instructions,/ثبّتي الكويتي/);
}
await chat({message:"يا حمارة"});
assert.match(requests.at(-1).instructions,/حادّة وواثقة/);
await chat({message:"شلونج",audiencePreference:{dialect:"iraqi"}});
assert.match(requests.at(-1).instructions,/تكيّفي مع اللهجة العراقية/);
assert.doesNotMatch(requests.at(-1).instructions,/ثبّتي الكويتي/);

await chat({message:"بيلا",attachment:file,workspace:{scope:"single"},history:[{role:"user",content:"other"}]},200,true);
assert.equal(requests.at(-1).input.length,1);
assert.match(requests.at(-1).input[0].content[1].text,/الكهرباء/);
mode="missing";await chat({message:"بيلا"});
assert.equal(requests.at(-1).model,"gpt-4.1-mini");
mode="partial";await chat({message:"بيلا"},502);
mode="quota";const count=requests.length;await chat({message:"بيلا"},503);assert.equal(requests.length,count+1);
mode="ok";assert.match((await chat({message:"هلا",stream:true})).stream,/هلا/);
console.log("V72 full chat path with simulated services, command recognition, local memory and silent games passed");

const checked73=await chat({message:"شرايج",workspace:{task:"compare"},stream:true});
assert.equal(checked73.headers["X-Bella-Critic"],"selected");
assert.equal(checked73.data.intelligence.critic,"kept");
assert.match(requests.at(-1).instructions,/حلين مختلفين/);
for(const scope of ["single","recent","auto"]){
  await chat({message:"هلا",workspace:{scope},personal50:["تفضيل لفظي: رمزالمعجم"]});
  assert.equal(requests.at(-1).instructions.includes("رمزالمعجم"),scope==="auto");
}
const delta='data: {"type":"response.output_text.delta","delta":"هلا"}\n\n';
let timeoutFn, timeoutCleared=false;
const browser={
  addEventListener(){}, BellaSpeed:{supportsStreaming:()=>true},
  async fetch(_,opts){
    const stream=new ReadableStream({start(controller){
      controller.enqueue(new TextEncoder().encode(delta));
      opts.signal.addEventListener("abort",()=>controller.error(new Error("timeout")));
    }});
    return new Response(stream,{headers:{"Content-Type":"text/event-stream"}});
  }
};
vm.runInNewContext(read("bella-runtime.js"),{window:browser,Response,Headers,TextDecoder,AbortController,
  setTimeout(fn){timeoutFn=fn;return 1},clearTimeout(){timeoutCleared=true},navigator:{onLine:true},console:{error(){},warn(){}}});
const runtime=browser.BellaRuntime;
const full=await runtime.consumeChatStream(new Response(delta+'data: {"type":"response.completed"}\n\n'));
assert.equal((await full.json()).reply,"هلا");
assert.equal((await runtime.consumeChatStream(new Response(delta))).status,503);
assert.equal((await browser.fetch("/api/chat",{body:"{"})).status,503);
const pending=browser.fetch("/api/chat",{body:'{"message":"هلا"}'});
await new Promise(resolve=>setImmediate(resolve));
assert.equal(timeoutCleared,false);
timeoutFn();
assert.equal((await pending).status,503);
assert.equal(timeoutCleared,true);
const turns=[["user","قبل المسح"],["bot","هلا"],["user","انسي كل شي"],["user","بعد المسح"],["bot","الرد انقطع بالنص"],["user","الحين"]];
const historyEnv={document:{querySelectorAll:()=>turns.map(([role,text])=>({text,classList:{contains:r=>r===role}}))},messageText:n=>n.text,norm:t=>t,window:browser};
vm.runInNewContext(pick("bella-vnext.js","function isLocalClearCommand","function addTimestampToLast"),historyEnv);
assert.deepEqual(Array.from(historyEnv.recentHistory("الحين"),x=>x.content),["بعد المسح"]);
console.log("Stream cleanup and local history tests passed");
const lab={};
const ui73="bella-workspace-v40.js",live73="bella-live-v71.js";
vm.runInNewContext(pick(live73,"function divider73","const tools=document")+pick(live73,"function bounds73","const crop=document")+pick(ui73,"function difficulty73","function ask()")+pick(ui73,"function pair73","function state()")+pick("bella-owner-analytics.js","function guidance73","async function load(section)"),Object.assign(lab,{norm:x=>x.trim()}));
assert.equal(lab.divider73(12,1000,2000).out,8);
assert.equal(lab.divider73(5,0,0),null);
assert.equal(lab.scenario73(7,2,10,3).margin,-2);
assert.equal(lab.scenario73(3,2,10,3).required,null);
assert.equal(lab.compare73([[0,5,6]]),null);
assert.equal(lab.compare73([[2,6,8],[1,3,0]]).a,5);
for(const [g,bits] of Object.entries({AND:"0001",OR:"0111",XOR:"0110",NOR:"1000",NAND:"1110",XNOR:"1001"})){
  for(let i=0;i<4;i++)assert.equal(lab.logic73(g,i>>1,i%2),Number(bits[i]));
}
assert.deepEqual(Array.from(lab.bounds73(800,600,25,10,50,60)),[200,60,400,360]);
assert.deepEqual([lab.difficulty73(0,true),lab.difficulty73(1,false),lab.difficulty73(3,false)],[2,4,0]);
const person={words73:[]};
assert.ok(lab.update73(person,"اخرسي","سكتي"));
assert.ok(!lab.update73(person,"سكتي","اخرسي"));
assert.ok(!lab.update73(person,"<script>","سكتي"));
assert.ok(lab.update73(person,"اخرسي","بس عاد"));
assert.equal(person.words73.length,1);
assert.match(lab.guidance73({chat_messages:30,feature_uses:0},[],7),/النقرات/);
console.log("Bella 73 lab, local vocabulary, privacy, review and analytics passed");
// Verify the actual attachment controller with a deterministic canvas/file reader.
const elements73=[],drawn73=[];
class Element73 {
  constructor(tag){this.tag=tag;this.style={};this.parts={};this.children=[];elements73.push(this);}
  set innerHTML(v){this.children=[new Element73("left"),new Element73("right")];}
  get firstChild(){return this.children[0]}
  get lastChild(){return this.children.at(-1)}
  get valueAsNumber(){return +this.value}
  before(){} after(){} append(...items){this.children.push(...items)}
  focus(){} setAttribute(){} removeAttribute(){}
  querySelector(s){return this.parts[s]??=new Element73(s)}
  querySelectorAll(){return this.children}
  showModal(){this.open=true}
  close(){this.open=false;this.onclose?.()}
  getContext(){return {fillRect(){},drawImage:(img,...args)=>drawn73.push(args)}}
  toDataURL(){return "data:image/jpeg;base64,Q1JPUA=="}
}
let id73="user:a";
const win73={addEventListener(){},BellaContext:{personalScope:()=>id73}};
const dom73={window:win73,document:{getElementById:id=>new Element73(id),createElement:t=>new Element73(t),body:new Element73("body")},
 MutationObserver:class{observe(){}},FileReader:class{readAsDataURL(){this.result="data:image/png;base64,T1JJR0lOQUw=";this.onload()}}};
vm.runInNewContext(read(live73).split("\n})();")[0]+"\n})();",dom73);
const picker73=elements73.find(x=>x.type==="file");
picker73.files=[{name:"image.png",size:8,type:"image/png"}];
await picker73.onchange();
elements73.find(x=>x.textContent==="معاينة وقص").onclick();
const editor73=elements73.find(x=>x.id==="crop73");
const image73=editor73.querySelector("img");
Object.assign(image73,{naturalWidth:800,naturalHeight:600});image73.onload();
elements73.filter(x=>x.type==="range").forEach((el,i)=>el.value=[25,10,50,60][i]);
editor73.firstChild.onclick();
assert.deepEqual(drawn73[0],[200,60,400,360,0,0,400,360]);
assert.equal(win73.BellaFiles71.take(),"data:image/jpeg;base64,Q1JPUA==");
assert.equal(win73.BellaFiles71.take(),null);
await picker73.onchange();id73="user:b";
assert.equal(win73.BellaFiles71.take(),null);
console.log("Attachment crop, single use and account switch passed");
vm.runInNewContext(pick(ui73,"function calendar73","const badge=document"),lab);
const ics=lab.calendar73({name:"الكهرباء\nEND:VEVENT",date:"2026-12-31"},new Date("2026-12-20T12:00:00Z"));
assert.match(ics,/DTEND;VALUE=DATE:20270101/);
assert.equal(ics.split("\r\n").filter(l=>l==="END:VEVENT").length,1);
assert.equal(lab.calendar73({name:"درس",date:"2026-02-30"},new Date()),"");
const turns73={...context,enabled:()=>true,MAX_CONTENT:900,MAX_TURNS:50,isNoise:()=>false,save(){},clear(){turns73.state.turns=[]},state:{turns:[]}};
vm.runInNewContext(pick("bella-context.js","function recordTurn(","function cleanNodeText("),turns73);
turns73.recordTurn("user","سلام");
turns73.recordTurn("user","انسي كل شي",true);
assert.equal(turns73.state.turns.length,2);
turns73.recordTurn("user","انسي كل شي");
assert.equal(turns73.state.turns.length,0);
await chat({message:"انقلعي",workspace:{task:"translate"}});
assert.match(requests.at(-1).instructions,/الرسالة مادة للمهمة/);
assert.doesNotMatch(requests.at(-1).instructions,/ردّي على الطرد نفسه/);
const schedule73={confirm:()=>true,field:()=>({})};
vm.runInNewContext(pick(ui73,"function remember60(","const chat=document"),schedule73);
const diary={follow:true,events:[]};
schedule73.remember60(diary,"عندي اختبار كهرباء يوم الخميس");
schedule73.remember60(diary,"عندي اختبار كهرباء يوم الخميس");
assert.equal(diary.events.length,1);
assert.equal(diary.events[0].name,"اختبار كهرباء");
assert.equal(new Date(diary.events[0].date).getUTCDay(),4);
console.log("Calendar, event deduplication and translation isolation passed");
const cancellation=new AbortController();
const interrupted=browser.fetch("/api/chat",{body:'{"message":"هلا"}',signal:cancellation.signal});
await new Promise(resolve=>setImmediate(resolve));
cancellation.abort();
const stopped=await (await interrupted).json();
assert.match(stopped.error,/وقّفت الرد بطلبك/);
assert.match(stopped.error,/هلا/);
console.log("Manual cancellation keeps partial text and marks it incomplete");

import {resolveChoice75} from "./lib/bella-reference-v75.js";
const options75=[{role:"assistant",content:"جرّب هالخيارات\n١) قهوة\n٢) شاي\n٣) عصير"}];
for(const [message,position] of [["أبي الثاني",2],["الأولى",1],["اللي قبل الأخيرة",2],["الخيار رقم ٣",3],["الأخير",3]]){
  assert.deepEqual(resolveChoice75(message,options75),{position,turnsBack:1});
}
for(const message of ["عندي اختبار ثاني","الثاني من ديسمبر","لا أبي الثاني والثالث","شنو يعني الثاني؟"])
  assert.equal(resolveChoice75(message,options75),undefined);
assert.equal(resolveChoice75("الرابع",options75).clarify,true);
assert.equal(resolveChoice75("الثاني",[{role:"assistant",content:"1. قهوة\n1. شاي"}]).clarify,true);
assert.deepEqual(resolveChoice75("لا، قصدي الثالث",[...options75,{role:"user",content:"الثاني"},{role:"assistant",content:"تبيه بحليب؟"}]),{position:3,turnsBack:3});
turns73.recordTurn("assistant",options75[0].content);
assert.equal(turns73.state.turns.at(-1).content,options75[0].content);
await chat({message:"أبي الثاني",history:options75,workspace:{task:"auto",scope:"auto"}});
assert.match(requests.at(-1).instructions,/"listChoice75":\{"position":2,"turnsBack":1\}/);
await chat({message:"أبي الثاني",history:options75,workspace:{scope:"single"}});
assert.doesNotMatch(requests.at(-1).instructions,/"listChoice75":/);
const facts75={};
vm.runInNewContext(pick("bella-workspace-v40.js","function pickFacts71(","function context50("),facts75);
const people75=[{kind:"شخص",name:"عيسى",tag:"الجامعة",desc:"خاص١"},{kind:"شخص",name:"عيسى",tag:"الدوام",desc:"خاص٢"},{kind:"شخص",name:"علي",desc:"خاص٣"}];
const recall75=m=>facts75.pickFacts71(people75,m).join("");
assert.equal(recall75("السلام عليك، مرّيت على الجامعة"),"");
assert.match(recall75("تذكرين عيسى؟"),/الجامعة أو الدوام/);
assert.doesNotMatch(recall75("عيسى"),/خاص/);
assert.match(recall75("عِيسَى الجامعه"),/خاص١$/);
assert.doesNotMatch(recall75("عيسى الجامعة"),/خاص٢/);
people75[0].muted75=true;
assert.equal(recall75("عيسى الجامعة"),"");
assert.equal(recall75("عيسى"),"");
assert.match(recall75("عيسى الدوام"),/خاص٢/);
const draft75={value:"خل نكمل"},btn75={disabled:false};
const paused75={sending:false,document:{getElementById:()=>draft75,querySelector:()=>btn75,querySelectorAll:()=>[]},window:{BellaPersonal50:{observe:()=>({silent:true})},__bellaEmergencySend(){throw Error("unexpected send")}},showToast(t){paused75.notice=t}};
vm.runInNewContext(pick("bella-vnext.js","window.send = async function vNextSend","function replyFx")+pick("index.html","window.__bellaSubmit = async function","document.addEventListener('keydown'"),paused75);
await paused75.window.__bellaSubmit();
assert.equal(draft75.value,"خل نكمل");
assert.match(paused75.notice,/بالخانة/);
assert.equal(btn75.disabled,false);
assert.equal(paused75.window.__bellaSubmitBusy,false);
console.log("Bella 75 list references, private name matching and paused drafts passed");
const dom75={};
vm.runInNewContext(pick("bella-vnext.js","function messageText(","function isLocalClearCommand(")+pick("bella-context.js","function cleanNodeText(","function observeMessages("),dom75);
for(const parse of [dom75.messageText,dom75.cleanNodeText]){
  let separator="";
  const clone={querySelectorAll:s=>s==="br"?[{replaceWith:t=>{separator=t}}]:[],get innerText(){return "1. قهوة"+separator+"2. شاي"}};
  assert.equal(parse({cloneNode:()=>clone}),"1. قهوة\n2. شاي");
}

people75[0].muted75=false;
const ask76=[{role:"user",content:"تذكرين عيسى؟"},{role:"assistant",content:"تقصد عيسى الجامعة ولا عيسى الدوام؟"}];
const who76=(text,history=ask76)=>facts75.pickFacts71(people75,text,history).join("");
for(const t of ["الجامعة","مال الجامعة","اللي بالجامعة","لا، قصدي الجامعة"]){
  assert.match(who76(t),/خاص١$/);
  assert.doesNotMatch(who76(t),/خاص٢/);
}
assert.match(who76("الدوام"),/خاص٢$/);
for(const t of ["ما أقصد الجامعة","الجامعة والدوام","شنو الجامعة؟","الجامعة مو الدوام"])assert.equal(who76(t),"");
assert.equal(who76("الجامعة",[ask76[0],{role:"assistant",content:"شخبار الجامعة والدوام؟"}]),"");
assert.equal(who76("الجامعة",[{role:"user",content:"شخبارج؟"},ask76[1]]),"");
people75[0].muted75=true;
assert.equal(who76("الجامعة"),"");
const bullet76=[{role:"assistant",content:"جرب هالثلاثة\n- قهوة\n- شاي\n- عصير"}];
for(const list of [options75,bullet76]){
  assert.deepEqual(resolveChoice75("قارني بين الأول والأخير",list),{compare:[1,3],turnsBack:1});
  assert.deepEqual(resolveChoice75("شالفرق بين ٢ و ١؟",list),{compare:[2,1],turnsBack:1});
  assert.equal(resolveChoice75("قارن الثاني مع الرابع",list).clarify,true);
  assert.equal(resolveChoice75("قارن الثالث مع الأخير",list).clarify,true);
  assert.equal(resolveChoice75("قارن الأول مع ديسمبر",list),undefined);
}
const events76={follow:true,events:[]};
for(const t of ["عندي اختبار كهرباء باجر","عندي باجر اختبار كهرباء","عندي اختبار فيزياء باجر","عندي برزنتيشن ET 131 عقب باجر","عندي بعد باجر برزنتيشن ET131","عندي اليوم مباراة","عندي اختبار مو باجر","عندي اختبار تأجل باجر","ما عندي باجر اختبار","عندي امتحان باجر؟","عندي يمكن امتحان باجر"])schedule73.remember60(events76,t);
assert.deepEqual(events76.events.map(e=>e.name),["اختبار كهرباء","اختبار فيزياء","برزنتيشن ET 131","مباراة"]);
assert.equal(events76.events[2].date,new Date(Date.now()+10800000+2*86400000).toISOString().slice(0,10));
schedule73.confirm=()=>false;
schedule73.remember60(events76,"عندي اختبار عربي باجر");
assert.equal(events76.events.length,4);
console.log("Bella 76: disambiguation, list comparisons and Kuwait dates passed");
