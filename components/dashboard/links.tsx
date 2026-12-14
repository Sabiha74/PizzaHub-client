import {
  Crown,
  Home,
  ListOrdered,
  Pizza,
  PlusCircle,
  ReceiptText,
  Settings,
  ShoppingBag,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import type { DashboardLink } from "./DashboardShell";

export const customerLinks: DashboardLink[] = [
  { href: "/dashboard/customer", label: "Overview", icon: <Home className="size-4" /> },
  { href: "/dashboard/customer/orders", label: "My Orders", icon: <ShoppingBag className="size-4" /> },
  { href: "/profile-settings", label: "Profile Settings", icon: <Settings className="size-4" /> },
];

export const vendorLinks: DashboardLink[] = [
  { href: "/dashboard/vendor", label: "Overview", icon: <Home className="size-4" /> },
  { href: "/dashboard/vendor/items", label: "My Menu Items", icon: <Pizza className="size-4" /> },
  { href: "/dashboard/vendor/items/add", label: "Add Menu Item", icon: <PlusCircle className="size-4" /> },
  { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: <ListOrdered className="size-4" /> },
  { href: "/dashboard/vendor/subscription", label: "Subscription", icon: <Crown className="size-4" /> },
  { href: "/profile-settings", label: "Profile Settings", icon: <Settings className="size-4" /> },
];

export const adminLinks: DashboardLink[] = [
  { href: "/dashboard/admin", label: "Overview", icon: <Home className="size-4" /> },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: <Users className="size-4" /> },
  { href: "/dashboard/admin/items", label: "Manage Menu Items", icon: <UtensilsCrossed className="size-4" /> },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: <ReceiptText className="size-4" /> },
  { href: "/profile-settings", label: "Profile Settings", icon: <Settings className="size-4" /> },
];

export { Wallet };
