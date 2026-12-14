import { Check, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Order } from "@/lib/api";

const STEPS = [
  { key: "pending", label: "Order placed", description: "Waiting for the vendor to review" },
  { key: "accepted", label: "Accepted", description: "The vendor is preparing your pizza" },
] as const;

export function statusClasses(status: Order["status"]) {
  switch (status) {
    case "accepted":
      return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300";
    case "rejected":
      return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
    case "cancelled":
      return "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
    default:
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
  }
}

/** Optional-feature order status timeline (also used on order detail views). */
export default function OrderTimeline({ order }: { order: Order }) {
  const terminal = order.status === "rejected" || order.status === "cancelled";

  return (
    <div>
      <ol className="flex flex-col gap-0">
        {STEPS.map((step, index) => {
          const reached =
            order.status === "accepted" ||
            (order.status === "pending" && step.key === "pending") ||
            (terminal && step.key === "pending");
          return (
            <li key={step.key} className="flex gap-3 pb-5 last:pb-0">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border",
                    reached ? "border-primary bg-primary text-primary-foreground" : "border-border bg-muted text-muted-foreground"
                  )}
                >
                  {reached ? <Check className="size-4" /> : <Clock className="size-4" />}
                </span>
                {index < STEPS.length - 1 && <span className={cn("mt-1 w-px flex-1", reached ? "bg-primary" : "bg-border")} />}
              </div>
              <div className="pb-1">
                <p className="text-sm font-semibold">{step.label}</p>
                <p className="text-xs text-muted-foreground">{step.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {terminal && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm font-medium">
          <X className="size-4 text-destructive" />
          This order was {order.status}. No further action is needed.
        </p>
      )}
    </div>
  );
}
