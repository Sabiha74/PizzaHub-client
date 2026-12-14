"use client";

import { useEffect, useState } from "react";
import MenuCard from "@/components/site/MenuCard";
import { EmptyState } from "@/components/dashboard/StatCard";
import { readFavorites } from "@/lib/favorites";
import { publicFetch, type MenuItem } from "@/lib/api";

export default function FavoritesPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = readFavorites();
    let cancelled = false;
    publicFetch<{ items: MenuItem[] }>("/api/menu-items?sort=newest")
      .then((data) => {
        if (!cancelled) setItems((data.items || []).filter((i) => ids.includes(i.id || i._id)));
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-bold">My Favorites</h1>
      <p className="mt-2 text-muted-foreground">Pizzas you hearted, saved on this device for your next order.</p>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No favorites yet"
            message="Tap the heart on any pizza card and it will show up here for quick re-ordering."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <MenuCard key={item.id || item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
