"use client";

import Link from "next/link";
import { User } from "lucide-react";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { clerkEnabled } from "@/lib/auth-config";

export function AuthNav() {
  if (!clerkEnabled) {
    // Demo mode — link straight to the account page; no Clerk session.
    return (
      <Link href="/dashboard" aria-label="Account" className="hover:text-gold">
        <User className="size-5" />
      </Link>
    );
  }

  return (
    <>
      <SignedIn>
        <Link
          href="/dashboard"
          aria-label="Account"
          className="hidden hover:text-gold md:block"
        >
          <User className="size-5" />
        </Link>
        <UserButton afterSignOutUrl="/" />
      </SignedIn>
      <SignedOut>
        <Link href="/sign-in" aria-label="Sign in" className="hover:text-gold">
          <User className="size-5" />
        </Link>
      </SignedOut>
    </>
  );
}
