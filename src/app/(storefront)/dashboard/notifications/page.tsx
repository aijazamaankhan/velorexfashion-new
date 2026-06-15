import { Card, CardContent } from "@/components/ui/card";

export default function NotificationsPage() {
  return (
    <Card>
      <CardContent className="py-16 text-center text-muted-foreground">
        You&apos;re all caught up. No new notifications.
      </CardContent>
    </Card>
  );
}
