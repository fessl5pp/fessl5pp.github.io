import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {socialPlan50} from './lib/bella-social-v50.js';
const src=fs.readFileSync('bella-workspace-v40.js','utf8');
const react=vm.runInNewContext(src.slice(src.indexOf('function react50'),src.indexOf('  const profile=document.createElement("details");'))+';react50');
let s={};
for(const t of ['ترجمي لي','ترجمي يا غبية','قالت انتي غبية','يا غبيه 😂','كلبي مريض','أنا زعلان'])assert.equal(react(s,t,100),null);
const first=react(s,'انتي غبية',1000);
const second=react(s,'يا حمارة',2000);
assert.ok(first.angry && second.angry && first.reply && second.reply);
assert.notEqual(first.reply,second.reply);
for(const t of ['ياحمارة','يا بيلا، إنتي غبيييية!','انتي يا غبية','كلي تبن','طقي راسج','يا سامجة'])assert.ok(react({},t,1000).angry,t);
for(const t of ['جوابج غلط','غبية شنو معناها','أنا غبي','قال لي يا حمارة','يا كلبتي','يا غبية ساعديني بسرعة','يا حمارة 😂'])assert.equal(react({},t,1000),null,t);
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
const silent={window:{},localStorage:{removeItem(){},getItem(){return '{"voiceEnabled":true}'},setItem(k,v){assert.equal(JSON.parse(v).voiceEnabled,false)}}};
vm.runInNewContext(speakSrc,silent);
assert.equal(silent.window.BellaVoice.enabled,false);
assert.equal(silent.window.BellaVoice.toggle(),false);
assert.equal(silent.window.BellaVoice.speak("test"),false);

const plus=vm.runInNewContext(src.slice(src.indexOf("function plusActive"),src.indexOf("  function showPlan"))+";plusActive");
for(const plan of ["Pro","Ultimate","Free","VIP",null])assert.equal(plus({plan,expires:"2030-01-01"},"2026-12-19"),false);
assert.equal(plus({plan:"Plus",expires:"2026-12-19"},"2026-12-19"),true);
assert.equal(plus({plan:"Plus",expires:"2026-12-19"},"2026-12-20"),false);
const ownerCode=fs.readFileSync("bella-owner-center.js","utf8");
assert.match(ownerCode,/data-price/);
assert.doesNotMatch(ownerCode,/<option>(Pro|Ultimate|VIP)<\/option>/);
console.log("Plus-only membership and expiration checks passed");

const {attachment71}=await import('./lib/bella-v71.js');
const encode71=(mime,value)=>"data:"+mime+";base64,"+Buffer.from(value).toString("base64");
assert.equal(attachment71(encode71("application/pdf","%PDF-1.7")).type,"input_file");
assert.equal(attachment71(encode71("image/jpeg",[255,216,255,215])).type,"input_image");
assert.match(attachment71(encode71("text/plain","الكويت")).text,/الكويت/);
for(const bad of [null,"https://example.com",encode71("image/jpeg","not image"),encode71("text/plain","x".repeat(48001)),encode71("image/svg+xml","x")])assert.equal(attachment71(bad),null);
const controlSrc=fs.readFileSync("lib/bella-control.js","utf8");
const router=controlSrc.slice(controlSrc.indexOf("function isModelAvailabilityError"),controlSrc.indexOf("function installOpenAiPersonaPatch"));
const requests=[];
const run=vm.runInNewContext(router+";fetchOpenAiWithFallback",{nativeFetch:async(_,init)=>{
  requests.push(JSON.parse(init.body));
  return requests.length===1?new Response(JSON.stringify({error:{code:"model_not_found"}}),{status:404}):new Response("ok");
}});
assert.ok((await run("mock",{}, {model:"gpt-6-luna",reasoning:{effort:"low"},text:{verbosity:"low"}})).ok);
assert.deepEqual(requests.map(x=>x.model),["gpt-5-mini","gpt-4.1-mini"]);
assert.equal(requests[1].reasoning,undefined);
assert.equal(requests[1].text.verbosity,undefined);
const pick=vm.runInNewContext(src.slice(src.indexOf("  function pickFacts71"),src.indexOf("  function context50"))+";pickFacts71",{norm:x=>x});
const facts=[{kind:"شخص",name:"عيسى",desc:"رفيجي بالجامعة"},{kind:"هدف",name:"معدلي",desc:"امتياز"}];
assert.equal(pick(facts,"تذكرين عيسى؟").length,1);
assert.equal(pick(facts,"السلام عليكم").length,0);
assert.match(voice("الثاني"),/مرجع الكلمة/);
assert.match(voice("قلت لج أبي الأحمر"),/الجواب المرفوض/);
console.log("V71 context, relevance, media and silent mode and simulated model fallback passed");


assert.match(voice("يا حمارة"),/حادّة وواثقة/);
assert.match(voice("يا بيلا، يا غبية",user("يا حمارة"),bot("هذي أقوى وحدة؟")),/كرّر السب/);
for(const msg of ["غبي شنو معناها","قال لي يا حمار","انتي غلطانة","ردج غلط","ترجمي يا حمارة","يا حمارة أنا متضايق"])assert.doesNotMatch(voice(msg),/حادّة وواثقة|كرّر السب/);

for (const msg of ["انقلعي","إذلفي","اذلف","تقلعي","يا بيلا، انقلعييي!"]) {
  for(const address of ["male","female","neutral"]) {
    for(const seed of [0,0.4,0.99]) {
      const run=vm.runInNewContext(src.slice(src.indexOf('function react50'),src.indexOf('  const profile=document.createElement("details");'))+';react50',{Math:{random:()=>seed,floor:Math.floor}});
      const state={};
      const first=run(state,msg,1,true,address).reply;
      const second=run(state,msg,2,true,address).reply;
      assert.notEqual(first,second);
      for(const reply of [first,second]){
        assert.match(reply,/نقلع|ذلف|الباب/);
        assert.doesNotMatch(reply,/سكت|لسان/);
      }
      assert.match(run(state,msg,3,true,address).reply,/خمس دقايق/);
    }
  }
  assert.match(voice(msg),/ردّي على الطرد/);
}
assert.match(voice("اذلفي 😂"),/ردّي على الطرد/);
assert.match(voice("اخرسي"),/الإسكات/);
assert.doesNotMatch(react({},"اخرسي",10).reply,/الباب|ذلف|نقلع/);
for(const msg of ["قالت لي انقلعي","انقلعي تعني اذهبي","اذلفي شنو معناها","ترجمي انقلعي"]){
  assert.equal(react({},msg,10),null);
  assert.doesNotMatch(voice(msg),/ردّي على الطرد/);
}
console.log("Kuwaiti dismissal and silence replies passed");
for(const t of ["سكتي","اسكتي","سكّتي","بيلا، سكتي!","اخرسي"]){
  assert.match(voice(t),/الإسكات/);
  assert.match(react({},t,1000).reply,/سكت|سكّت/);
}
for(const t of ["سكتي شوي لو سمحتي","ليش سكتي؟","شنو يعني سكتي","سكتي 😂","قالت لي سكتي"])assert.equal(react({},t,1000),null);
assert.doesNotMatch(voice("سكتي شوي لو سمحتي"),/الإسكات/);
assert.match(voice("نفسه بس غيّري اللون"),/تعديل جزئي/);
assert.match(voice("متأكدة؟"),/بدليل مستقل/);
assert.match(voice("مالها دخل"),/وين صار الخلط/);
for(const [line,words] of [["يا فاشلة",/الغلط|الدليل/],["يا سامجة",/النكتة|دمك/],["كلي تبن",/بالعافية|عزيمتك/]])assert.match(react({},line,10).reply,words);
for(const t of ["يا بيلا، أنا آسف","مو قصدي","كنت أتغشمر","لا تزعلين","كنت أطقطق"]){
  const paused={until:500,hits:3};
  assert.equal(react(paused,t,100),null);
  assert.equal(paused.until,0);
  assert.match(voice(t),/تقبلي الاعتذار/);
}
for(const t of ["انقلعي شمعناتها؟","اذلفي شلون تنقال بالانجليزي؟","سكتي تعتبر سبة؟","يا حمارة قالتها لي"]){
  assert.doesNotMatch(voice(t),/ردّي على الطرد|الإسكات|حادّة وواثقة/);
}
for(const t of ["ما نجحت 😂","مانقبلت","للأسف ما فزت"])assert.match(voice(t),/لا تباركين/);
assert.match(voice("مو قاعد أتغشمر 😂"),/بجدية/);
console.log("Bella 76 Kuwaiti repair, quotation and negation passed");
