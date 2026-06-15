import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/validations";
import { rateLimit, clientKey } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const limit = rateLimit(clientKey(req, "newsletter"), 5, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const data = newsletterSchema.parse(body);

    await prisma.newsletterSubscriber.upsert({
      where: { email: data.email },
      update: { isActive: true },
      create: { email: data.email, source: data.source },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.name === "ZodError") {
      return NextResponse.json({ error: "Invalid email." }, { status: 400 });
    }
    // DB unavailable — accept gracefully so the UX isn't blocked in dev.
    return NextResponse.json({ ok: true, persisted: false });
  }
}
