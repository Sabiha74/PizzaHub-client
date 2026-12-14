"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Ban, Search, Undo2 } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/StatCard";
import { adminLinks } from "@/components/dashboard/links";
import { apiFetch, formatDate, type SessionUser } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROLE_CLASSES: Record<string, string> = {
  admin: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
  vendor: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  customer: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<SessionUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (role) params.set("role", role);
    apiFetch<{ users: SessionUser[] }>(`/api/users/admin/users?${params.toString()}`)
      .then((d) => setUsers(d.users || []))
      .catch(() => toast.error("Could not load users"))
      .finally(() => setLoading(false));
  };

  useEffect(load, [search, role]);

  const toggleBlocked = async (user: SessionUser) => {
    setBusyId(user.id);
    try {
      await apiFetch(`/api/users/admin/users/${user.id}/block`, {
        method: "PATCH",
        body: { isBlocked: !user.isBlocked },
      });
      toast.success(user.isBlocked ? "User unblocked" : "User blocked");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this user");
    } finally {
      setBusyId(null);
    }
  };

  const selectClass =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-orange-500";

  return (
    <DashboardShell title="Manage Users" role="admin" links={adminLinks}>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">Search users</span>
          <input value={search} onChange={(e) => { setLoading(true); setSearch(e.target.value); }} placeholder="Search by name or email…" className={`${selectClass} pl-9`} />
        </label>
        <label>
          <span className="sr-only">Filter by role</span>
          <select value={role} onChange={(e) => { setLoading(true); setRole(e.target.value); }} className={selectClass}>
            <option value="">All roles</option>
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="admin">Admin</option>
          </select>
        </label>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" message="No registered users match this search and role filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/60 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={user.image} alt={user.name} className="size-9 rounded-full object-cover" />
                      ) : (
                        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {user.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        {user.businessName && <p className="truncate text-xs text-muted-foreground">{user.businessName}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", ROLE_CLASSES[user.role])}>{user.role}</span>
                  </td>
                  <td className="px-4 py-3 capitalize">
                    {user.role === "vendor" ? user.subscriptionPlan || "free" : "—"}
                    {user.role === "vendor" && user.subscriptionExpiresAt ? (
                      <span className="block text-xs text-muted-foreground">until {formatDate(user.subscriptionExpiresAt)}</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    {user.isBlocked ? (
                      <span className="font-medium text-destructive">Blocked</span>
                    ) : (
                      <span className="font-medium text-green-700 dark:text-green-400">Active</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      type="button"
                      size="sm"
                      variant={user.isBlocked ? "secondary" : "destructive"}
                      disabled={busyId === user.id}
                      onClick={() => toggleBlocked(user)}
                    >
                      {user.isBlocked ? <Undo2 className="size-4" /> : <Ban className="size-4" />}
                      {busyId === user.id ? "Working…" : user.isBlocked ? "Unblock" : "Block"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
