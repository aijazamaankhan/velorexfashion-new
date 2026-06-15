"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-right"
      toastOptions={{
        style: {
          background: "#111111",
          border: "1px solid rgba(212,175,55,0.2)",
          color: "#fff",
        },
      }}
    />
  );
}
