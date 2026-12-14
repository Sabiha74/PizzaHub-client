"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/StatCard";
import { adminLinks } from "@/components/dashboard/links";
import { apiFetch, formatDate, formatMoney } from "@/lib/api";
import { cn } from "@/lib/utils";

interface TransactionRow {
  id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId?: string | null;
  stripeSubscriptionId?: string | null;
  status: string;
  createdAt: string;
  vendor?: { id: string; name: string; email: string; businessName?: string | null } | null;
}

const STATUS_CLASSES: Record<string, string> = {
  paid: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  cancelled: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ transactions: TransactionRow[] }>("/api/users/admin/transactions")
      .then((d) => setTransactions(d.transactions || []))
      .catch(() => toast.error("Could not load transactions"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Transactions" role="admin" links={adminLinks}>
      <p className="mb-5 max-w-2xl text-sm text-muted-foreground">
        Premium subscription payments recorded from verified Stripe events. Records are read-only here — payment
        status always comes from Stripe, never manual edits.
      </p>
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions yet" message="When a vendor upgrades to Premium, the verified payment will be recorded here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-muted/60 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Vendor</th>
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Payment status</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{t.vendor?.businessName || t.vendor?.name || "Vendor"}</p>
                    <p className="text-xs text-muted-foreground">{t.vendor?.email}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{t.plan}</td>
                  <td className="px-4 py-3 font-medium">
                    {formatMoney(t.amount)} <span className="text-xs text-muted-foreground uppercase">{t.currency}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", STATUS_CLASSES[t.status] || STATUS_CLASSES.pending)}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
