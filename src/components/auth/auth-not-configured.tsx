import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AuthNotConfigured() {
  return (
    <div className="rounded-lg border border-gold/20 bg-card/40 p-8 text-center">
      <h2 className="font-display text-lg font-semibold">Demo Mode</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        Authentication isn&apos;t configured yet. Add your Clerk keys to{" "}
        <code className="text-gold">.env</code> to enable sign-in. See{" "}
        <code className="text-gold">SETUP.md</code>.
      </p>
      <Button asChild variant="gold" className="mt-6">
        <Link href="/">Back to Store</Link>
      </Button>
    </div>
  );
}
