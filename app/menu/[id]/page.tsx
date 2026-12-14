"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Loader2, MapPin } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { useMe } from "@/lib/useMe";
import { apiFetch, formatMoney, type MenuItem } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function ItemDetail({ id }: { id: string }) {
  const { user } = useMe();
  const router = useRouter();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ item: MenuItem }>(`/api/menu-items/${id}`)
      .then((data) => {
        if (!cancelled) {
          setItem(data.item);
          setActiveImage(0);
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 py-24 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" /> Loading pizza…
      </div>
    );
  }

  if (notFound || !item) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Pizza not found</h1>
        <p className="mt-3 text-muted-foreground">
          This menu item does not exist, is not approved yet, or is currently unavailable.
        </p>
        <Button className="mt-6" render={<Link href="/menu" />}>
          Back to Menu
        </Button>
      </main>
    );
  }

  const isOwnItem = user?.id === item.vendorId || user?.id === item.vendor?.id;
  const canOrder = user?.role === "customer" && !isOwnItem && item.status === "approved";
  const images = item.images?.length ? item.images : [];

  const handleOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!deliveryDate || deliveryAddress.trim().length < 5) {
      toast.error("Please choose a delivery date and enter a full delivery address");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/orders", {
        method: "POST",
        body: {
          itemId: id,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          message: message.trim(),
        },
      });
      toast.success("Order placed! The vendor will review it shortly.");
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place your order");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 outline-none focus:border-orange-500";

  const today = new Date().toISOString().split("T")[0];

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
      <Link href="/menu" className="text-sm font-medium text-primary hover:underline">
        ← Back to menu
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted">
            {images[activeImage] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[activeImage]} alt={item.itemName} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">No image available</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "size-20 overflow-hidden rounded-xl border-2",
                    i === activeImage ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                  )}
                  aria-label={`View image ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold tracking-wide text-orange-700 uppercase dark:text-orange-400">{item.category}</p>
          <h1 className="font-display mt-2 text-4xl font-bold">{item.itemName}</h1>
          <p className="mt-3 flex items-center gap-2 text-muted-foreground">
            <MapPin className="size-4" /> {item.location}
          </p>
          <p className="mt-1 flex items-center gap-2 text-muted-foreground">
            Vendor: <span className="font-medium text-foreground">{item.vendor?.businessName || item.vendor?.name || "PizzaHub Vendor"}</span>
            {item.vendor?.isPremium && (
              <span className="flex items-center gap-1 rounded-full bg-orange-600 px-2 py-0.5 text-xs font-semibold text-white">
                <BadgeCheck className="size-3" /> Premium
              </span>
            )}
          </p>
          <p className="mt-5 leading-relaxed text-muted-foreground">{item.description}</p>
          <p className="font-display mt-5 text-3xl font-bold text-primary">{formatMoney(item.price)}</p>

          <div className="mt-8 rounded-2xl border border-border bg-card p-6">
            {canOrder ? (
              <form onSubmit={handleOrder} className="space-y-4">
                <h2 className="font-display text-xl font-semibold">Place your order</h2>
                <div>
                  <label htmlFor="deliveryDate" className="mb-1.5 block text-sm font-medium">Delivery date</label>
                  <input id="deliveryDate" type="date" min={today} required className={inputClass} value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="deliveryAddress" className="mb-1.5 block text-sm font-medium">Delivery address</label>
                  <input id="deliveryAddress" required className={inputClass} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="Street, building, area…" />
                </div>
                <div>
                  <label htmlFor="orderMessage" className="mb-1.5 block text-sm font-medium">Message / special instructions <span className="text-muted-foreground">(optional)</span></label>
                  <textarea id="orderMessage" rows={3} className={inputClass} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Extra cheese, ring the bell twice…" />
                </div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Placing order…" : "Order Now"}
                </Button>
              </form>
            ) : (
              <div>
                <h2 className="font-display text-xl font-semibold">Ordering</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {isOwnItem
                    ? "This is your own menu item, so you cannot order it. Customers will be able to order it once it is approved."
                    : user?.role === "vendor"
                      ? "Vendor accounts manage menus and orders — switch to a customer account to place an order."
                      : user?.role === "admin"
                        ? "Admin accounts oversee the platform and cannot place customer orders."
                        : "This item is not currently available for ordering."}
                </p>
                {user?.role === "vendor" && isOwnItem && (
                  <Button className="mt-4" render={<Link href="/dashboard/vendor/items" />}>
                    Manage my items
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function MenuItemDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  return (
    <RoleGuard>
      <ItemDetail id={id} />
    </RoleGuard>
  );
}
