"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Loader2 } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { useMe } from "@/lib/useMe";
import { Button } from "@/components/ui/button";

function SuccessContent() {
  const { user, refresh } = useMe();
  const [checking, setChecking] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPremium = user?.subscriptionPlan === "premium";

  // Poll the (DB-backed) subscription state until the verified Stripe
  // webhook activates Premium — the success URL alone never grants it.
  // Checks every 2s for up to ~30s, stopping as soon as Premium is active.
  useEffect(() => {
    if (isPremium) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    let attempts = 0;
    timerRef.current = setInterval(async () => {
      attempts += 1;
      await refresh();
      if (attempts >= 15) {
        if (timerRef.current) clearInterval(timerRef.current);
        setChecking(false);
      }
    }, 2000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPremium]);

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-20">
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <BadgeCheck className="mx-auto size-14 text-green-600" />
        <h1 className="font-display mt-4 text-3xl font-bold">Payment successful</h1>
        {isPremium ? (
          <>
            <p className="mt-3 text-muted-foreground">
              Welcome to Premium! Unlimited active menu items, your badge and featured placement are now active.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button render={<Link href="/dashboard/vendor" />}>Go to Vendor Dashboard</Button>
              <Button variant="outline" render={<Link href="/dashboard/vendor/subscription" />}>
                View Subscription
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 flex items-center justify-center gap-2 text-muted-foreground">
              {checking && <Loader2 className="size-4 animate-spin" />}
              Stripe is confirming your payment with our server — Premium activates as soon as the verified webhook arrives (usually a few seconds).
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="outline" onClick={() => refresh()}>
                Check again
              </Button>
              <Button render={<Link href="/dashboard/vendor/subscription" />}>View Subscription</Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <RoleGuard>
      <SuccessContent />
    </RoleGuard>
  );
}
