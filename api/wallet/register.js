import { db, json, method, randomCode, hashSecret, issueSession, fail } from "../_lib/core.js";
import crypto from "node:crypto";
export default async function handler(req, res) {
  if (!method(req,res,"POST")) return;
  try {
    const playerId = "RAB-" + crypto.randomBytes(9).toString("hex").toUpperCase();
    const recoveryCode = randomCode();
    const recoveryHash = hashSecret(recoveryCode);
    const { error } = await db.rpc("wallet_create_player", {
      p_player_id: playerId, p_recovery_hash: recoveryHash
    });
    if (error) return fail(res,error);
    const sessionToken = await issueSession(playerId);
    return json(res,201,{ playerId, recoveryCode, sessionToken,
      warning:"บันทึก Recovery Code ไว้ทันที ระบบจะแสดงให้เพียงครั้งเดียว" });
  } catch (e) { return fail(res,e); }
}
