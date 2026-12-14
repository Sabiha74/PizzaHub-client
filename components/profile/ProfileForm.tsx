"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useMe } from "@/lib/useMe";
import { apiFetch, uploadImage } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function ProfileForm() {
  const { user, refresh } = useMe();
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Re-sync editable fields when the freshly loaded user changes
  // (React "adjust state during render" pattern).
  const [prevUser, setPrevUser] = useState(user);
  if (user && user !== prevUser) {
    setPrevUser(user);
    setName(user.name || "");
    setBusinessName(user.businessName || "");
    setImageUrl(user.image || "");
  }

  if (!user) return null;

  const preview = imageFile ? URL.createObjectURL(imageFile) : imageUrl;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalImage = imageUrl || null;
      if (imageFile) {
        setUploading(true);
        finalImage = await uploadImage(imageFile);
        setUploading(false);
      }
      await apiFetch("/api/me/profile", {
        method: "PATCH",
        body: {
          name: name.trim(),
          image: finalImage,
          ...(user.role === "vendor" ? { businessName: businessName.trim() || null } : {}),
        },
      });
      await refresh();
      setImageFile(null);
      toast.success("Profile updated");
    } catch (err) {
      setUploading(false);
      toast.error(err instanceof Error ? err.message : "Could not update your profile");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 outline-none focus:border-orange-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-4">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Profile preview" className="size-20 rounded-full object-cover" />
        ) : (
          <span className="flex size-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div>
          <label htmlFor="profileImage" className="mb-1.5 block text-sm font-medium">Profile image (optional)</label>
          <input
            id="profileImage"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="text-sm"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
          <p className="mt-1 text-xs text-muted-foreground">Uploaded securely through PizzaHub (ImgBB).</p>
        </div>
      </div>

      <div>
        <label htmlFor="profileName" className="mb-1.5 block text-sm font-medium">Name</label>
        <input id="profileName" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
      </div>

      <div>
        <label htmlFor="profileEmail" className="mb-1.5 block text-sm font-medium">Email</label>
        <input id="profileEmail" className={inputClass} value={user.email} disabled />
      </div>

      {user.role === "vendor" && (
        <div>
          <label htmlFor="businessName" className="mb-1.5 block text-sm font-medium">Restaurant / business name</label>
          <input id="businessName" className={inputClass} value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Your restaurant name" />
        </div>
      )}

      <div className="grid gap-3 rounded-xl border border-border bg-muted/50 p-4 text-sm sm:grid-cols-3">
        <p><span className="text-muted-foreground">Role:</span> <span className="font-semibold capitalize">{user.role}</span></p>
        {user.role === "vendor" && (
          <>
            <p><span className="text-muted-foreground">Plan:</span> <span className="font-semibold capitalize">{user.subscriptionPlan}</span></p>
            <p><span className="text-muted-foreground">Premium until:</span> <span className="font-semibold">{user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt).toLocaleDateString() : "—"}</span></p>
          </>
        )}
      </div>
      <p className="text-xs text-muted-foreground">Role and subscription plan cannot be changed here — they are managed securely by PizzaHub.</p>

      <Button type="submit" disabled={saving || uploading}>
        {uploading ? "Uploading image…" : saving ? "Saving…" : "Save Changes"}
      </Button>
    </form>
  );
}
