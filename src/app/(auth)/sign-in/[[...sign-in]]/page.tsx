import { SignIn } from "@clerk/nextjs";
import { clerkEnabled } from "@/lib/auth-config";
import { AuthNotConfigured } from "@/components/auth/auth-not-configured";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="font-display text-2xl font-bold tracking-[0.2em]">VELOREX</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.4em] text-gold">
            Wear The Culture
          </p>
        </div>
        {clerkEnabled ? <SignIn /> : <AuthNotConfigured />}
      </div>
    </div>
  );
}
