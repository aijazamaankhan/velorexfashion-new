import { UserProfile } from "@clerk/nextjs";
import { clerkEnabled } from "@/lib/auth-config";
import { Card, CardContent } from "@/components/ui/card";

export default function SettingsPage() {
  if (!clerkEnabled) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-sm text-muted-foreground">
          Account settings require authentication. Add Clerk keys to{" "}
          <code className="text-gold">.env</code> to enable them.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg">
      <UserProfile routing="hash" />
    </div>
  );
}
