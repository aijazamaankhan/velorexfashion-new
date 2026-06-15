import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import { clerkEnabled } from "@/lib/auth-config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

async function safeCurrentUser() {
  if (!clerkEnabled) return null;
  try {
    return await currentUser();
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const user = await safeCurrentUser();

  if (!clerkEnabled) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Authentication not configured</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            The store is running in demo mode. Add your Clerk keys to{" "}
            <code className="text-gold">.env</code> to enable sign-in, accounts
            and orders. See <code className="text-gold">SETUP.md</code>.
          </p>
          <Button asChild variant="gold">
            <Link href="/shop">Browse the store</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>Email: {user?.primaryEmailAddress?.emailAddress}</p>
          <p className="mt-1">
            Member since{" "}
            {user ? new Date(user.createdAt).toLocaleDateString() : "—"}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Orders", value: "—" },
          { label: "Wishlist Items", value: "—" },
          { label: "Saved Designs", value: "—" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-6">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                {s.label}
              </p>
              <p className="mt-2 font-display text-3xl font-bold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
