import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export default function WishlistPage() {
  return (
    <Card>
      <CardContent className="py-16 text-center text-muted-foreground">
        Your wishlist is empty.{" "}
        <Link href="/shop" className="text-gold hover:underline">
          Browse products
        </Link>{" "}
        and tap the heart to save favourites.
      </CardContent>
    </Card>
  );
}
