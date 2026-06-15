/**
 * Detects whether a real Clerk instance is configured. When false, the app
 * runs in "demo mode": ClerkProvider/middleware are bypassed and auth UI shows
 * a configure-me state, so the storefront is fully browsable without keys.
 *
 * The default example key decodes to `clerk.example.com`, which would trigger a
 * failing browser handshake — we treat that (and obvious placeholders) as unset.
 */
export const clerkEnabled = (() => {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  if (!key) return false;
  if (key.includes("placeholder")) return false;
  // base64 of "example.com" — present in the sample/demo publishable key
  if (key.includes("ZXhhbXBsZS5jb20")) return false;
  return key.startsWith("pk_");
})();
