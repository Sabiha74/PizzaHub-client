import Link from "next/link";
import { Flame, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Flame className="size-5" />
            </span>
            <span className="font-display text-2xl font-bold text-primary">
              Pizza<span className="text-orange-600">Hub</span>
            </span>
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Fresh pies from local vendors, ordered in minutes and delivered hot to your door.
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" /> Serving neighborhoods across the city
          </p>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/" className="hover:text-primary">Home</Link></li>
            <li><Link href="/menu" className="hover:text-primary">Browse Menu</Link></li>
            <li><Link href="/favorites" className="hover:text-primary">My Favorites</Link></li>
            <li><Link href="/sign-up" className="hover:text-primary">Become a Vendor</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Good to know</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Free plan vendors publish up to 3 active items.</li>
            <li>Premium vendors get unlimited items and featured placement.</li>
            <li>Every new item is reviewed by our team before it goes live.</li>
          </ul>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Follow us</span>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="PizzaHub on X"
              className="flex size-9 items-center justify-center rounded-full bg-foreground text-background hover:bg-primary hover:text-primary-foreground"
            >
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} PizzaHub. Made fresh daily.
      </div>
    </footer>
  );
}
