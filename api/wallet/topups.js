import { db, json, method, requirePlayer, fail } from "../_lib/core.js";
export default async function handler(req,res) {
  if (!method(req,res,"POST")) return;
  try {
    const playerId = await requirePlayer(req);
    if (!playerId) return json(res,401,{error:"unauthorized"});
    const { packageId } = req.body || {};
    if (typeof packageId !== "string") return json(res,400,{error:"invalid_request"});
    const { data: pack, error: packError } = await db.from("topup_packages")
      .select("package_id,price_satang,moony_amount").eq("package_id",packageId)
      .eq("active",true).maybeSingle();
    if (packError) return fail(res,packError);
    if (!pack) return json(res,404,{error:"package_not_found"});
    const { data, error } = await db.from("topup_requests").insert({
      player_id:playerId, package_id:pack.package_id,
      amount_satang:pack.price_satang, moony_amount:pack.moony_amount,
      status:"pending"
    }).select("request_id,amount_satang,moony_amount,status,expires_at").single();
    if (error) return fail(res,error);
    return json(res,201,{topup:data});
  } catch(e) { return fail(res,e); }
}
