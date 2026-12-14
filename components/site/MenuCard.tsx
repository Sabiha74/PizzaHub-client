"use client";

import Link from "next/link";
import { BadgeCheck, Heart, MapPin } from "lucide-react";
import { formatMoney, type MenuItem } from "@/lib/api";
import { useFavorites } from "@/lib/favorites";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function MenuCard({ item }: { item: MenuItem }) {
  const { toggle, isFavorite } = useFavorites();
  const id = item.id || item._id;
  const image = item.images?.[0];
  const vendorName = item.vendor?.businessName || item.vendor?.name || "PizzaHub Vendor";
  const favorite = isFavorite(id);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={item.itemName} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">No image</div>
        )}
        <button
          type="button"
          onClick={() => toggle(id)}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-background/90 shadow hover:bg-background"
        >
          <Heart className={cn("size-4", favorite ? "fill-primary text-primary" : "text-muted-foreground")} />
        </button>
        {item.vendor?.isPremium && (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-orange-600 px-2.5 py-1 text-xs font-semibold text-white">
            <BadgeCheck className="size-3.5" /> Premium
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-snug font-semibold">{item.itemName}</h3>
          <span className="font-bold whitespace-nowrap text-primary">{formatMoney(item.price)}</span>
        </div>
        <p className="text-xs font-medium tracking-wide text-orange-700 uppercase dark:text-orange-400">{item.category}</p>
        <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        <div className="mt-auto space-y-1 pt-2 text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0" /> {item.location}
          </p>
          <p className="truncate">
            by <span className="font-medium text-foreground">{vendorName}</span>
          </p>
        </div>
        <Button className="mt-3 w-full" render={<Link href={`/menu/${id}`} />}>
          View Details
        </Button>
      </div>
    </article>
  );
}
