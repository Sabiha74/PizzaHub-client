"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { authClient } from "@/lib/auth-client";

// Google OAuth errors redirect back here with ?error=<code> (see
// onAPIError.errorURL on the server). Only map known codes to fixed
// messages — never render the raw query value (or any
// error_description) in the page.
const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Google sign-in was cancelled. Please try again.",
  state_mismatch: "Google sign-in expired. Please try again.",
  state_not_found: "Google sign-in expired. Please try again.",
  unable_to_get_user_info:
    "We could not read your Google profile. Please try email sign-in instead.",
  email_not_found:
    "Your Google account did not share an email address. Please try email sign-in instead.",
  account_already_linked_to_different_user:
    "That Google account is already linked to a different PizzaHub account. Please sign in with email.",
};

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [oauthErrorDismissed, setOauthErrorDismissed] = useState(false);

  const oauthCode = searchParams.get("error");
  const oauthError =
    !oauthErrorDismissed && oauthCode
      ? (OAUTH_ERROR_MESSAGES[oauthCode] ??
        "Google sign-in could not be completed. Please try again.")
      : "";
  const displayError = error || oauthError;

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOauthErrorDismissed(true);
    setError("");
    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setError(error.message || "Sign in failed");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setOauthErrorDismissed(true);
    setError("");

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        // Must be absolute: a relative callbackURL is resolved by Better Auth
        // against the API server baseURL (http://localhost:5000), which has no
        // /dashboard route. The frontend /dashboard route then role-routes
        // to /dashboard/customer | vendor | admin.
        callbackURL: `${window.location.origin}/dashboard`,
      });
      if (error) {
        setError(error.message || "Could not start Google sign-in. Please try again.");
      }
    } catch {
      // Network failures reject instead of returning an error object —
      // show a clear message instead of an unhandled "Failed to fetch".
      setError(
        "Unable to reach the authentication server. Please make sure the backend is running and try again."
      );
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
        <div className="mb-8 text-center">
          <Link href="/" className="text-3xl font-bold text-orange-600">
            PizzaHub
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            Welcome Back!
          </h1>
          <p className="mt-2 text-gray-600">
            Sign in to your PizzaHub account
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50"
        >
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-sm text-gray-500">OR</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
            />
          </div>

          {displayError && (
            <p className="text-sm text-red-600">{displayError}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-orange-600 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center px-4 py-12" />
      }
    >
      <SignInForm />
    </Suspense>
  );
}