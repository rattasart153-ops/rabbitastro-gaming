import { db, json, method, requirePlayer, fail } from "../_lib/core.js";
import crypto from "node:crypto";
export default async function handler(req,res) {
  if (!method(req,res,"POST")) return;
  try {
    const playerId=await requirePlayer(req);
    if (!playerId) return json(res,401,{error:"unauthorized"});
    const { requestId, fileName, mimeType, fileBase64 }=req.body || {};
    if (typeof requestId!=="string" || typeof fileBase64!=="string" ||
        !["image/jpeg","image/png","image/webp","application/pdf"].includes(mimeType))
      return json(res,400,{error:"invalid_request"});
    const bytes=Buffer.from(fileBase64,"base64");
    if (!bytes.length || bytes.length>5*1024*1024) return json(res,413,{error:"file_too_large"});
    const { data: request, error: requestError }=await db.from("topup_requests")
      .select("request_id,status").eq("request_id",requestId).eq("player_id",playerId).maybeSingle();
    if (requestError) return fail(res,requestError);
    if (!request || !["pending","submitted"].includes(request.status))
      return json(res,404,{error:"topup_not_available"});
    const digest=crypto.createHash("sha256").update(bytes).digest("hex");
    const safeExt=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","application/pdf":"pdf" })[mimeType];
    const path=playerId+"/"+requestId+"/"+digest+"."+safeExt;
    const { error: uploadError }=await db.storage.from("payment-proofs")
      .upload(path,bytes,{contentType:mimeType,upsert:false});
    if (uploadError && !String(uploadError.message||"").toLowerCase().includes("already exists"))
      return fail(res,uploadError);
    const { error: proofError }=await db.from("payment_proofs").insert({
      request_id:requestId,storage_path:path,file_sha256:digest
    });
    if (proofError) return fail(res,proofError);
    const { error: updateError }=await db.from("topup_requests")
      .update({status:"submitted"}).eq("request_id",requestId).eq("player_id",playerId);
    if (updateError) return fail(res,updateError);
    return json(res,201,{submitted:true});
  } catch(e) { return fail(res,e); }
}
