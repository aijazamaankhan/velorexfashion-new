"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Toaster } from "@/components/ui/sonner";
import { clerkEnabled } from "@/lib/auth-config";

export function Providers({ children }: { children: React.ReactNode }) {
  if (!clerkEnabled) {
    // Demo mode — no Clerk instance configured.
    return (
      <>
        {children}
        <Toaster />
      </>
    );
  }

  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: "#D4AF37",
          colorBackground: "#0A0A0A",
          colorInputBackground: "#111111",
          colorText: "#ffffff",
        },
      }}
    >
      {children}
      <Toaster />
    </ClerkProvider>
  );
}
