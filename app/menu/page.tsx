"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import MenuCard from "@/components/site/MenuCard";
import { EmptyState } from "@/components/dashboard/StatCard";
import { MENU_CATEGORIES, publicFetch, type MenuItem } from "@/lib/api";

function BrowseMenu() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "";

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (location.trim()) params.set("location", location.trim());
    if (sort) params.set("sort", sort);

    publicFetch<{ items: MenuItem[] }>(`/api/menu-items?${params.toString()}`)
      .then((data) => {
        if (!cancelled) {
          setItems(data.items || []);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search, category, location, sort]);

  const locations = useMemo(
    () => [...new Set(items.map((i) => i.location))].sort(),
    [items]
  );

  const selectClass =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-orange-500";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-bold">Browse Menu</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Every approved pizza from our vendors. Search it, filter it, sort it — then sign in to order.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">Search by item name</span>
          <input
            value={search}
            onChange={(e) => {
              setLoading(true);
              setSearch(e.target.value);
            }}
            placeholder="Search by pizza name…"
            className={`${selectClass} pl-9`}
          />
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
        <label>
          <span className="sr-only">Filter by location</span>
          <input
            value={location}
            onChange={(e) => {
              setLoading(true);
              setLocation(e.target.value);
            }}
            placeholder="Location (area / city)"
            className={selectClass}
            list="menu-locations"
          />
          <datalist id="menu-locations">
            {locations.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        </label>
        <label>
          <span className="sr-only">Sort by price</span>
          <select value={sort} onChange={(e) => { setLoading(true); setSort(e.target.value); }} className={selectClass}>
            <option value="">Sort: newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : failed ? (
          <EmptyState title="Could not load the menu" message="The server might be waking up. Please try again in a moment." />
        ) : items.length === 0 ? (
          <EmptyState
            title="No pizzas match your filters"
            message="Try a different search term, category or location — a great slice is out there."
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              Showing {items.length} item{items.length === 1 ? "" : "s"}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <MenuCard key={item.id || item._id} item={item} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function BrowseMenuPage() {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">Loading menu…</div>}>
      <BrowseMenu />
    </Suspense>
  );
}
