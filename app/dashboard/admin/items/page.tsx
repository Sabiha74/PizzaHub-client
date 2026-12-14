"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Search, Trash2, X } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/StatCard";
import { adminLinks } from "@/components/dashboard/links";
import { apiFetch, formatDate, formatMoney, MENU_CATEGORIES, type MenuItem } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STATUS_CLASSES: Record<string, string> = {
  approved: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  inactive: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export default function AdminMenuItemsPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (category) params.set("category", category);
    apiFetch<{ items: MenuItem[] }>(`/api/menu-items/admin/all?${params.toString()}`)
      .then((d) => setItems(d.items || []))
      .catch(() => toast.error("Could not load menu items"))
      .finally(() => setLoading(false));
  };

  useEffect(load, [search, status, category]);

  const setItemStatus = async (item: MenuItem, next: string) => {
    const id = item.id || item._id;
    setBusyId(id);
    try {
      await apiFetch(`/api/menu-items/admin/${id}/status`, { method: "PATCH", body: { status: next } });
      toast.success(`Item ${next}`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this item");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item: MenuItem) => {
    const id = item.id || item._id;
    setBusyId(id);
    try {
      await apiFetch(`/api/menu-items/${id}`, { method: "DELETE" });
      toast.success("Menu item deleted");
      setConfirmDeleteId(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete this item");
    } finally {
      setBusyId(null);
    }
  };

  const selectClass =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-orange-500";

  return (
    <DashboardShell title="Manage Menu Items" role="admin" links={adminLinks}>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">Search items</span>
          <input value={search} onChange={(e) => { setLoading(true); setSearch(e.target.value); }} placeholder="Search by item name…" className={`${selectClass} pl-9`} />
        </label>
        <label>
          <span className="sr-only">Filter by status</span>
          <select value={status} onChange={(e) => { setLoading(true); setStatus(e.target.value); }} className={selectClass}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by category</span>
          <select value={category} onChange={(e) => { setLoading(true); setCategory(e.target.value); }} className={selectClass}>
            <option value="">All categories</option>
            {MENU_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No menu items found" message="Submitted items will appear here for review." />
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const id = item.id || item._id;
            const busy = busyId === id;
            return (
              <article key={id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start gap-4">
                  {item.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.images[0]} alt={item.itemName} className="size-20 rounded-xl object-cover" />
                  ) : (
                    <div className="flex size-20 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No image</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-semibold">{item.itemName}</h3>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", STATUS_CLASSES[item.status])}>
                        {item.status}
                      </span>
                      {item.vendor?.isPremium && (
                        <span className="rounded-full bg-orange-600 px-2.5 py-0.5 text-xs font-semibold text-white">Premium vendor</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.category} · {item.location} · {formatMoney(item.price)} · submitted {formatDate(item.createdAt)}
                    </p>
                    <p className="mt-1 text-sm">
                      Vendor: <span className="font-medium">{item.vendor?.businessName || item.vendor?.name || "Unknown"}</span>
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {item.status !== "approved" && (
                    <Button type="button" size="sm" disabled={busy} onClick={() => setItemStatus(item, "approved")}>
                      <Check className="size-4" /> Approve
                    </Button>
                  )}
                  {item.status !== "rejected" && (
                    <Button type="button" variant="destructive" size="sm" disabled={busy} onClick={() => setItemStatus(item, "rejected")}>
                      <X className="size-4" /> Reject
                    </Button>
                  )}
                  {item.status === "approved" && (
                    <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => setItemStatus(item, "inactive")}>
                      Deactivate
                    </Button>
                  )}
                  {confirmDeleteId === id ? (
                    <>
                      <Button type="button" variant="destructive" size="sm" disabled={busy} onClick={() => remove(item)}>
                        Confirm delete
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDeleteId(null)}>
                        Keep
                      </Button>
                    </>
                  ) : (
                    <Button type="button" variant="outline" size="sm" onClick={() => setConfirmDeleteId(id)}>
                      <Trash2 className="size-4" /> Delete
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
