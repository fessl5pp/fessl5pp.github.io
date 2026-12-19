import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {socialPlan50} from './lib/bella-social-v50.js';
const src=fs.readFileSync('bella-workspace-v40.js','utf8');
const react=vm.runInNewContext(src.slice(src.indexOf('function react50'),src.indexOf('  const profile=document.createElement("details");'))+';react50');
let s={};
for(const t of ['ترجمي لي','ترجمي يا غبية','قالت انتي غبية','يا غبيه 😂','كلبي مريض','أنا زعلان'])assert.equal(react(s,t,100),null);
assert.equal(react(s,'انتي غبية',1000),null);
assert.equal(react(s,'يا حمارة',2000),null);
assert.equal(s.hits,2);
assert.equal(react(s,'ترجمي لي',2100),null);
assert.equal(s.hits,0);
for(const t of ['غبية','حمارة','انقلعي'])react(s,t,3000);
assert.equal(s.until,303000);
assert.equal(react(s,'مرحبا',302999).silent,true);
assert.equal(react(s,'طارئ',302999),null);
assert.equal(react({...s},'آسف',302999),null);
assert.equal(react({...s},'متضايق',302999),null);
assert.equal(react(s,'مرحبا',303000),null);
assert.equal(react(s,'غبية',320000,false),null);
const plan={critic:{enabled:false},model:{tier:'luna'},cognition:{},task:{}};
assert.equal(socialPlan50('ترجم ولخص واشرح',[],plan).plan.model.tier,'sol');
assert.equal(socialPlan50('لا قصدي الثاني',[],plan).plan.critic.enabled,true);
assert.match(socialPlan50('زعلان 😂',[],plan).instruction,/بجدية/);
assert.match(socialPlan50('ما فهمت',[],plan).instruction,/غير المباشر/);
const user=content=>({role:'user',content});
const bot=content=>({role:'assistant',content});
const voice=(msg,...history)=>socialPlan50(msg,history,plan).instruction;
assert.match(voice('يا حمارة',user('ههههه'),bot('منو خسر؟ 😂')),/ميانة/);
assert.doesNotMatch(voice('يا حمارة'),/ميانة/);
assert.doesNotMatch(voice('قالت يا غبية 😂'),/ميانة/);
assert.match(voice('لا تطقطقين 😂'),/بجدية/);
assert.match(voice('مادري',user('متضايق'),bot('شنو صار؟')),/بجدية/);
assert.match(voice('تمام',bot('نوقف؟')),/آخر رد كان سؤال/);
assert.match(voice('آسف ترجمي لي'),/الاعتذار/);
assert.match(voice('نجحت'),/الفرحة/);
assert.match(voice('بس بفضفض'),/الفضفضة/);
assert.match(voice('شنو',user('شنو'),bot('ها؟')),/كرّر كلامه/);
assert.doesNotMatch(voice('اي',user('متضايق'),user('نجحت')),/بجدية/);
assert.doesNotMatch(voice('هلا',bot('SECRET_TEXT')),/SECRET_TEXT/);
console.log('Conversation, temper, repair, routing and privacy tests passed');


assert.match(socialPlan50('هلا',[],plan,'close').instruction,/ميانة قوية/);
assert.match(socialPlan50('هلا',[],plan,'familiar').instruction,/بينكم معرفة/);
assert.match(socialPlan50('هلا',[],plan,'friends').instruction,/بينكم ميانة/);
assert.match(socialPlan50('هلا',[],plan,'constructor').instruction,/بداية تعارف/);
assert.match(voice('غير الموضوع',bot('شنو صار؟')),/بدون إلحاح/);
assert.match(voice('نلعب',user('متضايق')),/هدوء الرد/);
assert.match(voice('اي خوش شغل'),/سخرية/);
assert.match(voice('هههه',user('لا تطقطقين')),/بلا مزح/);
const local60={events:[],shared:[],follow:true};
const ui60={field:()=>({}),state:()=>local60,settings:()=>({scope:'auto'}),day:()=>new Date(Date.now()+10800000).toISOString().slice(0,10),input:{value:''},dialog:{},document:{getElementById:()=>({classList:{contains:()=>true}}),querySelector:()=>null},save50(){},window:{addMsg(){ui60.sent++}},sent:0};
vm.runInNewContext(src.slice(src.indexOf('  function remember60'),src.indexOf('  field("follow").onchange')),ui60);
ui60.remember60(local60,'تذكري نكتتنا سالفة القهوة');
ui60.remember60(local60,'تذكري نكتتنا سالفة القهوة');
ui60.remember60(local60,'تذكري نكتتنا 12345678');
assert.equal(local60.shared.length,1);
ui60.remember60(local60,'ما عندي اختبار باجر');
assert.equal(local60.events.length,0);
ui60.remember60(local60,'عندي اختبار باجر');
assert.equal(local60.events.length,1);
local60.events[0].date=new Date(Date.now()-21*3600000).toISOString().slice(0,10);
ui60.followUp60();ui60.followUp60();
assert.equal(ui60.sent,1);

const speakSrc=fs.readFileSync('bella-voice.js','utf8');
const controls={firstChild:{},lastChild:{},children:[{},{}]};
const win={classList:{contains:()=>true}},inp={value:'',addEventListener(){}};
const nodes={win,inp,bw40:{after(){}}};
let recognizer,sent,hidden;
const env={
  document:{createElement:()=>controls,getElementById:k=>nodes[k],querySelector:()=>null,addEventListener:(k,f)=>{hidden=f;}},
  window:{confirm:()=>true,addEventListener(){},SpeechRecognition:class{start(){recognizer=this}abort(){this.aborted=true}},
    send:async()=>{sent=inp.value;inp.value='';return true}},
  MutationObserver:class{observe(){}},setTimeout,clearTimeout
};
vm.runInNewContext(speakSrc,env);
controls.firstChild.onclick();
assert.equal(env.window.BellaVoice.calling,true);
await recognizer.onresult({results:[[{transcript:'يا هلا'}]]});
assert.equal(sent,'يا هلا');
const old=recognizer;
controls.lastChild.onclick();
assert.notEqual(old,recognizer);
env.document.hidden=true;hidden();
assert.ok(recognizer.aborted);
assert.equal(env.window.BellaVoice.calling,false);
assert.equal(env.window.BellaVoice.enabled,false);
console.log('V60 social, event, voice and interruption tests passed');

const plus=vm.runInNewContext(src.slice(src.indexOf("function plusActive"),src.indexOf("  function showPlan"))+";plusActive");
for(const plan of ["Pro","Ultimate","Free","VIP",null])assert.equal(plus({plan,expires:"2030-01-01"},"2026-12-19"),false);
assert.equal(plus({plan:"Plus",expires:"2026-12-19"},"2026-12-19"),true);
assert.equal(plus({plan:"Plus",expires:"2026-12-19"},"2026-12-20"),false);
const ownerCode=fs.readFileSync("bella-owner-center.js","utf8");
assert.match(ownerCode,/data-price/);
assert.doesNotMatch(ownerCode,/<option>(Pro|Ultimate|VIP)<\/option>/);
console.log("Plus-only membership and expiration checks passed");

const {attachment71,voiceConfig71,live71}=await import('./lib/bella-v71.js');
const encode71=(mime,value)=>"data:"+mime+";base64,"+Buffer.from(value).toString("base64");
assert.equal(attachment71(encode71("application/pdf","%PDF-1.7")).type,"input_file");
assert.equal(attachment71(encode71("image/jpeg",[255,216,255,215])).type,"input_image");
assert.match(attachment71(encode71("text/plain","الكويت")).text,/الكويت/);
for(const bad of [null,"https://example.com",encode71("image/jpeg","not image"),encode71("text/plain","x".repeat(48001)),encode71("image/svg+xml","x")])assert.equal(attachment71(bad),null);
const cfg71=voiceConfig71({humor:1,warmth:2},"unknown");
assert.equal(cfg71.audio.input.turn_detection.interrupt_response,true);
assert.equal(cfg71.audio.output.voice,"marin");
const orig71=globalThis.fetch;
try{
 const response={status(code){this.code=code;return this;},json(data){this.data=data;},setHeader(){}};
 let enabled=false,calls=0;
 globalThis.fetch=async(url,init)=>{
   if(url.includes("bella_options_v71"))return {ok:true,json:async()=>({permitted:enabled,humor:1,warmth:1})};
   calls++;assert.equal(init.body.get("sdp"),"offer");return {ok:true,text:async()=>"answer"};
 };
 const request={headers:{},body:{sdp:"offer"}};
 await live71(request,response,"mock");assert.equal(response.code,403);assert.equal(calls,0);
 enabled=true;await live71(request,response,"mock");assert.equal(response.data.sdp,"answer");assert.equal(calls,1);
}finally{globalThis.fetch=orig71;}
const pick=vm.runInNewContext(src.slice(src.indexOf("  function pickFacts71"),src.indexOf("  function context50"))+";pickFacts71",{norm:x=>x});
const facts=[{kind:"شخص",name:"عيسى",desc:"رفيجي بالجامعة"},{kind:"هدف",name:"معدلي",desc:"امتياز"}];
assert.equal(pick(facts,"تذكرين عيسى؟").length,1);
assert.equal(pick(facts,"السلام عليكم").length,0);
assert.match(voice("الثاني"),/مرجع الكلمة/);
assert.match(voice("قلت لج أبي الأحمر"),/الجواب المرفوض/);
console.log("V71 context, relevance, media and simulated realtime permissions passed");
