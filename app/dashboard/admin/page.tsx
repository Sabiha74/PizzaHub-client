"use client";

import { useEffect, useState } from "react";
import { Clock3, DollarSign, Pizza, ReceiptText, Users, UtensilsCrossed } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard, { MiniBarChart } from "@/components/dashboard/StatCard";
import { adminLinks } from "@/components/dashboard/links";
import { apiFetch, formatMoney } from "@/lib/api";

interface AdminStats {
  users: { total: number; vendors: number; customers: number; admins: number; blocked: number };
  items: { total: number; pending: number; approved: number; rejected: number; inactive: number };
  transactions: { total: number; paid: number; revenue: number };
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminStats>("/api/stats/admin")
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Admin Overview" role="admin" links={adminLinks}>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Registered users" value={stats?.users.total ?? 0} icon={<Users className="size-5" />} />
            <StatCard label="Vendors" value={stats?.users.vendors ?? 0} icon={<UtensilsCrossed className="size-5" />} />
            <StatCard label="Customers" value={stats?.users.customers ?? 0} icon={<Pizza className="size-5" />} />
            <StatCard label="Total menu items" value={stats?.items.total ?? 0} icon={<Pizza className="size-5" />} />
            <StatCard label="Pending menu items" value={stats?.items.pending ?? 0} icon={<Clock3 className="size-5" />} />
            <StatCard
              label="Paid transactions"
              value={stats?.transactions.paid ?? 0}
              hint={`${formatMoney(stats?.transactions.revenue ?? 0)} revenue`}
              icon={<DollarSign className="size-5" />}
            />
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <MiniBarChart
              label="Users by role"
              data={[
                { label: "Customers", value: stats?.users.customers ?? 0 },
                { label: "Vendors", value: stats?.users.vendors ?? 0 },
                { label: "Admins", value: stats?.users.admins ?? 0 },
                { label: "Blocked", value: stats?.users.blocked ?? 0 },
              ]}
            />
            <MiniBarChart
              label="Menu items by status"
              data={[
                { label: "Approved", value: stats?.items.approved ?? 0 },
                { label: "Pending", value: stats?.items.pending ?? 0 },
                { label: "Rejected", value: stats?.items.rejected ?? 0 },
                { label: "Inactive", value: stats?.items.inactive ?? 0 },
              ]}
            />
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <ReceiptText className="size-4" /> Total transactions recorded: {stats?.transactions.total ?? 0}
          </p>
        </>
      )}
    </DashboardShell>
  );
}
