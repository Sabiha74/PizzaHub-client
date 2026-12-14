"use client";

import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Check, Crown } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { vendorLinks } from "@/components/dashboard/links";
import { useMe } from "@/lib/useMe";
import { apiFetch, formatDate } from "@/lib/api";
import { Button } from "@/components/ui/button";

const PREMIUM_PERKS = [
  "Unlimited active menu items (Free plan: max 3)",
  "Premium vendor badge on every item",
  "Featured placement on the PizzaHub homepage",
  "Full vendor dashboard and order management",
];

export default function VendorSubscriptionPage() {
  const { user, refresh } = useMe();
  const [busy, setBusy] = useState(false);

  if (!user) return null;
  const isPremium = user.subscriptionPlan === "premium";

  const upgrade = async () => {
    setBusy(true);
    try {
      const data = await apiFetch<{ url: string }>("/api/subscriptions/checkout", { method: "POST" });
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      toast.error("Stripe did not return a checkout link");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell title="Subscription" role="vendor" links={vendorLinks}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="font-display flex items-center gap-2 text-xl font-semibold">
            <Crown className="size-5 text-orange-600" /> Current plan
          </h2>
          <p className="font-display mt-4 text-4xl font-bold capitalize">{user.subscriptionPlan}</p>
          {isPremium ? (
            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-400">
              <BadgeCheck className="size-4" /> Premium is active
              {user.subscriptionExpiresAt ? ` until ${formatDate(user.subscriptionExpiresAt)}` : ""}
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              You can publish up to 3 active menu items on the Free plan.
            </p>
          )}
          <div className="mt-6">
            {isPremium ? (
              <Button disabled>Premium Active</Button>
            ) : (
              <Button onClick={upgrade} disabled={busy}>
                {busy ? "Redirecting to Stripe…" : "Upgrade to Premium"}
              </Button>
            )}
            <button type="button" className="mt-3 block text-sm text-muted-foreground underline" onClick={() => refresh()}>
              I already paid — refresh my plan
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold">Premium includes</h2>
          <ul className="mt-4 space-y-3">
            {PREMIUM_PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-green-600" /> {perk}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Payment is processed by Stripe Checkout. Your plan is activated only after Stripe confirms the
            payment to our server webhook — the success page alone never activates Premium.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}
