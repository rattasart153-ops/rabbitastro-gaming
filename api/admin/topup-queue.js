import { db, json, method, fail } from "../_lib/core.js";
import crypto from "node:crypto";
function authorized(req) {
  const expected=process.env.WALLET_ADMIN_API_KEY||"";
  const supplied=(req.headers.authorization||"").replace(/^Bearer\\s+/i,"");
  return !!expected && supplied.length===expected.length &&
    crypto.timingSafeEqual(Buffer.from(supplied),Buffer.from(expected));
}
export default async function handler(req,res) {
  if (!method(req,res,"GET")) return;
  if (!authorized(req)) return json(res,401,{error:"unauthorized"});
  try {
    const {data,error}=await db.from("topup_requests")
      .select("request_id,player_id,amount_satang,moony_amount,status,created_at,expires_at,payment_proofs(proof_id,storage_path,file_sha256,submitted_at)")
      .in("status",["submitted","verifying"]).order("created_at",{ascending:true}).limit(100);
    if(error) return fail(res,error);
    return json(res,200,{requests:data||[]});
  } catch(e) { return fail(res,e); }
}
