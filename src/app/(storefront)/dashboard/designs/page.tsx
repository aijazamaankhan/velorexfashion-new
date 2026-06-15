import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

async function getDesigns() {
  try {
    const user = await getCurrentUser();
    if (!user) return [];
    return prisma.customDesign.findMany({
      where: { userId: user.id, status: { not: "DRAFT" } },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    return [];
  }
}

export default async function DesignsPage() {
  const designs = await getDesigns();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button asChild variant="gold">
          <Link href="/studio">New Design</Link>
        </Button>
      </div>
      {designs.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            No saved designs.{" "}
            <Link href="/studio" className="text-gold hover:underline">
              Open the studio
            </Link>{" "}
            to create your first.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          {designs.map((d) => (
            <Card key={d.id}>
              <CardContent className="pt-6">
                <p className="font-medium">{d.name}</p>
                <p className="text-xs text-muted-foreground">
                  Updated {new Date(d.updatedAt).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
