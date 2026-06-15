/**
 * Validate Qikink Custom API credentials by requesting an access token.
 * Reads QIKINK_* from .env (falls back to .env.example). Never prints the secret.
 *
 * Run: node scripts/test-qikink.mjs
 */
import { readFileSync, existsSync } from "node:fs";

function loadEnv(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    // strip surrounding quotes, then any trailing inline comment
    if (val.startsWith('"') || val.startsWith("'")) {
      const q = val[0];
      val = val.slice(1, val.indexOf(q, 1) === -1 ? undefined : val.indexOf(q, 1));
    } else {
      const hash = val.indexOf(" #");
      if (hash !== -1) val = val.slice(0, hash).trim();
    }
    out[key] = val;
  }
  return out;
}

const env = { ...loadEnv(".env.example"), ...loadEnv(".env") };
const ID = env.QIKINK_CLIENT_ID || "";
const SECRET = env.QIKINK_CLIENT_SECRET || "";

const mask = (s) => (s ? s.slice(0, 4) + "…" + s.slice(-2) + ` (${s.length} chars)` : "(empty)");

console.log("ClientId :", mask(ID));
console.log("Secret   :", SECRET ? `set, ${SECRET.length} chars` : "(empty)");
console.log("");

if (!ID || !SECRET) {
  console.error("✗ Missing QIKINK_CLIENT_ID or QIKINK_CLIENT_SECRET in .env");
  process.exit(1);
}

async function tryToken(base) {
  const form = new FormData();
  form.append("ClientId", ID);
  form.append("client_secret", SECRET);
  try {
    const res = await fetch(`${base}/api/token`, { method: "POST", body: form });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = text; }
    const token = data && typeof data === "object" ? (data.Accesstoken || data.access_token) : null;
    if (res.ok && token) {
      console.log(`✓ ${base}  →  ${res.status}  SUCCESS, token: ${mask(token)}`);
      return base;
    }
    const msg = typeof data === "string" ? data.slice(0, 200) : JSON.stringify(data);
    console.log(`✗ ${base}  →  ${res.status}  ${msg}`);
  } catch (err) {
    console.log(`✗ ${base}  →  request failed: ${err.message}`);
  }
  return null;
}

const working =
  (await tryToken("https://sandbox.qikink.com")) ||
  (await tryToken("https://api.qikink.com"));

console.log("");
if (working) {
  console.log(`✓ Credentials valid on: ${working}`);
  console.log(`  Set QIKINK_BASE_URL="${working}" in .env`);
} else {
  console.log("✗ Credentials rejected on both sandbox and live.");
  console.log("  → Re-copy ClientId + client_secret from Qikink Dashboard → Integration → Custom API.");
  console.log("  → Make sure Custom API access is approved for your account.");
}
