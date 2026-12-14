"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, ShoppingBag, XCircle } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard, { MiniBarChart } from "@/components/dashboard/StatCard";
import { customerLinks } from "@/components/dashboard/links";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface CustomerStats {
  orders: { total: number; pending: number; accepted: number; rejected: number; cancelled: number };
}

export default function CustomerOverviewPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<CustomerStats>("/api/stats/customer")
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Customer Overview" role="customer" links={customerLinks}>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total orders" value={stats?.orders.total ?? 0} icon={<ShoppingBag className="size-5" />} />
            <StatCard label="Pending orders" value={stats?.orders.pending ?? 0} icon={<Clock3 className="size-5" />} />
            <StatCard label="Accepted orders" value={stats?.orders.accepted ?? 0} icon={<CheckCircle2 className="size-5" />} />
            <StatCard label="Rejected orders" value={stats?.orders.rejected ?? 0} icon={<XCircle className="size-5" />} />
          </div>
          <div className="mt-6">
            <MiniBarChart
              label="Orders by status"
              data={[
                { label: "Pending", value: stats?.orders.pending ?? 0 },
                { label: "Accepted", value: stats?.orders.accepted ?? 0 },
                { label: "Rejected", value: stats?.orders.rejected ?? 0 },
                { label: "Cancelled", value: stats?.orders.cancelled ?? 0 },
              ]}
            />
          </div>
          <Button className="mt-6" render={<Link href="/menu" />}>
            Order something delicious
          </Button>
        </>
      )}
    </DashboardShell>
  );
}
