import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { designSchema } from "@/lib/validations";

export async function GET() {
  try {
    const user = await requireUser();
    const designs = await prisma.customDesign.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ designs });
  } catch {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = designSchema.parse(await req.json());

    const design = await prisma.customDesign.create({
      data: {
        userId: user.id,
        name: data.name,
        productType: data.productType,
        baseProductId: data.baseProductId,
        status: "SAVED",
        document: data.document,
        previewUrl: data.previewUrl,
      },
    });

    return NextResponse.json({ design });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json({ error: "Could not save design." }, { status: 400 });
  }
}
