import { checkBellaAccountAccess, rejectSuspendedAccount } from "../lib/bella-account-access.js";

export default async function handler(req,res) {
  const accountAccess=req.__bellaAccountVerified || await checkBellaAccountAccess(req);
  if(rejectSuspendedAccount(res, accountAccess))return;
  res.setHeader("Cache-Control","no-store");
  return res.status(403).json({control:"voice_disabled",error:"الصوت والمكالمات متوقفة"});
}
