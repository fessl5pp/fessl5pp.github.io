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
