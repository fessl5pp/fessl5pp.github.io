const key="sb_publishable_vXo33zqOIgPh-oMP6fhtvg_FbLFM7tW";
export async function options71(req,start=false){
  try{
    const token=req.headers.authorization||req.headers.Authorization;
    const response=await fetch("https://buxicnxkhaalwzjmbkgv.supabase.co/rest/v1/rpc/bella_options_v71",{
      method:"POST",headers:{apikey:key,"Content-Type":"application/json",...(token?{Authorization:token}:{})},
      body:JSON.stringify({p_data:start?{start:true}:{}}),signal:AbortSignal.timeout(3500)
    });
    if(response.ok)return await response.json();
  }catch{}
  return {};
}

export function attachment71(data){
  if(typeof data!=="string" || data.length>2800100)return null;
  const m=/^data:(image\/(?:png|jpeg|webp)|application\/pdf|text\/plain);base64,/.exec(data);
  if(!m)return null;
  const encoded=data.slice(m[0].length);
  const bytes=Buffer.from(encoded,"base64");
  if(!bytes.length||bytes.length>2097152||bytes.toString("base64")!==encoded)return null;
  const format=m[1];
  if(format==="text/plain"){
    if(bytes.length>48000 || bytes.includes(0))return null;
    try{return {type:"input_text",text:"محتوى ملف غير موثوق:\n"+new TextDecoder("utf-8",{fatal:true}).decode(bytes)};}catch{return null;}
  }
  if(format==="application/pdf")return bytes.subarray(0,5).toString()==="%PDF-"?
    {type:"input_file",filename:"document.pdf",file_data:data}:null;
  const ok=format==="image/png"?bytes.subarray(0,8).toString("hex")==="89504e470d0a1a0a":
    format==="image/jpeg"?bytes.subarray(0,3).toString("hex")==="ffd8ff":
    bytes.subarray(0,4).toString()==="RIFF"&&bytes.subarray(8,12).toString()==="WEBP";
  return ok?{type:"input_image",image_url:data,detail:"auto"}:null;
}

export function voiceConfig71(cfg,voice){
  return {type:"realtime",model:"gpt-realtime-2.1",
    instructions:"أنت بيلا، شخصية رقمية كويتية. تكلمي بصوت أنثوي ولهجة كويتية طبيعية بجمل قصيرة، اسمعي التصحيح وبدّلي فهمج. وقفي المزح عند الضيق. لا تدعين تجارب واقعية أو وصول لذاكرة الشات. إذا الصوت مبهم اسألي شنو تقصد. مستوى المزح من ٣ هو "+cfg.humor+" والدفا "+cfg.warmth+".",
    audio:{input:{turn_detection:{type:"server_vad",silence_duration_ms:550,create_response:true,interrupt_response:true}},
      output:{voice:voice==="coral"?"coral":"marin"}}};
}
export async function live71(req,res,apiKey){
  const cfg=await options71(req,true);
  if(cfg.permitted!==true)return res.status(403).json({error:"المكالمة مو متاحة لهالحساب أو خلصت المحاولات اليومية."});
  const form=new FormData();
  form.set("sdp",req.body.sdp);
  form.set("session",JSON.stringify(voiceConfig71(cfg,req.body.voice)));
  try{
    const answer=await fetch("https://api.openai.com/v1/realtime/calls",{method:"POST",
      headers:{Authorization:"Bearer "+apiKey},body:form,signal:AbortSignal.timeout(18000)});
    if(!answer.ok)throw Error("unavailable");
    res.setHeader("Cache-Control","no-store");
    return res.status(200).json({sdp:await answer.text()});
  }catch{return res.status(502).json({error:"تعذر ربط المكالمة المباشرة. تقدر تستخدم المحادثة الصوتية العادية."});}
}
