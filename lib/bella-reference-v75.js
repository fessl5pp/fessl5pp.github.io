// Return indices only. List text stays in its original, untrusted history turn.
function normalize(text) {
  return text.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[\u064B-\u065Fـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه")
    .replace(/[،,!.؟?]/g," ").trim().replace(/\s+/g," ");
}

const correctionPattern=/^(?:لا )?(?:مو|مب|مش|ما ابي|ما اقصد) (.+?) (?:لا )?(?:قصدي|اقصد|ابي|ابيه) (.+)$/;
function choice(text) {
  let normalized=normalize(text);
  const correction=normalized.match(correctionPattern);
  if(correction){
    if(simpleChoice(correction[1])===undefined)return;
    normalized=correction[2];
  }
  return simpleChoice(normalized);
}
function simpleChoice(normalized) {
  const match=normalized.match(/^(?:لا )?(?:(قصدي|اقصد|ابي|ابيه|اختار|اخترت|خلنا على|كملي على|كمل على) )?(?:(?:الخيار|الاقتراح|الفكره|رقم) )?(?:رقم )?(.+)$/);
  if(!match)return;
  const word=match[2];
  if(/^\d{1,2}$/.test(word))return +word;
  if(/^(?:اللي )?قبل الاخير[ه]?$/.test(word))return -2;
  if(/^الاخيره?$/.test(word))return -1;
  const index=["اول","ثاني","ثالث","رابع","خامس","سادس","سابع","ثامن","تاسع","عاشر"].indexOf(word.replace(/^ال/,"").replace(/ه$/,"").replace(/^اولي$/,"اول").replace(/^اولى$/,"اول"));
  if(index>=0&&word.startsWith("ال"))return index+1;
}

function acknowledgment(text){
  // Do not carry an old list past new substantive advice, questions, or topic changes.
  const compact=text.trim();
  if(!compact||compact.length>100||/[\n\r؟?]/.test(compact))return false;
  const clean=normalize(compact);
  const ack="(?:اي|ايي|تمام|تم|اوكي|زين|ابشر|ابشري|حاضر|حاضره|حلو|خلاص|اتفقنا|اختيار (?:حلو|ممتاز|زين)|ممتاز|ماشي)";
  return new RegExp("^"+ack+"$").test(clean) ||
    (new RegExp("^(?:"+ack+" )?(?:نختار|اخترنا|اعتمدنا|خلنا على) (?:\\S+ ){0,5}\\S+$").test(clean) &&
     !/(?:موضوع ثاني|موضوع جديد|بالمناسبه|خل نغير|خلنا نغير|خل نتكلم|الحين سؤال|بعدين)/.test(clean));
}

function selectedItemQuestion(text){
  // A short pronoun-led question about the selected item is still the same exchange.
  // Only explicit corrections may cross this kind of turn; generic questions remain a boundary.
  const compact=text.trim();
  if(compact.length>100||/[\n\r]/.test(compact)||!/[؟?]$/.test(compact))return false;
  const clean=normalize(compact);
  return /^(?:تبيه|تبيها|تبيهم|تبينه|تبينها) (?:\S+ ){0,4}\S+$/.test(clean) &&
    !/(?:موضوع ثاني|موضوع جديد|بالمناسبه|خل نغير|خلنا نغير|خل نتكلم|الحين سؤال|بعدين)/.test(clean);
}
function listRows(text){
  const numbered=/^[ \t]*(?:\*\*)?([0-9٠-٩]{1,2})[.)\-:،](?:\*\*)?[ \t]+\S/gm;
  const rows=Array.from(text.matchAll(numbered));
  if(rows.length)return rows;
  const bullets=Array.from(text.matchAll(/^[ \t]*[-*•][ \t]+\S/gm));
  if(bullets.length<2||bullets.some(([line])=>/^[ \t]/.test(line)))return [];
  return bullets.map((_,j)=>[null,String(j+1)]);
}

export function resolveChoice75(message,history){
  const compare=message.trim().replace(/[ً-ْـ]/g,"").match(/^(?:قارن[ي]? (?:لي )?(?:بين )?|شنو الفرق بين |شالفرق بين |فرق[ي]? بين )(.{1,30}?)\s+(?:و\s*|مع )(.{1,30}?)$/u);
  const requested=choice(compare?compare[1]:message);
  const second=compare?choice(compare[2]):undefined;
  if(requested===undefined||(compare&&second===undefined))return;
  let i=history.length-1;
  if(history[i]?.role!=="assistant")return;
  let rows=listRows(history[i].content);
  const normalized=normalize(message);
  const isCorrection=/(?:قصدي|اقصد)/.test(normalized)||correctionPattern.test(normalized);
  if(!rows.length && (compare || isCorrection) &&
     (acknowledgment(history[i].content) || (!compare && isCorrection && selectedItemQuestion(history[i].content))) &&
     history[i-1]?.role==="user" && choice(history[i-1].content)!==undefined &&
     history[i-2]?.role==="assistant"){
    i-=2;
    rows=listRows(history[i].content);
  }
  if(rows.length<2)return;
  if(i<history.length-1){
    const previous=choice(history[i+1].content);
    const previousPosition=previous<0?rows.length+1+previous:previous;
    if(previousPosition<1||previousPosition>rows.length)return;
  }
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
