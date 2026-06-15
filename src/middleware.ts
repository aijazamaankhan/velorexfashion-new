import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { clerkEnabled } from "@/lib/auth-config";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/checkout(.*)",
  "/studio/save(.*)",
]);

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);

// Demo mode: no Clerk configured — let every request through.
const passthrough = (_req: NextRequest) => NextResponse.next();

const clerk = clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  if (isAdminRoute(req)) {
    const { userId, sessionClaims } = await auth();
    if (!userId) {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }
    // Fine-grained role check happens in the admin layout (DB-backed).
    // Clerk publicMetadata.role may also be checked here when configured:
    const role = (sessionClaims?.metadata as { role?: string } | undefined)?.role;
    if (role && role !== "ADMIN" && role !== "STAFF") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export default clerkEnabled ? clerk : passthrough;

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpg|jpeg|png|gif|svg|ico|webp|avif|woff2?|ttf)).*)",
    "/(api|trpc)(.*)",
  ],
};
