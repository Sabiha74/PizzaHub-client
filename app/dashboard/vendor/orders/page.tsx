"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/StatCard";
import { vendorLinks } from "@/components/dashboard/links";
import { statusClasses } from "@/components/site/OrderTimeline";
import { apiFetch, formatDate, formatMoney, type Order } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    apiFetch<{ orders: Order[] }>("/api/orders/vendor")
      .then((d) => setOrders(d.orders || []))
      .catch(() => toast.error("Could not load customer orders"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const act = async (id: string, status: "accepted" | "rejected") => {
    setBusyId(id);
    try {
      await apiFetch(`/api/orders/${id}/status`, { method: "PATCH", body: { status } });
      toast.success(status === "accepted" ? "Order accepted" : "Order rejected");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this order");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell title="Customer Orders" role="vendor" links={vendorLinks}>
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState title="No customer orders yet" message="Orders for your pizzas will appear here as soon as customers place them." />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const id = order.id || order._id;
            return (
              <article key={id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start gap-4">
                  {order.item?.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={order.item.images[0]} alt={order.item.itemName} className="size-20 rounded-xl object-cover" />
                  ) : (
                    <div className="flex size-20 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No image</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-semibold">{order.item?.itemName || "Pizza item"}</h3>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", statusClasses(order.status))}>
                        {order.status}
                      </span>
                      {order.item && <span className="text-sm font-medium text-primary">{formatMoney(order.item.price)}</span>}
                    </div>
                    <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                      <div><dt className="inline text-muted-foreground">Customer: </dt><dd className="inline font-medium">{order.customer?.name || "Customer"}{order.customer?.email ? ` (${order.customer.email})` : ""}</dd></div>
                      <div><dt className="inline text-muted-foreground">Delivery date: </dt><dd className="inline font-medium">{formatDate(order.deliveryDate)}</dd></div>
                      <div className="sm:col-span-2"><dt className="inline text-muted-foreground">Address: </dt><dd className="inline font-medium">{order.deliveryAddress}</dd></div>
                      {order.message && (
                        <div className="sm:col-span-2"><dt className="inline text-muted-foreground">Message: </dt><dd className="inline">{order.message}</dd></div>
                      )}
                    </dl>
                  </div>
                </div>
                {order.status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" size="sm" disabled={busyId === id} onClick={() => act(id, "accepted")}>
                      {busyId === id ? "Working…" : "Accept order"}
                    </Button>
                    <Button type="button" variant="destructive" size="sm" disabled={busyId === id} onClick={() => act(id, "rejected")}>
                      Reject order
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
