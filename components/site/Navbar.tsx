"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, Flame, Heart, LayoutDashboard, LogOut, Moon, Settings, Sun } from "lucide-react";
import { roleDashboardPath, useMe } from "@/lib/useMe";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribeToTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false
  );

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("pizzahub-theme", next ? "dark" : "light");
    } catch {
      // ignore unavailable storage
    }
  };

  return (
    <Button type="button" variant="ghost" size="icon-lg" onClick={toggle} aria-label="Toggle dark mode">
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

function UserAvatar({ name, image }: { name: string; image?: string | null }) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={name} className="size-9 rounded-full object-cover" />;
  }
  return (
    <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export default function Navbar() {
  const { user, isPending, signOut } = useMe();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Flame className="size-5" />
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-primary">
            Pizza<span className="text-orange-600">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/" className="hover:text-primary">Home</Link>
          <Link href="/menu" className="hover:text-primary">Browse Menu</Link>
          {user && (
            <Link href={roleDashboardPath(user.role)} className="hover:text-primary">
              {user.role === "admin" ? "Admin Dashboard" : user.role === "vendor" ? "Vendor Dashboard" : "My Dashboard"}
            </Link>
          )}
          <Link href="/favorites" className="flex items-center gap-1.5 hover:text-primary" aria-label="Favorites">
            <Heart className="size-4" /> Favorites
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isPending ? (
            <span className="h-9 w-24 animate-pulse rounded-lg bg-muted" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-muted"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <UserAvatar name={user.name} image={user.image} />
                <span className="hidden max-w-32 truncate text-sm font-medium sm:block">{user.name}</span>
                <ChevronDown className="size-4" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-border bg-card p-2 shadow-lg" role="menu">
                  <div className="flex items-center gap-3 px-3 py-2">
                    <UserAvatar name={user.name} image={user.image} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      <p className="text-xs font-medium text-primary capitalize">{user.role}</p>
                    </div>
                  </div>
                  <div className="my-1 h-px bg-border" />
                  <Link
                    href={roleDashboardPath(user.role)}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"
                  >
                    <LayoutDashboard className="size-4" /> Dashboard
                  </Link>
                  <Link
                    href="/profile-settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"
                  >
                    <Settings className="size-4" /> Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className={cn("flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive hover:bg-muted")}
                  >
                    <LogOut className="size-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" render={<Link href="/sign-in" />}>
                Sign In
              </Button>
              <Button render={<Link href="/sign-up" />}>Sign Up</Button>
            </div>
          )}
        </div>
      </div>
      {/* Mobile nav */}
      <div className="flex items-center justify-center gap-6 border-t border-border py-2 text-sm font-medium md:hidden">
        <Link href="/">Home</Link>
        <Link href="/menu">Browse Menu</Link>
        {user && <Link href={roleDashboardPath(user.role)}>Dashboard</Link>}
        <Link href="/favorites">Favorites</Link>
      </div>
    </header>
  );
}
