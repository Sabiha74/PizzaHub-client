"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Bike,
  ChefHat,
  Clock3,
  Flame,
  ShieldCheck,
  Star,
  Wallet,
} from "lucide-react";
import MenuCard from "@/components/site/MenuCard";
import { Button } from "@/components/ui/button";
import { MENU_CATEGORIES, publicFetch, type MenuItem } from "@/lib/api";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5 },
} as const;

const WHY = [
  {
    icon: <Flame className="size-6" />,
    title: "Fired to order",
    text: "Every pizza is made after you order it — never reheated, never sitting around.",
  },
  {
    icon: <ShieldCheck className="size-6" />,
    title: "Reviewed vendors",
    text: "Each menu item is approved by our team before it can be sold on PizzaHub.",
  },
  {
    icon: <Clock3 className="size-6" />,
    title: "Honest timing",
    text: "Pick a delivery date that suits you and watch the vendor accept your order live.",
  },
  {
    icon: <Wallet className="size-6" />,
    title: "No hidden fees",
    text: "The price you see is the price you pay. Simple checkout, clear order statuses.",
  },
];

const STEPS = [
  {
    icon: <ChefHat className="size-6" />,
    title: "1. Browse the menu",
    text: "Search by name, filter by category or location, and compare prices from local vendors.",
  },
  {
    icon: <Bike className="size-6" />,
    title: "2. Place your order",
    text: "Choose a delivery date, add instructions, and send your order straight to the vendor.",
  },
  {
    icon: <BadgeCheck className="size-6" />,
    title: "3. Track & enjoy",
    text: "Follow your order from pending to accepted, then dig into a fresh, hot pizza.",
  },
];

const TESTIMONIALS = [
  {
    name: "Maya R.",
    area: "Downtown",
    quote: "The vegetarian menu filter is a lifesaver. My order was accepted in minutes and the pizza arrived perfectly crisp.",
  },
  {
    name: "Daniel K.",
    area: "Riverside",
    quote: "As a vendor, the premium plan paid for itself the first week — featured placement actually brings orders in.",
  },
  {
    name: "Sofia L.",
    area: "Old Town",
    quote: "Being able to schedule delivery for a specific date made planning our family dinner night so easy.",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    publicFetch<{ items: MenuItem[] }>("/api/menu-items/featured")
      .then((data) => {
        if (!cancelled) setFeatured(data.items || []);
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
  }, []);

  return (
    <main className="flex flex-col">
      {/* Banner */}
      <section className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=2000&q=80"
          alt="A fresh pepperoni pizza"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/20" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col justify-center px-4 py-24 sm:px-6 sm:py-32">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="max-w-2xl">
            <h1 className="font-display text-5xl leading-tight font-black text-white sm:text-6xl">
              Hot pizza, straight from the oven to your door.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/85">
              Browse handcrafted pizzas from trusted local vendors, schedule your delivery, and track every order as it moves from our kitchen to yours.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" render={<Link href="/menu" />}>
                Explore Pizza Menu <ArrowRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/60 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                render={<Link href="/sign-up" />}
              >
                Become a Vendor
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 pt-12 sm:px-6">
        <motion.div {...fadeUp}>
          <h2 className="font-display text-3xl font-bold">What are you craving?</h2>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {MENU_CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/menu?category=${encodeURIComponent(category)}`}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-sm transition hover:border-primary hover:text-primary"
              >
                {category}
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Featured menu items */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-bold">Featured menu items</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Fresh picks from our vendors — premium partners get featured placement here.
            </p>
          </div>
          <Link href="/menu" className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            Browse all pizzas <ArrowRight className="size-4" />
          </Link>
        </motion.div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : failed ? (
          <p className="mt-8 rounded-xl border border-border bg-card px-5 py-6 text-center text-muted-foreground">
            We could not load featured pizzas right now. Please try the full menu.
          </p>
        ) : featured.length === 0 ? (
          <p className="mt-8 rounded-xl border border-border bg-card px-5 py-6 text-center text-muted-foreground">
          No featured pizzas yet — vendors are firing up their ovens. Check back soon!
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <MenuCard key={item.id || item._id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose PizzaHub */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
          <motion.div {...fadeUp}>
            <h2 className="font-display text-center text-3xl font-bold">Why Choose PizzaHub?</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WHY.map((reason) => (
                <div key={reason.title} className="rounded-2xl border border-border bg-background p-6">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">{reason.icon}</span>
                  <h3 className="font-display mt-4 text-lg font-semibold">{reason.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{reason.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* How PizzaHub Works */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <motion.div {...fadeUp}>
          <h2 className="font-display text-center text-3xl font-bold">How PizzaHub Works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.title} className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-600/10 text-orange-700 dark:text-orange-400">{step.icon}</span>
                <h3 className="font-display mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
          <motion.div {...fadeUp}>
            <h2 className="font-display text-center text-3xl font-bold">Pizza lovers talk</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <figure key={t.name} className="rounded-2xl border border-border bg-background p-6">
                  <div className="flex gap-1 text-orange-500" aria-label="5 star rating">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-3 text-sm leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm font-semibold">
                    {t.name} <span className="font-normal text-muted-foreground">· {t.area}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
