import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validations";

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = reviewSchema.parse(await req.json());

    const review = await prisma.review.upsert({
      where: { productId_userId: { productId: data.productId, userId: user.id } },
      update: { rating: data.rating, title: data.title, body: data.body },
      create: {
        productId: data.productId,
        userId: user.id,
        rating: data.rating,
        title: data.title,
        body: data.body,
      },
    });

    // Recompute aggregate rating
    const agg = await prisma.review.aggregate({
      where: { productId: data.productId, isApproved: true },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.product.update({
      where: { id: data.productId },
      data: {
        rating: agg._avg.rating ?? 0,
        reviewCount: agg._count,
      },
    });

    return NextResponse.json({ review });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json({ error: "Could not submit review." }, { status: 400 });
  }
}
