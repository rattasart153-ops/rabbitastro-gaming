import { db, json, method, hashSecret, issueSession, fail } from "../_lib/core.js";
import crypto from "node:crypto";
export default async function handler(req,res) {
  if (!method(req,res,"POST")) return;
  try {
    const { playerId, recoveryCode } = req.body || {};
    if (typeof playerId !== "string" || typeof recoveryCode !== "string" ||
        playerId.length > 40 || recoveryCode.length > 100) return json(res,400,{error:"invalid_request"});
    const { data, error } = await db.from("players").select("player_id,recovery_hash,disabled")
      .eq("player_id",playerId).maybeSingle();
    if (error) return fail(res,error);
    if (!data || data.disabled || !crypto.timingSafeEqual(
      Buffer.from(hashSecret(recoveryCode.trim().toUpperCase()),"hex"),
      Buffer.from(data.recovery_hash,"hex")
    )) return json(res,401,{error:"invalid_credentials"});
    const sessionToken = await issueSession(playerId);
    return json(res,200,{playerId,sessionToken});
  } catch (e) { return fail(res,e); }
}
