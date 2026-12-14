"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/StatCard";
import { customerLinks } from "@/components/dashboard/links";
import OrderTimeline, { statusClasses } from "@/components/site/OrderTimeline";
import { apiFetch, formatDate, formatMoney, type Order } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = () => {
    apiFetch<{ orders: Order[] }>("/api/orders/mine")
      .then((d) => setOrders(d.orders || []))
      .catch(() => toast.error("Could not load your orders"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const cancelOrder = async (id: string) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/orders/${id}/status`, { method: "PATCH", body: { status: "cancelled" } });
      toast.success("Order cancelled");
      setConfirmingId(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel this order");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell title="My Orders" role="customer" links={customerLinks}>
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          message="When you order a pizza it will appear here with live status updates from the vendor."
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const id = order.id || order._id;
            const expanded = expandedId === id;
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
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {order.vendor?.businessName || order.vendor?.name || "Vendor"} · {order.item ? formatMoney(order.item.price) : ""}
                    </p>
                    <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                      <div><dt className="inline text-muted-foreground">Delivery date: </dt><dd className="inline font-medium">{formatDate(order.deliveryDate)}</dd></div>
                      <div><dt className="inline text-muted-foreground">Requested: </dt><dd className="inline font-medium">{formatDate(order.createdAt)}</dd></div>
                      <div className="sm:col-span-2"><dt className="inline text-muted-foreground">Address: </dt><dd className="inline font-medium">{order.deliveryAddress}</dd></div>
                      {order.message && (
                        <div className="sm:col-span-2"><dt className="inline text-muted-foreground">Message: </dt><dd className="inline">{order.message}</dd></div>
                      )}
                    </dl>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setExpandedId(expanded ? null : id)}>
                    Order details <ChevronDown className={cn("size-4 transition", expanded && "rotate-180")} />
                  </Button>
                  {order.status === "pending" &&
                    (confirmingId === id ? (
                      <>
                        <span className="text-sm text-muted-foreground">Cancel this order?</span>
                        <Button type="button" variant="destructive" size="sm" disabled={busyId === id} onClick={() => cancelOrder(id)}>
                          {busyId === id ? "Cancelling…" : "Yes, cancel"}
                        </Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmingId(null)}>
                          Keep order
                        </Button>
                      </>
                    ) : (
                      <Button type="button" variant="destructive" size="sm" onClick={() => setConfirmingId(id)}>
                        Cancel order
                      </Button>
                    ))}
                </div>

                {expanded && (
                  <div className="mt-5 border-t border-border pt-5">
                    <OrderTimeline order={order} />
                  </div>
                )}
              </article>
            );
          })}
          <p className="text-sm text-muted-foreground">
            Hungry again? <Link href="/menu" className="font-medium text-primary hover:underline">Browse the menu</Link>
          </p>
        </div>
      )}
    </DashboardShell>
  );
}
