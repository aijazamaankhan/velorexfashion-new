import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { Webhook } from "svix";
import { prisma } from "@/lib/prisma";

/**
 * Clerk webhook — keeps the local User table in sync with Clerk.
 * Configure the endpoint + signing secret in the Clerk dashboard.
 */
export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 500 });
  }

  const payload = await req.text();
  const h = await headers();
  const svixHeaders = {
    "svix-id": h.get("svix-id") ?? "",
    "svix-timestamp": h.get("svix-timestamp") ?? "",
    "svix-signature": h.get("svix-signature") ?? "",
  };

  let evt: { type: string; data: Record<string, unknown> };
  try {
    evt = new Webhook(secret).verify(payload, svixHeaders) as typeof evt;
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const data = evt.data as {
    id: string;
    email_addresses?: { email_address: string }[];
    first_name?: string;
    last_name?: string;
    image_url?: string;
  };

  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase());

  try {
    if (evt.type === "user.created" || evt.type === "user.updated") {
      const email = data.email_addresses?.[0]?.email_address ?? "";
      await prisma.user.upsert({
        where: { clerkId: data.id },
        update: {
          email,
          firstName: data.first_name,
          lastName: data.last_name,
          imageUrl: data.image_url,
        },
        create: {
          clerkId: data.id,
          email,
          firstName: data.first_name,
          lastName: data.last_name,
          imageUrl: data.image_url,
          role: adminEmails.includes(email.toLowerCase()) ? "ADMIN" : "CUSTOMER",
        },
      });
    }

    if (evt.type === "user.deleted") {
      await prisma.user
        .delete({ where: { clerkId: data.id } })
        .catch(() => {});
    }
  } catch (err) {
    console.error("[clerk webhook]", err);
  }

  return NextResponse.json({ received: true });
}
