import Link from "next/link";
import { Pizza } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-24">
      <div className="max-w-md text-center">
        <Pizza className="mx-auto size-14 text-primary" />
        <h1 className="font-display mt-4 text-4xl font-bold">404 — slice not found</h1>
        <p className="mt-3 text-muted-foreground">
          The page you are looking for has been eaten, moved, or never existed.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button render={<Link href="/" />}>Back to Home</Button>
          <Button variant="outline" render={<Link href="/menu" />}>
            Browse Menu
          </Button>
        </div>
      </div>
    </main>
  );
}
