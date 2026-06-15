/**
 * Qikink Custom API client (print-on-demand fulfilment).
 *
 * Docs: https://documenter.getpostman.com/view/26157218/2sB3QKqpma
 * Get credentials: Qikink Dashboard → Integration → Custom API (ClientId + client_secret).
 *
 * Endpoints (override via QIKINK_BASE_URL):
 *   Live:    https://api.qikink.com
 *   Sandbox: https://sandbox.qikink.com
 *
 * Auth: POST /api/token (form-data: ClientId, client_secret) → { Accesstoken }
 * Then send `ClientId` + `Accesstoken` headers on every call.
 *
 * NOTE: Field names follow Qikink's documented order API. Confirm exact keys for
 * your account against the Postman collection above before going live.
 */

export const qikinkEnabled =
  !!process.env.QIKINK_CLIENT_ID && !!process.env.QIKINK_CLIENT_SECRET;

const BASE_URL = (process.env.QIKINK_BASE_URL ?? "https://sandbox.qikink.com").replace(/\/$/, "");
const CLIENT_ID = process.env.QIKINK_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.QIKINK_CLIENT_SECRET ?? "";

// Simple in-memory token cache (access tokens are short-lived).
let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.token;

  const form = new FormData();
  form.append("ClientId", CLIENT_ID);
  form.append("client_secret", CLIENT_SECRET);

  const res = await fetch(`${BASE_URL}/api/token`, { method: "POST", body: form });
  if (!res.ok) {
    throw new Error(`Qikink token request failed: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as { Accesstoken?: string; access_token?: string };
  const token = data.Accesstoken ?? data.access_token;
  if (!token) throw new Error("Qikink token response missing Accesstoken");

  // Cache for 9 minutes (tokens typically last ~10).
  cachedToken = { token, expiresAt: Date.now() + 9 * 60 * 1000 };
  return token;
}

async function authedFetch(path: string, init: RequestInit = {}) {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  headers.set("ClientId", CLIENT_ID);
  headers.set("Accesstoken", token);
  return fetch(`${BASE_URL}${path}`, { ...init, headers });
}

// ─────────────────────────────── Types ──────────────────────────────────────

export interface QikinkLineItem {
  /** 1 = pick an existing "My Products" SKU; 0 = custom print with designs. */
  search_from_my_products: 0 | 1;
  sku: string;
  quantity: string;
  price: string;
  print_type_id?: number; // required for custom print (search_from_my_products = 0)
  designs?: Array<{
    design_code: string;
    width_inches: string;
    height_inches: string;
    placement_sku: "fr" | "bk" | "sl" | "sr";
    design_link: string;
    mockup_link?: string;
  }>;
}

export interface QikinkShippingAddress {
  first_name: string;
  last_name?: string;
  address1: string;
  address2?: string;
  phone: string;
  email: string;
  city: string;
  zip: string;
  province: string;
  country_code: string; // "IN"
}

export interface QikinkOrderInput {
  order_number: string;
  qikink_shipping: "0" | "1"; // 1 = Qikink handles shipping
  gateway: "COD" | "PREPAID";
  total_order_value: string;
  line_items: QikinkLineItem[];
  shipping_address: QikinkShippingAddress;
}

export interface QikinkOrderResult {
  status?: string;
  order_id?: string | number;
  message?: string;
  [k: string]: unknown;
}

// ─────────────────────────────── API ────────────────────────────────────────

/** Create a fulfilment order in Qikink. */
export async function createQikinkOrder(
  order: QikinkOrderInput
): Promise<QikinkOrderResult> {
  const res = await authedFetch("/api/order/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });
  const data = (await res.json().catch(() => ({}))) as QikinkOrderResult;
  if (!res.ok) {
    throw new Error(`Qikink order create failed: ${res.status} ${JSON.stringify(data)}`);
  }
  return data;
}

/** Fetch the status of a previously placed Qikink order. */
export async function getQikinkOrder(qikinkOrderId: string): Promise<QikinkOrderResult> {
  const res = await authedFetch(`/api/order/checkStatus/${qikinkOrderId}`, {
    method: "GET",
  });
  return (await res.json().catch(() => ({}))) as QikinkOrderResult;
}
