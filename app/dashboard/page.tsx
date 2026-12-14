"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { useMe, roleDashboardPath } from "@/lib/useMe";

function DashboardRouter() {
  const { user } = useMe();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace(roleDashboardPath(user.role));
  }, [user, router]);

  return (
    <div className="flex flex-1 items-center justify-center gap-2 py-24 text-muted-foreground">
      <Loader2 className="size-6 animate-spin" /> Taking you to your dashboard…
    </div>
  );
}

export default function DashboardIndexPage() {
  return (
    <RoleGuard>
      <DashboardRouter />
    </RoleGuard>
  );
}
