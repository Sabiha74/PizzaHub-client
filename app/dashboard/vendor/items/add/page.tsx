"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { vendorLinks } from "@/components/dashboard/links";
import { apiFetch, MENU_CATEGORIES, uploadImage } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function AddMenuItemPage() {
  const router = useRouter();
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState<string>(MENU_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const preview = imageFile ? URL.createObjectURL(imageFile) : null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!imageFile) {
      toast.error("Please choose an item image — it is required");
      return;
    }
    if (Number(price) <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setSubmitting(true);
    try {
      setUploading(true);
      const url = await uploadImage(imageFile);
      setUploading(false);

      await apiFetch("/api/menu-items", {
        method: "POST",
        body: {
          itemName: itemName.trim(),
          category,
          description: description.trim(),
          price: Number(price),
          location: location.trim(),
          images: [url],
        },
      });
      toast.success("Menu item submitted — it will appear once an admin approves it");
      router.push("/dashboard/vendor/items");
    } catch (err) {
      setUploading(false);
      toast.error(err instanceof Error ? err.message : "Could not add this item");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 outline-none focus:border-orange-500";

  const busy = submitting || uploading;

  return (
    <DashboardShell title="Add Menu Item" role="vendor" links={vendorLinks}>
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div>
          <label htmlFor="itemName" className="mb-1.5 block text-sm font-medium">Item name</label>
          <input id="itemName" required minLength={2} className={inputClass} value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="e.g. Smoky Pepperoni Blast" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-medium">Category</label>
            <select id="category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
              {MENU_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="price" className="mb-1.5 block text-sm font-medium">Price ($)</label>
            <input id="price" type="number" required min="0.01" step="0.01" className={inputClass} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="12.99" />
          </div>
        </div>
        <div>
          <label htmlFor="location" className="mb-1.5 block text-sm font-medium">Location (area / city)</label>
          <input id="location" required minLength={2} className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Downtown" />
        </div>
        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium">Description</label>
          <textarea id="description" required minLength={10} rows={4} className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ingredients, size, what makes it special…" />
        </div>
        <div>
          <label htmlFor="itemImage" className="mb-1.5 block text-sm font-medium">Item image (required)</label>
          <input
            id="itemImage"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="text-sm"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
          <p className="mt-1 text-xs text-muted-foreground">JPG, PNG, WebP or GIF up to 5&nbsp;MB. Hosted via ImgBB.</p>
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Item preview" className="mt-3 aspect-[4/3] w-full max-w-sm rounded-xl object-cover" />
          )}
        </div>

        <p className="rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
          New items start as <strong>pending</strong> and only go live after admin approval. Free-plan vendors can have at most 3 active items.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>
            {uploading ? "Uploading image…" : submitting ? "Submitting…" : "Submit for Approval"}
          </Button>
          <Button type="button" variant="outline" render={<Link href="/dashboard/vendor/items" />}>
            Back to my items
          </Button>
        </div>
      </form>
    </DashboardShell>
  );
}
