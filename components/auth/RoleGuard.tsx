"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { roleDashboardPath, useMe } from "@/lib/useMe";
import type { SessionUser } from "@/lib/api";
import { Button } from "@/components/ui/button";

type Role = SessionUser["role"];

/**
 * Client route guard. While the session restores it shows a loader (never a
 * Sign In redirect), then:
 * - unauthenticated → /sign-in
 * - blocked account → blocked notice
 * - wrong role → links to the user's own dashboard
 * Backend APIs independently enforce the same rules with JWT + role checks.
 */
export default function RoleGuard({
  allowedRole,
  children,
}: {
  allowedRole?: Role;
  children: ReactNode | ((user: SessionUser) => ReactNode);
}) {
  const { user, isPending, isAuthenticated } = useMe();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      router.replace("/sign-in");
    }
  }, [isPending, isAuthenticated, router]);

  if (isPending) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 py-24 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" /> Loading your dashboard…
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 py-24 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" /> Redirecting to Sign In…
      </div>
    );
  }

  if (user.isBlocked) {
    return (
      <main className="mx-auto w-full max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Account blocked</h1>
        <p className="mt-3 text-muted-foreground">
          Your PizzaHub account has been blocked by an administrator, so protected features are unavailable. Please contact support if you think this is a mistake.
        </p>
        <Button className="mt-6" render={<Link href="/" />}>
          Back to Home
        </Button>
      </main>
    );
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <main className="mx-auto w-full max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Wrong dashboard</h1>
        <p className="mt-3 text-muted-foreground">
          This area is for {allowedRole}s. Your account is registered as a {user.role}, so head to your own dashboard instead.
        </p>
        <Button className="mt-6" render={<Link href={roleDashboardPath(user.role)} />}>
          Go to my dashboard
        </Button>
      </main>
    );
  }

  return <>{typeof children === "function" ? children(user) : children}</>;
}
