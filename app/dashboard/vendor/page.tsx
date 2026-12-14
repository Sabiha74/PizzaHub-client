"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, Crown, Pizza } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard, { MiniBarChart } from "@/components/dashboard/StatCard";
import { vendorLinks } from "@/components/dashboard/links";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface VendorStats {
  items: { total: number; approved: number; pending: number; rejected: number; inactive: number };
  activeItems: number;
  orders: { total: number; pending: number; accepted: number; rejected: number; cancelled: number };
  isPremium: boolean;
}

export default function VendorOverviewPage() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<VendorStats>("/api/stats/vendor")
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Vendor Overview" role="vendor" links={vendorLinks}>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total menu items" value={stats?.items.total ?? 0} icon={<Pizza className="size-5" />} />
            <StatCard
              label="Active menu items"
              value={stats?.activeItems ?? 0}
              hint={stats?.isPremium ? "Unlimited on Premium" : "Premium required to create items"}
              icon={<CheckCircle2 className="size-5" />}
            />
            <StatCard label="Pending orders" value={stats?.orders.pending ?? 0} icon={<Clock3 className="size-5" />} />
            <StatCard label="Accepted orders" value={stats?.orders.accepted ?? 0} icon={<CheckCircle2 className="size-5" />} />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <MiniBarChart
              label="Menu items by status"
              data={[
                { label: "Approved", value: stats?.items.approved ?? 0 },
                { label: "Pending", value: stats?.items.pending ?? 0 },
                { label: "Rejected", value: stats?.items.rejected ?? 0 },
                { label: "Inactive", value: stats?.items.inactive ?? 0 },
              ]}
            />
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="font-display flex items-center gap-2 text-lg font-semibold">
                <Crown className="size-5 text-orange-600" /> Subscription plan
              </h3>
              <p className="font-display mt-3 text-3xl font-bold">
                {stats?.isPremium ? "Premium" : "Free"}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {stats?.isPremium
                  ? "Unlimited active items, Premium badge and featured placement are switched on."
                  : "Upgrade to Premium to publish unlimited active menu items and appear in featured placement."}
              </p>
              {!stats?.isPremium && (
                <Button className="mt-4" render={<Link href="/dashboard/vendor/subscription" />}>
                  Upgrade to Premium
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}
