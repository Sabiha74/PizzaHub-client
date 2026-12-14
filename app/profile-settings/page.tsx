"use client";

import RoleGuard from "@/components/auth/RoleGuard";
import ProfileForm from "@/components/profile/ProfileForm";

export default function ProfileSettingsPage() {
  return (
    <RoleGuard>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-bold">Profile Settings</h1>
        <p className="mt-2 text-muted-foreground">Update your name and photo. Your role and subscription stay managed by PizzaHub.</p>
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <ProfileForm />
        </div>
      </main>
    </RoleGuard>
  );
}
