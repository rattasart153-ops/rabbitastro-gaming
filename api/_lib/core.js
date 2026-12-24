import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";

export const db = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

export function json(res, status, data) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.end(JSON.stringify(data));
}
export function method(req, res, expected) {
  if (req.method !== expected) { json(res, 405, { error: "method_not_allowed" }); return false; }
  return true;
}
export function randomCode() {
  return crypto.randomBytes(18).toString("base64url").toUpperCase();
}
export function hashSecret(value) {
  return crypto.scryptSync(value, process.env.RECOVERY_PEPPER, 64).toString("hex");
}
export function hashToken(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}
export async function issueSession(playerId) {
  const token = crypto.randomBytes(32).toString("base64url");
  const { error } = await db.from("player_sessions").insert({
    player_id: playerId, token_hash: hashToken(token),
    expires_at: new Date(Date.now() + 30 * 86400000).toISOString()
  });
  if (error) throw error;
  return token;
}
export async function requirePlayer(req) {
  const token = (req.headers.authorization || "").replace(/^Bearer\\s+/i, "");
  if (!token) return null;
  const { data } = await db.from("player_sessions")
    .select("player_id,expires_at")
    .eq("token_hash", hashToken(token)).maybeSingle();
  if (!data || new Date(data.expires_at).getTime() < Date.now()) return null;
  return data.player_id;
}
export function fail(res, error) {
  console.error("wallet_api_error", error);
  return json(res, 500, { error: "internal_error" });
}
