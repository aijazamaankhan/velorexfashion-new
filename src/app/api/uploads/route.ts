import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { uploadImage, validateUpload } from "@/lib/cloudinary";
import { rateLimit, clientKey } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const limit = rateLimit(clientKey(req, "upload"), 20, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many uploads." }, { status: 429 });
  }

  try {
    await requireUser();

    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    validateUpload(file.type, file.size);

    const bytes = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${bytes.toString("base64")}`;
    const result = await uploadImage(dataUri, "velorex/designs");

    return NextResponse.json(result);
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json({ error: msg || "Upload failed." }, { status: 400 });
  }
}
