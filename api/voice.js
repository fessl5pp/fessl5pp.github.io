import {live71} from "../lib/bella-v71.js";
import { claimBellaAi } from "../lib/bella-control.js";
import { checkBellaAccountAccess, rejectSuspendedAccount } from "../lib/bella-account-access.js";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 12;
const MAX_TEXT_CHARS = 700;
const OPENAI_TIMEOUT_MS = 18000;
const buckets = new Map();

function clientIp(req) {
  const raw = req.headers?.["x-forwarded-for"] || req.headers?.["x-real-ip"] || "unknown";
  return String(raw).split(",")[0].trim().slice(0, 96) || "unknown";
}

function rateAllowed(req) {
  const now = Date.now();
  const key = clientIp(req);
  const current = buckets.get(key);
  if (!current || now - current.startedAt >= WINDOW_MS) {
    buckets.set(key, { startedAt: now, count: 1 });
    return true;
  }
  if (current.count >= MAX_REQUESTS) return false;
  current.count += 1;
  return true;
}

function cleanText(value) {
  return String(value || "")
    .replace(/مصادر التحقق:[\s\S]*$/u, "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TEXT_CHARS);
}

function moodInstruction(value) {
  const mood = String(value || "chill");
  if (mood === "happy") return "Sound lightly upbeat and smiling. Keep the pace conversational, not presenter-like.";
  if (mood === "cute") return "Sound warm and a little softer, with playful warmth only where the actual words support it. Do not baby-talk.";
  if (mood === "angry") return "Sound mildly annoyed, quicker and drier, never aggressive, loud, theatrical, or threatening.";
  return "Sound relaxed, familiar, and conversational, like a short voice note to someone you know.";
}

export default async function handler(req, res) {
  // Physical Vercel API routes can take precedence over rewrites. Always pass
  // public requests through the trusted account/brain gate before core logic.
  if (!req.__bellaAccountVerified) {
    const { default: gatedHandler } = await import("./gated-voice.js");
    return gatedHandler(req, res);
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const contentType = String(req.headers?.["content-type"] || "").toLowerCase();
  if (!contentType.includes("application/json")) return res.status(415).json({ error: "JSON required" });
  const declaredLength = Number(req.headers?.["content-length"] || 0);
  if (declaredLength > 12000) return res.status(413).json({ error: "Request too large" });
  if (!rateAllowed(req)) return res.status(429).json({ error: "Voice rate limit reached" });
  const accountAccess = req.__bellaAccountVerified || await checkBellaAccountAccess(req);
  if (rejectSuspendedAccount(res, accountAccess)) return;

  const live=req.body?.live===true;
  if(live && !accountAccess.signedIn)return res.status(401).json({error:"سجل دخولك أول"});
  if(live && (typeof req.body.sdp!=="string" || req.body.sdp.length>11000 || !req.body.sdp.startsWith("v=0") || !req.body.sdp.includes("m=audio") || req.body.sdp.includes("m=video")))return res.status(400).json({error:"Invalid voice offer"});
  const text = cleanText(req.body?.text);
  if (!live && !text) return res.status(400).json({ error: "Voice text required" });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "Voice service unavailable" });

  const control = await claimBellaAi("voice");
  if (!control.allowed) {
    if (control.reason === "maintenance") return res.status(503).json({ error: "Bella is under maintenance" });
    if (control.reason === "voice_disabled") return res.status(503).json({ error: "Bella voice is disabled by owner" });
    if (control.reason === "control_unavailable") return res.status(503).json({ error: "التحقق من حدود الصوت مو متاح مؤقتًا.", control: "control_unavailable" });
    return res.status(429).json({ error: "Daily AI limit reached" });
  }

  if(live)return live71(req,res,apiKey);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OPENAI_TIMEOUT_MS);

  try {
    const upstream = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice: "coral",
        input: text,
        instructions: `Speak exactly the supplied Arabic text. Natural young Kuwaiti/Gulf conversational delivery, feminine voice, clear pronunciation, like a casual private voice note rather than a radio host. For written laughter, give a short natural chuckle. For an explicit sigh or a weary pause, soften the breath. Avoid laughter during distress. Do not add words, do not over-act the dialect, and do not exaggerate emojis or punctuation. ${moodInstruction(req.body?.mood)}`,
        response_format: "mp3"
      })
    });

    if (!upstream.ok) {
      console.warn("Bella voice upstream error:", upstream.status);
      return res.status(502).json({ error: "Voice generation failed" });
    }

    const audio = Buffer.from(await upstream.arrayBuffer());
    if (!audio.length) return res.status(502).json({ error: "Empty voice response" });

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "private, no-store, max-age=0");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Length", String(audio.length));
    return res.status(200).send(audio);
  } catch (error) {
    if (error?.name === "AbortError") return res.status(504).json({ error: "Voice generation timed out" });
    console.error("Bella voice failed:", error?.message || "unknown");
    return res.status(502).json({ error: "Voice service failed" });
  } finally {
    clearTimeout(timeout);
  }
}
