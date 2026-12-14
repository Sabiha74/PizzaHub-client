"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type RoleChoice = "customer" | "vendor";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RoleChoice>("customer");
  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const busy = loading || googleLoading;

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return; // prevent duplicate submissions
    setError("");

    // In-page validation with visible messages (the form uses noValidate,
    // so clicking Sign Up never silently no-ops on native bubbles).
    if (!name.trim()) {
      setError("Please enter your full name");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (role === "vendor" && !businessName.trim()) {
      setError("Please enter your restaurant / business name");
      return;
    }

    setLoading(true);
    try {
      // The server (Better Auth database hook) only ever allows customer/vendor
      // here — an "admin" value can never be self-registered.
      const { error: signUpError } = await (
        authClient.signUp.email as unknown as (input: Record<string, unknown>) => Promise<{ error: { message?: string } | null }>
      )({
        name,
        email,
        password,
        role,
        businessName: role === "vendor" ? businessName.trim() : undefined,
      });

      if (signUpError) {
        setError(signUpError.message || "Sign up failed");
      } else {
        toast.success("Account created — welcome to PizzaHub!");
        router.push("/dashboard");
      }
    } catch {
      setError(
        "Unable to reach the authentication server. Please make sure the backend is running and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (busy) return; // prevent duplicate submissions
    setError("");
    setGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        // Absolute frontend URL (see sign-in page): relative URLs resolve
        // against the API server baseURL and land on Express, not Next.js.
        callbackURL: `${window.location.origin}/dashboard`,
      });
      if (error) {
        setError(error.message || "Could not start Google sign-up. Please try again.");
      }
    } catch {
      // Network failures (e.g. backend unreachable) reject the promise
      // instead of returning an error object — surface a clear message
      // instead of an unhandled "Failed to fetch".
      setError(
        "Unable to reach the authentication server. Please make sure the backend is running and try again."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 outline-none focus:border-orange-500";

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
        <div className="mb-8 text-center">
          <Link href="/" className="font-display text-3xl font-bold text-primary">
            PizzaHub
          </Link>
          <h1 className="font-display mt-3 text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Order great pizza, or sell your own as a vendor.</p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={busy}
          aria-busy={googleLoading}
          className="w-full rounded-lg border border-border px-4 py-3 font-medium hover:bg-muted disabled:pointer-events-none disabled:opacity-60"
        >
          {googleLoading ? "Redirecting to Google…" : "Continue with Google"}
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-sm text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSignUp} noValidate className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium">Full name</label>
            <input id="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required placeholder="Enter your name" />
          </div>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
            <input id="email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Enter your email" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
            <input id="password" type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="At least 8 characters" />
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium">I am a…</span>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
              {(
                [
                  { value: "customer", label: "Customer", hint: "I want to order pizza" },
                  { value: "vendor", label: "Vendor", hint: "Restaurant owner" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  disabled={busy}
                  role="radio"
                  aria-checked={role === option.value}
                  onClick={() => setRole(option.value)}
                  className={cn(
                    "rounded-xl border px-3 py-3 text-left",
                    role === option.value
                      ? "border-primary bg-primary/10 ring-1 ring-primary"
                      : "border-border hover:bg-muted"
                  )}
                >
                  <span className="block text-sm font-semibold">{option.label}</span>
                  <span className="block text-xs text-muted-foreground">{option.hint}</span>
                </button>
              ))}
            </div>
          </div>

          {role === "vendor" && (
            <div>
              <label htmlFor="businessName" className="mb-1.5 block text-sm font-medium">Restaurant / business name</label>
              <input
                id="businessName"
                className={inputClass}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
                placeholder="e.g. Slice House Downtown"
              />
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" disabled={busy} aria-busy={loading}>
            {loading ? "Creating account…" : "Sign Up"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
