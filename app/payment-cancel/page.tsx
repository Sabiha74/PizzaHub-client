"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { Button } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <RoleGuard>
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-20">
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <XCircle className="mx-auto size-14 text-destructive" />
          <h1 className="font-display mt-4 text-3xl font-bold">Payment cancelled</h1>
          <p className="mt-3 text-muted-foreground">
            No charge was made and your plan is unchanged. You can upgrade to Premium whenever you are ready.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button render={<Link href="/dashboard/vendor/subscription" />}>Try Again</Button>
            <Button variant="outline" render={<Link href="/dashboard/vendor" />}>
              Back to Dashboard
            </Button>
          </div>
        </div>
      </main>
    </RoleGuard>
  );
}
