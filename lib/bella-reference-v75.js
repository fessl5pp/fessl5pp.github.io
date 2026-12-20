// Return indices only. List text stays in its original, untrusted history turn.
function choice(text) {
  const normalized=text.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[\u064B-\u065Fـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه")
    .replace(/[،,!.؟?]/g," ").trim().replace(/\s+/g," ");
  const match=normalized.match(/^(?:لا )?(?:(قصدي|اقصد|ابي|ابيه|اختار|اخترت|خلنا على|كملي على|كمل على) )?(?:(?:الخيار|الاقتراح|الفكره|رقم) )?(?:رقم )?(.+)$/);
  if(!match)return;
  const word=match[2];
  if(/^\d{1,2}$/.test(word))return +word;
  if(/^(?:اللي )?قبل الاخير[ه]?$/.test(word))return -2;
  if(/^الاخيره?$/.test(word))return -1;
  const index=["اول","ثاني","ثالث","رابع","خامس","سادس","سابع","ثامن","تاسع","عاشر"].indexOf(word.replace(/^ال/,"").replace(/ه$/,"").replace(/^اولي$/,"اول").replace(/^اولى$/,"اول"));
  if(index>=0&&word.startsWith("ال"))return index+1;
}

export function resolveChoice75(message,history){
  const compare=message.trim().replace(/[ً-ْـ]/g,"").match(/^(?:قارن[ي]? (?:لي )?(?:بين )?|شنو الفرق بين |شالفرق بين |فرق[ي]? بين )(.{1,30}?)\s+(?:و\s*|مع )(.{1,30}?)$/u);
  const requested=choice(compare?compare[1]:message);
  const second=compare?choice(compare[2]):undefined;
  if(requested===undefined||(compare&&second===undefined))return;
  let i=history.length-1;
  if(history[i]?.role!=="assistant")return;
  const numbered=/^\s*(?:\*\*)?([0-9٠-٩]{1,2})[.)\-:،](?:\*\*)?\s+\S/gm;
  let rows=Array.from(history[i].content.matchAll(numbered));
  if(!rows.length && /(?:قصدي|أقصد|اقصد)/.test(message) &&
     history[i-1]?.role==="user" && choice(history[i-1].content)!==undefined &&
     history[i-2]?.role==="assistant"){
    i-=2;
    rows=Array.from(history[i].content.matchAll(numbered));
  }
  if(!rows.length){
    const bullets=Array.from(history[i].content.matchAll(/^[ \t]*[-*•][ \t]+\S/gm));
    if(bullets.length<2||bullets.some(([line])=>/^[ \t]/.test(line)))return;
    rows=bullets.map((_,j)=>[null,String(j+1)]);
  }
  if(rows.length<2)return;
  if(rows.some(([_,n],j)=>Number(n.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)))!==j+1))
    return {clarify:true};
  const position=requested<0?rows.length+1+requested:requested;
  if(position<1||position>rows.length)return {clarify:true};
  if(compare){
    const other=second<0?rows.length+1+second:second;
    if(other<1||other>rows.length||other===position)return {clarify:true};
    return {compare:[position,other],turnsBack:history.length-i};
  }
  return {position,turnsBack:history.length-i};
}
