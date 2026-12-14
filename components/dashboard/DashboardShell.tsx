"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { useMe } from "@/lib/useMe";
import type { SessionUser } from "@/lib/api";
import { cn } from "@/lib/utils";

export interface DashboardLink {
  href: string;
  label: string;
  icon: ReactNode;
}

function ShellContent({
  title,
  links,
  children,
}: {
  title: string;
  links: DashboardLink[];
  children: ReactNode | ((user: SessionUser) => ReactNode);
}) {
  const { user } = useMe();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const nav = (
    <nav className="flex flex-col gap-1">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {link.icon} {link.label}
          </Link>
        );
      })}
    </nav>
  );

  const profile = (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt={user.name} className="size-11 rounded-full object-cover" />
      ) : (
        <span className="flex size-11 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.businessName || user.email}</p>
        <p className="text-xs font-medium text-primary capitalize">
          {user.role}
          {user.role === "vendor" ? ` · ${user.subscriptionPlan === "premium" ? "Premium" : "Free"} plan` : ""}
        </p>
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex items-center justify-between gap-3 md:hidden">
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex size-10 items-center justify-center rounded-lg border border-border bg-card"
          aria-label="Toggle dashboard navigation"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="mb-5 space-y-3 md:hidden">
          {profile}
          {nav}
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <aside className="hidden h-fit space-y-4 md:sticky md:top-24 md:block">
          {profile}
          {nav}
        </aside>
        <section className="min-w-0">
          <h1 className="mb-5 hidden font-display text-3xl font-bold md:block">{title}</h1>
          {typeof children === "function" ? (children as (u: SessionUser) => ReactNode)(user) : children}
        </section>
      </div>
    </div>
  );
}

export default function DashboardShell({
  title,
  role,
  links,
  children,
}: {
  title: string;
  role: SessionUser["role"];
  links: DashboardLink[];
  children: ReactNode | ((user: SessionUser) => ReactNode);
}) {
  return (
    <RoleGuard allowedRole={role}>
      {(user) => <ShellContent title={title} links={links}>{() => (typeof children === "function" ? children(user) : children)}</ShellContent>}
    </RoleGuard>
  );
}
