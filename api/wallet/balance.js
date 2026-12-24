import { db, json, method, requirePlayer, fail } from "../_lib/core.js";
export default async function handler(req,res) {
  if (!method(req,res,"GET")) return;
  try {
    const playerId = await requirePlayer(req);
    if (!playerId) return json(res,401,{error:"unauthorized"});
    const { data, error } = await db.from("wallets")
      .select("currency,balance,updated_at").eq("player_id",playerId);
    if (error) return fail(res,error);
    const balances = { Moon:0, Moony:0 };
    for (const row of data || []) balances[row.currency] = row.balance;
    return json(res,200,{playerId,balances});
  } catch(e) { return fail(res,e); }
}
