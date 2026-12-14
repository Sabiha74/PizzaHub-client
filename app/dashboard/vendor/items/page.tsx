"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/StatCard";
import { vendorLinks } from "@/components/dashboard/links";
import {
  apiFetch,
  formatMoney,
  MENU_CATEGORIES,
  uploadImage,
  type MenuItem,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STATUS_CLASSES: Record<MenuItem["status"], string> = {
  approved: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  inactive: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

interface EditDraft {
  itemName: string;
  category: string;
  description: string;
  price: string;
  location: string;
}

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-orange-500";

export default function VendorItemsPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EditDraft | null>(null);
  const [editImage, setEditImage] = useState<File | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = () => {
    apiFetch<{ items: MenuItem[] }>("/api/menu-items/mine")
      .then((d) => setItems(d.items || []))
      .catch(() => toast.error("Could not load your menu items"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const toggleActive = async (item: MenuItem) => {
    const id = item.id || item._id;
    setBusyId(id);
    try {
      await apiFetch(`/api/menu-items/${id}`, {
        method: "PATCH",
        body: { isActive: item.status !== "approved" },
      });
      toast.success(item.status === "approved" ? "Item deactivated" : "Item activated");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update availability");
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

  const startEdit = (item: MenuItem) => {
    setEditingId(item.id || item._id);
    setEditImage(null);
    setDraft({
      itemName: item.itemName,
      category: item.category,
      description: item.description,
      price: String(item.price),
      location: item.location,
    });
  };

  const saveEdit = async (item: MenuItem) => {
    if (!draft) return;
    const id = item.id || item._id;
    setBusyId(id);
    try {
      let images = item.images;
      if (editImage) {
        const url = await uploadImage(editImage);
        images = [url, ...item.images].slice(0, 4);
      }
      await apiFetch(`/api/menu-items/${id}`, {
        method: "PATCH",
        body: { ...draft, price: Number(draft.price), images },
      });
      toast.success("Menu item updated");
      setEditingId(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this item");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell title="My Menu Items" role="vendor" links={vendorLinks}>
      <div className="mb-5 flex justify-end">
        <Button render={<Link href="/dashboard/vendor/items/add" />}>
          <Plus className="size-4" /> Add Menu Item
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No menu items yet" message="Add your first pizza — it will go live once an admin approves it." />
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const id = item.id || item._id;
            const editing = editingId === id && draft;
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
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.category} · {item.location} · {formatMoney(item.price)}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>

                {!editing && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => startEdit(item)}>
                      <Pencil className="size-4" /> Edit
                    </Button>
                    {(item.status === "approved" || item.status === "inactive") && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={busyId === id}
                        onClick={() => toggleActive(item)}
                      >
                        {item.status === "approved" ? "Deactivate" : "Activate"}
                      </Button>
                    )}
                    {confirmDeleteId === id ? (
                      <>
                        <Button type="button" variant="destructive" size="sm" disabled={busyId === id} onClick={() => remove(item)}>
                          Confirm delete
                        </Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDeleteId(null)}>
                          Keep
                        </Button>
                      </>
                    ) : (
                      <Button type="button" variant="destructive" size="sm" onClick={() => setConfirmDeleteId(id)}>
                        <Trash2 className="size-4" /> Delete
                      </Button>
                    )}
                  </div>
                )}

                {editing && draft && (
                  <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Item name</label>
                      <input className={inputClass} value={draft.itemName} onChange={(e) => setDraft({ ...draft, itemName: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Price ($)</label>
                      <input type="number" min="0.01" step="0.01" className={inputClass} value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Category</label>
                      <select className={inputClass} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                        {MENU_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Location</label>
                      <input className={inputClass} value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-sm font-medium">Description</label>
                      <textarea rows={3} className={inputClass} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-sm font-medium">Replace image (optional)</label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="text-sm"
                        onChange={(e) => setEditImage(e.target.files?.[0] || null)}
                      />
                    </div>
                    <div className="flex gap-2 sm:col-span-2">
                      <Button type="button" size="sm" disabled={busyId === id} onClick={() => saveEdit(item)}>
                        {busyId === id ? "Saving…" : "Save changes"}
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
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
