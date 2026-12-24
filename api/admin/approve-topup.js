import { db, json, method, fail } from "../_lib/core.js";
import crypto from "node:crypto";
export default async function handler(req,res) {
  if (!method(req,res,"POST")) return;
  const expected = process.env.WALLET_ADMIN_API_KEY || "";
  const supplied = (req.headers.authorization || "").replace(/^Bearer\\s+/i,"");
  if (!expected || supplied.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(supplied),Buffer.from(expected)))
    return json(res,401,{error:"unauthorized"});
  try {
    const { requestId, decision, note } = req.body || {};
    if (typeof requestId !== "string" || !["approve","reject"].includes(decision))
      return json(res,400,{error:"invalid_request"});
    const { data, error } = await db.rpc("wallet_review_topup", {
      p_request_id:requestId, p_decision:decision, p_note:String(note || "").slice(0,500)
    });
    if (error) return fail(res,error);
    return json(res,200,{result:data});
  } catch(e) { return fail(res,e); }
}
