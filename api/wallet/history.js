import { db, json, method, requirePlayer, fail } from "../_lib/core.js";
export default async function handler(req,res) {
  if (!method(req,res,"GET")) return;
  try {
    const playerId=await requirePlayer(req);
    if (!playerId) return json(res,401,{error:"unauthorized"});
    const [{data:transactions,error:txError},{data:topups,error:topupError}]=await Promise.all([
      db.from("wallet_transactions").select("transaction_id,currency,transaction_type,amount,balance_after,reference_id,created_at")
        .eq("player_id",playerId).order("created_at",{ascending:false}).limit(100),
      db.from("topup_requests").select("request_id,amount_satang,moony_amount,status,created_at,reviewed_at,review_note")
        .eq("player_id",playerId).order("created_at",{ascending:false}).limit(50)
    ]);
    if (txError) return fail(res,txError);
    if (topupError) return fail(res,topupError);
    return json(res,200,{transactions:transactions||[],topups:topups||[]});
  } catch(e) { return fail(res,e); }
}
